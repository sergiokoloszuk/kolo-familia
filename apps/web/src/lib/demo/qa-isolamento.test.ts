import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
const m = vi.hoisted(() => ({ auth: vi.fn(), cliente: vi.fn(), familia: vi.fn(), outbound: vi.fn(), modelo: vi.fn() }));
vi.mock("@supabase/ssr", () => ({ createServerClient: m.auth }));
vi.mock("@supabase/supabase-js", () => ({ createClient: m.cliente }));
vi.mock("@/lib/supabase/server", () => ({ createServiceRoleClient: m.cliente }));
vi.mock("@/lib/auth/current-family", () => ({ resolveFamily: m.familia }));
vi.mock("@/lib/ayla/whatsappSender", () => ({ enviarTexto: m.outbound }));
vi.mock("@/lib/ia/provider", () => ({ gerarConversacional: m.modelo }));
import { rotaDemo } from "./http";
const F = "11111111-1111-4111-8111-111111111111", U = "22222222-2222-4222-8222-222222222222";
const HOST = "demo-qa.vercel.app";
const PESSOA = { nome: "QA-GROK-20261130 Responsável", email: "qa@example.invalid", whatsapp: "11900000000", aceite: true };
let db: BancoMemoria;
function req(rota = "codigo", corpo: Record<string, unknown> = PESSOA, cookie = true, origem = `https://${HOST}`) {
  return new NextRequest(`https://${HOST}/api/demo/${rota}`, { method: "POST", headers: { origin: origem, "content-type": "application/json", ...(cookie ? { cookie: "sb-bufljbmabfknzynvgoti-auth-token=fixture-qa" } : {}) }, body: JSON.stringify(corpo) });
}
beforeEach(() => {
  vi.resetAllMocks(); db = new BancoMemoria().semear("controle_acessos", [{ user_id: U, role: "admin_suporte", ativo: true }]);
  vi.stubEnv("VERCEL_ENV", "preview"); vi.stubEnv("VERCEL_GIT_COMMIT_REF", "codex/plano-v51-isolado-20261130"); vi.stubEnv("VERCEL_URL", HOST);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://bufljbmabfknzynvgoti.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "fixture-publica-qa"); vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "fixture-servidor-qa");
  vi.stubEnv("DEMO_AYLA_HABILITADA", "1"); vi.stubEnv("AYLA_WEB_CANDIDATA", "1"); vi.stubEnv("AYLA_WEB_CANDIDATA_FAMILIAS", F);
  m.cliente.mockReturnValue(db.cliente()); m.auth.mockReturnValue({ auth: { getUser: async () => ({ data: { user: { id: U, email: "qa-admin-dashboard@example.invalid", email_confirmed_at: "2026-11-30T12:00:00Z" } }, error: null }) } });
  m.familia.mockResolvedValue({ data: { id: F } });
});
afterEach(() => vi.unstubAllEnvs());
describe("todas as portas da demonstração QA fecham antes de escrita/envio/modelo", () => {
  it.each(["codigo", "confirmar", "mensagem", "encerrar"])("%s não executa em Production mesmo com flag ligada", async rota => {
    vi.stubEnv("VERCEL_ENV", "production"); const executar = vi.fn(async () => ({ ok: true }));
    const r = await rotaDemo(req(rota), executar); expect(r.status).toBe(403); expect(executar).not.toHaveBeenCalled(); expect(m.cliente).not.toHaveBeenCalled(); expect(m.auth).not.toHaveBeenCalled();
  });
  it.each(["branch", "host", "banco", "cookie", "familia", "papel", "origem"])("bloqueio %s não deixa a operação passar", async motivo => {
    if (motivo === "branch") vi.stubEnv("VERCEL_GIT_COMMIT_REF", "outra-branch");
    if (motivo === "host") vi.stubEnv("VERCEL_URL", "outro.vercel.app");
    if (motivo === "banco") vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://banco-nao-aprovado.invalid");
    if (motivo === "familia") m.familia.mockResolvedValue({ data: { id: "33333333-3333-4333-8333-333333333333" } });
    if (motivo === "papel") db.tabelas.set("controle_acessos", []);
    const executar = vi.fn(async () => ({ ok: true }));
    const r = await rotaDemo(req("codigo", PESSOA, motivo !== "cookie", motivo === "origem" ? "https://outra.invalid" : `https://${HOST}`), executar);
    expect(r.status).toBeGreaterThanOrEqual(400); expect(executar).not.toHaveBeenCalled(); expect(m.outbound).not.toHaveBeenCalled(); expect(m.modelo).not.toHaveBeenCalled(); expect(db.escritas).toHaveLength(0);
  });
  it("QA autorizada captura código somente na resposta autenticada e nunca envia WhatsApp", async () => {
    const r = await rotaDemo(req(), async (_corpo, deps) => { await deps.enviarWhatsApp({ phoneE164: "+5511900000000", texto: "Código: 123456" }); return { ok: true, demoId: "sessao-qa" }; });
    expect(r.status).toBe(200); expect(await r.json()).toMatchObject({ ok: true, simulado: true, codigoSimulado: "123456" });
    expect(m.outbound).not.toHaveBeenCalled(); expect(r.headers.get("x-robots-tag")).toContain("noindex");
  });
  it("não aceita identidade real ou outra sessão/token mesmo autenticada", async () => {
    const executar = vi.fn(async () => ({ ok: true }));
    expect((await rotaDemo(req("codigo", { ...PESSOA, nome: "Outra identidade" }), executar)).status).toBe(403);
    expect((await rotaDemo(req("mensagem", { token: "token-que-nao-pertence-a-qa" }), executar)).status).toBe(403);
    expect(executar).not.toHaveBeenCalled(); expect(db.escritas).toHaveLength(0);
  });
});
