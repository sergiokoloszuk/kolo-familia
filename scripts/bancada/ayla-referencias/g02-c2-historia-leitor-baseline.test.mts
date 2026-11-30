import { beforeEach,afterEach,afterAll,it,expect,vi } from "vitest";
import { readFileSync,writeFileSync,existsSync,mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { BancoMemoria } from "../../../apps/web/src/lib/ayla/__harness/banco-memoria";
import { lerDominioConhecimento,reduzirContribuicoes,idDaContribuicao } from "../../../apps/web/src/lib/kolo-vivo/conhecimento";
import type { FatoAceito,FonteFato } from "../../../apps/web/src/lib/conhecimento/fato";
const s=vi.hoisted(()=>({client:null as unknown,afters:[] as Array<()=>unknown>,pedidos:[] as unknown[],imagens:vi.fn()}));
vi.mock("next/cache",()=>({revalidatePath:()=>{}}));
vi.mock("next/server",()=>({after:(f:()=>unknown)=>s.afters.push(f)}));
vi.mock("@/lib/supabase/server",()=>({createClient:async()=>s.client,createServiceRoleClient:()=>s.client}));
vi.mock("@/lib/auth/current-family",()=>({resolveFamily:async()=>({data:{id:"22222222-2222-4222-8222-222222222222"}})}));
vi.mock("@/lib/auth/require-active-write",()=>({requireActiveWrite:async()=>{}}));
vi.mock("@/lib/analytics/track",()=>({trackFeature:vi.fn()}));
vi.mock("@/lib/ludico/intencao",()=>({atualizarIntencaoLudico:vi.fn()}));
vi.mock("@/lib/ia/anthropic",()=>({MODELS:{principal:"modelo-ficticio"},getAnthropicClient:()=>({messages:{stream:(p:unknown)=>{s.pedidos.push(structuredClone(p));throw Error("MODELO_BLOQUEADO_APOS_CAPTURA");}}})}));
vi.mock("@/lib/imagem/generate",()=>({gerarImagem:s.imagens,gerarImagemComReferencia:s.imagens}));
const {criarHistoria}=await import("../../../apps/web/src/app/(app)/historias/actions");
const F="22222222-2222-4222-8222-222222222222",M="33333333-3333-4333-8333-333333333333",alvo={family_account_id:F,membro_atipico_id:M};
const provas:unknown[]=[];
beforeEach(()=>{vi.useFakeTimers();vi.setSystemTime(new Date("2026-11-23T17:00:00Z"));s.afters.length=0;s.pedidos.length=0;s.imagens.mockClear();vi.stubGlobal("fetch",async()=>{throw Error("Rede proibida");});vi.spyOn(console,"error").mockImplementation(()=>{});});
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();vi.useRealTimers();});
afterAll(()=>{const out="outputs/g02-c2-preferencias-20261123";mkdirSync(out,{recursive:true});const f=`${out}/baseline-historia-leitor-v2.json`;if(existsSync(f))throw Error("Baseline congelado");writeFileSync(f,JSON.stringify({estado:"DIAGNÓSTICO PRÉ-CORREÇÃO DO LEITOR DE HISTÓRIA; action+gerador reais, provider bloqueado depois da montagem do pedido",rede:false,llm:false,imagem:false,fonte:{path:"apps/web/src/app/(app)/historias/actions.ts",sha256:createHash("sha256").update(readFileSync("apps/web/src/app/(app)/historias/actions.ts")).digest("hex")},provas},null,2)+"\n");});
it("pedido real do gerador promove a mesma lista bruta: atual, sugestão, retirado e legado",async()=>{
 let conhecimento=lerDominioConhecimento({texto:"Gosta de animais"},alvo,"como_e").conhecimento;
 for(const [i,valor,natureza]of [[0,"trens","relato"],[1,"dinossauros","sugestao"],[2,"animais","desconhecida"]] as const){
  const fonte:FonteFato={id:`fonte${i}`,alvo,papel:"familia",em:"2026-11-22T12:00:00Z",texto:valor};
  const fato:FatoAceito={habilidade_id:"como_e",campo:"como_e",subcampo:null,camada:"camada1",colecao:"temas",valor,operacao:"adicionar",inferido:false,citacao:natureza==="desconhecida"?null:valor,fonte:natureza==="desconhecida"?undefined:fonte,natureza,certeza:natureza==="relato"?"afirmada":natureza==="sugestao"?"incerta":"desconhecida",temporalidade:"atual",procedencia:{por:"familia",via:"perfil_manual",em:"2026-11-22T12:00:00Z"}};
  const ctx={alvo,fontes:[fonte],instante:"2026-11-22T12:00:00Z",operacaoId:`op${i}`,confirmacao:natureza==="relato"?{fonteId:fonte.id,em:"2026-11-22T12:00:00Z"}:undefined};
  conhecimento=reduzirContribuicoes(conhecimento,[{tipo:"registrar",fato},...(natureza==="desconhecida"?[{tipo:"retirar" as const,id:idDaContribuicao(fato,ctx)}]:[])],ctx);
 }
 const db=new BancoMemoria().semear("membros_atipicos",[{id:M,family_account_id:F,nome:"Mila",data_nascimento:"2022-06-10",perfil:"Outro"}]).semear("perfil_vivo_membro",[{...alvo,como_e:{texto:"Gosta de animais",conhecimento},categorias_extras:{preferencias:{temas:["trens","dinossauros","animais","foguetes"]}}}]);
 s.client={from:(t:string)=>db.from(t),auth:{getUser:async()=>({data:{user:{id:"ficticio"}}})}};
 const r=await criarHistoria({membroId:M,descricao:"Uma história sobre esperar a vez",nPaginas:3,personagem:"criancas",estiloVisual:"animacao_3d"});expect(r.ok).toBe(true);
 for(const f of s.afters)await f();
 expect(s.pedidos).toHaveLength(1);expect(s.imagens).not.toHaveBeenCalled();
 const texto=JSON.stringify(s.pedidos[0]);expect(texto).toContain("Temas que ama: trens, dinossauros, animais, foguetes");
 provas.push({caso:"lista_bruta_sem_distincao",pedido:s.pedidos[0],limite:"Provider stub recebeu a requisição real montada, lançou antes de chamada externa; não há história ou imagem real."});
});
