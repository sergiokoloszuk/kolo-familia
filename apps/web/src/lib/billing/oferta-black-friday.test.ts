import { afterEach, describe, expect, it } from "vitest";
import {
  OFERTA_BLACK_FRIDAY_2026,
  conferirOfertaBlackFriday,
  priceIdBlackFriday,
  type PriceDaOferta,
} from "./oferta-black-friday";

const ID = "price_black_friday_2026";

function price(overrides: Partial<PriceDaOferta> = {}): PriceDaOferta {
  return {
    id: ID,
    active: true,
    currency: "brl",
    unit_amount: 3_990,
    recurring: { interval: "month", interval_count: 1 },
    ...overrides,
  };
}

afterEach(() => {
  delete process.env.STRIPE_PRICE_ID_BLACK_FRIDAY;
});

describe("oferta Black Friday 2026", () => {
  it("lê o identificador separado sem alterar o preço mensal normal", () => {
    process.env.STRIPE_PRICE_ID_BLACK_FRIDAY = `  ${ID}  `;
    expect(priceIdBlackFriday()).toBe(ID);
  });

  it("aceita somente R$ 39,90 ativos e cobrados uma vez por mês", () => {
    const entrada = price();
    expect(entrada.recurring).toEqual({ interval: "month", interval_count: 1 });
    expect(OFERTA_BLACK_FRIDAY_2026.intervalo).toBe("month");
    expect(OFERTA_BLACK_FRIDAY_2026.intervaloCount).toBe(1);
    expect(conferirOfertaBlackFriday(entrada, ID)).toEqual({
      ok: true,
      priceId: ID,
      problema: null,
    });
  });

  it.each([
    ["preço arquivado", { active: false }, /arquivado/],
    ["moeda errada", { currency: "usd" }, /reais/],
    ["valor errado", { unit_amount: 5_490 }, /39,90/],
    ["cobrança avulsa", { recurring: null }, /uma vez por mês/],
    ["recorrência anual", { recurring: { interval: "year", interval_count: 1 } }, /uma vez por mês/],
  ])("recusa %s", (_nome, overrides, mensagem) => {
    const resultado = conferirOfertaBlackFriday(
      price(overrides as Partial<PriceDaOferta>),
      ID,
    );
    expect(resultado.ok).toBe(false);
    expect(resultado.problema).toMatch(mensagem as RegExp);
  });

  it("recusa quando a configuração está ausente", () => {
    expect(conferirOfertaBlackFriday(price(), "")).toEqual({
      ok: false,
      priceId: null,
      problema: "STRIPE_PRICE_ID_BLACK_FRIDAY não está configurada.",
    });
  });
});
