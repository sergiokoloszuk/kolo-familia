// Seis reproduções/controles da ação real antes da correção; não prova produto correto.
import { afterAll,afterEach,beforeEach,describe,expect,it,vi } from "vitest";
import { readFileSync,writeFileSync,mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { BancoMemoria } from "../../../apps/web/src/lib/ayla/__harness/banco-memoria";
const FAM="22222222-2222-4222-8222-222222222222",MILA="33333333-3333-4333-8333-333333333333",LUNA="44444444-4444-4444-8444-444444444444",FORA="55555555-5555-4555-8555-555555555555";
const estado=vi.hoisted(()=>({client:null as any,polida:null as any,consultas:[] as any[],polimentos:[] as any[],afters:[] as any[],invalidacoes:[] as string[],zero:null as string|null}));
vi.mock("next/cache",()=>({revalidatePath:(p:string)=>estado.invalidacoes.push(p)}));
vi.mock("next/server",()=>({after:(fn:any)=>estado.afters.push(fn)}));
vi.mock("@/lib/supabase/server",()=>({createClient:async()=>estado.client,createServiceRoleClient:()=>estado.client}));
vi.mock("@/lib/auth/current-family",()=>({resolveFamily:async()=>({data:{id:"22222222-2222-4222-8222-222222222222"},error:null})}));
vi.mock("@/lib/auth/require-active-write",()=>({requireActiveWrite:async()=>{}}));
vi.mock("@/lib/analytics/track",()=>({trackFeature:async()=>{}}));
vi.mock("@/lib/ia/classificar-area",()=>({classificarAreasDiario:async(p:any)=>{estado.polimentos.push(p);return{conquistaArea:"comunicacao",desafioArea:"comunicacao",conquistaLimpa:null,desafioLimpa:null,...(estado.polida??{})};}}));
const {registrarDia}=await import("../../../apps/web/src/app/(app)/registrar/diario/actions");
const raiz=fileURLToPath(new URL("../../../",import.meta.url));
const caminho="apps/web/src/app/(app)/registrar/diario/actions.ts";
const fonteInicial=readFileSync(raiz+caminho,"utf8");
const extrairFuncao=(s:string)=>{const i=s.indexOf("export async function registrarDia(");const fim=s.indexOf("\n// ============================================================",i);if(i<0||fim<0)throw Error("Não localizou registrarDia");return s.slice(i,fim);};
const funcaoInicial=extrairFuncao(fonteInicial);
const hash=(s:any)=>createHash("sha256").update(s).digest("hex");
const provas:any[]=[];
const entrada=(membro=MILA)=>({membroAtipicoId:membro,data:"2026-11-23",escalaEmocionalMae:"neutro" as const,conquista:"Ficou comigo, mas não repetiu a palavra.",desafio:"Ainda não experimentei os cartões.",observacaoLivre:"Registro escrito pela família."});
function banco(){
  const b=new BancoMemoria();
  b.semear("membros_atipicos",[{id:MILA,family_account_id:FAM,nome:"Mila",ativo:true},{id:LUNA,family_account_id:FAM,nome:"Luna",ativo:true},{id:FORA,family_account_id:"66666666-6666-4666-8666-666666666666",nome:"Outra pessoa fictícia",ativo:true}]);
  estado.client={from:(t:string)=>{
    const q=b.from(t) as any;
    const select=q.select.bind(q);q.select=(cols:any,...rest:any[])=>{estado.consultas.push({tabela:t,colunas:cols});return select(cols,...rest);};
    // Adaptador do contrato match ausente no arnês geral. Casos de dup usam strings não nulas.
    q.match=(valores:any)=>{for(const [k,v]of Object.entries(valores))q.eq(k,v);return q;};
    const update=q.update.bind(q);q.update=(payload:any)=>{
      if(estado.zero===t){estado.zero=null;b.tabelas.set(t,[]);}
      return update(payload);
    };
    return q;
  },auth:{getUser:async()=>({data:{user:{id:"usuario-ficticio"}},error:null})}};
  return b;
}
beforeEach(()=>{estado.polida=null;estado.consultas.length=0;estado.polimentos.length=0;estado.afters.length=0;estado.invalidacoes.length=0;estado.zero=null;vi.stubGlobal("fetch",async()=>{throw Error("Rede proibida no baseline");});});
afterEach(()=>vi.unstubAllGlobals());
afterAll(()=>{
  const atual=extrairFuncao(readFileSync(raiz+caminho,"utf8"));
  expect(atual).toBe(funcaoInicial);
  const out=raiz+"outputs/ayla-g02-diario-baseline-20261123/";mkdirSync(out,{recursive:true});
  writeFileSync(out+"registrarDia-antes.ts.txt",funcaoInicial);
  writeFileSync(out+"diagnostico.json",JSON.stringify({criadoEm:new Date().toISOString(),escopo:"ação registrarDia real; classificador, auth, banco, Next after/cache controlados; zero rede/env/produção",fonte:{caminho,funcaoSha256:hash(funcaoInicial),arquivoSha256:hash(fonteInicial),funcaoPreservadaDuranteTestes:true},
    limites:["Polimento que altera sentido é injeção controlada; não estima frequência do erro do modelo.","Banco em memória não exerce Postgres/RLS/FKs, transações ou concorrência real.","Match foi adaptado; casos de atualização duplicada usam campos não nulos, sem avaliar semântica SQL de null.","Testes passam quando reproduzem controles/defeitos; não significam que o gate passou."],provas},null,2));
});
describe("G02 diário — baseline sem correção",()=>{
  it("1. polimento pode inverter o sentido e o RAW deixa de estar gravado",async()=>{
    const b=banco(),i=entrada();estado.polida={conquistaLimpa:"Repetiu três palavras de forma independente.",desafioLimpa:"Experimentou os cartões e eles ajudaram."};
    const r=await registrarDia(i);const d=b.linhas("diarios")[0];
    expect(estado.polimentos[0].polir).toBe(true);expect(d.conquista).toBe(estado.polida.conquistaLimpa);expect(d.desafio).toBe(estado.polida.desafioLimpa);
    expect(JSON.stringify(d)).not.toContain(i.conquista);expect(JSON.stringify(d)).not.toContain(i.desafio);
    provas.push({caso:"polimento_muda_sentido",controle:"FALHOU — origem semântica substituída",entrada:i,polimento:estado.polida,gravado:d,retorno:r??null,retornouRecibo:r!==undefined});
  });
  it("2. fallback sem texto polido preserva RAW e o alvo escolhido entre irmãos",async()=>{
    const b=banco();await registrarDia(entrada());await registrarDia({...entrada(LUNA),conquista:"A Luna desenhou um planeta.",desafio:"Não usei os cartões com a Luna."});
    const mila=b.linhas("diarios").find(d=>d.membro_atipico_id===MILA)!,luna=b.linhas("diarios").find(d=>d.membro_atipico_id===LUNA)!;
    expect(mila.conquista).toBe(entrada().conquista);expect(mila.desafio).toBe(entrada().desafio);expect(luna.conquista).toBe("A Luna desenhou um planeta.");expect(mila.conquista).not.toBe(luna.conquista);
    provas.push({caso:"fallback_e_irmaos_legitimos",controle:"PASSOU no contrato limitado do duplo",gravados:[mila,luna],limite:"Prova do alvo explícito, não interpretação semântica de nomes ou RLS."});
  });
  it("3. erros devolvidos nas escritas são propagados; falha do diário deixa check-in anterior",async()=>{
    const observados=[];
    for(const tabela of ["check_ins_diarios","diarios"]){const b=banco();b.falhamAoEscrever.add(tabela);await expect(registrarDia(entrada())).rejects.toThrow(/Erro ao salvar/);observados.push({tabela,checkins:b.linhas("check_ins_diarios"),diarios:b.linhas("diarios")});}
    expect(observados[0].checkins).toHaveLength(0);expect(observados[1].checkins).toHaveLength(1);expect(observados[1].diarios).toHaveLength(0);
    provas.push({caso:"erros_e_parcialidade",controle:"PASSOU propagação de error; escrita não é atômica",observados});
  });
  it("4. check-in removido entre leitura e update resulta zero linhas e sucesso aparente",async()=>{
    const b=banco();b.semear("check_ins_diarios",[{id:"77777777-7777-4777-8777-777777777777",family_account_id:FAM,membro_atipico_id:MILA,data:"2026-11-23"}]);estado.zero="check_ins_diarios";
    await expect(registrarDia(entrada())).resolves.toBeUndefined();expect(b.linhas("check_ins_diarios")).toHaveLength(0);expect(b.linhas("diarios")).toHaveLength(1);
    provas.push({caso:"zero_linhas_checkin",controle:"FALHOU — sem erro não prova registro afetado",simulacao:"linha removida no duplo após lookup e antes do update",checkins:b.linhas("check_ins_diarios"),diarios:b.linhas("diarios"),invalidacoes:[...estado.invalidacoes]});
  });
  it("5. diário removido após lookup dedupe resolve com zero linhas",async()=>{
    const b=banco(),i=entrada();b.semear("diarios",[{id:"88888888-8888-4888-8888-888888888888",family_account_id:FAM,membro_atipico_id:MILA,data:i.data,origem:"app",conquista:i.conquista,desafio:i.desafio,observacao_livre:i.observacaoLivre}]);estado.zero="diarios";
    await expect(registrarDia(i)).resolves.toBeUndefined();expect(b.linhas("diarios")).toHaveLength(0);expect(b.linhas("check_ins_diarios")).toHaveLength(1);
    provas.push({caso:"zero_linhas_diario",controle:"FALHOU — ausência de recibo/leitura do resultado",simulacao:"linha deduplicada removida no duplo antes do update",diarios:b.linhas("diarios"),checkins:b.linhas("check_ins_diarios"),invalidacoes:[...estado.invalidacoes]});
  });
  it("6. membro de outra família não é conferido pela ação antes de escrever",async()=>{
    const b=banco();await registrarDia(entrada(FORA));
    expect(estado.consultas.some(c=>c.tabela==="membros_atipicos")).toBe(false);
    expect(b.linhas("diarios")[0].family_account_id).toBe(FAM);expect(b.linhas("diarios")[0].membro_atipico_id).toBe(FORA);
    provas.push({caso:"alvo_estrangeiro_na_acao",controle:"FALHOU no limite da ação; RLS não exercitado",consultas:[...estado.consultas],gravado:b.linhas("diarios")[0],limite:"Não comprova exploração ou persistência em Postgres/produção. Demonstra ausência de validação de alvo antes da tentativa de escrita."});
  });
});
