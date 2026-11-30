// Reproduções das actions reais Web, sem alterar seu código. Auth/modelo/banco controlados.
import {beforeEach,afterEach,afterAll,describe,it,expect,vi} from "vitest";
import {readFileSync,writeFileSync,mkdirSync,existsSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {BancoMemoria} from "../../../apps/web/src/lib/ayla/__harness/banco-memoria";
const estado=vi.hoisted(()=>({client:null as any,resposta:{} as any,pedidos:[] as any[],itensDoAplicador:[] as any[]}));
vi.mock("next/cache",()=>({revalidatePath:()=>{}}));
// Agenda ignorada: diagnostica a action síncrona, sem executar o extrator bônus.
vi.mock("next/server",()=>({after:()=>{}}));
vi.mock("@/lib/supabase/server",()=>({createClient:async()=>estado.client,createServiceRoleClient:()=>estado.client}));
vi.mock("@/lib/auth/current-family",()=>({resolveFamily:async()=>({data:{id:"22222222-2222-4222-8222-222222222222"},error:null})}));
vi.mock("@/lib/auth/require-active-write",()=>({requireActiveWrite:async()=>{}}));
vi.mock("@/lib/ia/plano",()=>({gerarSecoesPlanoMultiCall:async()=>{throw new Error("Geração não permitida");},PlanoIncompletoError:class extends Error{}}));
vi.mock("@/lib/ia/anthropic",()=>({MODELS:{principal:"extrator-controlado"},getAnthropicClient:()=>({messages:{stream:(p:any)=>{
  estado.pedidos.push(p);return {finalMessage:async()=>({content:[{type:"text",text:JSON.stringify(estado.resposta)}],usage:{input_tokens:1,output_tokens:1}})};
}}})}));
vi.mock("@/lib/billing/logar",()=>({logarUsoApi:async()=>{}}));
vi.mock("@/lib/log",()=>({logEvent:async()=>{}}));
vi.mock("@/lib/kolo-vivo/incorporar",async(original)=>{
  const real=await original<any>();return {...real,aplicarTextoCampo:(campo:string,prev:string,item:any)=>{estado.itensDoAplicador.push(structuredClone(item));return real.aplicarTextoCampo(campo,prev,item);}};
});
const {proporAtualizacao,confirmarAtualizacao}=await import("../../../apps/web/src/app/(app)/conversar/actions");
const {extrairAtualizacoes}=await import("../../../apps/web/src/lib/conhecimento/extrair");
const FAM="22222222-2222-4222-8222-222222222222",MEMBRO="33333333-3333-4333-8333-333333333333",CONVERSA="11111111-1111-4111-8111-111111111111";
const provas:any[]=[];
beforeEach(()=>{estado.pedidos.length=0;estado.itensDoAplicador.length=0;vi.stubGlobal("fetch",async()=>{throw new Error("Rede proibida no diagnóstico C2");});});
afterEach(()=>vi.unstubAllGlobals());
function mundo(){
  const b=new BancoMemoria();estado.client={from:(t:string)=>b.from(t),auth:{getUser:async()=>({data:{user:{id:"usuario-ficticio"}},error:null})}};
  b.semear("conversas",[{id:CONVERSA,family_account_id:FAM,membro_atipico_id:MEMBRO,membros_atipicos:{nome:"Mila",data_nascimento:"2022-06-10",perfil:"TEA"}}]);
  b.semear("perfil_vivo_membro",[{membro_atipico_id:MEMBRO,family_account_id:FAM,como_e:{texto:"Gosta de trens"},sensorial:{texto:"Recusa abraços quando cansada"},categorias_extras:{comunicacao:{texto:"Usa palavras soltas"}}}]);
  return b;
}
function proposta(){estado.resposta={kolo_vivo:[{camada:"camada1",campo:"gostos",subcampo:"hiperfocos",texto:"dinossauros",operacao:"adicionar",citacao:"Ela gosta de dinossauros",inferido:false}],conquista:null,desafio:null};}
function item(){return {camada:"camada1" as const,campo:"gostos",subcampo:"hiperfocos",texto:"dinossauros",operacao:"adicionar" as const};}
afterAll(()=>{
  const raiz=fileURLToPath(new URL("../../../",import.meta.url)),sha=execFileSync("git",["rev-parse","HEAD"],{cwd:raiz,encoding:"utf8"}).trim();
  const paths=["apps/web/src/app/(app)/conversar/actions.ts","apps/web/src/lib/conhecimento/extrair.ts","apps/web/src/lib/conhecimento/fato.ts"];
  const hash=(b:any)=>createHash("sha256").update(b).digest("hex");
  const fontes=paths.map(path=>{const atual=hash(readFileSync(raiz+path)),head=hash(execFileSync("git",["show",`${sha}:${path}`],{cwd:raiz}));return {path,sha256:atual,igualAoHead:atual===head};});
  const out=raiz+"outputs/g02-c2-20261123/";mkdirSync(out,{recursive:true});
  // Nunca substituir o antes congelado. Nova execução grava outro artefato.
  const destino=existsSync(out+"baseline.json")?"reexecucao.json":"baseline.json";
  writeFileSync(out+destino,JSON.stringify({criadoEm:new Date().toISOString(),sha,fontes,ambiente:"actions/funções reais; auth/modelo/banco controlados; sem rede/env/produção",limite:"Modelo controlado demonstra resistência da fronteira, não incidência nem desempenho semântico de modelo real. Testes verdes confirmam os contraexemplos, não aprovam C2.",provas},null,2));
});
describe("C2 baseline seguro das fronteiras Web",()=>{
  it("transcrição com fala da Kolo permite que proposta controlada se ancore nela como fonte família",async()=>{
    const b=mundo();b.semear("mensagens_skill",[{conversa_id:CONVERSA,papel:"user",conteudo:"Estou cansada hoje."},{conversa_id:CONVERSA,papel:"assistant",conteudo:"Exemplo: Ela gosta de dinossauros"}]);proposta();
    const r=await proporAtualizacao({conversaId:CONVERSA});expect(r.ok).toBe(true);if(!r.ok)throw new Error(r.error);
    expect(r.proposta.fatos).toHaveLength(1);expect(r.proposta.fatos[0].procedencia.por).toBe("familia");
    expect(r.proposta.fatos[0].citacao).toBe("Ela gosta de dinossauros");
    provas.push({caso:"citacao_da_kolo_aceita_como_familia",fato:r.proposta.fatos[0],fonteReal:"frase fornecida apenas pela Kolo no cenário fictício",limite:"Saída do extrator foi controlada; a guarda não rejeitou a origem semântica errada."});
  });
  it("controle: mesma proposta com entrada estrita só da família é rejeitada",async()=>{
    proposta();const r=await extrairAtualizacoes({transcript:"Responsável: Estou cansada hoje.",contextoRecente:"Kolo: Exemplo: Ela gosta de dinossauros",entradaNormalizada:"Estou cansada hoje.",modo:"estrito",via:"web_conversa",koloVivoResumo:"",membro:{nome:"Mila",idade:4,perfil:"TEA"}});
    expect(r.fatos).toEqual([]);expect(r.rejeitados[0]?.motivo).toBe("citacao_nao_comprovada");provas.push({caso:"entrada_estrita_rejeita_citacao_da_kolo",rejeitados:r.rejeitados});
  });
  it("schema da confirmação remove metadados antes do helper real de aplicação",async()=>{
    const b=mundo();const entrada={...item(),inferido:true,citacao:"Talvez dinossauros",procedencia:{por:"ayla",via:"web_conversa",em:new Date().toISOString()}};
    const r=await confirmarAtualizacao({conversaId:CONVERSA,koloVivo:[entrada],conquista:null,desafio:null});expect(r.ok).toBe(true);
    expect(estado.itensDoAplicador[0]).not.toHaveProperty("inferido");expect(estado.itensDoAplicador[0]).not.toHaveProperty("procedencia");
    const pv=b.linhas("perfil_vivo_membro")[0] as any;expect(pv.categorias_extras.gostos.texto).toContain("dinossauros");
    provas.push({caso:"confirmacao_descarta_metadata",entrada,itemRecebidoPeloHelper:estado.itensDoAplicador[0],gravado:pv.categorias_extras.gostos});
  });
  it("falha de leitura da confirmação Web permite sobrescrever dados anteriores",async()=>{
    const b=mundo(),antes=structuredClone(b.linhas("perfil_vivo_membro")[0]);
    estado.client.from=(t:string)=>{const q=b.from(t);if(t === "perfil_vivo_membro")q.maybeSingle=(()=>Promise.resolve({data:null,error:{message:"leitura indisponível no teste"}})) as typeof q.maybeSingle;return q;};
    const r=await confirmarAtualizacao({conversaId:CONVERSA,koloVivo:[item()],conquista:null,desafio:null});expect(r.ok).toBe(true);
    const depois=b.linhas("perfil_vivo_membro")[0] as any;expect(depois.sensorial).toEqual({});expect(depois.categorias_extras.comunicacao).toBeUndefined();
    provas.push({caso:"leitura_falha_sobrescreve_na_action_web",antes,depois,retorno:r});
  });
  it("controle: leitura disponível preserva os campos não tocados",async()=>{
    const b=mundo();const r=await confirmarAtualizacao({conversaId:CONVERSA,koloVivo:[item()],conquista:null,desafio:null});expect(r.ok).toBe(true);
    const pv=b.linhas("perfil_vivo_membro")[0] as any;expect(pv.sensorial.texto).toBe("Recusa abraços quando cansada");expect(pv.categorias_extras.comunicacao.texto).toBe("Usa palavras soltas");
    provas.push({caso:"leitura_disponivel_preserva_campos",sensorial:pv.sensorial,comunicacao:pv.categorias_extras.comunicacao});
  });
  it("corte dos primeiros 8000 caracteres exclui uma novidade no fim de conversa longa",async()=>{
    const b=mundo();b.semear("mensagens_skill",[{conversa_id:CONVERSA,papel:"user",conteudo:"contexto antigo ".repeat(600)},{conversa_id:CONVERSA,papel:"user",conteudo:"NOVIDADE_NO_FIM: agora gosta de trens."}]);estado.resposta={kolo_vivo:[],conquista:null,desafio:null};
    const r=await proporAtualizacao({conversaId:CONVERSA});expect(r.ok).toBe(true);const texto=estado.pedidos[0].messages[0].content;
    expect(texto).not.toContain("NOVIDADE_NO_FIM");provas.push({caso:"janela_inicial_exclui_novidade",marcadorChegouAoExtrator:texto.includes("NOVIDADE_NO_FIM"),charsPedido:texto.length});
  });
});
