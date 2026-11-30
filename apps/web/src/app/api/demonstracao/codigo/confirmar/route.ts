import { NextResponse, type NextRequest } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import {
  COOKIE_SESSAO_DEMONSTRACAO,
  confirmarCodigoDemonstracao,
  confirmarCodigoSchema,
  demonstracaoRealAtiva,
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

  const limite = checkRateLimit(clientKey(request, "demo_otp_confirmar"), {
    capacidade: 10,
    refilPorMinuto: 5,
  });
  if (!limite.ok) {
    return NextResponse.json(
      { ok: false, motivo: "muitas_tentativas" },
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
  const parsed = confirmarCodigoSchema.safeParse(entrada);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, motivo: "invalido" },
      { status: 400, headers: { "cache-control": "no-store" } },
    );
  }

  const token = request.cookies.get(COOKIE_SESSAO_DEMONSTRACAO)?.value ?? "";
  const resultado = await confirmarCodigoDemonstracao(
    createServiceRoleClient(),
    { token, codigo: parsed.data.codigo },
  );

  return NextResponse.json(resultado, {
    status: resultado.ok ? 200 : resultado.motivo === "erro" ? 503 : 400,
    headers: { "cache-control": "no-store" },
  });
}
