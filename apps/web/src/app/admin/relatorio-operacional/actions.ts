"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { enviarRelatorioOperacional } from "@/lib/admin/relatorio-operacional";
import { enviarTexto, verificarStatusZapi } from "@/lib/ayla/whatsappSender";
import { executarMonitorOitoHoras } from "@/lib/admin/monitor-oito-horas";
import { normalizarDestinoOperacional } from "@/lib/admin/destino-operacional";

function destinoOperacionalOuRedireciona(): string {
  const telefone = process.env.ADMIN_MONITOR_WHATSAPP;
  if (!telefone) redirect("/admin/relatorio-operacional?resultado=config");
  try {
    return normalizarDestinoOperacional(telefone);
  } catch {
    redirect("/admin/relatorio-operacional?resultado=destino-invalido");
  }
}

export async function enviarTesteMonitorOitoHoras(): Promise<void> {
  await requireAdmin();
  const admin = createServiceRoleClient();
  const resultado = await executarMonitorOitoHoras({
    admin,
    telefone: destinoOperacionalOuRedireciona(),
    teste: true,
  });
  const estado = resultado.ok && resultado.aceitoPeloProvedor
    ? "r08-aceito"
    : resultado.pulado
      ? "r08-repetido"
      : "r08-falhou";
  redirect(`/admin/relatorio-operacional?resultado=${estado}`);
}

export async function enviarTesteRelatorioOperacional(): Promise<void> {
  await requireAdmin();
  const admin = createServiceRoleClient();
  const zapi = await verificarStatusZapi();
  const telefone = destinoOperacionalOuRedireciona();
  const resultado = await enviarRelatorioOperacional({
    admin,
    enviar: ({ phoneE164, texto }) => enviarTexto({ phoneE164, texto }),
    telefone,
    zapiConectada: zapi.connected,
    teste: true,
  });
  const estado = resultado.ok && resultado.aceitoPeloProvedor ? "aceito" : resultado.pulado ? "repetido" : "falhou";
  redirect(`/admin/relatorio-operacional?resultado=${estado}`);
}
