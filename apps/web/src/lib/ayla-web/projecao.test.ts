import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { elegibilidadeIdadeWeb, projetarFontesWeb, type IdadeContextoWeb } from "./projecao";
const base = "### K-EST-14 — Controle sintético QA\n- Quando consultar: Mudança de atividade.\n- Idade: 4 a 7 anos\n- O que ensina: Oferecer uma escolha.\n- O que não fazer:\n  - Não usar a escolha como ameaça.\n- Não aplicar quando: A escolha não pode ser atendida.\n- Proveniência: FIXTURE_SINTETICA_QA";
const exata = (valor: number): IdadeContextoWeb => ({ valor, precisao: "exata", origem: "cadastro_nascimento" });
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
describe("projeção de fontes já recebidas — sem banco/modelo/novo recuperador", () => {
  it.each([[5,"compativel"],[9,"incompativel"]])("idade exata %s", (valor, esperado) => expect(elegibilidadeIdadeWeb(base, exata(Number(valor)))).toBe(esperado));
  it("idade ausente, aproximada pontual, faixa parcialmente sobreposta e proposta não viram incompatibilidade", () => {
    expect(elegibilidadeIdadeWeb(base)).toBe("incerta");
    expect(elegibilidadeIdadeWeb(base, { valor: 5, precisao: "aproximada", origem: "perfil_aproximado" })).toBe("incerta");
    expect(elegibilidadeIdadeWeb(base, { minimo: 3, maximo: 5, precisao: "aproximada", origem: "perfil_aproximado" })).toBe("incerta");
    expect(elegibilidadeIdadeWeb(base.replace("4 a 7 anos", "4 a 7 anos [PROPOSTA]"), exata(15))).toBe("incerta");
  });
  it("conhecimento pertinente continua com idade incerta e estratégia que precisa de adaptação", () => {
    const texto = base + "\n- Restrição adicional: Não usar cartões se a família recusou.";
    const p = projetarFontesWeb({ linhas: [{ chave: "skill:rotina", conteudo: texto, versao: 1, status: "rascunho" }], chaves: ["skill:rotina"], relato: "Não quero cartões. Quero outro jeito de mudar de atividade.", qa: true });
    expect(p.fontes[0]).toContain(texto); expect(p.fontesEnviadas[0].trechos[0].idade).toBe("incerta");
    expect(p.omitidas).toEqual([]);
  });
  it("veto por idade só ocorre com informação validada incompatível", () => {
    const linhas = [{ chave: "skill:rotina", conteudo: base, versao: 1, status: "ativo" }];
    expect(projetarFontesWeb({ linhas, chaves: ["skill:rotina"], relato: "Mudar de atividade", qa: true, idade: exata(9) }).fontes).toEqual([]);
    expect(projetarFontesWeb({ linhas, chaves: ["skill:rotina"], relato: "Mudar de atividade", qa: true }).fontes).toHaveLength(1);
  });
  it("rastro contém trecho real, limites e origem por unidade, sem texto da família", () => {
    const relatoPrivado = "SEGREDO_DA_FAMILIA_QA: quero mudar de atividade.";
    const p = projetarFontesWeb({ linhas: [{ chave: "skill:rotina", conteudo: base, versao: 2, status: "rascunho" }], chaves: ["skill:rotina"], relato: relatoPrivado, qa: true });
    const trecho = p.fontesEnviadas[0].trechos[0];
    expect(trecho).toMatchObject({ id: "K-EST-14", sha256: sha(base), origem: { chave: "skill:rotina", versao: 2, status: "rascunho" } });
    expect(trecho.excerto).toBe(base.slice(0,180)); expect(trecho.limites.some(l => l.excerto?.includes("Não usar a escolha como ameaça"))).toBe(true);
    expect(JSON.stringify(p.fontesEnviadas)).not.toContain("SEGREDO_DA_FAMILIA_QA");
  });
  it("fora do QA os excertos não são publicados na prova", () => {
    const p = projetarFontesWeb({ linhas: [{ chave: "skill:rotina", conteudo: base, versao: 1, status: "ativo" }], chaves: ["skill:rotina"], relato: "Mudança de atividade", qa: false });
    expect(p.fontesEnviadas[0].trechos[0]).not.toHaveProperty("excerto");
    expect(p.fontesEnviadas[0].trechos[0].limites[0]).not.toHaveProperty("excerto");
  });
  it("unidades idênticas não são duplicadas; unidades desconhecidas não são declaradas incompatíveis", () => {
    const linhas = ["rotina", "emocional"].map(s => ({ chave: `skill:${s}`, conteudo: base, versao: 1, status: "ativo" }));
    const p = projetarFontesWeb({ linhas, chaves: linhas.map(l => l.chave), relato: "Mudança de atividade", qa: true });
    expect(p.fontesEnviadas.flatMap(f => f.unidades)).toEqual(["K-EST-14"]); expect(p.omitidas[0].motivo).toContain("idêntica");
  });
  it("reserva espaço para crença e cuidado da mãe com pistas explícitas, mesmo com skills enchendo o orçamento", () => {
    const skills = Array.from({ length: 4 }, (_, i) => (`### K-EST-${40+i} — FIXTURE SINTÉTICA QA\n- Quando consultar: Mudança de atividade, cansaço e culpa.\n- O que ensina: Conhecimento de controle.\n- O que não fazer: Não prometer resultado.\n` + "x".repeat(2250)).slice(0,2250)).join("\n\n");
    const crenca = "### FIXTURE crença culpa\n- **Quando considerar:** A mãe diz culpa.\n- O que ensina: Investigar, nunca presumir a crença.\n- O que não fazer: Atribuir à mãe algo não relatado.";
    const respiro = "## FIXTURE cansaço\n**Sinais.** A mãe diz cansaço.\n- O que ensina: Acolher conforme o que ela quer.\n- O que não fazer: Impor respirar ou exercício.";
    const linhas = [{ chave:"skill:rotina", conteudo:skills },{ chave:"crencas", conteudo:crenca },{ chave:"respiro_da_mae", conteudo:respiro }].map(l=>({...l,versao:1,status:"rascunho"}));
    const p = projetarFontesWeb({ linhas,chaves:linhas.map(l=>l.chave),relato:"Mudança de atividade, cansaço e culpa.",qa:true,respiroPertinente:true });
    expect(p.fontesEnviadas.map(f=>f.chave)).toEqual(expect.arrayContaining(["skill:rotina","crencas","respiro_da_mae"]));
    expect(p.fontes.join("\n")).toContain(crenca); expect(p.fontes.join("\n")).toContain(respiro);
    expect(p.caracteresFontes).toBeLessThanOrEqual(9000);
    expect(p.fontesEnviadas.filter(f=>f.chave==="crencas")[0].trechos).toHaveLength(1);
  });
  it("não reserva nem injeta crença/Respiro sem pistas de consulta ou com cuidado da mãe não autorizado pelo contexto", () => {
    const linhas = [{chave:"skill:rotina",conteudo:base},
      {chave:"crencas",conteudo:"### FIXTURE crença\n- Quando considerar: Culpa.\n- O que ensina: Não presumir."},
      {chave:"respiro_da_mae",conteudo:"## FIXTURE cuidado\n**Sinais.** Cansaço.\n- O que ensina: Acolher."}].map(l=>({...l,versao:1,status:"rascunho"}));
    const p = projetarFontesWeb({linhas,chaves:linhas.map(l=>l.chave),relato:"Mudança de atividade.",qa:true,respiroPertinente:false});
    expect(p.fontesEnviadas.map(f=>f.chave)).toEqual(["skill:rotina"]);
  });
  it("reserva não duplica unidade da skill nem recorta unidade transversal grande", () => {
    const grande = "## FIXTURE grande\n- Quando considerar: Mudança.\n"+"x".repeat(3100);
    const linhas = [{chave:"skill:rotina",conteudo:base},{chave:"crencas",conteudo:base},
      {chave:"respiro_da_mae",conteudo:grande}].map(l=>({...l,versao:1,status:"rascunho"}));
    const p = projetarFontesWeb({linhas,chaves:linhas.map(l=>l.chave),relato:"Mudança de atividade.",qa:true,respiroPertinente:true});
    expect(p.fontesEnviadas.flatMap(f=>f.unidades)).toEqual(["K-EST-14"]);
    expect(p.fontesEnviadas.map(f=>f.chave)).not.toContain("respiro_da_mae");
    expect(p.omitidas.some(o=>o.motivo.includes("excede reserva"))).toBe(true);
    expect(p.omitidas.some(o=>o.motivo.includes("idêntica"))).toBe(true);
  });
});
