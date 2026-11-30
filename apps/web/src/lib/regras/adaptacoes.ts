import { createHash } from "node:crypto";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { resolveFamily } from "@/lib/auth/current-family";
import { aplicarContribuicoesNoMembro } from "@/lib/kolo-vivo/incorporar";
import { idDaContribuicao, lerDominioConhecimento, type ContextoEscritaConhecimento } from "@/lib/kolo-vivo/conhecimento";
import type { FatoAceito, FonteFato } from "@/lib/conhecimento/fato";
import type { ItemKoloVivo } from "@/lib/conhecimento/extrair";

type Snapshot = Record<string, unknown>;
/** Alvo resolvido somente pelo chamador servidor, nunca pelo formulário. */
export type AlvoAdaptacao = { familyAccountId: string };
export type ResultadoAdaptacao = {
  status: "confirmado" | "parcial";
  estado: "aplicada" | "descartada" | "revertida";
  principal: "perfil" | "configuracao" | "nenhum";
  operacaoId: string;
  ids: string[];
  estadoConfirmado: boolean;
  auditoriaConfirmada: boolean;
  mensagem?: string;
};
const adSchema = z.object({
  id: z.string().min(1), family_account_id: z.string().min(1), membro_atipico_id: z.string().nullable().optional(),
  tipo: z.enum(["adicionar_kolo_vivo_desafio", "ajustar_ayla_horario", "sugerir_boa_pratica"]),
  estado: z.enum(["pendente", "aplicada", "descartada", "revertida"]),
  payload_proposto: z.record(z.string(), z.unknown()),
  payload_pre: z.record(z.string(), z.unknown()).nullable().optional(),
  payload_pos: z.record(z.string(), z.unknown()).nullable().optional(),
});
type Adaptacao = z.infer<typeof adSchema>;
const desafioSchema = z.object({ membro_atipico_id: z.string().min(1), valor: z.string().trim().min(3).max(1200) });
const reciboSchema = z.object({
  versao: z.literal(1), adaptacao_id: z.string(), family_account_id: z.string(), membro_atipico_id: z.string().nullable(),
  payload_hash: z.string(), operacao_id: z.string(), origem: z.literal("algoritmo_regras"), ids: z.array(z.string()).max(1),
  aceite: z.object({ por_user_id: z.string(), em: z.string().datetime() }),
});
type Recibo = z.infer<typeof reciboSchema>;
const hash = (texto: string) => createHash("sha256").update(texto).digest("hex");
const jsonCanonico = (v: unknown): string => Array.isArray(v) ? `[${v.map(jsonCanonico).join(",")}]`
  : v && typeof v === "object" ? `{${Object.entries(v).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,x])=>`${JSON.stringify(k)}:${jsonCanonico(x)}`).join(",")}}` : JSON.stringify(v) ?? "null";
const payloadHash = (ad: Adaptacao) => hash(jsonCanonico([ad.tipo, ad.payload_proposto]));
const op = (ad: Adaptacao, acao: string) => `adaptacao:${ad.id}:${payloadHash(ad)}:${acao}`;
const idAudit = (id: string) => { const h=hash(id); return `${h.slice(0,8)}-${h.slice(8,12)}-4${h.slice(13,16)}-8${h.slice(17,20)}-${h.slice(20,32)}`; };

