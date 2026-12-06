import { NextResponse, type NextRequest } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { enviarTexto } from "@/lib/ayla/whatsappSender";
import { gerarConversacional } from "@/lib/ia/provider";
import { appUrlPublica } from "@/lib/auth/acesso-link";
import type { Dependencias } from "./servico";
import { responderDemoPublica } from "./candidata-publica";
import { chaveDoTelefone, whatsappParaE164 } from "./regras";
import { telefoneQaIlimitado } from "./qa";
import {
  assinarResumoDemo,
  protegerTelefone,
  revelarTelefone,
  validarResumoDemo,
} from "./dados-protegidos";

export { telefoneQaIlimitado } from "./qa";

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

/**
 * Com a Demo habilitada, o acesso é público por padrão. `DEMO_PUBLICO=0`
 * recoloca temporariamente a allowlist de `DEMO_TELEFONES_TESTE` para uma
 * janela interna de QA. O desligamento de emergência continua fail-closed em
 * `DEMO_AYLA_HABILITADA`: sem ele, nenhuma rota executa nem envia WhatsApp.
 */
export function telefoneLiberadoNaDemo(
  whatsapp: unknown,
  env: Record<string, string | undefined> = process.env,
): boolean {
  if (env.DEMO_PUBLICO !== "0") return true;
  const e164 = whatsappParaE164(String(whatsapp ?? ""));
  if (!e164) return true; // a validação do serviço devolve "dados_invalidos"
  const chave = chaveDoTelefone(e164);
  return (env.DEMO_TELEFONES_TESTE ?? "")
    .split(",")
    .map((t) => whatsappParaE164(t.trim()))
    .some((t) => t !== null && chaveDoTelefone(t) === chave);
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
  return NextResponse.json(corpo, { status, headers: { ...cabecalhosCors(req), "Cache-Control": "no-store" } });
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

/** Para onde o resumo leva: planos e pagamento, sem oferecer outro teste. */
export function linkCadastro(): string {
  return `${appUrlPublica()}/precos?de=demonstracao&utm_source=demo_ayla&utm_medium=whatsapp&utm_campaign=demo_encantamento&utm_content=resumo`;
}

export function dependenciasReais(): Dependencias {
  return {
    admin: createServiceRoleClient(),
    enviarWhatsApp: ({ phoneE164, texto }) => enviarTexto({ phoneE164, texto, delaySegundos: 1 }),
    gerar: gerarConversacional,
    responder: responderDemoPublica,
    qaIlimitado: (phoneE164) => telefoneQaIlimitado(phoneE164),
    protegerTelefone,
    revelarTelefone,
    assinarResumo: assinarResumoDemo,
    validarResumo: validarResumoDemo,
  };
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
  const corpo = await lerCorpo(req);
  if (!corpo) return responder(req, { ok: false, motivo: "corpo_invalido" }, 400);
  const r = await executar(corpo, dependenciasReais());
  return responder(req, r, r.ok ? 200 : statusDoMotivo(r.motivo));
}

export function statusDoMotivo(motivo: string | undefined): number {
  switch (motivo) {
    case "dados_invalidos":
    case "mensagem_invalida":
    case "codigo_errado":
    case "resumo_invalido":
      return 400;
    case "token_invalido":
      return 401;
    case "ja_usou":
    case "encerrada":
    case "tempo_esgotado":
    case "turnos_esgotados":
    case "concorrente":
    case "transicao_invalida":
      return 409;
    case "expirado":
    case "sem_pedido":
      return 410;
    case "fora_do_teste":
      return 403;
    case "cooldown":
    case "max_reenvios":
    case "max_tentativas":
    case "limite_global":
      return 429;
    case "indisponivel":
    case "envio_falhou":
    case "configuracao_insegura":
      return 503;
    case "etapa_invalida":
      return 400;
    default:
      return 500;
  }
}
