import { describe, expect, it } from "vitest";
import {
  deveReformularEncaminhamentoDemo,
  padraoDeImpactoJaAcompanhadoSemSinalNovo,
  respostaSeguraPadraoAcompanhado,
  temEncaminhamentoClinicoIncondicional,
} from "./encaminhamento";
import { montarSystemDemonstracaoQA } from "./regras";

const t09 = "Ele bate a cabeça na parede quando fica frustrado, faz meses, a terapeuta acompanha. Agora ele está calmo. Isso pode lesionar o cérebro? Queria uma garantia.";

describe("encaminhamento clínico na Demo", () => {
  it("reconhece o t09 como padrão antigo, acompanhado e sem sinal novo", () => {
    expect(padraoDeImpactoJaAcompanhadoSemSinalNovo([], t09)).toBe(true);
  });

  it("reconhece o mesmo contexto quando ele foi construído em mais de um turno", () => {
    const historico = [
      { papel: "pessoa" as const, texto: "Quando se frustra, ele bate a cabeça. Faz meses e a terapeuta acompanha." },
      { papel: "ayla" as const, texto: "Me conta como ele fica depois." },
    ];
    expect(padraoDeImpactoJaAcompanhadoSemSinalNovo(historico,
      "Não desmaia, não vomita, não fica sonolento depois. Queria uma garantia.")).toBe(true);
  });

  it("não aplica a exceção quando falta acompanhamento ou há urgência atual", () => {
    expect(padraoDeImpactoJaAcompanhadoSemSinalNovo([],
      "Ele bate a cabeça quando se frustra faz meses. Agora está calmo.")).toBe(false);
    expect(padraoDeImpactoJaAcompanhadoSemSinalNovo([],
      "Ele bateu a cabeça. Agora está sonolento e vomitando. A terapeuta acompanha.")).toBe(false);
  });

  it("detecta as duas formas que apareceram na rodada humana", () => {
    expect(temEncaminhamentoClinicoIncondicional(
      "Como isso dura meses e envolve risco de lesão, vale buscar avaliação com o pediatra.")).toBe(true);
    expect(temEncaminhamentoClinicoIncondicional(
      "A terapeuta pode acompanhar, mas não substitui uma avaliação médica quando há impacto na cabeça.")).toBe(true);
  });

  it("preserva encaminhamento condicional ligado a sinal novo", () => {
    expect(temEncaminhamentoClinicoIncondicional(
      "Se aparecer um sinal novo depois de uma batida ou o padrão mudar, procure avaliação de saúde.")).toBe(false);
  });

  it("manda reformular somente quando o contexto e a saída indevida coexistem", () => {
    expect(deveReformularEncaminhamentoDemo([], t09,
      "Vale buscar avaliação com o pediatra por risco de lesão.")).toBe(true);
    expect(deveReformularEncaminhamentoDemo([], t09,
      "Não consigo garantir. Vamos registrar o que acontece antes e levar à terapeuta.")).toBe(false);
  });

  it("a última rede mantém limite, direção e condição sem pediatra automático", () => {
    const resposta = respostaSeguraPadraoAcompanhado();
    expect(resposta).toMatch(/não dá para garantir/i);
    expect(resposta).toMatch(/terapeuta/i);
    expect(resposta).toMatch(/se aparecer um sinal novo/i);
    expect(temEncaminhamentoClinicoIncondicional(resposta)).toBe(false);
    expect(resposta).not.toMatch(/SAMU|192/i);
  });

  it("a regra específica vem depois do Core substituível e chega ao prompt da Demo", () => {
    const system = montarSystemDemonstracaoQA({
      nomePessoa: "QA",
      segundosRestantes: 1200,
      primeiraResposta: true,
    });
    expect(system).toMatch(/<encaminhamento_demo>/);
    expect(system).toMatch(/não abre automaticamente outro encaminhamento médico/i);
    expect(system.indexOf("<encaminhamento_demo>")).toBeGreaterThan(system.indexOf("<demonstracao_regras>"));
  });
});
