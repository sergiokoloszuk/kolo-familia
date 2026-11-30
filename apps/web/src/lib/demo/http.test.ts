import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { NextRequest } from "next/server";

/**
 * A casca HTTP da demonstração: FAIL-CLOSED sem a variável, e CORS só para a
 * landing autorizada. Nada aqui chama banco, Z-API nem modelo.
 */

vi.mock("@/lib/supabase/server", () => ({ createServiceRoleClient: () => ({}) }));
const spies = vi.hoisted(() => ({ client: vi.fn(() => ({})), sender: vi.fn(async () => { throw Error("WHATSAPP_REAL_PROIBIDO"); }) }));
vi.mock("@supabase/supabase-js", () => ({ createClient: spies.client }));
vi.mock("@/lib/auth/acesso-link", () => ({ appUrlPublica: () => "https://app.example.invalid" }));
vi.mock("@/lib/ayla/whatsappSender", () => ({
  enviarTexto: spies.sender,
}));
vi.mock("@/lib/ia/provider", () => ({
  gerarConversacional: async () => {
    throw new Error("não pode chamar modelo em teste");
  },
}));

const { rotaDemo, preflight, statusDoMotivo, dependenciasReais } = await import("./http");
const { previaIsolada, hostDaPreviaPermitido } = await import("./previa");

function req(origem: string | null, corpo = "{}"): NextRequest {
  return {
    nextUrl: new URL("https://landing-qa.vercel.app/api/demo/codigo"),
    headers: { get: (k: string) => (k.toLowerCase() === "origin" ? origem : null) },
    text: async () => corpo,
  } as unknown as NextRequest;
}

beforeEach(() => {
  vi.stubEnv("VERCEL_ENV", "production");vi.stubEnv("DEMO_PREVIA_ISOLADA", "");
  vi.stubEnv("DEMO_AYLA_HABILITADA", "");vi.stubEnv("DEMO_ORIGENS_PERMITIDAS", "");
  spies.client.mockClear();spies.sender.mockClear();
});
afterEach(() => { vi.unstubAllEnvs(); });

describe("liga/desliga", () => {
  it("MORDE: sem DEMO_AYLA_HABILITADA=1, responde 503 e não executa nada", async () => {
    const executar = vi.fn(async () => ({ ok: true }));
    const r = await rotaDemo(req("https://www.kolofamilia.com.br"), executar);
    expect(r.status).toBe(503);
    expect(executar).not.toHaveBeenCalled();
  });

  it("ligada: corpo inválido é 400, sem executar", async () => {
    process.env.DEMO_AYLA_HABILITADA = "1";
    const executar = vi.fn(async () => ({ ok: true }));
    const r = await rotaDemo(req("https://app.example.invalid", "não é json"), executar);
    expect(r.status).toBe(400);
    expect(executar).not.toHaveBeenCalled();
  });

  it("ligada: o status sai do motivo", async () => {
    process.env.DEMO_AYLA_HABILITADA = "1";
    const r = await rotaDemo(req("https://app.example.invalid"), async () => ({ ok: false, motivo: "ja_usou" }));
    expect(r.status).toBe(409);
    expect(statusDoMotivo("cooldown")).toBe(429);
    expect(statusDoMotivo("token_invalido")).toBe(401);
    expect(statusDoMotivo("qualquer")).toBe(500);
  });
});

describe("Preview da landing — isolamento antes dos clientes/envios", () => {
  function configurarPreview() {
    vi.stubEnv("VERCEL_ENV", "preview");vi.stubEnv("VERCEL_GIT_COMMIT_REF", "codex/landing-previa-otp-20261127");
    vi.stubEnv("VERCEL_URL", "landing-qa.vercel.app");vi.stubEnv("DEMO_AYLA_HABILITADA", "1");
  }
  it("a branch Preview se isola mesmo sem flag e só aceita seu host", () => {
    configurarPreview();expect(previaIsolada()).toBe(true);
    expect(hostDaPreviaPermitido("landing-qa.vercel.app")).toBe(true);
    expect(hostDaPreviaPermitido("outra-previa.vercel.app")).toBe(false);
    vi.stubEnv("VERCEL_GIT_COMMIT_REF", "codex/outra-frente");expect(previaIsolada()).toBe(false);
  });
  it("projeto diferente de QA é rejeitado antes de criar cliente", () => {
    configurarPreview();vi.stubEnv("DEMO_PREVIEW_SUPABASE_URL", "https://outro.example.invalid");
    vi.stubEnv("DEMO_PREVIEW_SERVICE_ROLE_KEY", "fixture-sem-validade");
    expect(() => dependenciasReais()).toThrow("Banco isolado");expect(spies.client).not.toHaveBeenCalled();
  });
  it("QA validado mantém envio físico bloqueado, mesmo com credencial fictícia preenchida", async () => {
    configurarPreview();vi.stubEnv("DEMO_PREVIEW_SUPABASE_URL", "https://bufljbmabfknzynvgoti.supabase.co");
    vi.stubEnv("DEMO_PREVIEW_SERVICE_ROLE_KEY", "fixture-sem-validade");
    const deps=dependenciasReais();expect(spies.client).toHaveBeenCalledTimes(1);
    await expect(deps.enviarWhatsApp({phoneE164:"+5511900000000",texto:"Fixture"})).rejects.toThrow("bloqueados");
    expect(spies.sender).not.toHaveBeenCalled();
  });
  it("origem ausente é 403 antes da execução, não um corpo inválido", async () => {
    configurarPreview();const executar=vi.fn(async()=>({ok:true}));
    const r=await rotaDemo(req(null,"não é json"),executar);
    expect(r.status).toBe(403);expect(executar).not.toHaveBeenCalled();
    expect(r.headers.get("X-Robots-Tag")).toContain("noindex");
  });
});

describe("CORS", () => {
  it("só a origem permitida recebe o cabeçalho", async () => {
    process.env.DEMO_ORIGENS_PERMITIDAS = "https://www.kolofamilia.com.br, https://landing.exemplo.com/";
    const ok = preflight(req("https://landing.exemplo.com"));
    expect(ok.headers.get("Access-Control-Allow-Origin")).toBe("https://landing.exemplo.com");
    const fora = preflight(req("https://golpe.exemplo.com"));
    expect(fora.headers.get("Access-Control-Allow-Origin")).toBeNull();
  });
});
