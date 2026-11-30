"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/require-user";
import { resolveFamily } from "@/lib/auth/current-family";
import {
  aplicarAdaptacao,
  descartarAdaptacao,
  reverterAdaptacao,
  type ResultadoAdaptacao,
} from "@/lib/regras/adaptacoes";

async function contextoDaFamilia() {
  const { user, supabase } = await requireUser();
  const { data: family } = await resolveFamily(supabase);
  if (!family) throw new Error("Família não disponível para esta ação.");
  return { user, supabase, familyId: family.id };
}

function conferirResultado(resultado: ResultadoAdaptacao): void {
  if (resultado.status === "parcial") throw new Error(resultado.mensagem ?? "A alteração teve resultado parcial; confira antes de tentar novamente.");
}

// ============================================================
// Alertas
// ============================================================

export async function snoozeAlerta(
  alertaId: string,
  dias: number,
): Promise<void> {
  if (dias < 1 || dias > 90) throw new Error("dias entre 1 e 90.");
  const { user, supabase, familyId } = await contextoDaFamilia();
  const ate = new Date(Date.now() + dias * 24 * 60 * 60 * 1000).toISOString();

  const { data: a, error } = await supabase
    .from("alertas")
    .update({ estado: "snoozed", snoozed_ate: ate })
    .eq("id", alertaId)
    .eq("family_account_id", familyId)
    .eq("estado", "open")
    .select("id, regra_key, family_account_id")
    .single();
  if (error || !a) throw new Error("Alerta não encontrado, indisponível ou não está open.");

  const { error: erroLog } = await supabase.from("regras_eventos_log").insert({
    family_account_id: a.family_account_id,
    regra_key: a.regra_key,
    alerta_id: a.id,
    acao: "snoozed",
    detalhe: { dias },
    user_id: user.id,
  });
  revalidatePath("/configuracoes/regras");
  revalidatePath("/painel");
  if (erroLog) throw new Error("Alerta adiado, mas o registro de acompanhamento falhou. Atualize a página para conferir.");
}

export async function descartarAlerta(alertaId: string): Promise<void> {
  const { user, supabase, familyId } = await contextoDaFamilia();
  const { data: a, error } = await supabase
    .from("alertas")
    .update({
      estado: "descartado",
      resolvido_em: new Date().toISOString(),
    })
    .eq("id", alertaId)
    .eq("family_account_id", familyId)
    .in("estado", ["open", "snoozed"])
    .select("id, regra_key, family_account_id")
    .single();
  if (error || !a) throw new Error("Alerta indisponível ou não pode ser descartado neste estado.");

  const { error: erroLog } = await supabase.from("regras_eventos_log").insert({
    family_account_id: a.family_account_id,
    regra_key: a.regra_key,
    alerta_id: a.id,
    acao: "descartou_alerta",
    detalhe: { motivo: "descartado_manualmente" },
    user_id: user.id,
  });
  revalidatePath("/configuracoes/regras");
  revalidatePath("/painel");
  if (erroLog) throw new Error("Alerta descartado, mas o registro de acompanhamento falhou. Atualize a página para conferir.");
}

// ============================================================
// Overrides — silenciar tipo de regra
// ============================================================

const silenciarSchema = z.object({
  regra_key: z.string().min(1).max(80),
  ate_iso: z.string().datetime().optional().nullable(),
  motivo: z.string().trim().max(300).optional(),
});

export async function silenciarRegra(
  input: z.infer<typeof silenciarSchema>,
): Promise<void> {
  const { regra_key, ate_iso, motivo } = silenciarSchema.parse(input);
  const { user, supabase, familyId } = await contextoDaFamilia();

  const { data: escrita, error } = await supabase.from("regras_overrides").upsert(
    {
      family_account_id: familyId,
      regra_key,
      silenciada_ate: ate_iso ?? null,
      motivo: motivo ?? null,
      created_by_user_id: user.id,
    },
    { onConflict: "family_account_id,regra_key" },
  ).select("family_account_id").maybeSingle();
  if (error || !escrita) throw new Error("Não consegui confirmar o silêncio desta regra.");

  const { error: erroLog } = await supabase.from("regras_eventos_log").insert({
    family_account_id: familyId,
    regra_key,
    acao: "silenciou",
    detalhe: { ate_iso: ate_iso ?? null, motivo: motivo ?? null },
    user_id: user.id,
  });
  revalidatePath("/configuracoes/regras");
  if (erroLog) throw new Error("Regra silenciada, mas o registro de acompanhamento falhou. Atualize a página para conferir.");
}

export async function dessilenciarRegra(regra_key: string): Promise<void> {
  const { user, supabase, familyId } = await contextoDaFamilia();

  const { data: removidas, error } = await supabase
    .from("regras_overrides")
    .delete()
    .eq("family_account_id", familyId)
    .eq("regra_key", regra_key)
    .select("regra_key");
  if (error) throw new Error("Não consegui confirmar a reativação desta regra.");
  // Ausência já satisfaz reativar; não inventar nova alteração/auditoria.
  if (!removidas?.length) { revalidatePath("/configuracoes/regras"); return; }

  const { error: erroLog } = await supabase.from("regras_eventos_log").insert({
    family_account_id: familyId,
    regra_key,
    acao: "dessilenciou",
    detalhe: {},
    user_id: user.id,
  });
  revalidatePath("/configuracoes/regras");
  if (erroLog) throw new Error("Regra reativada, mas o registro de acompanhamento falhou. Atualize a página para conferir.");
}

// ============================================================
// Adaptações
// ============================================================

export async function aplicarAdaptacaoAction(adaptacaoId: string): Promise<void> {
  const { user, supabase, familyId } = await contextoDaFamilia();
  const resultado = await aplicarAdaptacao(supabase, adaptacaoId, user.id, { familyAccountId: familyId });
  revalidatePath("/configuracoes/regras");
  revalidatePath("/kolo-vivo");
  conferirResultado(resultado);
}

export async function descartarAdaptacaoAction(
  adaptacaoId: string,
): Promise<void> {
  const { user, supabase, familyId } = await contextoDaFamilia();
  const resultado = await descartarAdaptacao(supabase, adaptacaoId, user.id, { familyAccountId: familyId });
  revalidatePath("/configuracoes/regras");
  revalidatePath("/kolo-vivo");
  conferirResultado(resultado);
}

export async function reverterAdaptacaoAction(
  adaptacaoId: string,
): Promise<void> {
  const { user, supabase, familyId } = await contextoDaFamilia();
  const resultado = await reverterAdaptacao(supabase, adaptacaoId, user.id, { familyAccountId: familyId });
  revalidatePath("/configuracoes/regras");
  revalidatePath("/kolo-vivo");
  conferirResultado(resultado);
}
