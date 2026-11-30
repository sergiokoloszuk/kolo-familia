import "server-only";

import crypto from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { enviarTexto } from "@/lib/ayla/whatsappSender";
import { logServerError } from "@/lib/log";
import { chaveTelefoneBR } from "@/lib/telefone";
import {
  gerarCodigo,
  textoDoCodigo,
  VALIDADE_MIN,
} from "@/lib/whatsapp/verificacao";

export const COOKIE_SESSAO_DEMONSTRACAO = "kolo_demo_session";
export const MAX_TENTATIVAS_DEMONSTRACAO = 5;
export const MAX_REENVIOS_DEMONSTRACAO = 3;

const assuntos = [
  "Comunicação",
  "Socialização",
  "Foco",
  "Sono",
  "Alimentação",
  "Aprendizado",
  "Outro assunto",
] as const;

export const solicitarCodigoSchema = z.object({
  nome: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  whatsapp: z.string().trim().min(10).max(30),
  assunto: z.enum(assuntos),
  desafio: z.string().trim().min(8).max(1_500),
  aceitaNovidades: z.boolean().default(false),
});

export const confirmarCodigoSchema = z.object({
  codigo: z.string().regex(/^\d{6}$/),
});

type AdminClient = SupabaseClient;

type PreparacaoRpc = {
  status: "pronto" | "cooldown" | "max_reenvios";
  segundos_restantes: number;
  reenvios: number;
};

type ConfirmacaoRpc = {
  status:
    | "verificada"
    | "retomar"
    | "ja_usou"
    | "sem_pedido"
    | "expirado"
    | "max_tentativas"
    | "codigo_errado";
  segundos_restantes: number;
};

export type ResultadoSolicitarDemonstracao =
  | { ok: true; token: string; telefoneMascarado: string }
  | {
      ok: false;
      motivo: "invalido" | "cooldown" | "max_reenvios" | "envio_falhou" | "erro";
      segundosRestantes?: number;
    };

export type ResultadoConfirmarDemonstracao =
  | { ok: true; estado: "verificada" | "retomar"; segundosRestantes: number }
  | {
      ok: false;
      motivo:
        | "invalido"
        | "sem_pedido"
        | "expirado"
        | "max_tentativas"
        | "codigo_errado"
        | "ja_usou"
        | "erro";
    };

export function demonstracaoRealAtiva(): boolean {
  return process.env.NOVA_HOME_DEMO_REAL_ENABLED === "true";
}

export function segredoDemonstracao(): string {
  const segredo = process.env.DEMONSTRACAO_OTP_SECRET?.trim();
  if (!segredo || segredo.length < 32) {
    throw new Error("DEMONSTRACAO_OTP_SECRET ausente ou curto");
  }
  return segredo;
}

export function normalizarTelefoneDemonstracao(valor: string): string | null {
  let digitos = valor.replace(/\D/g, "");
  if (digitos.startsWith("55") && digitos.length >= 12) digitos = digitos.slice(2);
  if (!/^\d{10,11}$/.test(digitos)) return null;
  if (digitos.startsWith("0")) return null;
  return `+55${digitos}`;
}

export function mascararTelefone(telefoneE164: string): string {
  const digitos = telefoneE164.replace(/\D/g, "");
  const local = digitos.slice(2);
  return local.length === 11
    ? `(${local.slice(0, 2)}) *****-${local.slice(-4)}`
    : `(${local.slice(0, 2)}) ****-${local.slice(-4)}`;
}