async function familia(supabase: SupabaseClient, alvo?: AlvoAdaptacao): Promise<string> {
  const id = alvo?.familyAccountId ?? (await resolveFamily(supabase)).data?.id;
  if (!id) throw new Error("Família não disponível para esta ação.");
  return id;
}
async function carregar(supabase: SupabaseClient, id: string, familyId: string): Promise<Adaptacao> {
  const { data, error } = await supabase.from("adaptacoes_sugeridas").select("id, family_account_id, membro_atipico_id, tipo, payload_proposto, payload_pre, payload_pos, estado")
    .eq("id", id).eq("family_account_id", familyId).maybeSingle();
  if (error || !data) throw new Error("Adaptação não encontrada ou indisponível.");
  return adSchema.parse(data);
}
async function conferirMembro(supabase: SupabaseClient, familyId: string, membroId: string) {
  const { data, error } = await supabase.from("membros_atipicos").select("id").eq("id", membroId).eq("family_account_id", familyId).maybeSingle();
  if (error || !data) throw new Error("Membro não pertence à família ou está indisponível.");
}
function preparar(ad: Adaptacao, userId: string, instante: string) {
  const entrada = desafioSchema.parse(ad.payload_proposto);
  if(ad.membro_atipico_id && ad.membro_atipico_id!==entrada.membro_atipico_id) throw new Error("Membro da sugestão diverge do conteúdo; nenhuma alteração foi feita.");
  const alvo = { family_account_id: ad.family_account_id, membro_atipico_id: entrada.membro_atipico_id };
  const operacaoId = op(ad, "aplicar");
  const fonte: FonteFato = { id: operacaoId, alvo, papel: "familia", em: instante,
    texto: `Aceito registrar a hipótese sugerida pelo mecanismo de regras: ${entrada.valor}. Este aceite não confirma ocorrência, tentativa ou resultado.` };
  const fato: FatoAceito = { habilidade_id: "desafios_regulacao", camada: "camada1", campo: "desafios_regulacao", subcampo: null, valor: entrada.valor,
    operacao: "adicionar", citacao: fonte.texto, inferido: false, fonte, natureza: "hipotese", certeza: "incerta", temporalidade: "desconhecida", observado_em: null,
    procedencia: { por: "sistema", via: "perfil_manual", em: instante } };
  const contexto: ContextoEscritaConhecimento = { alvo, fontes: [fonte], instante, operacaoId };
  const id = idDaContribuicao(fato, contexto);
  const recibo: Recibo = { versao: 1, adaptacao_id: ad.id, ...alvo, payload_hash: payloadHash(ad), operacao_id: operacaoId,
    origem: "algoritmo_regras", ids: [id], aceite: { por_user_id: userId, em: instante } };
  return { entrada, contexto, fato, id, recibo };
}
function lerRecibo(ad: Adaptacao): Recibo {
  const parsed = reciboSchema.safeParse(ad.payload_pos?.recibo);
  if (!parsed.success) throw new Error("Adaptação antiga sem recibo seguro. O Perfil não foi restaurado por snapshot; é necessária revisão.");
  const r = parsed.data;
  const p = ad.tipo === "adicionar_kolo_vivo_desafio" ? preparar(ad, r.aceite.por_user_id, r.aceite.em) : null;
  if (r.adaptacao_id !== ad.id || r.family_account_id !== ad.family_account_id || r.payload_hash !== payloadHash(ad) || r.operacao_id !== op(ad,"aplicar")
    || (p ? r.membro_atipico_id !== p.entrada.membro_atipico_id || r.ids.length !== 1 || r.ids[0] !== p.id : r.membro_atipico_id !== null || r.ids.length !== 0)) {
    throw new Error("Recibo não corresponde à adaptação, fonte ou alvo; nenhuma reversão foi feita.");
  }
  return r;
}
async function retirarConhecimento(supabase: SupabaseClient, ad: Adaptacao, userId: string, instante: string, acao: "reverter" | "descartar", exigir: boolean) {
  const p = preparar(ad, userId, instante);
  await conferirMembro(supabase, ad.family_account_id, p.entrada.membro_atipico_id);
  const fonte: FonteFato = { id: op(ad,acao), alvo:p.contexto.alvo, papel:"familia", em:instante, texto:`${acao === "reverter" ? "Reverto" : "Descarto"} esta sugestão do mecanismo de regras: ${p.entrada.valor}.` };
  const contexto: ContextoEscritaConhecimento = { alvo:p.contexto.alvo, fontes:[fonte], instante, operacaoId:op(ad,acao) };
  const resultado = await aplicarContribuicoesNoMembro(supabase,p.contexto.alvo,[],{...contexto,planejarMutacao:perfil=>{
    const outras=lerDominioConhecimento(perfil.desafios_regulacao,p.contexto.alvo,"desafios_regulacao").conhecimento.contribuicoes;
    const c=outras.find(c=>c.id===p.id);
    if(outras.some(x=>x.operacao_id.startsWith(`adaptacao:${ad.id}:`) && x.operacao_id.endsWith(":aplicar") && x.id!==p.id)) throw new Error("Existe outra versão aplicada desta sugestão; revisão necessária antes de descartar ou reverter.");
    if (!c) { if(exigir) throw new Error("Contribuição aplicada não foi localizada; estado posterior preservado."); return {}; }
    if(c.operacao_id!==p.contexto.operacaoId || c.valor!==p.entrada.valor || c.fonte?.id!==p.contexto.operacaoId) throw new Error("Contribuição não corresponde ao recibo da adaptação.");
    return c.estado === "vigente" ? {retiradas:{desafios_regulacao:[p.id]}} : {};
  }});
  if("erro" in resultado) throw new Error(resultado.erro);
  return resultado.ids.filter(id=>id===p.id);
}
async function auditar(supabase: SupabaseClient, ad: Adaptacao, userId: string, acao: string, operacaoId: string): Promise<boolean> {
  const id=idAudit(`${operacaoId}:auditoria`);
  const { data,error } = await supabase.from("regras_eventos_log").upsert({ id, family_account_id:ad.family_account_id,
    adaptacao_id:ad.id, acao, detalhe:{tipo:ad.tipo,operacao_id:operacaoId}, user_id:userId },{onConflict:"id",ignoreDuplicates:true}).select("id").maybeSingle();
  if(error) return false;
  if(data?.id===id) return true;
  // DO NOTHING pode devolver zero linhas no replay; conferir a linha anterior.
  const anterior=await supabase.from("regras_eventos_log").select("id").eq("id",id).eq("family_account_id",ad.family_account_id).eq("adaptacao_id",ad.id).eq("acao",acao).maybeSingle();
  return !anterior.error && anterior.data?.id===id;
}
async function concluir(supabase: SupabaseClient, ad: Adaptacao, userId: string, estado: ResultadoAdaptacao["estado"], principal: ResultadoAdaptacao["principal"], ids: string[], payload: Snapshot): Promise<ResultadoAdaptacao> {
  const acao=estado==="aplicada"?"aplicar":estado==="descartada"?"descartar":"reverter",operacaoId=op(ad,acao);
  const base={estado,principal,operacaoId,ids};
  if(ad.estado!==estado){
    const {data,error}=await supabase.from("adaptacoes_sugeridas").update({...payload,estado}).eq("id",ad.id).eq("family_account_id",ad.family_account_id).eq("estado",ad.estado).select("id").maybeSingle();
    if(error || !data) return {...base,status:"parcial",estadoConfirmado:false,auditoriaConfirmada:false,mensagem:"A alteração principal foi preservada, mas não consegui confirmar o estado desta adaptação. Tente novamente para conferir; não houve restauração automática."};
  }
  const auditoria=await auditar(supabase,ad,userId,`adaptacao_${estado}`,operacaoId);
  return {...base,status:auditoria?"confirmado":"parcial",estadoConfirmado:true,auditoriaConfirmada:auditoria,
    ...(!auditoria?{mensagem:"A alteração foi confirmada, mas o registro de acompanhamento não foi concluído. Atualize a página para conferir o estado."}:{})};
}

