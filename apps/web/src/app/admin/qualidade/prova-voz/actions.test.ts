import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rodarProvaVoz } from "./actions";

const m = vi.hoisted(() => ({ auth: vi.fn(), service: vi.fn(), gerar: vi.fn() }));
vi.mock("@/lib/auth/require-admin", () => ({ requireAdmin: m.auth }));
vi.mock("@/lib/supabase/server", () => ({ createServiceRoleClient: m.service }));
vi.mock("@/lib/ia/provider", () => ({ gerarConversacional: m.gerar }));
vi.mock("next/server", () => ({ connection: async () => undefined }));

const QA = "https://bufljbmabfknzynvgoti.supabase.co";

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", QA);
  vi.stubEnv("OPENAI_API_KEY", "sk-preview-somente-neste-teste-123456");
  m.auth.mockResolvedValue({ user: { id: "ator", email: "qa-admin-dashboard@example.invalid" }, role: "admin_geral" });
  m.service.mockReturnValue({ from: () => { throw new Error("cliente não deveria nascer"); } });
  m.gerar.mockRejectedValue(new Error("modelo não deveria ser chamado"));
});
afterEach(() => vi.unstubAllEnvs());

describe("rodarProvaVoz recusa antes do modelo", () => {
  it.each([
    ["produção", "production", QA],
    ["development", "development", QA],
    ["outro projeto", "preview", "https://outro.supabase.co"],
  ])("%s não consulta admin, não abre o banco e não chama o modelo", async (_nome, ambiente, url) => {
    vi.stubEnv("VERCEL_ENV", ambiente);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", url);
    const resultado = await rodarProvaVoz();
    expect(resultado.ok).toBe(false);
    if (!resultado.ok) expect(resultado.error).toMatch(/Nenhuma chamada/);
    expect(m.auth).not.toHaveBeenCalled();
    expect(m.service).not.toHaveBeenCalled();
    expect(m.gerar).not.toHaveBeenCalled();
    expect(JSON.stringify(resultado)).not.toContain("sk-preview");
  });

  it("suporte e conta fora da lista não chamam o modelo", async () => {
    m.auth.mockResolvedValue({ user: { id: "ator", email: "qa-admin-dashboard@example.invalid" }, role: "admin_suporte" });
    expect((await rodarProvaVoz()).ok).toBe(false);
    m.auth.mockResolvedValue({ user: { id: "ator", email: "outra@example.invalid" }, role: "admin_geral" });
    expect((await rodarProvaVoz()).ok).toBe(false);
    expect(m.service).not.toHaveBeenCalled();
    expect(m.gerar).not.toHaveBeenCalled();
  });
});
