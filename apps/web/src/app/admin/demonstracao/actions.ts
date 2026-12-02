"use server";

import { requireAdmin } from "@/lib/auth/require-admin";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { responderDemoPublica } from "@/lib/demo/candidata-publica";

/**
 * Simula a conversa pública atual com o mesmo responder da landing. Não cria
 * demonstração, não pede código, não manda WhatsApp e não consome celular.
 */
export async function simularDemonstracao(entrada: {
  historico: Array<{ papel: "pessoa" | "ayla"; texto: string }>;
  texto: string;
}) {
  const { user } = await requireAdmin();
  const historico = entrada.historico
    .filter((m) => m.papel === "pessoa" || m.papel === "ayla")
    .slice(-40);
  const texto = String(entrada.texto ?? "").trim().slice(0, 1500);
  if (!texto) return { ok: false as const, motivo: "mensagem_invalida" as const };
  try {
    const turno = await responderDemoPublica({
      admin: createServiceRoleClient(),
      demoId: `admin:${user.id}`,
      turno: Math.floor(historico.length / 2) + 1,
      nome: user.email?.split("@")[0] || "Teste Admin",
      historico,
      texto,
      segundos: 20 * 60,
      contexto: null,
    });
    return { ok: true as const, resposta: turno.resposta, sugestoes: turno.sugestoes, tipoTurno: turno.tipoTurno };
  } catch {
    return { ok: false as const, motivo: "indisponivel" as const };
  }
}
