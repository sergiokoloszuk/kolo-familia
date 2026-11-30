import { afterEach, describe, expect, it, vi } from "vitest";
import { resumoTrialAdmin } from "./resumo-trial";
describe("regra Admin 30/11 · não altera direitos", () => {
  it("15 dias desde entrada, com fim gravado separado", () => {
    const entrada = { inicioPadrao: "2026-11-20T12:00:00Z", fim: "2026-11-27T12:00:00Z", hoje: new Date("2026-11-30T12:00:00Z") };
    expect(resumoTrialAdmin(entrada)).toMatchObject({ regime: "historico", duracaoDias: 15, diasUsados: 11, fimCalculado: "2026-12-05T12:00:00.000Z", fimRegistrado: entrada.fim, divergencia: true });
    expect(entrada.fim).toBe("2026-11-27T12:00:00Z");
  });
  it("corte meia-noite de Brasília, não UTC", () => {
    expect(resumoTrialAdmin({ inicioPadrao: "2026-12-01T02:59:59Z", fim: "", hoje: new Date("2026-12-02T12:00:00Z") })).toMatchObject({ regime: "historico", duracaoDias: 15 });
    expect(resumoTrialAdmin({ inicioPadrao: "2026-12-01T03:00:00Z", fim: "2026-12-08T03:00:00Z", hoje: new Date("2026-12-02T12:00:00Z") })).toMatchObject({ regime: "sem_trial", duracaoDias: null, diasUsados: null, fimCalculado: null });
  });
  it("data ausente mantém incerteza", () => {
    expect(resumoTrialAdmin({ inicioPadrao: "", fim: "2026-12-08T03:00:00Z", hoje: new Date("2026-12-02T12:00:00Z") })).toMatchObject({ regime: "incerto", duracaoDias: null, diasUsados: null, fimCalculado: null });
  });
});

import { carregarJornadaAdmin } from "@/lib/analytics/jornada";
import type { SupabaseClient } from "@supabase/supabase-js";
vi.mock("@/lib/analytics/internos", () => ({ familiasInternas: async () => new Set() }));
afterEach(() => vi.useRealTimers());

function bancoEntrada(entrada: string, fim: string) {
  const dados = {
    family_accounts: [{ id: "QA-GROK-20261130", created_at: entrada, onboarding_completed: true, onboarding_step: 7 }],
    subscription_accesses: [{ family_account_id: "QA-GROK-20261130", status: "trialing", trial_ends_at: fim }],
    user_events: [{ family_account_id: "QA-GROK-20261130", evento: "plano_gerado", created_at: "2026-12-04T12:00:00Z" }],
  } as Record<string, unknown[]>;
  const banco = { from(t: string) { const q = { select() { return q; }, gte() { return q; }, not() { return q; }, eq() { return q; }, order() { return q; }, then(resolve: (r: unknown) => unknown) { return Promise.resolve({ data: dados[t] ?? [], error: null }).then(resolve); } }; return q; } } as unknown as SupabaseClient;
  return { banco, dados };
}
describe("Jornada Admin por coorte", () => {
  it("dia 8 não é reta final dos 15 dias e a leitura não altera o registro", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-04T12:00:00Z"));
    const { banco, dados } = bancoEntrada("2026-11-27T12:00:00Z", "2026-12-04T12:00:00Z"); const antes = JSON.stringify(dados);
    const d = await carregarJornadaAdmin(banco); const f = Object.values(d.porFase).flat()[0];
    expect(f.diaTrial).toBe(8); expect(f.trial?.duracaoDias).toBe(15); expect(f.fase).toBe("ativado"); expect(f.trial?.fimRegistrado).toBe("2026-12-04T12:00:00Z"); expect(JSON.stringify(dados)).toBe(antes);
  });
  it("entrada nova não recebe prazo, oportunidade ou texto de teste", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-04T12:00:00Z"));
    const { banco } = bancoEntrada("2026-12-01T03:00:00Z", "2026-12-08T03:00:00Z"); const d = await carregarJornadaAdmin(banco); const f = Object.values(d.porFase).flat()[0];
    expect(f.trial).toMatchObject({ regime: "sem_trial", duracaoDias: null, fimCalculado: null }); expect(f.diaTrial).toBe(0); expect(f.fase).not.toBe("oportunidade");
  });
});
