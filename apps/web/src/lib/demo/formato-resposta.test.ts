import { describe, expect, it } from "vitest";
import {
  arejarRespostaDemo,
  instrucaoReformularFormatoDemo,
  problemasFormatoRespostaDemo,
  repararFormatoMecanicoDemo,
} from "./formato-resposta";

const palavras = (quantidade: number) => Array.from({ length: quantidade }, (_, i) => `palavra${i}`).join(" ");

describe("formato editorial da resposta da Demo", () => {
  it("rejeita o paredão de uma orientação comum", () => {
    const problemas = problemasFormatoRespostaDemo(palavras(301), "orientacao");
    expect(problemas).toContain("resposta_acima_300_palavras");
    expect(problemas).toContain("paragrafo_acima_100_palavras");
    expect(problemas).toContain("resposta_sem_titulo");
    expect(problemas).toContain("resposta_sem_respiro");
  });

  it("aceita uma orientação curta, hierárquica e arejada", () => {
    const resposta = `A transição parece pesar mais no instante de parar.\n\n**Um começo mais previsível**\n\n1. **Mostre o fim.** Diga o que termina e o que vem depois.\n\n2. **Dê uma fala.** \"Mais uma vez e guardamos.\"\n\nObserve se ele aceita melhor quando consegue enxergar o próximo passo. ${palavras(75)}`;
    expect(problemasFormatoRespostaDemo(resposta, "orientacao")).toEqual([]);
  });

  it("não limita investigação nem o pacote explicitamente pedido em Quero tudo", () => {
    expect(problemasFormatoRespostaDemo(palavras(400), "investigacao")).toEqual([]);
    expect(problemasFormatoRespostaDemo(palavras(700), "quero_tudo")).toEqual([]);
  });

  it("instrui a preservar conteúdo e impõe o teto editorial", () => {
    const instrucao = instrucaoReformularFormatoDemo(["resposta_acima_300_palavras"]);
    expect(instrucao).toContain("nunca ultrapasse 300");
    expect(instrucao).toContain("preservando o ensinamento");
    expect(instrucao).toContain("Não acrescente menu");
  });

  it("areja um parágrafo grande sem remover suas palavras", () => {
    const original = `${palavras(45)}. ${palavras(45)}. ${palavras(45)}.`;
    const arejada = arejarRespostaDemo(original);
    expect(arejada.split(/\n\n/u)).toHaveLength(3);
    expect(arejada.replace(/\s+/gu, " ").trim()).toBe(original.replace(/\s+/gu, " ").trim());
  });

  it("repara título e respiro sem pedir outra geração", () => {
    const original = `${palavras(70)}. ${palavras(70)}. ${palavras(40)}.`;
    const reparada = repararFormatoMecanicoDemo(original, "orientacao");
    expect(reparada).toMatch(/^\*\*Um caminho para testar\*\*/u);
    expect(problemasFormatoRespostaDemo(reparada, "orientacao")).toEqual([]);
    expect(reparada).toContain("palavra0");
  });

  it("não acrescenta título genérico a uma resposta curta que já era válida", () => {
    const original = "Mostre o próximo passo e observe se a passagem fica mais leve.";
    expect(repararFormatoMecanicoDemo(original, "orientacao")).toBe(original);
  });
});