export async function aplicarAdaptacao(supabase: SupabaseClient, adaptacaoId: string, userId: string, alvo?: AlvoAdaptacao): Promise<ResultadoAdaptacao> {
  const ad=await carregar(supabase,adaptacaoId,await familia(supabase,alvo));
  if(ad.estado!=="pendente" && ad.estado!=="aplicada") throw new Error("Adaptação não está pendente.");
  const instante=new Date().toISOString();
  if(ad.estado==="aplicada") { const r=lerRecibo(ad); return concluir(supabase,ad,userId,"aplicada",ad.tipo==="adicionar_kolo_vivo_desafio"?"perfil":ad.tipo==="ajustar_ayla_horario"?"configuracao":"nenhum",r.ids,{}); }
  let pre:Snapshot={},pos:Snapshot={},ids:string[]=[],principal:ResultadoAdaptacao["principal"]="nenhum";
  let recibo:Recibo={versao:1,adaptacao_id:ad.id,family_account_id:ad.family_account_id,membro_atipico_id:null,payload_hash:payloadHash(ad),operacao_id:op(ad,"aplicar"),origem:"algoritmo_regras",ids:[],aceite:{por_user_id:userId,em:instante}};
  if(ad.tipo==="adicionar_kolo_vivo_desafio"){
    const p=preparar(ad,userId,instante);await conferirMembro(supabase,ad.family_account_id,p.entrada.membro_atipico_id);
    const item:ItemKoloVivo={camada:"camada1",campo:p.fato.campo,subcampo:null,texto:p.fato.valor,operacao:"adicionar",fato:p.fato};
    const resultado=await aplicarContribuicoesNoMembro(supabase,p.contexto.alvo,[],{...p.contexto,validarEstadoAtual:perfil=>{
      const ledger=lerDominioConhecimento(perfil.como_e,p.contexto.alvo,"como_e").conhecimento.operacoes;
      if(ledger.includes(op(ad,"descartar"))) throw new Error("Esta sugestão foi descartada durante a aplicação; nenhum novo conhecimento foi acrescentado.");
      const anteriores=lerDominioConhecimento(perfil.desafios_regulacao,p.contexto.alvo,"desafios_regulacao").conhecimento.contribuicoes;
      if(anteriores.some(c=>c.operacao_id.startsWith(`adaptacao:${ad.id}:`) && c.operacao_id.endsWith(":aplicar") && c.id!==p.id)) throw new Error("Existe outra versão aplicada desta sugestão; revisão necessária antes de aplicar novamente.");
    },planejarMutacao:()=>({itens:[item]})});
    if("erro" in resultado) throw new Error(resultado.erro);
    ids=[p.id];recibo=p.recibo;principal="perfil";pre={reversao:"retirada_por_id"};
  }else if(ad.tipo==="ajustar_ayla_horario"){
    const r=await aplicarHorario(supabase,ad,recibo);pre=r.pre;pos=r.pos;recibo=r.recibo;principal="configuracao";
  }
  return concluir(supabase,ad,userId,"aplicada",principal,ids,{payload_pre:pre,payload_pos:{...pos,recibo},aplicada_em:instante,aplicada_por_user_id:userId});
}
export async function descartarAdaptacao(supabase: SupabaseClient, adaptacaoId: string, userId: string, alvo?: AlvoAdaptacao): Promise<ResultadoAdaptacao> {
  const ad=await carregar(supabase,adaptacaoId,await familia(supabase,alvo));
  if(ad.estado!=="pendente" && ad.estado!=="descartada") throw new Error("Só adaptações pendentes podem ser descartadas.");
  let ids:string[]=[];
  let configuracaoAlterada=false;
  if(ad.estado==="pendente" && ad.tipo==="adicionar_kolo_vivo_desafio") ids=await retirarConhecimento(supabase,ad,userId,new Date().toISOString(),"descartar",false);
  if(ad.estado==="pendente" && ad.tipo==="ajustar_ayla_horario" && ad.payload_pos?.preparo===true){lerRecibo(ad);configuracaoAlterada=await reverterHorario(supabase,ad);}
  return concluir(supabase,ad,userId,"descartada",ids.length?"perfil":configuracaoAlterada?"configuracao":"nenhum",ids,{});
}
export async function reverterAdaptacao(supabase: SupabaseClient, adaptacaoId: string, userId: string, alvo?: AlvoAdaptacao): Promise<ResultadoAdaptacao> {
  const ad=await carregar(supabase,adaptacaoId,await familia(supabase,alvo));
  if(ad.estado!=="aplicada" && ad.estado!=="revertida") throw new Error("Só adaptações aplicadas podem ser revertidas.");
  const r=lerRecibo(ad),instante=new Date().toISOString();
  if(ad.estado==="aplicada"){
    if(ad.tipo==="adicionar_kolo_vivo_desafio") await retirarConhecimento(supabase,ad,userId,instante,"reverter",true);
    else if(ad.tipo==="ajustar_ayla_horario") await reverterHorario(supabase,ad);
  }
  return concluir(supabase,ad,userId,"revertida",ad.tipo==="adicionar_kolo_vivo_desafio"?"perfil":ad.tipo==="ajustar_ayla_horario"?"configuracao":"nenhum",r.ids,{revertida_em:instante});
}

