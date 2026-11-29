import { beforeEach, describe, expect, it, vi } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { nucleoConducao } from "@/lib/conducao/diretrizes";
import { gerarParaPlano } from "./gerador";
import { criarPlanoV51 } from "./dominio";
import { conteudoDemonstrativo } from "./demonstracao";
const m=vi.hoisted(()=>({modelo:vi.fn(),uso:vi.fn()}));
vi.mock("@/lib/ia/provider",()=>({MODELO_CONVERSA:{openai:"modelo-falso"},gerarConversacional:m.modelo}));
vi.mock("@/lib/billing/logar",()=>({logarUsoApi:m.uso}));
vi.mock("@/lib/log",()=>({logEvent:async()=>{},logServerError:async()=>{}}));
vi.mock("@/lib/ia/anthropic",()=>({getAnthropicClient:()=>{throw Error("CLASSIFICADOR_ADICIONAL_PROIBIDO");},MODELS:{principal:"falso",leve:"falso"}}));
const F="11111111-1111-4111-8111-111111111111",A="22222222-2222-4222-8222-222222222222",P="44444444-4444-4444-8444-444444444444";
beforeEach(()=>{m.modelo.mockReset();m.uso.mockReset();m.modelo.mockResolvedValue({texto:"Resposta fictícia da bancada.",provider:"openai",model:"modelo-falso",tokensIn:10,tokensOut:10,ms:1});});
function banco(){
  const db=new BancoMemoria();db.semear("membros_atipicos",[{id:A,family_account_id:F,ativo:true,nome:"Criança QA",data_nascimento:"2021-11-01",perfil:"",genero:null}]);
  db.semear("specialist_prompt_templates",[{id:"33333333-3333-4333-8333-333333333333",name:"rotina",display_name:"Rotina QA",objective:"OBJETIVO_REAL_FIXTURE",tone:"parceria",scope:"Casa",limits:"Não inventar fatos",kolo_vivo_fields:[],knowledge_tags:[],routing_keywords:["tarefa"],routing_priority:1,fallback_questions:[],ativo:true}]);
  return db;
}
describe("Plano usa núcleo e prompt reais, com transporte falso",()=>{
  it("voz/skill/energia chegam ao modelo sem classificador extra, mesmo depois de 120 turnos neutros",async()=>{
    const db=banco(),conversa:{papel:"user"|"assistant";texto:string}[]=[{papel:"user",texto:"Não tenho energia."},{papel:"assistant",texto:"Vamos só compreender."}];
    for(let i=0;i<120;i++)conversa.push({papel:"user",texto:"Obrigada."},{papel:"assistant",texto:"Uma resposta neutra."});
    await gerarParaPlano({db:db.cliente(),auditoria:db.cliente(),familyId:F,membro:{id:A,nome:"Criança QA",cadastro:[]},titulo:"Tarefa",relato:"Quero entender a tarefa.",conversa,texto:"Quero entender a tarefa, sem atividade nova."});
    const entrada=m.modelo.mock.calls[0][0];
    expect(entrada.system).toContain(nucleoConducao());expect(entrada.system).toContain("OBJETIVO_REAL_FIXTURE");
    expect(entrada.system).toContain("# RESTRIÇÃO ATUAL DE EXIGÊNCIA");
    expect(entrada.system).not.toContain("Uma resposta neutra.");
    expect(entrada.messages.at(-1).content).toContain("Quero entender a tarefa, sem atividade nova.");
    expect(m.modelo).toHaveBeenCalledTimes(1);expect(db.escritas).toHaveLength(0);
  });
  it("escolha sem tentativa é contexto, sem converter em resultado ou conquista",async()=>{
    const db=banco(),relato="Quero entender a tarefa.",p=criarPlanoV51({id:P,familyId:F,membro:{id:A,nome:"Criança QA",cadastro:[]},titulo:"Tarefa",relato,conteudo:conteudoDemonstrativo(relato),agora:"2026-11-29T15:00:00Z"});
    p.estrategiaId=p.conteudo.estrategias[0].id;p.estados[p.estrategiaId]="escolhido";
    await gerarParaPlano({db:db.cliente(),auditoria:db.cliente(),familyId:F,membro:{id:A,nome:"Criança QA",cadastro:[]},titulo:p.titulo,relato:p.relatoHoje,plano:p,conversa:[],texto:"O que eu escolhi mesmo?"});
    const system=m.modelo.mock.calls[0][0].system;
    expect(system).toContain('"estado_da_estrategia":"escolhido"');expect(system).toContain('"registros_confirmados":[]');
    expect(system).toContain(p.conteudo.estrategias[0].titulo);expect(system).toContain("Não transformam escolha em tentativa ou eficácia");
    expect(p.registros).toHaveLength(0);expect(db.escritas).toHaveLength(0);
  });
});
