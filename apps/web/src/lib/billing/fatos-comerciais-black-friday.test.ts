import { describe, expect, it } from "vitest";
import { FATOS_COMERCIAIS_SEM_TRIAL, fatosComerciaisParaFamilia } from "./fatos-comerciais";

function banco(resultado: { data: unknown; error: unknown }) {
  const builder = {
    select: () => builder,
    eq: () => builder,
    maybeSingle: async () => resultado,
  };
  return { from: () => builder } as never;
}

describe("fato comercial individual da Black Friday", () => {
  it("sem prova individual, não promete nenhum Trial", async () => {
    const texto = await fatosComerciaisParaFamilia(banco({ data: null, error: null }), "familia");
    expect(texto).toBe(FATOS_COMERCIAIS_SEM_TRIAL);
    expect(texto).not.toMatch(/7 dias/);
  });

  it("preserva apenas a condição histórica de preço, sem liberar dias", async () => {
    const texto = await fatosComerciaisParaFamilia(banco({ data: {
      trial_fim_em: "2026-12-10T12:00:00Z",
      oferta_fim_exclusivo: "2026-12-11T03:00:00Z",
    }, error: null }), "familia");
    expect(texto).toMatch(/condição de preço Black Friday registrada/);
    expect(texto).toMatch(/não concede dias grátis nem acesso antes do pagamento/);
    expect(texto).not.toMatch(/15 dias|primeira cobrança ocorre depois/);
  });

  it("erro de banco não inventa campanha", async () => {
    await expect(fatosComerciaisParaFamilia(banco({ data: null, error: { message: "sem tabela" } }), "familia"))
      .resolves.toBe(FATOS_COMERCIAIS_SEM_TRIAL);
  });
});
