import { describe, expect, it } from "vitest";
import { ambientePreview, eventoDePrecoAusente } from "./preview-stripe";

describe("Preview e o aviso de preço ausente", () => {
  it("só o ambiente preview é tratado como preview", () => {
    expect(ambientePreview("preview")).toBe(true);
    expect(ambientePreview("production")).toBe(false);
    expect(ambientePreview(undefined)).toBe(false);
  });

  it("reconhece o evento antigo de price id sem esconder outra falha", () => {
    expect(eventoDePrecoAusente("planos_sync_falhou", "STRIPE_PRICE_ID_MENSAL não está configurada.")).toBe(true);
    expect(eventoDePrecoAusente("planos_sync_falhou", "permission denied")).toBe(false);
    expect(eventoDePrecoAusente("billing_nao_gravou", "STRIPE_PRICE_ID_MENSAL não está configurada.")).toBe(false);
  });
});
