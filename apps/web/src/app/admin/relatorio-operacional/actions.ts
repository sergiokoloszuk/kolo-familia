"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { enviarRelatorioOperacional } from "@/lib/admin/relatorio-operacional";
import { enviarTexto, verificarStatusZapi } from "@/lib/ayla/whatsappSender";

export async function enviarTesteRelatorioOperacional(): Promise<void> {
  await requireAdmin();
  const admin = createServiceRoleClient();
  const zapi = await verificarStatusZapi();
  const telefone = process.env.ADMIN_MONITOR_WHATSAPP;
  if (!telefone) redirect("/admin/relatorio-operacional?resultado=config");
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
