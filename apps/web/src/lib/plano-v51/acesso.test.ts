import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const m = vi.hoisted(() => ({ familia: vi.fn(), admin: vi.fn() }));
vi.mock("@/lib/auth/require-user", () => ({ loadFamilyContext: m.familia }));
vi.mock("@/lib/auth/require-admin", () => ({ requireAdmin: m.admin }));
vi.mock("next/server", () => ({ connection: async () => {} }));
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
    expect(m.familia).not.toHaveBeenCalled();
  });
  it("o guarda de Preview não roda durante o prerender: connection() vem antes do throw", () => {
    const fonte = readFileSync(new URL("./acesso.ts", import.meta.url), "utf8");
    const conexao = fonte.indexOf("await connection()");
    const guarda = fonte.indexOf("O banco de teste do Plano não está configurado.");
    expect(conexao).toBeGreaterThan(-1);
    expect(guarda).toBeGreaterThan(conexao);
  });
  it("branch candidata exata só acessa o banco QA confirmado", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_GIT_COMMIT_REF", "codex/plano-v51-isolado-20261130");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://bufljbmabfknzynvgoti.supabase.co");
    expect(await conferirAcessoAoPlano()).toMatchObject({ family: { id: "familia-ficticia" } });
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://banco-nao-autorizado.invalid");
    await expect(conferirAcessoAoPlano()).rejects.toThrow("banco de teste");
  });
});
