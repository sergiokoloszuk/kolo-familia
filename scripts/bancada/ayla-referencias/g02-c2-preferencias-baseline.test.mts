import { beforeEach, afterEach, afterAll, describe, it, expect, vi } from "vitest";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { BancoMemoria } from "../../../apps/web/src/lib/ayla/__harness/banco-memoria";
const estado=vi.hoisted(()=>({client:null as unknown,revalidacoes:[] as string[]}));
vi.mock("next/cache",()=>({revalidatePath:(p:string)=>estado.revalidacoes.push(p)}));
vi.mock("next/server",()=>({after:()=>{throw Error("Background/generação proibidos no baseline");}}));
vi.mock("@/lib/supabase/server",()=>({createClient:async()=>estado.client,createServiceRoleClient:()=>{throw Error("Service role proibida no baseline");}}));
vi.mock("@/lib/auth/current-family",()=>({resolveFamily:async()=>({data:{id:"22222222-2222-4222-8222-222222222222"},error:null})}));
vi.mock("@/lib/historias/gerar",()=>({gerarRoteiro:vi.fn(),ilustrarPaginas:vi.fn(),ilustrarPaginasSemAvatar:vi.fn(),ilustrarComRetryPublico:vi.fn()}));
vi.mock("@/lib/analytics/track",()=>({trackFeature:vi.fn()}));
vi.mock("@/lib/ludico/intencao",()=>({atualizarIntencaoLudico:vi.fn()}));
const {salvarPreferencias}=await import("../../../apps/web/src/app/(app)/configuracoes/preferencias/actions");
const {responderEnriquecimento}=await import("../../../apps/web/src/app/(app)/historias/actions");
const {interessesDaCrianca}=await import("../../../apps/web/src/lib/ludico/interesses");
const F="22222222-2222-4222-8222-222222222222",M="33333333-3333-4333-8333-333333333333",F2="44444444-4444-4444-8444-444444444444",M2="55555555-5555-4555-8555-555555555555";
const ANTIGA="2026-01-01T12:00:00Z",AGORA="2026-11-23T17:00:00.000Z",provas:unknown[]=[];
const entrada={membroId:M,temas:["trens"],midia:[],materiais:[],musicas:["cantiga nova"]};
function mundo(){
 const db=new BancoMemoria().semear("family_accounts",[{id:F,user_id:"ficticio"}]).semear("membros_atipicos",[{id:M,family_account_id:F},{id:M2,family_account_id:F2}]).semear("perfil_vivo_membro",[{family_account_id:F,membro_atipico_id:M,updated_at:ANTIGA,como_e:{interesses:["trens"]},categorias_extras:{sensorial:{texto:"prefere silêncio"},preferencias:{temas:["trens"],midia:[],materiais:[],musicas:[],evitar:["massinha"],experimentos:[{item:"cartões",resultado:"nao_gostou",data:"2026-01-01"}],chave_futura:{preservar:true},atualizado_em:ANTIGA}}}]);
 estado.client={from:(t:string)=>db.from(t),auth:{getUser:async()=>({data:{user:{id:"ficticio"}},error:null})}};return db;
}
const perfil=(db:BancoMemoria)=>db.linhas("perfil_vivo_membro")[0];
const pref=(db:BancoMemoria)=>(perfil(db).categorias_extras as Record<string,unknown>).preferencias as Record<string,unknown>;
function leituraFalha(db:BancoMemoria){const from=db.from.bind(db);db.from=t=>{const q=from(t);if(t==="perfil_vivo_membro")q.maybeSingle=(()=>Promise.resolve({data:null,error:{message:"falha de leitura controlada"}})) as typeof q.maybeSingle;return q;};}
beforeEach(()=>{vi.useFakeTimers();vi.setSystemTime(new Date(AGORA));estado.revalidacoes.length=0;vi.stubGlobal("fetch",async()=>{throw Error("Rede proibida");});});
afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals();});
afterAll(()=>{const out=resolve("outputs/g02-c2-preferencias-20261123");mkdirSync(out,{recursive:true});const file=resolve(out,"baseline-v2.json");if(existsSync(file))throw Error("Baseline congelado: não sobrescrever");const arquivos=["apps/web/src/app/(app)/configuracoes/preferencias/actions.ts","apps/web/src/app/(app)/historias/actions.ts","apps/web/src/lib/ludico/interesses.ts"];writeFileSync(file,JSON.stringify({estado:"DIAGNÓSTICO PRÉ-CORREÇÃO; ações reais; banco/auth controlados; sem rede/LLM/produção",data:AGORA,arquivos:arquivos.map(path=>({path,sha256:createHash("sha256").update(readFileSync(path)).digest("hex")})),limites:["Duplo sem RLS/trigger ou concorrência nativa.","Enriquecimento chamado diretamente; nenhum chamador UI localizado e nenhuma história foi gerada.","Primeira execução preservada falhou apenas por formato de data Z versus .000Z no teste, corrigido na fixture."],provas},null,2)+"\n");});
describe("C2Web baseline de preferências e interesses",()=>{
 it("salvar preferências apaga evitar, experimentos e chaves futuras do objeto",async()=>{const db=mundo(),antes=structuredClone(pref(db));expect((await salvarPreferencias(entrada)).ok).toBe(true);expect(pref(db).evitar).toBeUndefined();expect(pref(db).experimentos).toBeUndefined();expect(pref(db).chave_futura).toBeUndefined();provas.push({caso:"perda_chaves_preferencias",antes,depois:structuredClone(pref(db))});});
 it("erro de leitura vira extras vazio e recebe confirmação positiva",async()=>{const db=mundo(),antes=structuredClone(perfil(db));leituraFalha(db);const r=await salvarPreferencias(entrada);expect(r.ok).toBe(true);expect((perfil(db).categorias_extras as Record<string,unknown>).sensorial).toBeUndefined();provas.push({caso:"preferencias_leitura_falha",antes,depois:structuredClone(perfil(db)),retorno:r});});
 it("editar música renova a data global do tema que não foi atualizado",async()=>{const db=mundo();await salvarPreferencias(entrada);expect(pref(db).temas).toEqual(["trens"]);expect(pref(db).atualizado_em).toBe(AGORA);expect(pref(db).atualizado_em).not.toBe(ANTIGA);provas.push({caso:"renovacao_global",temaInalterado:"trens",dataAntes:ANTIGA,dataDepois:pref(db).atualizado_em});});
 it("endpoint de enriquecimento aceita só valor sem fonte/natureza e o promove à lista",async()=>{const db=mundo();const r=await responderEnriquecimento({membroId:M,area:"temas",valor:"dinossauros"});expect(r.ok).toBe(true);expect(pref(db).temas).toContain("dinossauros");expect(pref(db).atualizado_em).toBe(ANTIGA);provas.push({caso:"enriquecimento_sem_proveniencia",input:{area:"temas",valor:"dinossauros"},depois:structuredClone(pref(db)),limite:"Não comprova chamada por tema pontual da UI; demonstra insuficiência do endpoint se chamado sem contexto."});});
 it("erro de leitura também é ignorado no enriquecimento",async()=>{const db=mundo();leituraFalha(db);const r=await responderEnriquecimento({membroId:M,area:"materiais",valor:"guache"});expect(r.ok).toBe(true);expect(pref(db).evitar).toBeUndefined();expect((perfil(db).categorias_extras as Record<string,unknown>).sensorial).toBeUndefined();provas.push({caso:"historia_leitura_falha",retorno:r,depois:structuredClone(perfil(db))});});
 it("leitor ignora a coluna como_e quando não há lista espelhada em extras",async()=>{const db=mundo();(perfil(db).categorias_extras as Record<string,unknown>).preferencias={};const r=await interessesDaCrianca(estado.client as never,{familyId:F,membroId:M});expect(r).toEqual([]);provas.push({caso:"leitor_coluna_incorreta",como_e:perfil(db).como_e,resultado:r});});
 it("leitor devolve item evitado se ele estiver também na lista",async()=>{const db=mundo();pref(db).temas=["massinha"];const r=await interessesDaCrianca(estado.client as never,{familyId:F,membroId:M});expect(r).toContain("Massinha");provas.push({caso:"leitor_nao_consulta_evitar",resultado:r,evitar:pref(db).evitar});});
 it("membro de outra família é recusado nas duas ações e no leitor",async()=>{const db=mundo();expect((await salvarPreferencias({...entrada,membroId:M2})).ok).toBe(false);expect((await responderEnriquecimento({membroId:M2,area:"temas",valor:"dinossauros"})).ok).toBe(false);expect(await interessesDaCrianca(estado.client as never,{familyId:F,membroId:M2})).toEqual([]);expect(db.escritas).toEqual([]);provas.push({caso:"isolamento_familia_controle",escritas:0});});
 it("erro devolvido da escrita já resulta em falha, sem sucesso inventado",async()=>{const db=mundo();db.falhamAoEscrever.add("perfil_vivo_membro");expect((await salvarPreferencias(entrada)).ok).toBe(false);expect((await responderEnriquecimento({membroId:M,area:"temas",valor:"dinossauros"})).ok).toBe(false);expect(db.escritas).toEqual([]);provas.push({caso:"erro_escrita_controle",escritas:0});});
});
