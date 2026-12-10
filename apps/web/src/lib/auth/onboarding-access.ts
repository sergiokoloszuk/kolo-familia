import type { SupabaseClient } from "@supabase/supabase-js";
import type { AcessoAssinatura } from "./assinatura";
import { familiaEhDeStaff } from "./acesso";

export type AcessoOnboarding = AcessoAssinatura & {
  stripe_subscription_id?: string | null;
};

/**
 * O onboarding pertence à experiência paga, não à criação do login.
 *
 * Trial histórico não abre onboarding nem qualquer outra área. Cortesia válida
 * continua aceita como autorização administrativa. `past_due` não abre um
 * primeiro onboarding: a graça protege apenas famílias que já usavam o app,
 * não transforma uma primeira cobrança falha em entrada gratuita.
 */
export function pagamentoLiberaOnboarding(
  sub: AcessoOnboarding | null | undefined,
  agora: number = Date.now(),
): boolean {
  if (!sub) return false;

  const cortesiaValida =
    sub.cortesia === true &&
    (!sub.cortesia_ate || new Date(sub.cortesia_ate).getTime() > agora);
  if (cortesiaValida) return true;

  if (sub.status === "active") return true;

  return false;
}

export async function onboardingLiberado(
  admin: SupabaseClient,
  familyAccountId: string,
): Promise<boolean> {
  if (await familiaEhDeStaff(admin, familyAccountId)) return true;

  const { data, error } = await admin
    .from("subscription_accesses")
    .select(
      "status,trial_ends_at,cortesia,cortesia_ate,pagamento_falhou_em,stripe_subscription_id",
    )
    .eq("family_account_id", familyAccountId)
    .maybeSingle();

  // Autorização falha fechada: erro ou ausência nunca vira onboarding grátis.
  if (error) return false;
  return pagamentoLiberaOnboarding(data);
}

export class PagamentoObrigatorioParaOnboardingError extends Error {
  constructor() {
    super("Confirme o pagamento antes de começar o onboarding.");
    this.name = "PagamentoObrigatorioParaOnboardingError";
  }
}

export async function requireOnboardingAccess(
  admin: SupabaseClient,
  familyAccountId: string,
): Promise<void> {
  if (!(await onboardingLiberado(admin, familyAccountId))) {
    throw new PagamentoObrigatorioParaOnboardingError();
  }
}
