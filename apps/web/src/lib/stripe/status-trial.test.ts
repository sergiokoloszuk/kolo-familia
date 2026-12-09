import { describe, expect, it } from "vitest";
import { forcaDaEvidencia } from "./status";

describe("nenhum Trial novo por evento genérico do Stripe", () => {
  it("trialing é evidência neutra, nunca prova de pagamento", () => {
    expect(forcaDaEvidencia("trialing")).toBe("neutra");
  });

  it("somente active é evidência positiva de acesso pago", () => {
    expect(forcaDaEvidencia("active")).toBe("paga");
    expect(forcaDaEvidencia("incomplete")).toBe("neutra");
    expect(forcaDaEvidencia("past_due")).toBe("negativa");
  });
});
