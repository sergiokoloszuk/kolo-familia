import { describe, expect, it } from "vitest";
import { resumoConversaAnterior } from "./resumo-conversa";

describe("resumo das conversas anteriores", () => {
  it("usa a primeira fala como assunto e normaliza quebras de linha", () => {
    expect(
      resumoConversaAnterior(
        "A Manu fala poucas palavras.\nQuando quer algo, puxa minha mão.",
      ),
    ).toBe("A Manu fala poucas palavras. Quando quer algo, puxa minha mão.");
  });

  it("encurta relatos longos sem cortar no meio da palavra", () => {
    const resumo = resumoConversaAnterior(
      "A Manu tem três anos e meio e fala poucas palavras. Quando quer alguma coisa, ela se frustra e chora bastante.",
    );
    expect(resumo).toMatch(/^A Manu tem três anos e meio e fala poucas palavras/);
    expect(resumo).toMatch(/…$/);
    expect(resumo.length).toBeLessThanOrEqual(77);
  });

  it("identifica conversa aberta sem fala da família", () => {
    expect(resumoConversaAnterior(null)).toBe("Ainda sem assunto");
    expect(resumoConversaAnterior("   ")).toBe("Ainda sem assunto");
  });
});
