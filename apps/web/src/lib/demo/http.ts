import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { gerarConversacional } from "@/lib/ia/provider";
import { resolveFamily } from "@/lib/auth/current-family";
import { candidataWebPermitida } from "@/lib/ayla-web/candidata";
import { ambienteLandingPreview, CABECALHOS_PREVIA, hostDaPreviaPermitido } from "./previa";
import { chaveDoTelefone, hash, whatsappParaE164 } from "./regras";
import { FIXTURES_DEMO_QA } from "./qa-fixtures";
import type { Dependencias } from "./servico";

/**
 * A casca HTTP de `/api/demo/*` (PEND-259).
 *
 * Candidata QA, só no Preview isolado. A flag não basta: branch, host, banco,
 * sessão, papel, família e fixture precisam ser confirmados antes da operação.
 * Código e resumo são simulados; este adaptador não possui transporte WhatsApp.
 *
 * A requisição deve vir do próprio deployment QA autorizado.
 */

export function demoHabilitada(): boolean {
  return process.env.DEMO_AYLA_HABILITADA === "1";
}

function cabecalhosCors(req: NextRequest): Record<string, string> {
  const origem = req.headers.get("origin");
  if (!origem || !req.nextUrl || !hostDaPreviaPermitido(req.nextUrl.hostname) || origem !== req.nextUrl.origin) return { Vary: "Origin" };
  return {
    "Access-Control-Allow-Origin": origem,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Max-Age": "600",
    Vary: "Origin",
  };
}

export function responder(req: NextRequest, corpo: unknown, status = 200): NextResponse {
  return NextResponse.json(corpo, { status, headers: { ...cabecalhosCors(req), ...CABECALHOS_PREVIA } });
}

export function preflight(req: NextRequest): NextResponse {
  return new NextResponse(null, { status: 204, headers: cabecalhosCors(req) });
}

