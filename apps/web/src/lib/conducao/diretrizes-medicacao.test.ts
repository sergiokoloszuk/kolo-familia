import { describe, expect, it } from "vitest";
import { FRONTEIRA_CLINICA } from "./diretrizes";

describe("diretriz de medicação", () => {
  it("acolhe a preocupação concreta antes de estabelecer o limite clínico", () => {
    const inicio = FRONTEIRA_CLINICA.indexOf("## Medicação");
    const bloco = FRONTEIRA_CLINICA.slice(inicio, inicio + 2600);
    expect(bloco).toContain("COMEÇO OBRIGATÓRIO");
    expect(bloco).toMatch(/mostre que entendeu[\s\S]*antes de dizer o limite/iu);
    expect(bloco.indexOf("COMEÇO OBRIGATÓRIO")).toBeLessThan(bloco.indexOf("VOCÊ NÃO DECIDE"));
    expect(FRONTEIRA_CLINICA).toContain("ACOLHIMENTO → LIMITE → DIREÇÃO → AJUDA EXECUTÁVEL");
    expect(FRONTEIRA_CLINICA).not.toContain("Sempre nesta ordem, e as três partes");
  });
});
