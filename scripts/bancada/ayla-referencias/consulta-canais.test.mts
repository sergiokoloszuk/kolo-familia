// G04: rota Web real + produtor experimental usado pelo WhatsApp.
// Banco, autenticação e modelo controlados; zero rede, zero produção.
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { montarMundo } from "../../../apps/web/src/lib/ayla/__harness/cenario";
import { consultaBp } from "./bp-memory.mjs";

const estado = vi.hoisted(() => ({ canal:"web", client:null as any, familyId:"", pedidos:[] as any[], logs:[] as any[] }));
vi.mock("@/lib/ia/provider", () => ({
  MODELO_CONVERSA:{openai:"modelo-controlado",anthropic:"modelo-controlado"},
  providerConversacionalParaFamilia:()=>"openai",
  gerarConversacional:async (p:any) => { estado.pedidos.push(p); return {
    texto:estado.canal === "web" ? "Vamos escolher um ajuste possível para essa brincadeira." : JSON.stringify({fala:"Vamos escolher um ajuste possível para essa brincadeira.",campo_investigado:null}),
    provider:"openai",model:"modelo-controlado",tokensIn:1,tokensOut:1,cacheRead:0,cacheWrite:0,ms:1,
  }; },
}));
vi.mock("@/lib/ia/anthropic", () => ({getAnthropicClient:()=>{throw new Error("Classificadores sem rede nesta bancada");},MODELS:{principal:"controlado",leve:"controlado"}}));
vi.mock("@/lib/supabase/server", () => ({createClient:async()=>estado.client,createServiceRoleClient:()=>estado.client}));
vi.mock("@/lib/auth/current-family", () => ({resolveFamily:async()=>({data:{id:estado.familyId},error:null})}));
vi.mock("@/lib/auth/require-active-write", () => ({requireActiveWrite:async()=>{}}));
vi.mock("@/lib/billing/logar", () => ({logarUsoApi:async()=>{}}));
vi.mock("@/lib/log", () => ({logEvent:async (e:any)=>{estado.logs.push(e);}}));
const { POST } = await import("../../../apps/web/src/app/api/conversar/stream/route");
const { responderExperimental } = await import("../../../apps/web/src/lib/ayla/experimental");
const { recuperarBoasPraticas } = await import("../../../apps/web/src/lib/conhecimento/recuperar");
const { pontuarItem, termosDoRelato } = await import("../../../apps/web/src/lib/conhecimento/aderencia");
const pacotePath = fileURLToPath(new URL("../../../docs/documentos-ayla/referencias-piloto-2026-11-23.json",import.meta.url));
const pacoteTexto = readFileSync(pacotePath,"utf8"), pacote = JSON.parse(pacoteTexto);
const unidade = pacote.find((u:any)=>u.curadoria.fonte === "REF L02");
const provas:any[]=[];
const contraprovas:any[]=[];
beforeEach(()=>{
  estado.pedidos.length=0; estado.logs.length=0;
  vi.stubGlobal("fetch",vi.fn(async()=>{throw new Error("Qualquer rede é proibida na bancada G04");}));
  vi.stubEnv("KOLO_PILOTO_4A","off");
});
afterEach(()=>{ vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
afterAll(()=>{
  const destino=fileURLToPath(new URL("../../../outputs/ayla-g04-canais-corrigidos-20261123/",import.meta.url));
  mkdirSync(destino,{recursive:true});
  writeFileSync(destino+"provas.json",JSON.stringify({
    criadoEm:new Date().toISOString(),ambiente:"local, banco/modelo/auth controlados, sem rede",
    escopo:"Web POST real até provider; WhatsApp produtor experimental com classificação fornecida. Não cobre webhook, transporte, RLS, semântica do modelo ou produção.",
    pacoteSha256:createHash("sha256").update(pacoteTexto).digest("hex"),
    controleEditorial:{veredito:provas.some(p=>p.status==="rascunho")&&provas.filter(p=>p.status==="rascunho").every(p=>!p.incluidoNoPedido)?"PASSOU":"FALHOU",escopo:"Exclusão de rascunhos nos caminhos testados; aprovação humana da revisão e produção continuam não comprovadas."},
    pertinencia:{veredito:contraprovas.length===3&&contraprovas.every(p=>p.corrigido)?"PASSOU":"FALHOU",limite:"Regressão com corpus editorial capturado; não prova pertinência universal, exposição ou uso semântico em produção.",contraprovas},
    provas,
  },null,2));
});

async function executar(canal:"web"|"whatsapp",op:{status?:string;skill?:string;idadeAdulta?:boolean;piloto?:boolean|"teste";autorizado?:boolean;decisaoNenhum?:boolean;revisao?:string;falhar?:boolean}={}) {
  estado.canal=canal;
  const skill=op.skill??"comunicacao";
  if(op.piloto) vi.stubEnv("KOLO_PILOTO_4A",op.piloto==="teste"?"teste":"on");
  const mundo=montarMundo({criancas:[{nome:"Mila",nascimento:op.idadeAdulta?"1991-06-10":"2022-06-10",genero:"feminino",sabe:{como_e:"Gosta de trens de madeira"},extras:{comunicacao:{texto:"Usa palavras soltas e aponta",atualizado_em:new Date().toISOString()}}}]});
  if(op.piloto==="teste") vi.stubEnv("KOLO_PILOTO_4A_FAMILIAS",op.autorizado===false?"outra-familia-ficticia":mundo.familyId);
  const bp={...structuredClone(unidade),status:op.status??"ativo",versao:op.revisao?2:1,...(op.revisao?{versao_conversa:op.revisao}:{})};
  const consultas:any[]=[];
  const supabase={
    from:(t:string)=>t === "boas_praticas" ? (op.falhar ? new Proxy({}, {get:(_obj,k)=>k === "then" ? (ok:any)=>Promise.resolve({data:null,error:{message:"consulta de referência indisponível no teste"}}).then(ok) : ()=>supabase.from(t)}) : consultaBp([bp],(q:any)=>consultas.push(q))) : mundo.db.from(t),
    auth:{getUser:async()=>({data:{user:{id:"usuario-ficticio"}},error:null})},
  };
  estado.client=supabase; estado.familyId=mundo.familyId;
  mundo.db.semear("specialist_prompt_templates",[{id:"skill-ficticia",name:skill,display_name:skill,ativo:true,objective:"Ajudar no assunto em foco",tone:"acolhedor",scope:"Orientação parental",limits:"Não diagnosticar",kolo_vivo_fields:["como_e","comunicacao"],knowledge_tags:[skill],routing_keywords:["palavras","brincar"],routing_priority:1,fallback_questions:[]}]);
  mundo.db.semear("family_profiles",[{family_account_id:mundo.familyId,nome_mae:"Ana",como_chamar:"Ana"}]);
  const texto="Quero ajudar a Mila com poucas palavras numa brincadeira com trens.";
  const inicio=estado.pedidos.length;
  let metrica:any=null;
  if(canal === "web") {
    mundo.db.semear("conversas",[{id:"conversa-ficticia",family_account_id:mundo.familyId,membro_atipico_id:mundo.membros.Mila}]);
    mundo.db.semear("mensagens_skill",[{conversa_id:"conversa-ficticia",papel:"user",conteudo:texto}]);
    const r=await POST(new Request("http://bancada.invalid/api/conversar/stream",{method:"POST",body:JSON.stringify({conversaId:"conversa-ficticia"}),headers:{"Content-Type":"application/json"}}) as never);
    expect(r.status).toBe(200); expect(await r.text()).toContain("ajuste possível");
    expect(mundo.db.linhas("mensagens_skill").some(m=>m.papel === "assistant")).toBe(true);
  } else {
    const r=await responderExperimental(supabase as never,{familyId:mundo.familyId,mensagem:texto,membroPreferidoId:mundo.membros.Mila,origem:"simulador",rascunhoCore:{versao:12,conteudo:"Você é a Ayla. Oriente sem inventar fatos."},turnoClassificado:{intencao:"desafio",tema:skill,aceite:null,skills:[skill],skillsAvaliadas:true,...(op.decisaoNenhum?{origem:"gpt",necessidadeConhecimento:"nenhum"}:{})}});
    expect(r).not.toBeNull(); expect(r?.texto).toContain("ajuste possível");
    metrica=r?.metrica;
  }
  const pedidos=estado.pedidos.slice(inicio);
  expect(pedidos).toHaveLength(1);
  const pedido=pedidos[0], pedidoTexto=JSON.stringify(pedido), inclui=pedidoTexto.includes(bp.versao_conversa);
  // Web leva contexto nas mensagens; WhatsApp experimental usa o system.
  expect(pedidoTexto).toContain("Mila");
  const prova={canal,status:bp.status,skill,piloto:!!op.piloto,idadeAdulta:!!op.idadeAdulta,consultaFalhou:!!op.falhar,
    fonte:bp.curadoria.fonte,hashFonte:bp.curadoria.sha256,unidade:bp.id,versaoDaFixture:bp.versao,
    origemRastro:"Fonte/versão/hash associados pela bancada; o retorno atual do recuperador não carrega essa proveniência completa.",
    hashConteudo:createHash("sha256").update(bp.versao_conversa).digest("hex"),
    consultaComIds:consultas.map(q=>q.ids),incluidoNoPedido:inclui,localDoContexto:pedido.system.includes(bp.versao_conversa)?"system":inclui?"messages":null,modelo:"controlado",pedidosProdutor:pedidos.length,
    pedidoSha256:createHash("sha256").update(JSON.stringify(pedido)).digest("hex"),
    logsDeReferencia:estado.logs.filter(e=>e.kind === "conhecimento_consultado").map(e=>e.payload),
    usoSemantico:"não avaliado: resposta fixa do modelo controlado",
    motivoVazio:metrica?.bpMotivoVazio,referenciasNoRetorno:metrica?.bpRevisoes,
  };
  provas.push(prova); return {pedido,pedidoTexto,bp,prova};
}

for(const canal of ["web","whatsapp"] as const) describe(`G04 ${canal}`,()=>{
  it("unidade pertinente passa da consulta ao pedido efetivo ao provider",async()=>{
    const r=await executar(canal); expect(r.prova.incluidoNoPedido).toBe(true);
    expect(r.prova.consultaComIds.flat()).toContain(unidade.id);
  });
  it("rascunho fica fora do caminho padrão",async()=>{expect((await executar(canal,{status:"rascunho"})).prova.incluidoNoPedido).toBe(false);});
  it("arquivado fica fora",async()=>{expect((await executar(canal,{status:"arquivado"})).prova.incluidoNoPedido).toBe(false);});
  it("mesma unidade serve outra skill sem copiar conteúdo",async()=>{
    const r=await executar(canal,{skill:"imitacao"}); expect(r.prova.incluidoNoPedido).toBe(true); expect(r.bp.id).toBe(unidade.id);
  });
  it("outro tema não recebe a unidade",async()=>{expect((await executar(canal,{skill:"nutricional"})).prova.incluidoNoPedido).toBe(false);});
  it("público adulto não recebe recorte infantil",async()=>{expect((await executar(canal,{idadeAdulta:true})).prova.incluidoNoPedido).toBe(false);});
  it("snapshots de nova revisão e retirada alteram o pedido — sem simular escrita Admin",async()=>{
    const antigo=await executar(canal);
    const novo=await executar(canal,{revisao:"REVISAO_FICTICIA_2: respeitar as formas de comunicação já usadas."});
    expect(novo.prova.incluidoNoPedido).toBe(true); expect(novo.pedidoTexto).not.toContain(antigo.bp.versao_conversa);
    expect((await executar(canal,{status:"arquivado"})).prova.incluidoNoPedido).toBe(false);
  });
  it("falha de consulta não injeta fonte inexistente",async()=>{expect((await executar(canal,{falhar:true})).prova.incluidoNoPedido).toBe(false);});
});
it("piloto Web também exclui rascunho",async()=>{
  const r=await executar("web",{status:"rascunho",piloto:true});
  expect(r.prova.incluidoNoPedido).toBe(false);
});

for(const autorizado of [true,false]) it(`piloto restrito exclui rascunho, família ${autorizado?"autorizada":"fora da lista"}`,async()=>{
  expect((await executar("web",{status:"rascunho",piloto:"teste",autorizado})).prova.incluidoNoPedido).toBe(false);
});
it("decisão explícita dispensa consulta sem inventar acervo vazio",async()=>{
  const r=await executar("whatsapp",{decisaoNenhum:true});
  expect(r.prova.consultaComIds).toEqual([]);expect(r.prova.motivoVazio).toBe("conhecimento_nao_necessario");
});

describe("G04 regressão com competição no acervo capturado",()=>{
  const snapshot=JSON.parse(readFileSync(fileURLToPath(new URL("../../../tmp/ayla-referencias-snapshot.json",import.meta.url)),"utf8"));
  const simulacoes=JSON.parse(readFileSync(fileURLToPath(new URL("../../../outputs/ayla-g03-multiturn-20261123/simulacoes.json",import.meta.url)),"utf8"));
  for(const [turno,indevida] of [["comunicacao-2","2d2bc1f3-9fa1-4132-9eb1-caa2c46ff35c"],["comunicacao-3","9ff42d78-b964-41a0-b1a7-6d6dc4b88e46"],["comunicacao-4","2d2bc1f3-9fa1-4132-9eb1-caa2c46ff35c"]]) {
    it(`rejeita seleção pouco pertinente em ${turno} e preserva a orientação pertinente`,async()=>{
      const r=simulacoes.resultados.find((x:any)=>x.id===turno);
      const acervo=[...snapshot.bps,...pacote.map((u:any)=>({...u,status:"ativo"}))];
      const db={from:(t:string)=>{expect(t).toBe("boas_praticas");return consultaBp(acervo);}};
      const selecionadas=await recuperarBoasPraticas({supabase:db as never,skills:r.decisao.skills,idade:4,relato:r.mensagem,limite:2});
      const ids=selecionadas.map(b=>b.id);
      expect(ids).not.toContain(indevida);
      expect(r.fontesNoPedido.map((b:any)=>b.unidadeId)).toContain(indevida);
      if(turno==="comunicacao-4") expect(ids).toEqual([]);
      else {
        expect(ids).toContain(turno==="comunicacao-2"?"ecdd1438-6c81-4b0f-84c6-e87f8ac00101":"ecdd1438-6c81-4b0f-84c6-e87f8ac00301");
        expect(ids.every(id=>pacote.some((u:any)=>u.id===id))).toBe(true);
      }
      contraprovas.push({turno,mensagem:r.mensagem,skills:r.decisao.skills,selecionadas:selecionadas.map(b=>{
        const original=acervo.find((x:any)=>x.id===b.id);
        return {id:b.id,titulo:b.titulo,peso:original.peso_relevancia,aderencia:pontuarItem(original,termosDoRelato(r.mensagem))};
      }),
        poucoPertinente:indevida,criterio:"Cena não relata hostilidade verbal/transição; inclusão não prova necessidade temática nem uso correto.",
        corrigido:!ids.includes(indevida),tipo:"regressão de seleção neste corpus, sem prova operacional"});
    });
  }
});