/** Corpo JSON com teto de tamanho — nada de colagem de megabytes. */
export async function lerCorpo(req: NextRequest): Promise<Record<string, unknown> | null> {
  try {
    const texto = await req.text();
    if (texto.length > 8_000) return null;
    const v = JSON.parse(texto) as unknown;
    return v && typeof v === "object" ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Para onde o resumo e o fim da demonstração levam: cadastro, sem teste. */
export function linkCadastro(): string {
  return "/signup?de=demonstracao";
}

async function prepararQA(req: NextRequest, corpo: Record<string, unknown>): Promise<
  { ok: false; motivo: string; status: number } | { ok: true; deps: Dependencias; codigo: () => string | null }
> {
  if (!ambienteLandingPreview() || !hostDaPreviaPermitido(req.nextUrl.hostname)) return { ok: false, motivo: "qa_ambiente_invalido", status: 403 };
  const cookies = req.cookies.getAll();
  if (!cookies.some(c => c.name === "sb-bufljbmabfknzynvgoti-auth-token" || c.name.startsWith("sb-bufljbmabfknzynvgoti-auth-token."))) return { ok: false, motivo: "qa_nao_autenticado", status: 401 };
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const servidor = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!anon || !servidor) return { ok: false, motivo: "qa_indisponivel", status: 503 };
  const auth = createServerClient(url, anon, { auth: { autoRefreshToken: false }, cookies: { getAll: () => cookies, setAll: () => {} } });
  const { data: { user }, error } = await auth.auth.getUser();
  if (error || !user) return { ok: false, motivo: "qa_nao_autenticado", status: 401 };
  if (user.email !== "qa-admin-dashboard@example.invalid" || !user.email_confirmed_at) return { ok: false, motivo: "qa_conta_nao_permitida", status: 403 };
  const { data: familia } = await resolveFamily(auth);
  if (!familia || !candidataWebPermitida(familia.id)) return { ok: false, motivo: "qa_conta_nao_permitida", status: 403 };
  const admin = createClient(url, servidor, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: acesso, error: erroAcesso } = await admin.from("controle_acessos").select("role,ativo").eq("user_id", user.id).maybeSingle();
  if (erroAcesso) return { ok: false, motivo: "qa_indisponivel", status: 503 };
  if (!acesso?.ativo || !["admin_geral", "admin_conteudo", "admin_suporte"].includes(acesso.role)) return { ok: false, motivo: "qa_sem_permissao", status: 403 };
  const rota = req.nextUrl.pathname.split("/").at(-1);
  if (rota === "codigo") {
    const fixture = FIXTURES_DEMO_QA.find(f => whatsappParaE164(String(corpo.whatsapp ?? "")) === whatsappParaE164(f.whatsapp));
    if (!fixture || corpo.nome !== fixture.nome || corpo.email !== fixture.email || corpo.aceite !== true) return { ok: false, motivo: "qa_dados_nao_permitidos", status: 403 };
  } else {
    let consulta = admin.from("demonstracoes_ayla").select("nome,email,telefone_chave");
    consulta = rota === "confirmar" ? consulta.eq("id", String(corpo.demoId ?? "")) : consulta.eq("token_hash", hash(String(corpo.token ?? "")));
    const { data: sessao, error: erroSessao } = await consulta.maybeSingle();
    if (erroSessao) return { ok: false, motivo: "qa_indisponivel", status: 503 };
    if (!sessao || !FIXTURES_DEMO_QA.some(f => sessao.nome === f.nome && sessao.email === f.email && sessao.telefone_chave === chaveDoTelefone(whatsappParaE164(f.whatsapp)!))) return { ok: false, motivo: "qa_dados_nao_permitidos", status: 403 };
  }
  let codigo: string | null = null;
  return { ok: true, codigo: () => codigo, deps: { admin, gerar: gerarConversacional, qa: { familyId: familia.id },
    enviarWhatsApp: async ({ texto }) => {
      if (rota !== "codigo") throw new Error("Envios reais indisponíveis na demonstração QA.");
      codigo = texto.match(/\b\d{6}\b/)?.[0] ?? null;
      if (!codigo) throw new Error("Código QA não foi gerado.");
      return { messageId: "codigo-somente-ui-qa" };
    } } };
}

/**
 * O envelope comum das quatro rotas: liga/desliga, corpo, status por motivo.
 * `executar` devolve o resultado do serviço; o status HTTP sai do `motivo`.
 */
export async function rotaDemo(
  req: NextRequest,
  executar: (corpo: Record<string, unknown>, deps: Dependencias) => Promise<{ ok: boolean; motivo?: string }>,
): Promise<NextResponse> {
  if (!demoHabilitada()) return responder(req, { ok: false, motivo: "desligada" }, 503);
  if (!req.nextUrl || !hostDaPreviaPermitido(req.nextUrl.hostname)) return responder(req, { ok: false, motivo: "qa_ambiente_invalido" }, 403);
  if (req.headers.get("origin") !== req.nextUrl.origin) return responder(req, { ok: false, motivo: "origem_invalida" }, 403);
  const corpo = await lerCorpo(req);
  if (!corpo) return responder(req, { ok: false, motivo: "corpo_invalido" }, 400);
  try {
    const qa = await prepararQA(req, corpo);
    if (!qa.ok) return responder(req, { ok: false, motivo: qa.motivo }, qa.status);
    const r = await executar(corpo, qa.deps);
    const codigo = r.ok && req.nextUrl.pathname.endsWith("/codigo") ? qa.codigo() : null;
    return responder(req, { ...r, simulado: true, ...(codigo ? { codigoSimulado: codigo } : {}) }, r.ok ? 200 : statusDoMotivo(r.motivo));
  } catch { return responder(req, { ok: false, motivo: "qa_indisponivel" }, 503); }
}

export function statusDoMotivo(motivo: string | undefined): number {
  switch (motivo) {
    case "dados_invalidos":
    case "mensagem_invalida":
    case "codigo_errado":
      return 400;
    case "token_invalido":
      return 401;
    case "ja_usou":
    case "encerrada":
    case "tempo_esgotado":
    case "turnos_esgotados":
    case "concorrente":
      return 409;
    case "expirado":
    case "sem_pedido":
      return 410;
    case "cooldown":
    case "max_reenvios":
    case "max_tentativas":
    case "limite_global":
      return 429;
    case "indisponivel":
    case "envio_falhou":
      return 503;
    default:
      return 500;
  }
}
