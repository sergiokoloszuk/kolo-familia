/**
 * FATOS COMERCIAIS — fonte canônica única.
 *
 * ── por que este arquivo existe ───────────────────────────────────────────
 *
 * Em 09/08/2026 uma família em teste de 7 dias podia receber, pelo WhatsApp,
 * "te lembrando que seus 30 dias grátis terminam em 3 dias". Duas causas, e a
 * segunda é a grave:
 *
 * 1. O template `trial_d3` nasceu na migração 0010, quando o trial era de 30
 *    dias. As migrações 0047 e 0051 encurtaram para 7 e ninguém voltou no
 *    texto. Corrigido no banco, tirando o número em vez de trocá-lo.
 *
 * 2. **A Ayla nunca soube quanto dura o trial.** Nenhum prompt de conversa —
 *    nem web, nem WhatsApp — informava a duração. Perguntada, ela inferia. E
 *    30 dias é o palpite mais provável do mercado. O único lugar que fazia
 *    certo era o `/ajuda`, com um bloco "use estes valores; NÃO invente" que
 *    ninguém tinha generalizado.
 *
 * ── a regra que este arquivo estabelece ───────────────────────────────────
 *
 * **Informação comercial e estrutural não é generativa.** A Ayla pode inventar
 * uma brincadeira; não pode decidir quantos dias dura o teste, quanto custa,
 * como funciona o cancelamento ou o que o Plano entrega. Esses números vêm
 * daqui, ou não são ditos.
 *
 * ── os dois "30 dias" que não podem se confundir ──────────────────────────
 *
 * `TRIAL_DIAS = 7` é o período de teste comercial do produto.
 * A duração de um **Plano Kolo** é outra coisa, e pode ser 30 dias. Um número
 * nunca justifica o outro — por isso os dois vivem aqui, nomeados, e o texto
 * do prompt diz explicitamente que não se misturam.
 */

/** Duração histórica do Trial antigo; não representa uma oferta atual. */
export const TRIAL_DIAS = 7;

/**
 * O bloco de fatos que vai para o prompt da Ayla — nos dois canais.
 *
 * Curto de propósito: o núcleo tem teto, e o que não muda comportamento só
 * gasta contexto. Preço fica FORA daqui porque vive em `configuracao_precos` e
 * muda sem deploy; quem precisa dele o lê da tabela, como o `/ajuda` já faz.
 */
export const FATOS_COMERCIAIS_SEM_TRIAL = `FATO COMERCIAL, nunca invente: a Kolo não oferece período grátis. A pessoa conhece a Ayla por uma demonstração pública breve, separada da conta; para acessar onboarding, app e atendimento continuado, precisa concluir o pagamento. Nunca prometa nem ofereça dias grátis. Cortesia é um acesso próprio concedido pela Kolo, não um Trial. Preço, planos e "como assino": responda VOCÊ e mande o link de Planos que o canal te dá — nunca mande procurar o suporte por causa disso.`;

/**
 * Compatibilidade para consumidores antigos: até o fallback mais antigo recebe
 * a política definitiva. Nenhuma configuração consegue voltar a oferecer dias.
 */
export const FATOS_COMERCIAIS = FATOS_COMERCIAIS_SEM_TRIAL;

/**
 * Acrescenta a exceção individual somente quando o banco prova participação.
 * Tabela ausente, erro ou família desconhecida preservam a regra normal —
 * a de 7 dias, ou a sem teste quando a virada está valendo.
 */
export async function fatosComerciaisParaFamilia(
  supabase: SupabaseClient | null | undefined,
  familyId: string | null | undefined,
): Promise<string> {
  if (!supabase) return FATOS_COMERCIAIS_SEM_TRIAL;
  const base = FATOS_COMERCIAIS_SEM_TRIAL;
  if (!familyId) return base;
  try {
    const { data, error } = await supabase
      .from("black_friday_2026_participacoes")
      .select("oferta_fim_exclusivo")
      .eq("family_account_id", familyId)
      .maybeSingle();
    if (error || !data) return base;
    return `${base}\nFATO INDIVIDUAL HISTÓRICO: esta família pode ter uma condição de preço Black Friday registrada até ${data.oferta_fim_exclusivo}. Isso não concede dias grátis nem acesso antes do pagamento.`;
  } catch {
    return base;
  }
}
import type { SupabaseClient } from "@supabase/supabase-js";