export function hashTokenDemonstracao(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function hmac(segredo: string, valor: string): string {
  return crypto.createHmac("sha256", segredo).update(valor).digest("hex");
}

export function hashTelefoneDemonstracao(segredo: string, telefoneE164: string): string {
  return hmac(segredo, `telefone:${chaveTelefoneBR(telefoneE164)}`);
}

export function hashCodigoDemonstracao(
  segredo: string,
  tokenHash: string,
  codigo: string,
): string {
  return hmac(segredo, `codigo:${tokenHash}:${codigo}`);
}

function primeiraLinha<T>(data: unknown): T | null {
  if (Array.isArray(data)) return (data[0] as T | undefined) ?? null;
  return (data as T | null) ?? null;
}

export async function solicitarCodigoDemonstracao(
  admin: AdminClient,
  entrada: z.infer<typeof solicitarCodigoSchema>,
  segredo = segredoDemonstracao(),
): Promise<ResultadoSolicitarDemonstracao> {
  const parsed = solicitarCodigoSchema.safeParse(entrada);
  if (!parsed.success) return { ok: false, motivo: "invalido" };

  const telefone = normalizarTelefoneDemonstracao(parsed.data.whatsapp);
  if (!telefone) return { ok: false, motivo: "invalido" };

  const codigo = gerarCodigo();
  const token = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashTokenDemonstracao(token);
  const telefoneHash = hashTelefoneDemonstracao(segredo, telefone);
  const codigoHash = hashCodigoDemonstracao(segredo, tokenHash, codigo);
  const codigoExpiraEm = new Date(Date.now() + VALIDADE_MIN * 60_000).toISOString();

  const { data, error } = await admin.rpc("preparar_demonstracao_otp", {
    p_nome: parsed.data.nome,
    p_email: parsed.data.email,
    p_telefone_e164: telefone,
    p_telefone_hash: telefoneHash,
    p_assunto: parsed.data.assunto,
    p_desafio: parsed.data.desafio,
    p_consentimento_marketing: parsed.data.aceitaNovidades,
    p_token_hash: tokenHash,
    p_codigo_hash: codigoHash,
    p_codigo_expira_em: codigoExpiraEm,
  });

  if (error) {
    await logServerError("demo_otp_reserva_falhou", error);
    return { ok: false, motivo: "erro" };
  }

  const reserva = primeiraLinha<PreparacaoRpc>(data);
  if (!reserva) return { ok: false, motivo: "erro" };
  if (reserva.status === "cooldown") {
    return {
      ok: false,
      motivo: "cooldown",
      segundosRestantes: Math.max(1, reserva.segundos_restantes),
    };
  }
  if (reserva.status === "max_reenvios") {
    return { ok: false, motivo: "max_reenvios" };
  }

  try {
    await enviarTexto({ phoneE164: telefone, texto: textoDoCodigo(codigo) });
  } catch (erroEnvio) {
    const liberacao = await admin.rpc("finalizar_envio_demonstracao_otp", {
      p_token_hash: tokenHash,
      p_enviado: false,
    });
    if (liberacao.error) {
      await logServerError("demo_otp_liberar_falhou", liberacao.error);
    }
    await logServerError("demo_otp_envio_falhou", new Error("Provedor recusou o OTP"));
    void erroEnvio;
    return { ok: false, motivo: "envio_falhou" };
  }

  const marcouEnvio = await admin.rpc("finalizar_envio_demonstracao_otp", {
    p_token_hash: tokenHash,
    p_enviado: true,
  });
  if (marcouEnvio.error || marcouEnvio.data !== true) {
    await logServerError(
      "demo_otp_marcar_envio_falhou",
      marcouEnvio.error ?? new Error("RPC sem efeito"),
    );
  }

  return { ok: true, token, telefoneMascarado: mascararTelefone(telefone) };
}

export async function confirmarCodigoDemonstracao(
  admin: AdminClient,
  params: { token: string; codigo: string },
  segredo = segredoDemonstracao(),
): Promise<ResultadoConfirmarDemonstracao> {
  const parsed = confirmarCodigoSchema.safeParse({ codigo: params.codigo });
  if (!parsed.success || !params.token) return { ok: false, motivo: "invalido" };

  const tokenHash = hashTokenDemonstracao(params.token);
  const codigoHash = hashCodigoDemonstracao(segredo, tokenHash, parsed.data.codigo);
  const { data, error } = await admin.rpc("confirmar_demonstracao_otp", {
    p_token_hash: tokenHash,
    p_codigo_hash: codigoHash,
  });

  if (error) {
    await logServerError("demo_otp_confirmacao_falhou", error);
    return { ok: false, motivo: "erro" };
  }

  const confirmacao = primeiraLinha<ConfirmacaoRpc>(data);
  if (!confirmacao) return { ok: false, motivo: "erro" };
  if (confirmacao.status === "verificada" || confirmacao.status === "retomar") {
    return {
      ok: true,
      estado: confirmacao.status,
      segundosRestantes: Math.max(0, confirmacao.segundos_restantes),
    };
  }
  if (confirmacao.status === "ja_usou") return { ok: false, motivo: "ja_usou" };
  return { ok: false, motivo: confirmacao.status };
}