const horarioSchema=z.object({horario_preferido_inicio:z.string(),horario_preferido_fim:z.string()});
const hora=(v:string)=>/^\d{2}:\d{2}$/.test(v)?`${v}:00`:v;
const mesmoHorario=(a:z.infer<typeof horarioSchema>,b:z.infer<typeof horarioSchema>)=>hora(a.horario_preferido_inicio)===hora(b.horario_preferido_inicio)&&hora(a.horario_preferido_fim)===hora(b.horario_preferido_fim);
async function aplicarHorario(supabase:SupabaseClient,ad:Adaptacao,reciboNovo:Recibo):Promise<{pre:Snapshot;pos:Snapshot;recibo:Recibo}>{
  const entrada=z.object({horario_inicio:z.string().min(1),horario_fim:z.string().min(1)}).parse(ad.payload_proposto);
  const {data,error}=await supabase.from("ayla_preferences").select("horario_preferido_inicio, horario_preferido_fim").eq("family_account_id",ad.family_account_id).maybeSingle();
  if(error || !data) throw new Error("Preferências de horário indisponíveis.");
  const atual=horarioSchema.parse(data);
  let pre=atual,recibo=reciboNovo;
  const pos={horario_preferido_inicio:entrada.horario_inicio,horario_preferido_fim:entrada.horario_fim};
  if(ad.payload_pos?.preparo===true){
    recibo=lerRecibo(ad);pre=horarioSchema.parse(ad.payload_pre);
    if(!mesmoHorario(pos,horarioSchema.parse(ad.payload_pos))) throw new Error("Preparo do horário não corresponde à proposta atual.");
  }else{
    // Preparar o snapshot não significa aplicar. O estado permanece pendente.
    const {data:preparada,error:falha}=await supabase.from("adaptacoes_sugeridas").update({payload_pre:pre,payload_pos:{...pos,recibo,preparo:true}})
      .eq("id",ad.id).eq("family_account_id",ad.family_account_id).eq("estado","pendente").select("id").maybeSingle();
    if(falha || !preparada) throw new Error("Não consegui preparar a alteração de horário; a configuração não foi alterada.");
  }
  if(mesmoHorario(atual,pos)) return {pre,pos,recibo};
  if(!mesmoHorario(atual,pre)) throw new Error("O horário mudou depois do preparo. A configuração atual foi preservada para revisão.");
  const {data:escrita,error:erro}=await supabase.from("ayla_preferences").update(pos).eq("family_account_id",ad.family_account_id)
    .eq("horario_preferido_inicio",atual.horario_preferido_inicio).eq("horario_preferido_fim",atual.horario_preferido_fim).select("family_account_id").maybeSingle();
  if(erro || !escrita) throw new Error("Não consegui confirmar a alteração de horário; confira antes de tentar novamente.");
  return {pre,pos,recibo};
}
async function reverterHorario(supabase:SupabaseClient,ad:Adaptacao):Promise<boolean>{
  const pre=horarioSchema.parse(ad.payload_pre),pos=horarioSchema.parse(ad.payload_pos);
  const leitura=await supabase.from("ayla_preferences").select("horario_preferido_inicio, horario_preferido_fim").eq("family_account_id",ad.family_account_id).maybeSingle();
  if(leitura.error || !leitura.data) throw new Error("Não consegui conferir o horário atual; nada foi restaurado.");
  const atual=horarioSchema.parse(leitura.data);
  if(mesmoHorario(atual,pre)) return false;
  if(!mesmoHorario(atual,pos)) throw new Error("O horário foi alterado depois ou está indisponível. Não substituí a configuração atual.");
  const {data,error}=await supabase.from("ayla_preferences").update(pre).eq("family_account_id",ad.family_account_id)
    .eq("horario_preferido_inicio",atual.horario_preferido_inicio).eq("horario_preferido_fim",atual.horario_preferido_fim).select("family_account_id").maybeSingle();
  if(error || !data) throw new Error("O horário foi alterado depois ou está indisponível. Não substituí a configuração atual.");
  return true;
}
