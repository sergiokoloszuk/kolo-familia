import type { SupabaseClient } from "@supabase/supabase-js";

export const VIRADA = "2026-12-01T03:00:00.000Z";
export const SEM_MEDICAO = "Ainda não medimos esta etapa";
export type Coorte = "nova" | "historico" | "tudo";
export function coorteDe(valor: unknown): Coorte {
  return valor === "historico" || valor === "tudo" ? valor : "nova";
}

type ContagemResposta = { count: number | null; error: unknown };
async function contar(consulta: PromiseLike<ContagemResposta>): Promise<number | "erro"> {
  try {
    const { count, error } = await consulta;
    return error || count === null ? "erro" : count;
  } catch {
    return "erro";
  }
}

export function percentual(total: number | "erro" | null, base: number | "erro" | null) {
  if (typeof total !== "number" || typeof base !== "number" || base === 0) return "—";
  return (100 * total / base).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%";
}

export async function metricasDemo(db: SupabaseClient, coorte: Coorte) {
  function demos(comResposta: boolean) {
    const colunas = comResposta ? "id,demonstracao_mensagens!inner(id)" : "id";
    let q = db.from("demonstracoes_ayla").select(colunas, { count: "exact", head: true })
      .not("verificado_em", "is", null).not("iniciada_em", "is", null);
    if (comResposta) q = q.eq("demonstracao_mensagens.papel", "ayla");
    if (coorte === "nova") q = q.gte("iniciada_em", VIRADA);
    if (coorte === "historico") q = q.lt("iniciada_em", VIRADA);
    return contar(q);
  }
  let cliques = db.from("user_events").select("id", { count: "exact", head: true })
    .eq("evento", "clicou_assinar").eq("detalhe->>tela", "assinatura");
  if (coorte === "nova") cliques = cliques.gte("created_at", VIRADA);
  if (coorte === "historico") cliques = cliques.lt("created_at", VIRADA);
  const [iniciadas, usadas, cliquesNaAssinatura] = await Promise.all([demos(false), demos(true), contar(cliques)]);
  return { iniciadas, usadas, cliquesNaAssinatura };
}

export async function totaisFeedbackAjuda(db: SupabaseClient) {
  const categorias = [
    ["elogio", "Elogios"], ["reclamacao", "Reclamações"],
    ["sugestao", "Sugestões"], ["duvida", "Dúvidas"],
  ] as const;
  return Promise.all(categorias.map(async ([tipo, label]) => ({
    label,
    total: await contar(db.from("feedbacks").select("id", { count: "exact", head: true })
      .eq("origem", "ajuda").eq("tipo", tipo)),
  })));
}
