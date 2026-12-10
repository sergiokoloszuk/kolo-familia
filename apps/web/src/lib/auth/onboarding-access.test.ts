import { describe, expect, it } from "vitest";
import { pagamentoLiberaOnboarding } from "./onboarding-access";

const AGORA = new Date("2026-12-10T15:00:00.000Z").getTime();

describe("pagamento antes do onboarding", () => {
  it("bloqueia ausência de assinatura, cancelamento e Trial ainda válido", () => {
    expect(pagamentoLiberaOnboarding(null, AGORA)).toBe(false);
    expect(pagamentoLiberaOnboarding({ status: "canceled" }, AGORA)).toBe(false);
    expect(pagamentoLiberaOnboarding({
      status: "trialing",
      trial_ends_at: "2026-12-17T15:00:00.000Z",
    }, AGORA)).toBe(false);
  });

  it("libera assinatura ativa e cortesia válida", () => {
    expect(pagamentoLiberaOnboarding({ status: "active" }, AGORA)).toBe(true);
    expect(pagamentoLiberaOnboarding({
      status: "canceled",
      cortesia: true,
      cortesia_ate: "2026-12-11T15:00:00.000Z",
    }, AGORA)).toBe(true);
  });

  it("não usa a graça de cobrança para abrir o primeiro onboarding", () => {
    expect(pagamentoLiberaOnboarding({
      status: "past_due",
      pagamento_falhou_em: "2026-12-09T15:00:00.000Z",
    }, AGORA)).toBe(false);
    expect(pagamentoLiberaOnboarding({
      status: "past_due",
      pagamento_falhou_em: "2026-12-07T14:59:59.000Z",
    }, AGORA)).toBe(false);
    expect(pagamentoLiberaOnboarding({ status: "past_due" }, AGORA)).toBe(false);
  });
});
