import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import type { Dependencias } from "./servico";

const ctx = vi.hoisted(() => ({ deps: undefined as unknown as Dependencias }));
const proibidos = vi.hoisted(() => ({ sender: vi.fn(() => { throw Error("WHATSAPP_REAL_PROIBIDO"); }),
  modelo: vi.fn(() => { throw Error("MODELO_REAL_PROIBIDO"); }),
  produto: vi.fn(() => { throw Error("BANCO_REAL_PROIBIDO"); }),
  client: vi.fn(() => { throw Error("CLIENT_REAL_PROIBIDO"); }) }));
vi.mock("@/lib/log", () => ({ logEvent: async () => {}, logServerError: async () => {} }));
vi.mock("@/lib/ayla/whatsappSender", () => ({ enviarTexto: proibidos.sender }));
vi.mock("@/lib/ia/provider", () => ({ MODELO_CONVERSA: { openai: "modelo-falso" }, gerarConversacional: proibidos.modelo }));
vi.mock("@/lib/supabase/server", () => ({ createServiceRoleClient: proibidos.produto }));
vi.mock("@supabase/supabase-js", () => ({ createClient: proibidos.client }));
vi.mock("@/lib/auth/acesso-link", () => ({ appUrlPublica: () => "https://landing-qa.vercel.app" }));
vi.mock("@/lib/demo/http", async () => {
  const real = await import("../../../../../outputs/demo-integrada-20261129/landing-patch/apps/web/src/lib/demo/http");
  return { ...real, rotaDemo: (req: NextRequest, executar: Parameters<typeof real.rotaDemo>[1]) => real.rotaDemo(req, executar, () => ctx.deps) };
});

const codigo = await import("@/app/api/demo/codigo/route");
const confirmar = await import("@/app/api/demo/confirmar/route");
const mensagem = await import("@/app/api/demo/mensagem/route");
const encerrar = await import("@/app/api/demo/encerrar/route");
const envelope = await import("../../../../../outputs/demo-integrada-20261129/landing-patch/apps/web/src/lib/demo/http");
const PESSOA = { nome: "Responsável QA", email: "qa@example.invalid", whatsapp: "11900000000", aceite: true };
let db: BancoMemoria, enviosFicticios: string[], agora: number;
const gerar = vi.fn<Dependencias["gerar"]>();

beforeEach(() => {
  vi.stubEnv("DEMO_AYLA_HABILITADA", "1"); vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("VERCEL_GIT_COMMIT_REF", "codex/landing-previa-otp-20261127");
  vi.stubEnv("VERCEL_URL", "landing-qa.vercel.app"); vi.stubEnv("DEMO_PREVIA_ISOLADA", "");
  vi.stubEnv("DEMO_PREVIEW_SUPABASE_URL", ""); vi.stubEnv("DEMO_PREVIEW_SERVICE_ROLE_KEY", "");
  db = new BancoMemoria(); enviosFicticios = []; agora = Date.parse("2026-11-29T15:00:00-03:00");
  gerar.mockReset(); gerar.mockImplementation(async entrada => ({ texto: entrada.system.includes("RESUMO") ? "Resumo FICTÍCIO para testar a tela." : "Resposta FICTÍCIA, sem avaliação de voz.", provider: "openai", model: "modelo-falso", tokensIn: 1, tokensOut: 1, cacheRead: 0, cacheWrite: 0, ms: 0, motivoDeParada: "stop" }));
  ctx.deps = { admin: db.cliente(), agora: () => agora, gerar,
    enviarWhatsApp: async p => { enviosFicticios.push(p.texto); return { messageId: "ficticio-sem-envio-fisico" }; } };
  Object.values(proibidos).forEach(fn => fn.mockClear());
});
afterEach(() => { vi.unstubAllEnvs(); });

function req(rota: string, corpo: Record<string, unknown>, origin = "https://landing-qa.vercel.app") {
  return new NextRequest(`https://landing-qa.vercel.app/api/demo/${rota}`, { method: "POST", headers: { origin, "content-type": "application/json" }, body: JSON.stringify(corpo) });
}
function obterCodigo() { return enviosFicticios.at(-1)?.match(/\b\d{6}\b/)?.[0] ?? ""; }
async function iniciar() {
  const p = await (await codigo.POST(req("codigo", PESSOA))).json();
  expect(p.ok).toBe(true); expect(p).not.toHaveProperty("codigo");
  const c = await (await confirmar.POST(req("confirmar", { demoId: p.demoId, codigo: obterCodigo() }))).json();
  expect(c.ok).toBe(true); return { demoId: p.demoId as string, token: c.token as string };
}

