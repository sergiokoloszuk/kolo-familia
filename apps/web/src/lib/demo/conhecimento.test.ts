import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { esquecerCacheDeDocumentos } from "@/lib/ayla/documentos";
import { REGRA_CRENCAS, comRegraCrencas, nucleoConducao } from "@/lib/conducao/diretrizes";
import { assemblePrompt } from "@/lib/ia/prompt";
import type { ContextoSkillResposta } from "@/lib/ia/context";
import type { EntradaConversacional } from "@/lib/ia/provider";
import { simularNoAdmin, conversar, idadeInformadaNaDemo, TEMAS_TRANSVERSAIS_DEMO } from "./servico";
import { hash } from "./regras";

vi.mock("@/lib/log",()=>({logEvent:async()=>{},logServerError:async()=>{}}));
vi.mock("@/lib/ia/anthropic",()=>({MODELS:{principal:"falso",leve:"falso"},getAnthropicClient:()=>{throw Error("CLASSIFICADOR_LLM_PROIBIDO");}}));

/** Contraste de consulta: o duplo geral ignora .or; este o implementa para cs. */
class BancoDemo {
  private base = new BancoMemoria();
  get tabelas() { return this.base.tabelas; }
  get escritas() { return this.base.escritas; }
  semear(tabela: string, linhas: Parameters<BancoMemoria["semear"]>[1]) { this.base.semear(tabela, linhas); }
  consultasOr: string[]=[];
  tabelasConsultadas: string[]=[];
  tabelaComFalha: string|null=null;
  cliente(): SupabaseClient {
    const base=this.base.cliente() as SupabaseClient,from=base.from.bind(base);
    return Object.assign(base,{from:(t:string)=>{
      this.tabelasConsultadas.push(t);
      if(t===this.tabelaComFalha)throw Error("FALHA_FICTICIA_CONSULTA");
      const q=from(t);
      if(t==="boas_praticas")Object.assign(q,{or:(expr:string)=>{
        this.consultasOr.push(expr);
        const filtros=[...expr.matchAll(/(skills_relacionadas|tags)\.cs\.(\[[^\]]+\])/g)].map(m=>({campo:m[1],valores:JSON.parse(m[2]) as string[]}));
        const ids=(this.tabelas.get(t)??[]).filter(row=>filtros.some(f=>Array.isArray(row[f.campo])&&f.valores.every(v=>(row[f.campo] as string[]).includes(v)))).map(row=>row.id);
        (q as unknown as {in:(campo:string,values:unknown[])=>unknown}).in("id",ids);
        return q;
      }});
      return q;
    }}) as SupabaseClient;
  }
}
const skill=(name:string,keywords:string[]=[])=>({id:`qa-skill-${name}`,name,display_name:`QA ${name}`,objective:"Fixture",tone:"Fixture",scope:"Fixture",limits:"Fixture",kolo_vivo_fields:[],knowledge_tags:[],routing_keywords:keywords,routing_priority:1,fallback_questions:[],ativo:true});
const bp=(id:string,skill:string,extra:Record<string,unknown>={})=>({id,titulo:"Apoiar a comunicação quando o pedido não foi entendido",status:"ativo",skills_relacionadas:[skill],tags:[],peso_relevancia:1,faixa_etaria_min:3,faixa_etaria_max:10,versao_conversa:"Há diferentes formas de mostrar um pedido.",quando_usar:"Quando a comunicação do pedido está difícil",erros_comuns:[],passos_praticos:["Estratégia fictícia"],atividades_praticas:["Jogo fictício das duas escolhas"],crencas_adulto:"Se eu atender ao gesto, ele não vai falar",...extra});
function banco(){
  const db=new BancoDemo();
  db.semear("ayla_documentos",[{chave:"core",versao:1,status:"ativo",conteudo:"CORE FICTÍCIO"},{chave:"demonstracao",versao:1,status:"ativo",conteudo:"CONDUÇÃO FICTÍCIA"}]);
  db.semear("specialist_prompt_templates",[skill("comunicacao",["aponta","pedido"]),skill("emocional",["frustra"]),skill("rotina",["transição"]),skill("sensorial",["sons"]),skill("motor",["escada"])]);
  return db;
}
function deps(db:BancoDemo){
  const prompts:EntradaConversacional[]=[];
  const gerar=vi.fn(async(p:EntradaConversacional)=>{prompts.push(p);return{texto:"Resposta fictícia estipulada; não demonstra qualidade de voz.",provider:"openai" as const,model:"modelo-falso",tokensIn:0,tokensOut:0,cacheRead:0,cacheWrite:0,ms:0,motivoDeParada:"stop"};});
  return{admin:db.cliente(),enviarWhatsApp:vi.fn(async()=>{throw Error("ENVIO_PROIBIDO");}),gerar,prompts};
}
beforeEach(()=>{esquecerCacheDeDocumentos();vi.stubGlobal("fetch",vi.fn(()=>{throw Error("REDE_PROIBIDA");}));});

