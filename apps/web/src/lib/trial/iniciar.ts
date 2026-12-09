import type { SupabaseClient } from "@supabase/supabase-js";
import { logEvent, logServerError } from "@/lib/log";

/**
 * CASCA HISTÓRICA DO INÍCIO DO TESTE. Desde 09/12/2026 ela não inicia Trial
 * para ninguém; foi mantida para que os dois fluxos de onboarding antigos não
 * quebrem enquanto a decisão comercial fica protegida também no banco.
 *
 * ── por que isto existe ───────────────────────────────────────────────────
 *
 * O teste nascia em `handle_new_user`, no INSERT em `auth.users` — antes do
 * onboarding, antes do telefone, antes de existir alguém alcançável. MEDIDO em
 * 20/08/2026: **87 famílias queimaram os 7 dias sem completar o cadastro**, e
 * **84 delas nunca trocaram uma mensagem com a Kolo**. O relógio corria para
 * quem nunca chegou.
 *
 * A conclusão do onboarding ainda chama esta função, mas a resposta é sempre
 * `ja_existia` ou `sem_trial_jornada_nova`, sem escrita e sem RPC.
 *
 * ── defesa em profundidade ─────────────────────────────────────────────────
 *
 * O runtime não chama `iniciar_trial_se_apto`; a migração 0104 substitui a RPC
 * por uma versão sem concessão e remove o default `trialing` da tabela. Assim,
 * regressão no app e inserção incompleta no banco também falham fechadas.
 *
 * Esta função é a casca: chama, registra e devolve. Nunca lança — concluir o
 * onboarding não pode falhar porque o teste não pôde começar; mas a recusa
 * **nunca** pode passar em silêncio, que é o defeito que o §7 do protocolo
 * proíbe.
 */

export type MotivoTrial =
  | "iniciado"
  /**
   * O direito de legado foi resgatado — 27/08/2026, migração 0084.
   *
   * A família se cadastrou ANTES da 0082, perdeu os 7 dias sem nunca usar, e
   * voltou. A assinatura antiga foi atualizada para `trialing` com prazo novo;
   * nenhuma linha foi criada. Só acontece UMA vez por família, e a garantia é
   * do Postgres (`update ... where redeemed_at is null returning`).
   */
  | "legado_iniciado"
  | "ja_existia"
  | "sem_whatsapp"
  | "nao_verificado"
  | "sem_consentimento"
  | "familia_inexistente"
  /**
   * A virada comercial está valendo: família nova não ganha dias grátis —
   * conhece a Ayla pela demonstração e assina direto. É a regra funcionando.
   */
  | "sem_trial_jornada_nova"
  | "erro";

export type ResultadoTrial = { iniciado: boolean; motivo: MotivoTrial };

/** Recusas esperadas — não são falha do sistema, são a regra funcionando. */
const RECUSAS_LEGITIMAS: ReadonlySet<string> = new Set([
  "sem_trial_jornada_nova",
  "sem_whatsapp",
  "nao_verificado",
  "sem_consentimento",
]);

export async function iniciarTrial(
  admin: SupabaseClient,
  familyId: string,
): Promise<ResultadoTrial> {
  try {
    // DECISÃO COMERCIAL DE 09/12/2026: nenhum Trial novo. A leitura existe
    // apenas para distinguir "já tem uma linha" de "chegou pela jornada nova";
    // nenhuma das duas situações escreve ou chama a antiga RPC de concessão.
    // Assim, apagar ou corromper a configuração da virada não reabre sete dias.
    const { data: linha, error } = await admin
      .from("subscription_accesses")
      .select("family_account_id")
      .eq("family_account_id", familyId)
      .maybeSingle();
    if (error) {
      await logServerError("iniciar_trial_leitura_falhou", error, {
        family_account_id: familyId,
      });
      return { iniciado: false, motivo: "erro" };
    }
    const motivo: MotivoTrial = linha ? "ja_existia" : "sem_trial_jornada_nova";

    await logEvent({
      kind: "trial_inicio",
      // `ja_existia` é o caminho feliz de quem já tem linha; a jornada nova
      // sem Trial fica visível como decisão comercial, não como falha.
      severity: motivo === "ja_existia" ? "info" : "warn",
      persistir: true,
      family_account_id: familyId,
      message: `trial: ${motivo}`,
      payload: { motivo, em: new Date().toISOString() },
    });

    if (!RECUSAS_LEGITIMAS.has(motivo) && motivo !== "ja_existia") {
      await logServerError(
        "iniciar_trial_inesperado",
        new Error(`motivo inesperado: ${motivo}`),
        { family_account_id: familyId },
      );
    }

    return { iniciado: false, motivo };
  } catch (e) {
    await logServerError("iniciar_trial_excecao", e, { family_account_id: familyId });
    return { iniciado: false, motivo: "erro" };
  }
}
