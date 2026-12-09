import { describe, expect, it } from "vitest";
import { destinoOperacionalValido, normalizarDestinoOperacional } from "./destino-operacional";

describe("destino operacional", () => {
  it("acrescenta o DDI brasileiro ao número digitado com DDD", () => {
    expect(normalizarDestinoOperacional("(11) 99999-8888")).toBe("+5511999998888");
  });

  it("preserva o E.164 brasileiro já completo", () => {
    expect(normalizarDestinoOperacional("+55 11 99999-8888")).toBe("+5511999998888");
  });

  it("rejeita valor ausente ou sem DDD", () => {
    expect(destinoOperacionalValido(undefined)).toBe(false);
    expect(destinoOperacionalValido("99999-8888")).toBe(false);
  });
});
