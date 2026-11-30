import { NextResponse, type NextRequest } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import {
  COOKIE_SESSAO_DEMONSTRACAO,
  demonstracaoRealAtiva,
  solicitarCodigoDemonstracao,
  solicitarCodigoSchema,
} from "@/lib/demonstracao/identidade";

function origemValida(request: NextRequest): boolean {
  const origem = request.headers.get("origin");
  return Boolean(origem && origem === request.nextUrl.origin);
}

export async function POST(request: NextRequest) {
  if (!demonstracaoRealAtiva()) {
    return NextResponse.json(
      { ok: false, motivo: "indisponivel" },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }
  if (!origemValida(request)) {
    return NextResponse.json(
      { ok: false, motivo: "origem_invalida" },
      { status: 403, headers: { "cache-control": "no-store" } },
    );
  }

  const limite = checkRateLimit(clientKey(request, "demo_otp_pedir"), {
    capacidade: 5,
    refilPorMinuto: 2,
  });
  if (!limite.ok) {
    return NextResponse.json(
      { ok: false, motivo: "muitas_tentativas", segundosRestantes: limite.retry_after_s },
      {
        status: 429,
        headers: {
          "cache-control": "no-store",
          ...(limite.retry_after_s ? { "retry-after": String(limite.retry_after_s) } : {}),
        },
      },
    );
  }

  let entrada: unknown;
  try {
    entrada = await request.json();
  } catch {
    entrada = null;
  }
  const parsed = solicitarCodigoSchema.safeParse(entrada);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, motivo: "invalido" },
      { status: 400, headers: { "cache-control": "no-store" } },
    );
  }

  const resultado = await solicitarCodigoDemonstracao(
    createServiceRoleClient(),
    parsed.data,
  );
  if (!resultado.ok) {
    const status = resultado.motivo === "cooldown" ? 429 : resultado.motivo === "invalido" ? 400 : 503;
    return NextResponse.json(resultado, {
      status,
      headers: { "cache-control": "no-store" },
    });
  }

  const resposta = NextResponse.json(
    { ok: true, telefoneMascarado: resultado.telefoneMascarado },
    { headers: { "cache-control": "no-store" } },
  );
  resposta.cookies.set(COOKIE_SESSAO_DEMONSTRACAO, resultado.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/demonstracao",
    maxAge: 24 * 60 * 60,
    priority: "high",
  });
  return resposta;
}
