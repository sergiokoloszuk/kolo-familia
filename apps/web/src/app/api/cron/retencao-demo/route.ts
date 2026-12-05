import { NextRequest, NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { cronAutorizado } from "@/lib/auth/segredo";
import { limparMidiasDemoExpiradas, protegerTelefonesLegados } from "@/lib/demo/retencao";

export async function GET(request: NextRequest) {
  const autorizacao = cronAutorizado(request.headers.get("authorization"));
  if (autorizacao === "sem_segredo") {
    return NextResponse.json({ ok: false, motivo: "indisponivel" }, { status: 503 });
  }
  if (autorizacao !== "ok") {
    return NextResponse.json({ ok: false, motivo: "nao_autorizado" }, { status: 401 });
  }

  try {
    const admin = createServiceRoleClient();
    const [telefones, midias] = await Promise.all([
      protegerTelefonesLegados(admin),
      limparMidiasDemoExpiradas(admin),
    ]);
    return NextResponse.json({ ok: true, telefones, midias });
  } catch {
    // Nenhum telefone, transcrição ou caminho de arquivo sai na resposta.
    return NextResponse.json({ ok: false, motivo: "falha_retencao" }, { status: 500 });
  }
}