describe("quatro APIs reais — fixtures injetadas, nenhum WhatsApp/modelo/banco real", () => {
  it("código único → confirmação → conversa → resumo na tela; chamadas reais proibidas não disparam", async () => {
    const { token } = await iniciar();
    const m = await (await mensagem.POST(req("mensagem", { token, texto: "Meu filho tem 5 anos. Quero compreender a rotina." }))).json();
    expect(m).toMatchObject({ ok: true, resposta: "Resposta FICTÍCIA, sem avaliação de voz." });
    const f = await (await encerrar.POST(req("encerrar", { token }))).json();
    expect(f).toMatchObject({ ok: true, resumo: "Resumo FICTÍCIO para testar a tela.", resumoEnviado: true });
    expect(enviosFicticios).toHaveLength(2); expect(gerar).toHaveBeenCalledTimes(2);
    expect(db.linhas("demonstracao_mensagens")).toHaveLength(2);
    for (const fn of Object.values(proibidos)) expect(fn).not.toHaveBeenCalled();
    const segundo = await (await codigo.POST(req("codigo", PESSOA))).json(); expect(segundo).toEqual({ ok: false, motivo: "ja_usou" });
  });

  it("sem credencial QA não constrói banco nem transportes; requisição real continua 503", async () => {
    const executar = vi.fn(async () => ({ ok: true }));
    const r = await envelope.rotaDemo(req("codigo", PESSOA), executar);
    expect(r.status).toBe(503); expect(await r.json()).toEqual({ ok: false, motivo: "ambiente_indisponivel" });
    expect(executar).not.toHaveBeenCalled(); for (const fn of Object.values(proibidos)) expect(fn).not.toHaveBeenCalled();
  });

  it("origem diferente é bloqueada antes das quatro APIs, sem consultar banco", async () => {
    for (const [rota, handler] of [["codigo", codigo.POST], ["confirmar", confirmar.POST], ["mensagem", mensagem.POST], ["encerrar", encerrar.POST]] as const) {
      const r = await handler(req(rota, {}, "https://outro-preview.vercel.app")); expect(r.status).toBe(403);
    }
    expect(db.escritas).toHaveLength(0); expect(enviosFicticios).toHaveLength(0); expect(gerar).not.toHaveBeenCalled();
  });

  it("OTP errado não abre conversa e terceiro erro bloqueia; prazo de dez minutos continua real", async () => {
    const p = await (await codigo.POST(req("codigo", PESSOA))).json();
    const correto = obterCodigo(), errado = correto === "000000" ? "111111" : "000000";
    for (let i = 0; i < 3; i++) {
      const r = await (await confirmar.POST(req("confirmar", { demoId: p.demoId, codigo: errado }))).json();
      expect(r.motivo).toBe(i < 2 ? "codigo_errado" : "max_tentativas");
    }
    expect(gerar).not.toHaveBeenCalled(); expect(db.linhas("demonstracao_mensagens")).toHaveLength(0);
    agora += 600_001;
    const r = await (await confirmar.POST(req("confirmar", { demoId: p.demoId, codigo: correto }))).json(); expect(r.motivo).toBe("expirado");
  });

  it("padrão de rotina consulta modelo falso; emergência atual interrompe sem BP/modelo", async () => {
    const { token } = await iniciar();
    const rotina = await (await mensagem.POST(req("mensagem", { token, texto: "Quando se frustra, bate a cabeça. Não está acontecendo agora. É um padrão." }))).json();
    expect(rotina.ok).toBe(true); expect(gerar).toHaveBeenCalledTimes(1);
    const risco = await (await mensagem.POST(req("mensagem", { token, texto: "Agora ele não respira." }))).json();
    expect(risco.resposta).toBe("Ligue 192 (SAMU) agora."); expect(gerar).toHaveBeenCalledTimes(1);
  });
});