describe("demo consulta o recuperador existente, sem modelo real",()=>{
  it("identidade das skills vem do catálogo roteado, sem segunda consulta ou catálogo fixo",async()=>{
    const db=banco();
    const com=db.tabelas.get("specialist_prompt_templates")!.find(s=>s.name==="comunicacao")!;
    com.objective="OBJETIVO-COM-REAL-DA-FIXTURE";com.scope="ESCOPO-COM-REAL-DA-FIXTURE";com.limits="LIMITE-COM-REAL-DA-FIXTURE";
    const motor=db.tabelas.get("specialist_prompt_templates")!.find(s=>s.name==="motor")!;motor.objective="OBJETIVO-MOTOR-NAO-ROTEADO";
    db.semear("boas_praticas",[bp("qa-bp-comunicacao","comunicacao")]);const d=deps(db);
    const r=await simularNoAdmin(d,{historico:[],texto:"Meu filho tem 4 anos e aponta para mostrar o pedido."});
    expect(r.ok).toBe(true);if(!r.ok)throw Error(r.motivo);
    expect(d.prompts[0].system).toContain("OBJETIVO-COM-REAL-DA-FIXTURE");
    expect(d.prompts[0].system).toContain("ESCOPO-COM-REAL-DA-FIXTURE");
    expect(d.prompts[0].system).toContain("LIMITE-COM-REAL-DA-FIXTURE");
    expect(d.prompts[0].system).not.toContain("OBJETIVO-MOTOR-NAO-ROTEADO");
    expect(db.tabelasConsultadas.filter(t=>t==="specialist_prompt_templates")).toHaveLength(1);
    expect(r.conhecimento.skills).toEqual(["comunicacao"]);
    expect(r.conhecimento.enviados).toEqual(["qa-bp-comunicacao"]);
    expect(d.gerar).toHaveBeenCalledTimes(1);
  });
  it("crença e brincadeira chegam ao contexto e o rastro separa recuperado/enviado",async()=>{
    const db=banco();db.semear("boas_praticas",[bp("qa-bp-comunicacao","comunicacao"),bp("qa-bp-outra-skill","motor",{peso_relevancia:999}),bp("qa-bp-rascunho","comunicacao",{status:"rascunho"}),bp("qa-bp-adulto","comunicacao",{faixa_etaria_min:18})]);
    const d=deps(db);const r=await simularNoAdmin(d,{historico:[],texto:"Meu filho tem 4 anos e aponta quando não entendo o pedido.",usarRascunho:false});
    expect(r.ok).toBe(true);if(!r.ok)throw Error(r.motivo);
    expect(d.gerar).toHaveBeenCalledTimes(1);expect(d.enviarWhatsApp).not.toHaveBeenCalled();
    expect(d.prompts[0].system).toContain(REGRA_CRENCAS);
    expect(d.prompts[0].system).toContain("CRENÇA A DESFAZER: Se eu atender ao gesto, ele não vai falar");
    expect(d.prompts[0].system).toContain("ATIVIDADES: Jogo fictício das duas escolhas");
    expect(r.conhecimento.recuperados).toEqual(["qa-bp-comunicacao"]);expect(r.conhecimento.enviados).toEqual(["qa-bp-comunicacao"]);
    expect(r.conhecimento.idade).toBe(4);expect(db.escritas).toHaveLength(0);
  });
  it("o serviço da rota pública também envia crença e brincadeira, sem expor rastro à família",async()=>{
    const db=banco();db.semear("boas_praticas",[bp("qa-bp-comunicacao","comunicacao")]);
    const agora=Date.parse("2026-11-28T12:00:00-03:00"),token="qa-token-ficticio-somente-em-memoria";
    db.semear("demonstracoes_ayla",[{id:"qa-demo",nome:"Responsável fictícia",token_hash:hash(token),verificado_em:new Date(agora).toISOString(),expira_em:new Date(agora+120000).toISOString(),encerrada_em:null,turnos:0}]);
    const d=deps(db);const r=await conversar({...d,agora:()=>agora},{token,texto:"Meu filho tem 4 anos e aponta para mostrar o pedido."});
    expect(r.ok).toBe(true);expect(d.gerar).toHaveBeenCalledTimes(1);
    expect(d.prompts[0].system).toContain("CRENÇA A DESFAZER: Se eu atender ao gesto, ele não vai falar");
    expect(d.prompts[0].system).toContain("ATIVIDADES: Jogo fictício das duas escolhas");
    expect(r).not.toHaveProperty("conhecimento");expect(d.enviarWhatsApp).not.toHaveBeenCalled();
    expect(db.tabelas.get("demonstracao_mensagens")).toHaveLength(2);
  });
  it("irmãos permanecem como contexto sem atribuir uma idade à criança errada",async()=>{
    const db=banco();const d=deps(db);
    const texto="Meu filho tem 4 anos e a irmã tem 8 anos. Eles gostam de brincar juntos.";
    const r=await simularNoAdmin(d,{historico:[],texto,usarRascunho:false});
    expect(r.ok).toBe(true);if(!r.ok)throw Error(r.motivo);
    expect(r.conhecimento.idade).toBeNull();expect(d.prompts[0].messages.at(-1)?.content).toBe(texto);
    expect(db.escritas).toHaveLength(0);
  });
  it("sem skill clara consulta os quatro temas transversais ativos, sem fallback por prioridade",async()=>{
    const db=banco();db.semear("boas_praticas",[bp("qa-bp-transversal","comunicacao"),bp("qa-bp-motor","motor",{peso_relevancia:999})]);
    const d=deps(db);const r=await simularNoAdmin(d,{historico:[],texto:"Preciso de ajuda para o dia a dia.",usarRascunho:false});
    expect(r.ok).toBe(true);if(!r.ok)throw Error(r.motivo);
    expect(r.conhecimento.skills).toEqual([...TEMAS_TRANSVERSAIS_DEMO]);
    expect(db.consultasOr.join(" ")).toContain('skills_relacionadas.cs.["sensorial"]');
    expect(r.conhecimento.enviados).toEqual(["qa-bp-transversal"]);expect(d.gerar).toHaveBeenCalledTimes(1);
  });
  it("skill transversal desligada não volta pelo fallback",async()=>{
    const db=banco();const s=db.tabelas.get("specialist_prompt_templates")!.find(s=>s.name==="sensorial")!;s.ativo=false;
    db.semear("boas_praticas",[bp("qa-bp-desligada","sensorial")]);const d=deps(db);
    const r=await simularNoAdmin(d,{historico:[],texto:"Preciso de ajuda.",usarRascunho:false});
    expect(r.ok).toBe(true);if(!r.ok)throw Error(r.motivo);
    expect(r.conhecimento.skills).not.toContain("sensorial");expect(r.conhecimento.enviados).toEqual([]);
  });
  it("cansaço mantém conhecimento para compreender, retira tarefas e não reabre por agradecimento",async()=>{
    const db=banco();db.semear("boas_praticas",[bp("qa-bp-comunicacao","comunicacao")]);const d=deps(db);
    const r=await simularNoAdmin(d,{historico:[{papel:"pessoa",texto:"Não tenho energia."},{papel:"ayla",texto:"Tudo bem, vamos compreender."}],texto:"Obrigada. Quero entender o pedido.",usarRascunho:false});
    expect(r.ok).toBe(true);expect(d.prompts[0].system).toContain("# RESTRIÇÃO ATUAL DE EXIGÊNCIA");
    expect(d.prompts[0].system).toContain("CRENÇA A DESFAZER:");
    expect(d.prompts[0].system).not.toContain("ATIVIDADES: Jogo fictício");expect(d.prompts[0].system).not.toContain("DÁ PRA FAZER: Estratégia fictícia");
  });
  it("fala da Ayla não vira dado de idade nem reabertura da pessoa",async()=>{
    const db=banco();const d=deps(db);await simularNoAdmin(d,{historico:[{papel:"pessoa",texto:"Não tenho energia."},{papel:"ayla",texto:"Meu filho tem 4 anos. Tenho energia."}],texto:"Obrigada.",usarRascunho:false});
    expect(d.prompts[0].system).toContain("# RESTRIÇÃO ATUAL DE EXIGÊNCIA");
    expect(idadeInformadaNaDemo(["Obrigada."])).toBeNull();
  });
  it.each(["Agora ele desmaiou","Ele não respira","Meu filho está roxo"])("risco atual %s não consulta BP nem modelo",async texto=>{
    const db=banco();db.tabelaComFalha="specialist_prompt_templates";const d=deps(db);const r=await simularNoAdmin(d,{historico:[],texto,usarRascunho:false});
    expect(r.ok).toBe(true);if(!r.ok)throw Error(r.motivo);
    expect(r.resposta).toBe("Ligue 192 (SAMU) agora.");expect(r.conhecimento.enviados).toEqual([]);expect(d.gerar).not.toHaveBeenCalled();
  });
  it("padrão geral não vira encaminhamento automático",async()=>{
    const db=banco();const d=deps(db);const r=await simularNoAdmin(d,{historico:[],texto:"Quando se frustra, chora e bate a cabeça. Quero melhorar a rotina.",usarRascunho:false});
    expect(r.ok).toBe(true);expect(d.gerar).toHaveBeenCalledTimes(1);
  });
  it("o contexto normal preserva risco atual, sem regra ampla de encaminhamento",async()=>{
    const db=banco();const d=deps(db);
    await simularNoAdmin(d,{historico:[],texto:"Às vezes ele se morde quando se frustra.",usarRascunho:false});
    expect(d.prompts[0].system).toContain("Padrão geral ou relato passado não é emergência");
    expect(d.prompts[0].system).toContain("Não dê primeiros socorros");
    expect(d.prompts[0].system).not.toContain("Polícia 190");
  });
  it.each([["Meu filho tem 4 anos",4],["Minha filha tem aproximadamente 4 anos",null],["Meu filho tem quase 5 anos",null],["Meu filho tem 4 anos e a irmã tem 8 anos",null],["Tenho 35 anos",null]] as const)("idade de %s resulta %s",(texto,idade)=>expect(idadeInformadaNaDemo([texto])).toBe(idade));
  it.each(["boas_praticas","specialist_prompt_templates"])("erro em %s é rastreado e não inventa fonte",async tabela=>{
    const db=banco();db.tabelaComFalha=tabela;const d=deps(db);const r=await simularNoAdmin(d,{historico:[],texto:"Quero ajuda para o pedido.",usarRascunho:false});
    expect(r.ok).toBe(true);if(!r.ok)throw Error(r.motivo);
    expect(r.conhecimento.motivoVazio).toBe(tabela==="boas_praticas"?"erro_na_consulta":"catalogo_indisponivel");expect(r.conhecimento.enviados).toEqual([]);
    expect(d.prompts[0].system).not.toContain("<repertorio_kolo>");
  });
  it("a regra da demo é idêntica à Web, ao núcleo Legacy e ao complemento oficial",()=>{
    const db=banco();expect(db.escritas).toHaveLength(0);
    const ctx={cuidador:null,membroFoco:null,membros:[],familia:{},diariosRecentes:[],ultimoCheckin:null,perfilConsultavel:null,base2:[],boasPraticas:[],historico:[]} as unknown as ContextoSkillResposta;
    expect(assemblePrompt({skills:[],ctx,userInput:"Quero compreender",modo:{kind:"conversa"}}).system[0].text).toContain(REGRA_CRENCAS);
    expect(nucleoConducao()).toContain(REGRA_CRENCAS);expect(comRegraCrencas("CORE QA")).toContain(REGRA_CRENCAS);
  });
});
