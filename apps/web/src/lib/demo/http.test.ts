import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { NextRequest } from "next/server";

/**
 * A casca HTTP da demonstração: FAIL-CLOSED sem a variável, e CORS só para a
 * landing autorizada. Nada aqui chama banco, Z-API nem modelo.
 */

vi.mock("@/lib/supabase/server", () => ({ createServiceRoleClient: () => ({}) }));
vi.mock("@/lib/ayla/whatsappSender", () => ({
  enviarTexto: async () => {
    throw new Error("não pode enviar em teste");
  },
}));
vi.mock("@/lib/ia/provider", () => ({
  gerarConversacional: async () => {
    throw new Error("não pode chamar modelo em teste");
  },
}));

const { rotaDemo, preflight, statusDoMotivo } = await import("./http");

function req(origem: string | null, corpo = "{}"): NextRequest {
  return new NextRequest("https://demo-qa.vercel.app/api/demo/codigo", { method: "POST", headers: origem ? { origin: origem } : {}, body: corpo });
}

beforeEach(() => {
  vi.stubEnv("DEMO_AYLA_HABILITADA", "0"); vi.stubEnv("VERCEL_ENV", "preview"); vi.stubEnv("VERCEL_GIT_COMMIT_REF", "codex/plano-v51-isolado-20261130");
  vi.stubEnv("VERCEL_URL", "demo-qa.vercel.app"); vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://bufljbmabfknzynvgoti.supabase.co");
});
afterEach(() => vi.unstubAllEnvs());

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
    const r = await rotaDemo(req("https://demo-qa.vercel.app", "não é json"), executar);
    expect(r.status).toBe(400);
    expect(executar).not.toHaveBeenCalled();
  });

  it("o status sai do motivo sem contornar autenticação QA", () => {
    expect(statusDoMotivo("ja_usou")).toBe(409);
    expect(statusDoMotivo("cooldown")).toBe(429);
    expect(statusDoMotivo("token_invalido")).toBe(401);
    expect(statusDoMotivo("qualquer")).toBe(500);
  });
});

describe("CORS", () => {
  it("só a origem permitida recebe o cabeçalho", async () => {
    const ok = preflight(req("https://demo-qa.vercel.app"));
    expect(ok.headers.get("Access-Control-Allow-Origin")).toBe("https://demo-qa.vercel.app");
    const fora = preflight(req("https://golpe.exemplo.com"));
    expect(fora.headers.get("Access-Control-Allow-Origin")).toBeNull();
  });
});
