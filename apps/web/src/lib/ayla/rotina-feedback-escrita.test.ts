import { afterEach,beforeEach,describe,expect,it,vi } from "vitest";
import { BancoMemoria } from "./__harness/banco-memoria";
import { classificarFeedbackRotina } from "./rotina-feedback";
const modelo = vi.hoisted(() => ({ obter:vi.fn(() => { throw new Error("Editor não deveria ser chamado"); }) }));
vi.mock("./anthropic", () => ({ getAylaAnthropicClient:modelo.obter,AYLA_MODEL_FALLBACK:"modelo-controlado" }));
const { editarRotina } = await import("./rotina-guiada");
const FAM="familia-ficticia", MEMBRO="mila", ROTINA="rotina-ficticia";
beforeEach(()=>{modelo.obter.mockClear();vi.stubGlobal("fetch",vi.fn(async()=>{throw new Error("Rede proibida no teste");}));});
afterEach(()=>vi.unstubAllGlobals());
function mundo(resultado:string|null=null){
  const b=new BancoMemoria();b.semear("rotinas",[{id:ROTINA,family_account_id:FAM,membro_atipico_id:MEMBRO,nome:"Manhã",tema:"trens",cards_status:"pronto",resultado}]);
  b.semear("rotina_tarefas",[{id:"tarefa",rotina_id:ROTINA,texto:"Guardar o brinquedo",ordem:1,imagem_url:"https://arte.invalid/card.png"}]);return b;
}
async function naoTestou(b:BancoMemoria){return editarRotina(b.cliente(),{familyId:FAM,membroAtipicoId:MEMBRO,texto:"Ainda não testei os cartões.",feedback:classificarFeedbackRotina("Ainda não testei os cartões.")});}
function semEdicao(b:BancoMemoria){expect(modelo.obter).not.toHaveBeenCalled();expect(fetch).not.toHaveBeenCalled();expect(b.escritas.every(e=>e.tabela === "rotinas")).toBe(true);}
describe("C1 · nao_testou não aciona editor/geração e escrita é conferida",()=>{
  it("grava não tentativa no alvo certo e mantém cartões",async()=>{
    const b=mundo();const tarefas=structuredClone(b.linhas("rotina_tarefas"));expect(await naoTestou(b)).toBeNull();
    expect(b.linhas("rotinas")[0].resultado).toBe("nao_testou");expect(b.linhas("rotina_tarefas")).toEqual(tarefas);semEdicao(b);
  });
  it("não apaga resultado conhecido de tentativa anterior",async()=>{
    const b=mundo("funcionou");expect(await naoTestou(b)).toBeNull();expect(b.linhas("rotinas")[0].resultado).toBe("funcionou");expect(b.escritas).toEqual([]);semEdicao(b);
  });
  it("erro de escrita produz falha explícita sem anunciar registro",async()=>{
    const b=mundo();b.falhamAoEscrever.add("rotinas");expect(await naoTestou(b)).toContain("Não consegui registrar");expect(b.linhas("rotinas")[0].resultado).toBeNull();semEdicao(b);
  });
  it("zero linhas não vira confirmação de resultado salvo",async()=>{
    const b=mundo(),from=b.from.bind(b);let n=0;b.from=((t:string)=>{if(t === "rotinas"&&++n===2)b.tabelas.set("rotinas",[]);return from(t);}) as typeof b.from;
    const r=await editarRotina(b.cliente(),{familyId:FAM,membroAtipicoId:MEMBRO,texto:"Os cartões ajudaram.",feedback:classificarFeedbackRotina("Os cartões ajudaram.")});
    expect(r).toContain("Não consegui registrar");semEdicao(b);
  });
  it("CAS não substitui resultado recebido depois da leitura",async()=>{
    const b=mundo(),from=b.from.bind(b);let n=0;b.from=((t:string)=>{if(t === "rotinas"&&++n===2)b.linhas("rotinas")[0].resultado="funcionou";return from(t);}) as typeof b.from;
    expect(await naoTestou(b)).toBeNull();expect(b.linhas("rotinas")[0].resultado).toBe("funcionou");expect(b.escritas).toEqual([]);semEdicao(b);
  });
  it("não altera rotina da irmã quando o alvo não tem rotina",async()=>{
    const b=mundo();b.linhas("rotinas")[0].membro_atipico_id="irma";expect(await naoTestou(b)).toContain("Não achei uma rotina");expect(b.linhas("rotinas")[0].resultado).toBeNull();expect(b.escritas).toEqual([]);semEdicao(b);
  });
});
