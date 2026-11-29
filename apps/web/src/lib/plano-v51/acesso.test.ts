import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const m = vi.hoisted(() => ({ familia: vi.fn(), admin: vi.fn() }));
vi.mock("@/lib/auth/require-user", () => ({ loadFamilyContext: m.familia }));
vi.mock("@/lib/auth/require-admin", () => ({ requireAdmin: m.admin }));
import { conferirAcessoAoPlano } from "./acesso";
beforeEach(() => { vi.clearAllMocks(); m.familia.mockResolvedValue({ user: { id: "ator-ficticio" }, family: { id: "familia-ficticia" }, supabase: {} }); m.admin.mockRejectedValue(new Error("Não é staff")); });
afterEach(() => vi.unstubAllEnvs());
describe("Plano familiar e painel interno são acessos diferentes", () => {
  it("produção permite família autenticada sem exigir papel Admin", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    expect(await conferirAcessoAoPlano()).toMatchObject({ family: { id: "familia-ficticia" } });
    expect(m.admin).not.toHaveBeenCalled();
  });
  it("ausência de família não autoriza leitura/escrita do Plano", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    m.familia.mockResolvedValue({ user: { id: "ator-ficticio" }, family: null, supabase: {} });
    await expect(conferirAcessoAoPlano()).rejects.toThrow("Família não inicializada");
  });
  it("falha de autenticação permanece bloqueante", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    m.familia.mockRejectedValue(new Error("login necessário"));
    await expect(conferirAcessoAoPlano()).rejects.toThrow("login necessário");
  });
  it("Preview de branch sem isolamento confirmado não ganha acesso por ser Admin", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_GIT_COMMIT_REF", "branch-ficticia-sem-vinculo");
    m.admin.mockResolvedValue({});
    await expect(conferirAcessoAoPlano()).rejects.toThrow("banco de teste");
  });
});
