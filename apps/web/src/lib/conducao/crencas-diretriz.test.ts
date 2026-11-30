import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { REGRA_CRENCAS, comRegraCrencas, nucleoConducao } from "./diretrizes";
import { assemblePrompt, VOZ_LIMITES_E_FRONTEIRA } from "@/lib/ia/prompt";
import type { ContextoSkillResposta } from "@/lib/ia/context";
import { aplicabilidadeEtaria, idadeElegivel, blocoBoasPraticas, type BoaPraticaRecuperada } from "@/lib/conhecimento/recuperar";
import { inferirDisponibilidadeAdulto, blocoRestricaoEnergia } from "./continuidade";

const ctx = {cuidador:null,membroFoco:null,membros:[],familia:{},diariosRecentes:[],ultimoCheckin:null,perfilConsultavel:null,base2:[],boasPraticas:[],historico:[]} as unknown as ContextoSkillResposta;
const bp: BoaPraticaRecuperada = {id:"qa-bp-crenca",titulo:"Conhecimento fictício",versao_conversa:"Possibilidade de apoio",quando_usar:"Relato de dificuldade para começar",erros_comuns:[],passos_praticos:[],atividades_praticas:[],crenca_adulto:"Ele faz de propósito"};

describe("diretriz aprovada de crenças, sem modelo",()=>{
  it("Web recebe uma única regra na conversa",()=>{
    const p=assemblePrompt({skills:[],ctx,userInput:"Quero compreender a dificuldade",modo:{kind:"conversa"}});
    const system=p.system.map(b=>b.type==="text"?b.text:"").join("\n");
    expect(typeof REGRA_CRENCAS).toBe("string");
    expect(system.split(REGRA_CRENCAS)).toHaveLength(2);
    expect(nucleoConducao()).toContain(REGRA_CRENCAS);
  });
  it("botões Web e voz reutilizada pelo Plano recebem a mesma regra",()=>{
    const p=assemblePrompt({skills:[],ctx,userInput:"Quero refletir",modo:{kind:"output_type",outputType:{key:"crencas",label:"Refletir",prompt_template:"Formato fictício"}}});
    expect(p.system[0].text).toContain(REGRA_CRENCAS);
    expect(VOZ_LIMITES_E_FRONTEIRA).toContain(REGRA_CRENCAS);
  });
  it("WhatsApp oficial compõe Core recebido com a regra, preserva prefixo e não duplica",()=>{
    const s=comRegraCrencas("CORE FICTÍCIO, não é o Core ativo");
    expect(s.startsWith("CORE FICTÍCIO, não é o Core ativo")).toBe(true);
    expect(s).toContain(REGRA_CRENCAS);
    expect(comRegraCrencas(s)).toBe(s);
    const fonte=readFileSync(resolve(__dirname,"../ayla/experimental.ts"),"utf8");
    expect(fonte).toContain("comRegraCrencas(core.conteudo)");
  });
  it("Legacy reutiliza o núcleo, sem personalidade paralela",()=>{
    const fonte=readFileSync(resolve(__dirname,"../ayla/responder.ts"),"utf8");
    expect(fonte).toContain("nucleoConducao()");
    expect(comRegraCrencas(nucleoConducao())).toBe(nucleoConducao());
  });
  it("permite reflexão respeitosa sem etapa obrigatória ou atribuição de pensamento",()=>{
    expect(REGRA_CRENCAS).toContain("Pode trabalhar uma crença em voz alta");
    expect(REGRA_CRENCAS).toContain("nunca etapa obrigatória");
    expect(REGRA_CRENCAS).toContain("A concordância do adulto não confirma");
    const bloco=blocoBoasPraticas([bp]);
    expect(bloco).not.toContain("adulto provavelmente pensa");
    expect(bloco).not.toContain("NÃO diga isso a ela");
    expect(bloco).toContain("possibilidade do acervo");
    expect(bloco).toContain(bp.crenca_adulto);
    expect(blocoBoasPraticas([])).toBe("");
  });
  it.each([[4,3,6,"compativel"],[15,3,6,"incompativel"],[null,3,6,"incerta"],[undefined,3,6,"incerta"],[5,null,null,"incerta"],[NaN,3,6,"incerta"]] as const)("idade %s / %s–%s resulta %s",(idade,min,max,esperado)=>{
    expect(aplicabilidadeEtaria(idade,min,max)).toBe(esperado);
    expect(idadeElegivel(idade,min,max)).toBe(esperado!=="incompativel");
  });
  it("duas crianças sem idade resolvida não recebem idade arbitrária",()=>{
    const idades=[4,15];
    expect(idades).toHaveLength(2);
    expect(aplicabilidadeEtaria(null,3,6)).toBe("incerta");
    const t=blocoBoasPraticas([{...bp,faixa_etaria_min:3,faixa_etaria_max:6,aplicabilidade_etaria:"incerta"}]);
    expect(t).toContain("APLICABILIDADE ETÁRIA: incerta");
    expect(t).toContain("conteúdo independente de idade");
    expect(t).not.toContain("idade da criança: 4");
    expect(t).not.toContain("idade da criança: 15");
  });
  it("cansaço persiste três turnos e reflexão não reabre a demanda",()=>{
    let e=inferirDisponibilidadeAdulto({mensagem:"Não tenho energia.",papelMensagem:"familia"});
    for(const mensagem of ["Quero entender melhor.","Isso faz sentido.","Obrigada."]){
      e=inferirDisponibilidadeAdulto({mensagem,papelMensagem:"familia",anterior:e});
      expect(e.status).toBe("reduzida");
      expect(blocoRestricaoEnergia(e)).toContain("não restaure a demanda");
    }
    const p=assemblePrompt({skills:[],ctx:{...ctx,disponibilidadeAdulto:e},userInput:"Quero entender melhor",modo:{kind:"conversa"}});
    expect(p.system[0].text).toContain(blocoRestricaoEnergia(e));
    expect(p.system[0].text).toContain(REGRA_CRENCAS);
  });
});
