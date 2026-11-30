import type { SupabaseClient } from "@supabase/supabase-js";
import { createHash, randomUUID } from "node:crypto";
import { logEvent } from "@/lib/log";
import { encaminhamentoRiscoAtual, perguntaSobreEmergenciaAtual } from "@/lib/conducao/risco-atual";
import { candidataWebPermitida, riscoPersistidoWeb } from "@/lib/ayla-web/candidata";
import { gerarParaPlano } from "./gerador";
import { lerPlanoV51 } from "./contrato";
import type { MembroPlano, PlanoV51 } from "./dominio";

const ORIGEM = "web_plano_v51";
const CAMPOS = "id,family_account_id,membro_atipico_id,contexto_inicial,updated_at";
type LinhaConversa = { id: string; family_account_id: string; membro_atipico_id: string; contexto_inicial: Record<string, unknown>; updated_at: string };
type Mensagem = { id: string; conversa_id: string; family_account_id: string; papel: "user" | "assistant"; conteudo: string; created_at: string; metadata: Record<string, unknown> };
export type FalaPlano = { id: string; papel: "user" | "assistant"; texto: string; em: string };
type Identidade = { db: SupabaseClient; familyId: string; membro: MembroPlano; planoId?: string; conversaId?: string };
export type RespostaConversaPlano = { texto: string; conversaId: string; turnoId: string; historico: FalaPlano[]; persistido: boolean; aviso?: string };

export function idRespostaPlano(turnoId: string): string {
  const h = createHash("sha256").update(`plano-v51:resposta:${turnoId}`).digest("hex").slice(0,32).split("");
  h[12]="5";h[16]=((parseInt(h[16],16)&3)|8).toString(16);
  const s=h.join("");return `${s.slice(0,8)}-${s.slice(8,12)}-${s.slice(12,16)}-${s.slice(16,20)}-${s.slice(20)}`;
}

async function lerLinha(p: Identidade, id: string): Promise<LinhaConversa | null> {
  const {data,error}=await p.db.from("conversas").select(CAMPOS).eq("id",id).eq("family_account_id",p.familyId).eq("membro_atipico_id",p.membro.id).maybeSingle();
  if(error)throw new Error("Não consegui ler a conversa deste plano.");
  return data as LinhaConversa|null;
}
function conferirConversa(p: Identidade, linha: LinhaConversa, planoId: string|null) {
  const meta=linha.contexto_inicial;
  if(linha.family_account_id!==p.familyId||linha.membro_atipico_id!==p.membro.id||!meta||meta.origem!==ORIGEM||meta.membro_id!==p.membro.id||
    (meta.plano_id!==planoId&&!(meta.plano_id===null&&planoId===linha.id)))throw new Error("Esta conversa pertence a outro contexto.");
}
async function obter(p: Identidade, criar: boolean, primeiroTurno?: string) {
  let plano:PlanoV51|undefined,link:string|null=null;
  if(p.planoId){
    const {data,error}=await p.db.from("planos").select("id,family_account_id,membro_atipico_id,conversa_id,secoes").eq("id",p.planoId).eq("family_account_id",p.familyId).eq("membro_atipico_id",p.membro.id).maybeSingle();
    if(error||!data)throw new Error("Plano não encontrado para esta família e criança.");
    const lido=lerPlanoV51(data.secoes);
    if(!lido||lido.id!==data.id||lido.familyId!==p.familyId||lido.membroId!==p.membro.id)throw new Error("A identidade do plano não foi confirmada.");
    plano=lido;link=data.conversa_id??null;
    if(p.conversaId&&p.conversaId!==(link??plano.id))throw new Error("A conversa informada não é a deste plano.");
  }
  const id=link??p.conversaId??plano?.id??primeiroTurno;
  if(!id)return {linha:null,plano};
  let linha=await lerLinha(p,id);
  if(!linha&&!criar)return{linha:null,plano};
  if(!linha){
    if(p.conversaId)throw new Error("A conversa não está mais disponível. Não foi recriada.");
    const {error}=await p.db.from("conversas").insert({id,family_account_id:p.familyId,membro_atipico_id:p.membro.id,titulo:plano?.titulo??"Conversa para o Plano",contexto_inicial:{origem:ORIGEM,membro_id:p.membro.id,plano_id:plano?.id??null}}).select("id").single();
    if(error&&error.code!=="23505")throw new Error("A criação da conversa não foi confirmada.");
    linha=await lerLinha(p,id);
    if(!linha)throw new Error("A conversa não foi confirmada para esta família e criança.");
  }
  conferirConversa(p,linha,plano?.id??null);
  if(plano&&criar){
    if(linha.contexto_inicial.plano_id===null){
      if(linha.contexto_inicial.turno_em_andamento)throw new Error("Aguarde a resposta em andamento antes de vincular a conversa ao plano.");
      const {data,error}=await p.db.from("conversas").update({contexto_inicial:{...linha.contexto_inicial,plano_id:plano.id}}).eq("id",id).eq("family_account_id",p.familyId).eq("membro_atipico_id",p.membro.id).eq("updated_at",linha.updated_at).select(CAMPOS).maybeSingle();
      if(error||!data)throw new Error("A vinculação da conversa mudou. Recarregue o plano.");
      linha=data as LinhaConversa;
    }
    if(!link){
      const {error}=await p.db.from("planos").update({conversa_id:id}).eq("id",plano.id).eq("family_account_id",p.familyId).eq("membro_atipico_id",p.membro.id).is("conversa_id",null).select("id");
      if(error)throw new Error("O vínculo da conversa ao plano não foi confirmado.");
      const {data,error:erroLeitura}=await p.db.from("planos").select("conversa_id").eq("id",plano.id).eq("family_account_id",p.familyId).eq("membro_atipico_id",p.membro.id).maybeSingle();
      if(erroLeitura||data?.conversa_id!==id)throw new Error("O vínculo da conversa ao plano não foi confirmado.");
    }
  }
  return{linha,plano};
}
async function mensagens(p: Identidade,id:string):Promise<Mensagem[]> {
  const tudo:Mensagem[]=[];
  for(let inicio=0;;inicio+=50){
    const {data,error}=await p.db.from("mensagens_skill").select("id,conversa_id,family_account_id,papel,conteudo,created_at,metadata").eq("conversa_id",id).eq("family_account_id",p.familyId).order("created_at",{ascending:true}).order("id",{ascending:true}).range(inicio,inicio+49);
    if(error)throw new Error("Não consegui carregar o histórico desta conversa.");
    for(const m of (data??[]) as Mensagem[])if(m.family_account_id===p.familyId&&m.conversa_id===id&&m.metadata?.origem===ORIGEM&&m.metadata.membro_id===p.membro.id&&
      (m.metadata.plano_id===null||m.metadata.plano_id===p.planoId)&&
      ((m.papel==="user"&&m.metadata.autor==="familia")||(m.papel==="assistant"&&m.metadata.autor==="ayla")))tudo.push(m);
    if((data?.length??0)<50)break;
  }
  return tudo;
}
const falas=(ms:Mensagem[]):FalaPlano[]=>ms.slice(-80).map(m=>({id:m.id,papel:m.papel,texto:m.conteudo,em:m.created_at}));

