import { NextResponse, type NextRequest } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { enviarTexto } from "@/lib/ayla/whatsappSender";
import { gerarConversacional } from "@/lib/ia/provider";
import { appUrlPublica } from "@/lib/auth/acesso-link";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { CABECALHOS_PREVIA, previaIsolada, ambienteLandingPreview, hostDaPreviaPermitido } from "./previa";
import { chaveDoTelefone, hash, whatsappParaE164 } from "./regras";
import type { Dependencias } from "./servico";

/**
 * A casca HTTP de `/api/demo/*` (PEND-259).
 *
 * ⚠️ FAIL-CLOSED (§16 do protocolo): a demonstração consome modelo pago e
 * manda WhatsApp. Sem `DEMO_AYLA_HABILITADA=1` na Vercel, toda rota responde
 * 503 — ligar é um ato explícito, desligar é apagar a variável.
 *
 * ⚠️ CORS SÓ PARA A LANDING. A landing pode morar em outro domínio (Base44).
 * Origens aceitas: `DEMO_ORIGENS_PERMITIDAS`, separadas por vírgula, mais a
 * própria origem do app. Origem fora da lista não recebe o cabeçalho, e o
 * navegador bloqueia a leitura da resposta.
 */

export function demoHabilitada(): boolean {
  return process.env.DEMO_AYLA_HABILITADA === "1";
}

function origensPermitidas(): string[] {
  const extra = (process.env.DEMO_ORIGENS_PERMITIDAS ?? "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  return [appUrlPublica(), ...extra];
}

function cabecalhosCors(req: NextRequest): Record<string, string> {
  const origem = req.headers.get("origin");
  if (!origem || !origensPermitidas().includes(origem)) return { Vary: "Origin" };
  return {
    "Access-Control-Allow-Origin": origem,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Max-Age": "600",
    Vary: "Origin",
  };
}

export function responder(req: NextRequest, corpo: unknown, status = 200): NextResponse {
  return NextResponse.json(corpo, { status, headers: { ...cabecalhosCors(req), "Cache-Control": "no-store", ...(previaIsolada() ? CABECALHOS_PREVIA : {}) } });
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
  if (previaIsolada()) return "/signup?de=demonstracao";
  return `${appUrlPublica()}/signup?de=demonstracao`;
}

function configuracaoBancoQA(): { url: string; key: string } {
    const url = process.env.DEMO_PREVIEW_SUPABASE_URL;
    const key = process.env.DEMO_PREVIEW_SERVICE_ROLE_KEY;
    // Validar o projeto de QA aprovado ANTES de criar qualquer cliente.
    // Ser apenas diferente do produto não comprova isolamento.
    let projetoQA = false;
    try {
      const endereco = new URL(url ?? "");
      projetoQA = endereco.protocol === "https:" && endereco.hostname === "bufljbmabfknzynvgoti.supabase.co" &&
        !endereco.port && !endereco.username && !endereco.password;
    } catch { /* Configuração inválida continua bloqueada. */ }
    if (!url || !key || !projetoQA) {
      throw new Error("Banco isolado da prévia não configurado");
    }
    return { url, key };
}

export function dependenciasReais(): Dependencias {
  if (previaIsolada()) {
    const { url, key } = configuracaoBancoQA();
    return {
      admin: createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }),
      enviarWhatsApp: async () => { throw new Error("Envios reais de WhatsApp bloqueados nesta prévia"); },
      gerar: gerarConversacional,
    };
  }
  return {
    admin: createServiceRoleClient(),
    enviarWhatsApp: ({ phoneE164, texto }) => enviarTexto({ phoneE164, texto, delaySegundos: 1 }),
    gerar: gerarConversacional,
  };
}

/** Fixture explícita, sem identidade/telefone de uma família real. */
const PESSOA_QA = { nome: "Responsável QA", email: "qa@example.invalid", telefone: "+5511900000000" };
type PreparacaoQA =
  | { ok: false; motivo: string; status: number }
  | { ok: true; deps: Dependencias; codigo: () => string | null };

