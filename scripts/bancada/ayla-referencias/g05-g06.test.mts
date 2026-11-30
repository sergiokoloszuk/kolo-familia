// Somente diagnóstico dos componentes existentes; não implementa os combinados propostos.
import { describe,it,expect,vi,beforeEach,afterEach,afterAll } from "vitest";
import { readFileSync,writeFileSync,mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { BancoMemoria } from "../../../apps/web/src/lib/ayla/__harness/banco-memoria";
const FAM="22222222-2222-4222-8222-222222222222", MEMBRO="33333333-3333-4333-8333-333333333333", PLANO="11111111-1111-4111-8111-111111111111";
const runtime=vi.hoisted(()=>({client:null as any}));
vi.mock("next/cache",()=>({revalidatePath:()=>{}}));
vi.mock("next/server",()=>({after:()=>{throw new Error("Geração não permitida neste diagnóstico");}}));
vi.mock("@/lib/supabase/server",()=>({createClient:async()=>runtime.client,createServiceRoleClient:()=>runtime.client}));
vi.mock("@/lib/auth/current-family",()=>({resolveFamily:async()=>({data:{id:"22222222-2222-4222-8222-222222222222"},error:null})}));
vi.mock("@/lib/auth/require-user",()=>({requireUser:async()=>({user:{id:"usuario-ficticio"}}),loadFamilyContext:async()=>({supabase:runtime.client,family:{id:"22222222-2222-4222-8222-222222222222"}})}));
vi.mock("@/lib/auth/require-active-write",()=>({requireActiveWrite:async()=>{}}));
vi.mock("@/lib/ia/plano",()=>({gerarSecoesPlanoMultiCall:async()=>{throw new Error("Modelo não permitido neste diagnóstico");},PlanoIncompletoError:class extends Error{}}));
const {registrarResultadoPlano}=await import("../../../apps/web/src/app/(app)/planos/actions");
const {enviarFeedbackNps}=await import("../../../apps/web/src/app/(app)/painel/nps-actions");
const {apurarEstadoDoTurno,blocoDeEstado}=await import("../../../apps/web/src/lib/conducao/estado-do-turno");
const provas:any[]=[];
function banco(){const b=new BancoMemoria();runtime.client={from:(t:string)=>b.from(t),auth:{getUser:async()=>({data:{user:{id:"usuario-ficticio"}},error:null})}};return b;}
beforeEach(()=>{vi.stubGlobal("fetch",async()=>{throw new Error("Rede proibida no diagnóstico G05/G06");});});
afterEach(()=>vi.unstubAllGlobals());
afterAll(()=>{
  const raiz=fileURLToPath(new URL("../../../",import.meta.url)), sha=execFileSync("git",["rev-parse","HEAD"],{cwd:raiz,encoding:"utf8"}).trim();
  const paths=["apps/web/src/app/(app)/planos/actions.ts","apps/web/src/app/(app)/painel/nps-actions.ts","apps/web/src/lib/conducao/estado-do-turno.ts"];
  const hash=(b:any)=>createHash("sha256").update(b).digest("hex");
  const fontes=paths.map(path=>{const local=hash(readFileSync(raiz+path)),head=hash(execFileSync("git",["show",`${sha}:${path}`],{cwd:raiz}));return {path,localSha256:local,headSha256:head,igualAoHead:local===head};});
  const out=raiz+"outputs/g05-g06-20261123/";mkdirSync(out,{recursive:true});
  writeFileSync(out+"diagnostico.json",JSON.stringify({criadoEm:new Date().toISOString(),ambiente:"local; auth e banco controlados; zero rede/env/produção",sha,fontes,
    limite:"Os testes comprovam componentes existentes; não implementam/validam área de combinados, estrelas ou trajetória integrada.",provas},null,2));
});
describe("G05/G06 diagnóstico das peças reutilizáveis",()=>{
  it("resultado de plano mantém comentário textual distinto do resultado",async()=>{
    const b=banco();b.semear("planos",[{id:PLANO,family_account_id:FAM,membro_atipico_id:MEMBRO,tema:"mercado",secoes:[]}]);
    const r=await registrarResultadoPlano({planoId:PLANO,resultado:"nao_testou",nota:"Gostei da ideia, mas ainda não usei."});
    expect(r.ok).toBe(true);const p=b.linhas("planos")[0];expect(p.resultado).toBe("nao_testou");expect(p.resultado_nota).toBe("Gostei da ideia, mas ainda não usei.");
    provas.push({caso:"resultado_e_comentario",retorno:r,gravado:p});
  });
  it("update sem plano correspondente devolve ok apesar de zero alteração",async()=>{
    const b=banco();const r=await registrarResultadoPlano({planoId:PLANO,resultado:"funcionou",nota:"Ajudou na entrada."});
    expect(r.ok).toBe(true);expect(b.linhas("planos")).toEqual([]);
    provas.push({caso:"zero_linhas_retorna_ok",retorno:r,linhas:b.linhas("planos"),diagnostico:"O cliente retorna sem error; o action não comprova que atualizou um registro. Isso não prova incidência em produção."});
  });
  it("erro retornado pelo banco é propagado como falha, sem confirmar salvo",async()=>{
    const b=banco();b.semear("planos",[{id:PLANO,family_account_id:FAM,membro_atipico_id:MEMBRO}]);b.falhamAoEscrever.add("planos");
    const r=await registrarResultadoPlano({planoId:PLANO,resultado:"funcionou"});expect(r.ok).toBe(false);expect(b.linhas("planos")[0].resultado).toBeUndefined();
    provas.push({caso:"erro_escrita_nao_vira_ok",retorno:r});
  });
  it("NPS persiste sua escala própria, não avaliação por estrelas",async()=>{
    const b=banco();await enviarFeedbackNps({nps:5,comentario:"Ainda estou avaliando.",contexto:"manual"});
    expect(b.linhas("feedback_beta")[0].nps).toBe(5);expect(b.linhas("feedback_beta")[0]).not.toHaveProperty("estrelas");
    provas.push({caso:"nps_separado",gravado:b.linhas("feedback_beta")[0]});
  });
  it("NPS rejeita nota fora da escala e propaga erro real de escrita",async()=>{
    const b=banco();await expect(enviarFeedbackNps({nps:11,contexto:"manual"})).rejects.toThrow();expect(b.linhas("feedback_beta")).toEqual([]);
    b.falhamAoEscrever.add("feedback_beta");await expect(enviarFeedbackNps({nps:5,contexto:"manual"})).rejects.toThrow(/Falha ao enviar/);
    provas.push({caso:"nps_validacao_e_erro_conferidos",linhas:b.linhas("feedback_beta")});
  });
  it("comentário de resultado chega ao estado tipado como nota numérica sem conversão de runtime",async()=>{
    const b=banco();b.semear("planos",[{id:PLANO,family_account_id:FAM,membro_atipico_id:MEMBRO,tema:"mercado",resultado:"parcial",resultado_nota:"Foi 5 a 1 no jogo, não é avaliação.",created_at:new Date().toISOString()}]);
    const e=await apurarEstadoDoTurno(b.cliente(),{familyId:FAM,membroId:MEMBRO,membroNome:"Mila",historico:[]});
    expect(e.resultadoConhecido.conhecido).toBe("sim");
    if(e.resultadoConhecido.conhecido!=="sim")throw new Error("Sem resultado no diagnóstico");
    expect(typeof e.resultadoConhecido.valor.nota).toBe("string");const bloco=blocoDeEstado(e);expect(bloco).toContain("nota Foi 5 a 1 no jogo");
    provas.push({caso:"comentario_rotulado_nota",resultado:e.resultadoConhecido,bloco,diagnostico:"Não houve conversão automática em estrelas, mas o rótulo nota trata texto livre como campo numérico declarado e pode confundir o contexto."});
  });
});