export async function lerHistoricoConversaPlano(p: Identidade) {
  const {linha}=await obter(p,false);
  return{conversaId:linha?.id??null,historico:linha?falas(await mensagens(p,linha.id)):[]};
}
async function liberar(p: Identidade, linha: LinhaConversa, turnoId: string):Promise<boolean> {
  try{
    const {data,error}=await p.db.from("conversas").update({contexto_inicial:{...linha.contexto_inicial,turno_em_andamento:null}}).eq("id",linha.id).eq("family_account_id",p.familyId).eq("membro_atipico_id",p.membro.id).eq("updated_at",linha.updated_at).eq("contexto_inicial->>turno_em_andamento",turnoId).select("id");
    if(!error&&data?.length===1)return true;
  }catch{/* Falha no banco não pode suprimir a orientação de cuidado. */}
  await logEvent({kind:"plano_v51_conversa_reserva_nao_liberada",severity:"error",family_account_id:p.familyId,payload:{conversa_id:linha.id,turno_id:turnoId},message:"A resposta pode estar salva, mas a reserva da conversa não foi liberada."});
  return false;
}

/** Persistência nas tabelas existentes. Histórico do browser nunca é aceito aqui. */
export async function conversarPlanoPersistido(p: Identidade & {auditoria:SupabaseClient;turnoId:string;texto:string;autorId?:string}):Promise<RespostaConversaPlano> {
  const idResposta=idRespostaPlano(p.turnoId);
  let reservado:LinhaConversa|null=null;
  const candidata=candidataWebPermitida(p.familyId);
  const encaminhar=(texto:string,riscoAberto:boolean)=>candidata?encaminhamentoRiscoAtual(texto,riscoAberto,p.membro.nome,{candidataWeb:true}):encaminhamentoRiscoAtual(texto,riscoAberto,p.membro.nome);
  const cuidadoAtual=encaminhar(p.texto,false)??perguntaSobreEmergenciaAtual(p.texto,p.membro.nome);
  try{
    const {linha,plano}=await obter(p,true,p.turnoId);
    if(!linha)throw new Error("A conversa não foi identificada.");
    let hist=await mensagens(p,linha.id);
    const usuario=hist.find(m=>m.id===p.turnoId),assistente=hist.find(m=>m.id===idResposta);
    if(assistente&&!usuario)throw new Error("Este turno foi alterado ou excluído. A fala não foi recriada.");
    if(usuario&&usuario.conteudo!==p.texto)throw new Error("Este identificador já pertence a outro texto. Nenhuma fala foi sobrescrita.");
    if(usuario&&assistente){
      const liberou=linha.contexto_inicial.turno_em_andamento===p.turnoId?await liberar(p,linha,p.turnoId):true;
      return{texto:assistente.conteudo,conversaId:linha.id,turnoId:p.turnoId,historico:falas(hist),persistido:true,...(!liberou?{aviso:"A resposta está salva. Recarregue antes de continuar."}:{})};
    }
    if(usuario)throw new Error("Sua fala está salva, mas a resposta deste turno ainda não foi confirmada. A repetição não gerou outra chamada.");
    if(linha.contexto_inicial.turno_em_andamento)throw new Error("Há uma resposta em andamento nesta conversa. Aguarde antes de enviar outra mensagem.");
    const {data:reserva,error:erroReserva}=await p.db.from("conversas").update({contexto_inicial:{...linha.contexto_inicial,turno_em_andamento:p.turnoId}}).eq("id",linha.id).eq("family_account_id",p.familyId).eq("membro_atipico_id",p.membro.id).eq("updated_at",linha.updated_at).select(CAMPOS).maybeSingle();
    if(erroReserva||!reserva)throw new Error("A conversa mudou em outro envio. Recarregue antes de tentar novamente.");
    reservado=reserva as LinhaConversa;
    const metadata={origem:ORIGEM,membro_id:p.membro.id,plano_id:plano?.id??null,turno_id:p.turnoId};
    const {error:erroUsuario}=await p.db.from("mensagens_skill").insert({id:p.turnoId,conversa_id:linha.id,family_account_id:p.familyId,papel:"user",conteudo:p.texto,metadata:{...metadata,autor:"familia",autor_user_id:p.autorId??null,natureza:"relato_da_familia"}}).select("id");
    const depoisUsuario=await mensagens(p,linha.id);
    if(!depoisUsuario.some(m=>m.id===p.turnoId&&m.conteudo===p.texto))throw new Error(erroUsuario?"Não consegui confirmar a gravação da sua mensagem. Nenhuma resposta foi solicitada ao modelo.":"Sua mensagem não foi encontrada após a gravação. Nenhuma resposta foi solicitada ao modelo.");
    const riscoPersistido=candidata?riscoPersistidoWeb(hist.map(m=>({papel:m.papel,conteudo:m.conteudo})),p.texto):null;
    const riscoAberto=riscoPersistido?.aberto??hist.filter(m=>m.papel==="assistant").slice(-1).some(m=>/Ligue (192|188)/.test(m.conteudo));
    const cuidado=riscoPersistido?.orientacao??encaminhar(p.texto,riscoAberto)??perguntaSobreEmergenciaAtual(p.texto,p.membro.nome);
    const chamadaId=cuidado?null:randomUUID();
    const r=cuidado?{texto:cuidado,conteudo:null}:await gerarParaPlano({db:p.db,auditoria:p.auditoria,familyId:p.familyId,membro:p.membro,titulo:plano?.titulo??"Conversa livre",relato:plano?.relatoHoje??p.texto,plano,texto:p.texto,conversa:hist.map(m=>({papel:m.papel,texto:m.conteudo})),conversaId:linha.id,turnoId:p.turnoId,chamadaId:chamadaId!});
    if(!r.texto?.trim())throw new Error("A Ayla não devolveu uma resposta.");
    const provaCandidata="candidataWeb" in r?r.candidataWeb:undefined;
    const {error:erroAssistente}=await p.db.from("mensagens_skill").insert({id:idResposta,conversa_id:linha.id,family_account_id:p.familyId,papel:"assistant",conteudo:r.texto,metadata:{...metadata,autor:"ayla",natureza:"orientacao_ayla",origem_resposta:cuidado?"deterministica":provaCandidata?.fallback?"fallback":"modelo",chamada_id:chamadaId,...(provaCandidata?{candidata_web:provaCandidata}:{})}}).select("id");
    hist=await mensagens(p,linha.id);
    const confirmada=hist.find(m=>m.id===idResposta);
    if(!confirmada||confirmada.conteudo!==r.texto)throw new Error(erroAssistente?"A gravação da resposta não foi confirmada no histórico.":"A resposta não foi encontrada no histórico. Não foi declarada como salva.");
    const liberou=await liberar(p,reservado,p.turnoId);reservado=null;
    return{texto:confirmada.conteudo,conversaId:linha.id,turnoId:p.turnoId,historico:falas(hist),persistido:true,...(!liberou?{aviso:"A resposta está salva. Recarregue antes de continuar."}:{})};
  }catch(e){
    if(reservado)await liberar(p,reservado,p.turnoId);
    if(cuidadoAtual)return{texto:cuidadoAtual,conversaId:p.conversaId??p.planoId??p.turnoId,turnoId:p.turnoId,historico:[],persistido:false,aviso:"A orientação de cuidado foi mostrada, mas o histórico não foi confirmado."};
    throw e;
  }
}