async function prepararQA(req: NextRequest, corpo: Record<string, unknown>): Promise<PreparacaoQA> {
  if (!ambienteLandingPreview() || !hostDaPreviaPermitido(req.nextUrl.hostname)) return { ok: false, motivo: "qa_ambiente_invalido", status: 403 };
  const { url, key } = configuracaoBancoQA();
  const cookies = req.cookies.getAll();
  if (!cookies.some(c => c.name === "sb-bufljbmabfknzynvgoti-auth-token" || c.name.startsWith("sb-bufljbmabfknzynvgoti-auth-token."))) return { ok: false, motivo: "qa_nao_autenticado", status: 401 };
  const auth = createServerClient(url, key, { auth: { autoRefreshToken: false }, cookies: { getAll: () => cookies, setAll: () => {} } });
  const { data: { user }, error: erroAuth } = await auth.auth.getUser();
  if (erroAuth || !user) return { ok: false, motivo: "qa_nao_autenticado", status: 401 };
  if (user.email !== "qa-admin-dashboard@example.invalid" || !user.email_confirmed_at) return { ok: false, motivo: "qa_conta_nao_permitida", status: 403 };
  const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: acesso, error: erroAcesso } = await admin.from("controle_acessos").select("role, ativo").eq("user_id", user.id).maybeSingle();
  if (erroAcesso) return { ok: false, motivo: "qa_indisponivel", status: 503 };
  if (!acesso?.ativo || !["admin_geral", "admin_conteudo", "admin_suporte"].includes(acesso.role)) return { ok: false, motivo: "qa_sem_permissao", status: 403 };
  const rota = req.nextUrl.pathname.split("/").at(-1);
  if (rota === "codigo") {
    if (String(corpo.nome ?? "").trim() !== PESSOA_QA.nome || String(corpo.email ?? "").trim().toLowerCase() !== PESSOA_QA.email || whatsappParaE164(String(corpo.whatsapp ?? "")) !== PESSOA_QA.telefone || corpo.aceite !== true) return { ok: false, motivo: "qa_dados_nao_permitidos", status: 403 };
  } else {
    let consulta = admin.from("demonstracoes_ayla").select("id").eq("telefone_chave", chaveDoTelefone(PESSOA_QA.telefone));
    consulta = rota === "confirmar" ? consulta.eq("id", String(corpo.demoId ?? "")) : consulta.eq("token_hash", hash(String(corpo.token ?? "")));
    const { data: sessao, error } = await consulta.maybeSingle();
    if (error) return { ok: false, motivo: "qa_indisponivel", status: 503 };
    if (!sessao) return { ok: false, motivo: "qa_dados_nao_permitidos", status: 403 };
  }
  let codigo: string | null = null;
  return { ok: true, codigo: () => codigo, deps: { admin, gerar: gerarConversacional, enviosSimulados: true,
    enviarWhatsApp: async ({ texto }) => {
      if (rota === "codigo") {
        codigo = texto.match(/\b\d{6}\b/)?.[0] ?? null;
        if (!codigo) throw new Error("Código QA não foi gerado");
      }
      return { messageId: "transporte-qa-sem-envio-fisico" };
    } } };
}

/**
 * O envelope comum das quatro rotas: liga/desliga, corpo, status por motivo.
 * `executar` devolve o resultado do serviço; o status HTTP sai do `motivo`.
 */
export async function rotaDemo(
  req: NextRequest,
  executar: (corpo: Record<string, unknown>, deps: Dependencias) => Promise<{ ok: boolean; motivo?: string }>,
  // Injeção interna de teste, nunca lida do corpo/cabeçalhos da requisição.
  criarDependencias: () => Dependencias = dependenciasReais,
): Promise<NextResponse> {
  if (!demoHabilitada()) return responder(req, { ok: false, motivo: "desligada" }, 503);
  const origin = req.headers.get("origin");
  const allowed = previaIsolada() ? [req.nextUrl.origin] : origensPermitidas();
  if (!origin || !allowed.includes(origin)) return responder(req, { ok: false, motivo: "origem_invalida" }, 403);
  const corpo = await lerCorpo(req);
  if (!corpo) return responder(req, { ok: false, motivo: "corpo_invalido" }, 400);
  let deps: Dependencias;
  let qa: Extract<PreparacaoQA, { ok: true }> | null = null;
  try {
    if (previaIsolada() && criarDependencias === dependenciasReais) {
      const preparacao = await prepararQA(req, corpo);
      if (!preparacao.ok) return responder(req, { ok: false, motivo: preparacao.motivo }, preparacao.status);
      qa = preparacao; deps = preparacao.deps;
    } else deps = criarDependencias();
  } catch {
    return responder(req, { ok: false, motivo: "ambiente_indisponivel" }, 503);
  }
  const r = await executar(corpo, deps);
  const codigo = qa && r.ok && req.nextUrl.pathname.endsWith("/codigo") ? qa.codigo() : null;
  return responder(req, { ...r, ...(qa ? { simulado: true } : {}), ...(codigo ? { codigoSimulado: codigo } : {}) }, r.ok ? 200 : statusDoMotivo(r.motivo));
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
