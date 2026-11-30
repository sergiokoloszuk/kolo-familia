// Diagnóstico, sem correção: respostas de extrator controladas, funções/aplicador reais.
import { describe,expect,it,beforeEach,afterEach,afterAll,vi } from "vitest";
import { readFileSync,writeFileSync,mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
const modelo=vi.hoisted(()=>({resposta:{} as any,pedidos:[] as any[]}));
vi.mock("@/lib/ia/anthropic",()=>({MODELS:{principal:"extrator-controlado"},getAnthropicClient:()=>({messages:{stream:(p:any)=>{
  modelo.pedidos.push(p);return {finalMessage:async()=>({content:[{type:"text",text:JSON.stringify(modelo.resposta)}],usage:{input_tokens:1,output_tokens:1}})};
}}})}));
vi.mock("@/lib/billing/logar",()=>({logarUsoApi:async()=>{}}));
vi.mock("@/lib/log",()=>({logEvent:async()=>{}}));
const {extrairAtualizacoes}=await import("../../../apps/web/src/lib/conhecimento/extrair");
const {aplicarItensNoMembro}=await import("../../../apps/web/src/lib/kolo-vivo/incorporar");
const {classeDoFato}=await import("../../../apps/web/src/lib/conhecimento/fato");
const {classificarInteresses}=await import("../../../apps/web/src/lib/ayla/memoria-temporal");
const {montarContextoBase}=await import("../../../apps/web/src/lib/ayla/experimental-contexto");
const {blocoDeTransicoes}=await import("../../../apps/web/src/lib/ayla/rotina-guiada");
const {classificarFeedbackRotina}=await import("../../../apps/web/src/lib/ayla/rotina-feedback");
const {montarMundo}=await import("../../../apps/web/src/lib/ayla/__harness/cenario");
const AGORA=new Date("2026-11-23T14:00:00Z");
const provas:any[]=[];
beforeEach(()=>{modelo.pedidos.length=0;vi.stubGlobal("fetch",async()=>{throw new Error("Rede proibida no diagnóstico G02");});});
afterEach(()=>{vi.unstubAllGlobals();});
afterAll(()=>{
  const raiz=fileURLToPath(new URL("../../../",import.meta.url));
  const arquivos=["apps/web/src/lib/conhecimento/extrair.ts","apps/web/src/lib/conhecimento/fato.ts","apps/web/src/lib/kolo-vivo/incorporar.ts","apps/web/src/lib/ayla/memoria-temporal.ts","apps/web/src/lib/ayla/experimental-contexto.ts","apps/web/src/lib/ayla/rotina-guiada.ts","apps/web/src/lib/ayla/rotina-feedback.ts"];
  const hash=(b:any)=>createHash("sha256").update(b).digest("hex");
  const sha=execFileSync("git",["rev-parse","HEAD"],{cwd:raiz,encoding:"utf8"}).trim();
  const fontes=arquivos.map(path=>{const local=hash(readFileSync(raiz+path));const head=hash(execFileSync("git",["show",`${sha}:${path}`],{cwd:raiz}));return {path,localSha256:local,headSha256:head,igualAoHead:local===head};});
  const out=raiz+"outputs/g02-estados-20261123/";mkdirSync(out,{recursive:true});
  writeFileSync(out+"diagnostico.json",JSON.stringify({criadoEm:new Date().toISOString(),ambiente:"local, dados fictícios, extrator controlado, zero rede/produção",sha,
    limite:"Testes afirmam reproduções e controles, não aprovam G02 nem avaliam o acerto semântico de modelo real.",fontes,provas},null,2));
});
async function extrair(fala:string,op:{inferido?:boolean;citacao?:string|null;texto?:string;modo?:"estrito"|"compativel"}={}){
  modelo.resposta={kolo_vivo:[{camada:"camada1",campo:"gostos",subcampo:"hiperfocos",texto:op.texto??"dinossauros",operacao:"adicionar",citacao:op.citacao===undefined?fala:op.citacao,inferido:op.inferido??false}],conquista:null,desafio:null};
  return extrairAtualizacoes({transcript:`Mãe: ${fala}`,entradaNormalizada:fala,koloVivoResumo:"",membro:{nome:"Mila",idade:4,perfil:"TEA"},via:"whatsapp_texto",em:AGORA.toISOString(),modo:op.modo??"estrito"});
}
async function salvar(proposta:any){
  const m=montarMundo({criancas:[{nome:"Mila",nascimento:"2022-06-10",genero:"feminino"}]});
  const n=await aplicarItensNoMembro(m.db.cliente(),m.familyId,m.membros.Mila,proposta.koloVivo);
  const pv=m.db.linhas("perfil_vivo_membro").find((p:any)=>p.membro_atipico_id===m.membros.Mila) as any;
  const contexto=montarContextoBase({nomeResponsavel:"Ana",membro:{nome:"Mila",data_nascimento:"2022-06-10",diagnosticos_formais:[],genero:"feminino"},perfilVivo:pv,skills:["gostos"]});
  return {n,perfil:pv,contexto:contexto.bloco};
}

describe("G02 diagnóstico dos estados da informação",()=>{
  it("controle: relato explícito ancorado ganha procedência familia no contrato canônico",async()=>{
    const p=await extrair("Agora ela gosta de dinossauros.");
    expect(p.fatos).toHaveLength(1);expect(p.fatos[0].procedencia.por).toBe("familia");expect(classeDoFato(p.fatos[0])).toBe("relato");
    provas.push({caso:"relato_confirmado_no_contrato",fato:p.fatos[0]});
  });
  it("leitura ancorada perde rótulos ao cruzar formato legado, gravação e contexto",async()=>{
    const p=await extrair("Talvez agora ela goste de dinossauros; ainda não tenho certeza.",{inferido:true});
    expect(p.fatos).toHaveLength(1);expect(p.fatos[0].procedencia.por).toBe("ayla");expect(classeDoFato(p.fatos[0])).toBe("leitura");
    expect(p.koloVivo[0]).not.toHaveProperty("procedencia");expect(p.koloVivo[0]).not.toHaveProperty("inferido");expect(p.koloVivo[0]).not.toHaveProperty("citacao");
    const s=await salvar(p);expect(s.n).toBe(1);expect(s.perfil.categorias_extras.gostos.texto).toContain("dinossauros");
    expect(s.perfil.categorias_extras.gostos).not.toHaveProperty("procedencia");expect(s.contexto).toContain("dinossauros");
    expect(s.contexto).not.toMatch(/hipótese|inferido|ainda não tenho certeza|talvez/i);
    provas.push({caso:"leitura_achatada",canonica:p.fatos[0],legado:p.koloVivo[0],gravado:s.perfil.categorias_extras.gostos,contexto:s.contexto,
      diagnostico:"Origem e incerteza existem antes da conversão, mas não sobrevivem ao contrato legado/aplicador/contexto. Modelo foi controlado, não prova incidência."});
  });
  it("citação ancorada não valida certeza: proposta semanticamente indevida pode passar pela guarda",async()=>{
    const fala="Talvez goste de dinossauros, ainda não sei.";
    const p=await extrair(fala,{inferido:false});expect(p.fatos).toHaveLength(1);expect(p.fatos[0].procedencia.por).toBe("familia");
    provas.push({caso:"ancora_nao_e_certeza",fala,propostaControlada:p.fatos[0],diagnostico:"A guarda valida presença da citação; não prova equivalência semântica nem que a família confirmou o interesse."});
  });
  it("controle: inferência sem âncora fica fora da escrita",async()=>{
    const p=await extrair("Ela brincou hoje.",{inferido:true,citacao:null,modo:"compativel"});expect(p.koloVivo).toEqual([]);expect(p.fatos).toEqual([]);
    provas.push({caso:"inferencia_sem_ancora_fora",fatos:p.fatos,koloVivo:p.koloVivo});
  });
  it("controle: citação somente do histórico não autoriza novo fato estrito",async()=>{
    const p=await extrair("Hoje só quero conversar.",{citacao:"Ela gosta de dinossauros"});expect(p.fatos).toEqual([]);expect(p.rejeitados[0]?.motivo).toBe("citacao_nao_comprovada");
    provas.push({caso:"historia_nao_vira_fato_atual",rejeitados:p.rejeitados});
  });
  it("menção hipotética recente promove interesse antigo por correspondência lexical",()=>{
    const fala="Talvez ela goste de dinossauros; ainda não sei.";
    const r=classificarInteresses({interesses:["dinossauros"],mencoes:[{texto:fala,created_at:AGORA.toISOString(),membro_atipico_id:"mila"}],membroId:"mila",perfilCriadoEm:"2026-01-01T00:00:00Z",agora:AGORA});
    expect(r.recentes).toContain("dinossauros");provas.push({caso:"mencao_hipotetica_promove",fala,resultado:r,diagnostico:"Menção recente não prova preferência atual/confirmada."});
  });
  it("controle: preferência antiga sem confirmação não é atual",()=>{
    const r=classificarInteresses({interesses:["dinossauros"],mencoes:[],membroId:"mila",perfilCriadoEm:"2026-01-01T00:00:00Z",agora:AGORA});
    expect(r.recentes).toEqual([]);expect(r.semConfirmacao).toContain("dinossauros");provas.push({caso:"antigo_sem_mencao_nao_promove",resultado:r});
  });
  it("funcionou desconhecido entra sob cabeçalho de estratégia que já ajudou",()=>{
    const t={momento:"terminar a brincadeira",estrategia:"usar cartões",funcionou:null,merece_plano:false,tipo:"episodio",atualizado_em:AGORA.toISOString()};
    const bloco=blocoDeTransicoes([t] as never,AGORA);expect(bloco).toContain("ESTRATÉGIAS QUE JÁ AJUDARAM");expect(bloco).toContain("usar cartões");
    provas.push({caso:"estrategia_sem_resultado_rotulada_ajudou",entrada:t,bloco,diagnostico:"O estado null não comprova tentativa nem resultado positivo."});
  });
  it("controle parcial: fracasso explícito conserva a marca de tentativa sem êxito",()=>{
    const t={momento:"terminar a brincadeira",estrategia:"usar cartões",funcionou:false,merece_plano:false,tipo:"episodio",atualizado_em:AGORA.toISOString()};
    const bloco=blocoDeTransicoes([t] as never,AGORA);expect(bloco).toContain("já foi tentada e não funcionou");
    provas.push({caso:"resultado_negativo_marcado",entrada:t,bloco,limite:"Cabeçalho geral ainda diz já ajudaram, apesar do item negativo."});
  });
  it("feedback confunde fala atribuída à Ayla com experiência da família",()=>{
    const fala="Você falou que ajudou, mas eu ainda não testei os cartões.";
    const r=classificarFeedbackRotina(fala);expect(r?.resultado).toBe("funcionou");
    provas.push({caso:"fala_da_ayla_vira_resultado",fala,resultado:r,diagnostico:"Classificador lexical marca funcionou apesar de a família afirmar não ter testado. Não foi exercitado transporte/orquestração nesse caso."});
  });
  it("estado nao_testou declarado no tipo não é emitido para negativa explícita",()=>{
    const fala="Ainda não testei os cartões.";
    const r=classificarFeedbackRotina(fala);expect(r).toBeNull();
    provas.push({caso:"nao_testou_nao_reconhecido",fala,resultado:r,diagnostico:"Falta reconhecimento explícito nesse classificador; null evita um resultado positivo, mas não registra nao_testou por essa função."});
  });
});
