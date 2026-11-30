import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { resetMinhaConta, resetContaPorEmail, seedExemplo } from "./actions";

const m = vi.hoisted(() => ({
  auth: vi.fn(), service: vi.fn(), listUsers: vi.fn(), revalidate: vi.fn(),
  role: "admin_geral", email: "qa-admin-dashboard@example.invalid",
}));
vi.mock("@/lib/auth/require-admin", () => ({ requireAdmin: m.auth }));
vi.mock("@/lib/supabase/server", () => ({ createServiceRoleClient: m.service }));
vi.mock("next/cache", () => ({ revalidatePath: m.revalidate }));

const QA = "https://bufljbmabfknzynvgoti.supabase.co";
const ACTOR = "11111111-1111-4111-8111-111111111111";
const TARGET = "22222222-2222-4222-8222-222222222222";
let db: BancoMemoria;
const acoes = [
  ["reset próprio", () => resetMinhaConta()],
  ["reset por e-mail", () => resetContaPorEmail("qa-owner-a-dashboard@example.invalid")],
  ["exemplo", () => seedExemplo()],
] as const;

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", QA);
  vi.stubGlobal("fetch", vi.fn(() => { throw Error("REDE_PROIBIDA_NO_TESTE"); }));
  m.role = "admin_geral"; m.email = "qa-admin-dashboard@example.invalid";
  db = new BancoMemoria();
  db.semear("family_accounts", [{ id: "familia-qa", user_id: ACTOR }, { id: "familia-alvo-qa", user_id: TARGET }]);
  db.semear("ayla_preferences", [{ family_account_id: "familia-qa", desativada: true, consentimento_em: null }]);
  m.auth.mockImplementation(async () => ({ user: { id: ACTOR, email: m.email }, role: m.role }));
  m.listUsers.mockResolvedValue({ data: { users: [{ id: TARGET, email: "qa-owner-a-dashboard@example.invalid" }] }, error: null });
  m.service.mockImplementation(() => ({
    from: (tabela: string) => db.from(tabela),
    auth: { admin: { listUsers: m.listUsers } },
  }));
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("Testes Admin: bloqueio no servidor, inclusive chamada direta sem a UI", () => {
  for (const [cenario, ambiente, url] of [
    ["Production", "production", QA],
    ["ambiente ausente", "", QA],
    ["development", "development", QA],
    ["Preview com outro projeto", "preview", "https://outro-projeto.supabase.co"],
    ["Preview sem URL", "preview", ""],
    ["Preview com credenciais na URL", "preview", "https://usuario@bufljbmabfknzynvgoti.supabase.co"],
    ["Preview com caminho", "preview", `${QA}/rest/v1`],
  ]) it.each(acoes)(`${cenario}: %s não cria cliente, consulta identidade nem escreve`, async (_nome, executar) => {
    vi.stubEnv("VERCEL_ENV", ambiente); vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", url);
    expect((await executar()).ok).toBe(false);
    expect(m.auth).not.toHaveBeenCalled(); expect(m.service).not.toHaveBeenCalled();
    expect(m.listUsers).not.toHaveBeenCalled(); expect(db.escritas).toHaveLength(0);
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each(acoes)("Suporte não executa %s por chamada direta", async (_nome, executar) => {
    m.role = "admin_suporte";
    expect((await executar()).ok).toBe(false);
    expect(m.service).not.toHaveBeenCalled(); expect(m.listUsers).not.toHaveBeenCalled();
    expect(db.escritas).toHaveLength(0); expect(fetch).not.toHaveBeenCalled();
  });
  it.each(acoes)("Conteúdo não executa %s por chamada direta", async (_nome, executar) => {
    m.role = "admin_conteudo";
    expect((await executar()).ok).toBe(false); expect(m.service).not.toHaveBeenCalled();
    expect(db.escritas).toHaveLength(0);
  });
  it.each(acoes)("Admin Geral fora da allowlist não executa %s", async (_nome, executar) => {
    m.email = "admin@example.invalid";
    expect((await executar()).ok).toBe(false); expect(m.service).not.toHaveBeenCalled();
    expect(db.escritas).toHaveLength(0);
  });
  it.each(["familia@example.invalid", "qa-owner-c-dashboard@example.invalid", "qa-owner-a-dashboard@example.invalid.attacker.test"])("alvo %s é negado antes de buscar usuários", async email => {
    expect((await resetContaPorEmail(email)).ok).toBe(false);
    expect(m.auth).not.toHaveBeenCalled(); expect(m.service).not.toHaveBeenCalled();
    expect(m.listUsers).not.toHaveBeenCalled(); expect(db.escritas).toHaveLength(0);
  });
  it("falha de autenticação não cria o cliente privilegiado", async () => {
    m.auth.mockRejectedValueOnce(Error("Sem sessão"));
    expect((await resetMinhaConta()).ok).toBe(false); expect(m.service).not.toHaveBeenCalled();
    expect(db.escritas).toHaveLength(0);
  });
});

describe("Testes Admin: positivos autorizados só com banco em memória", () => {
  it.each(acoes)("Admin Geral QA pode executar %s no projeto de Preview", async (_nome, executar) => {
    expect(await executar()).toEqual({ ok: true });
    expect(m.service).toHaveBeenCalledTimes(1); expect(db.escritas.length).toBeGreaterThan(0);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("reset por e-mail normaliza somente o alvo QA permitido e não apaga a família do ator", async () => {
    expect(await resetContaPorEmail("  QA-OWNER-A-DASHBOARD@EXAMPLE.INVALID ")).toEqual({ ok: true });
    expect(db.escritas.filter(e => e.tabela === "family_accounts" && e.op === "delete").map(e => e.linha.user_id)).toEqual([TARGET]);
  });
  it("exemplo não fabrica consentimento nem habilita WhatsApp", async () => {
    expect(await seedExemplo()).toEqual({ ok: true });
    expect(db.linhas("ayla_preferences")[0]).toMatchObject({ desativada: true, consentimento_em: null });
    expect(db.linhas("family_accounts").find(f => f.user_id === ACTOR)?.whatsapp_e164).toBeNull();
    expect(db.escritas.filter(e => e.tabela === "ayla_preferences").every(e => e.linha.desativada === true && e.linha.consentimento_em === null)).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("falha retornada pela escrita é propagada como falha", async () => {
    db.falhamAoEscrever.add("membros_atipicos");
    expect((await seedExemplo()).ok).toBe(false);
  });
  it("se suspender a Ayla falha, não apaga nem substitui dados da família", async () => {
    db.falhamAoEscrever.add("ayla_preferences");
    expect((await seedExemplo()).ok).toBe(false);
    expect(db.escritas).toHaveLength(0);
  });
  it("falha posterior mantém a Ayla previamente ativa suspensa, sem consentimento fabricado", async () => {
    Object.assign(db.linhas("ayla_preferences")[0], { desativada: false, consentimento_em: "consentimento-anterior-da-fixture" });
    db.falhamAoEscrever.add("membros_atipicos");
    expect((await seedExemplo()).ok).toBe(false);
    expect(db.linhas("ayla_preferences")[0]).toMatchObject({ desativada: true, consentimento_em: null });
    expect(db.escritas.every(e => e.tabela === "ayla_preferences")).toBe(true);
  });
  it.each(["qa-admin-dashboard@example.invalid", "qa-owner-a-dashboard@example.invalid", "qa-owner-b-dashboard@example.invalid"])("ator QA permitido %s mantém controle positivo", async email => {
    m.email = email;
    expect(await resetMinhaConta()).toEqual({ ok: true });
  });
});
