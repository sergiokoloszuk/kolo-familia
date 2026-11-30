import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";

const mocks = vi.hoisted(() => ({ admin: vi.fn(), db: vi.fn(), responder: vi.fn() }));
vi.mock("@/lib/auth/require-admin", () => ({ requireAdmin: mocks.admin }));
vi.mock("@/lib/supabase/server", () => ({ createServiceRoleClient: mocks.db }));
vi.mock("@/lib/ayla/experimental", () => ({ responderExperimental: mocks.responder }));
const { simular } = await import("./actions");

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://bufljbmabfknzynvgoti.supabase.co");
  const db = new BancoMemoria();
  db.semear("family_accounts", [{ id: "qa-familia", user_id: "qa-admin" }, { id: "outra", user_id: "outro" }]);
  db.semear("membros_atipicos", [{ id: "qa-membro", family_account_id: "qa-familia", ativo: true },
    { id: "outro-membro", family_account_id: "outra", ativo: true }]);
  mocks.admin.mockResolvedValue({ user: { id: "qa-admin" }, supabase: db.cliente() });
  mocks.db.mockReturnValue(db.cliente());
  mocks.responder.mockResolvedValue({ texto: "Resposta fictícia de teste.", metrica: {
    coreOrigem: "admin", coreVersao: 1, foco: "unica", consultasBanco: 5, chamadasLLM: 1,
    tokensEntrada: 100, tokensSaida: 20, msContexto: 1, msModelo: 1,
    modelo: "modelo-teste", provider: "provider-teste" } });
});
afterEach(() => vi.unstubAllEnvs());

describe("prova no simulador existente, sem ampliar acesso", () => {
  it("recusa controle fora do Preview, inclusive usando o mesmo banco QA", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    const r = await simular("qa-familia", "Relato fictício", null, [], { skills: ["comunicacao"] });
    expect(r.ok).toBe(false);
    expect(mocks.responder).not.toHaveBeenCalled();
  });
  it("recusa outro projeto de banco e skills inventadas", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://outro.supabase.co");
    expect((await simular("qa-familia", "Fala QA", null, [], { skills: ["comunicacao"] })).ok).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://bufljbmabfknzynvgoti.supabase.co");
    expect((await simular("qa-familia", "Fala QA", null, [], { skills: ["inventada"] })).ok).toBe(false);
    expect(mocks.responder).not.toHaveBeenCalled();
  });
  it("a família de outra sessão não recebe chamada de modelo", async () => {
    expect((await simular("outra", "Fala QA", null, [], { skills: ["sono"] })).ok).toBe(false);
    expect(mocks.responder).not.toHaveBeenCalled();
  });
  it("o controle explícito chega ao mesmo gerador e preserva o histórico", async () => {
    const historico = [{ quem: "mae" as const, texto: "Relato anterior QA" }, { quem: "ayla" as const, texto: "Pergunta QA" }];
    const r = await simular("qa-familia", "Fala QA", null, historico, { skills: ["comunicacao", "emocional"] });
    expect(r.ok).toBe(true);
    expect(mocks.responder).toHaveBeenCalledTimes(1);
    expect(mocks.responder.mock.calls[0][1]).toMatchObject({ origem: "simulador", turnosSimulados: historico,
      turnoClassificado: { skills: ["comunicacao", "emocional"] } });
    expect(mocks.responder.mock.calls[0][1].onPrompt).toBeTypeOf("function");
    if (r.ok) expect(r.controleSkills).toEqual(["comunicacao", "emocional"]);
  });
  it("sem controle, o caminho não-Preview continua sem novo observador nem seleção", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    await simular("qa-familia", "Fala QA", null);
    expect(mocks.responder).toHaveBeenCalledTimes(1);
    expect(mocks.responder.mock.calls[0][1]).not.toHaveProperty("onPrompt");
    expect(mocks.responder.mock.calls[0][1]).not.toHaveProperty("turnoClassificado");
  });
  it("o alvo fictício de outra família é recusado antes do modelo", async () => {
    expect((await simular("qa-familia", "Fala QA", null, [], { skills: ["sono"], membroId: "outro-membro" })).ok).toBe(false);
    expect(mocks.responder).not.toHaveBeenCalled();
    expect((await simular("qa-familia", "Fala QA", null, [], { skills: ["sono"], membroId: "qa-membro" })).ok).toBe(true);
    expect(mocks.responder.mock.calls[0][1].membroPreferidoId).toBe("qa-membro");
  });
});
