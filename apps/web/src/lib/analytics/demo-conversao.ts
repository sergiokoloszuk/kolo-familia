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

function excluirIds<T extends { not: (coluna: string, operador: string, valor: string) => T }>(
  consulta: T,
  idsExcluidos: ReadonlySet<string>,
): T {
  if (idsExcluidos.size === 0) return consulta;
  return consulta.not("id", "in", `(${[...idsExcluidos].join(",")})`);
}

export async function metricasDemo(
  db: SupabaseClient,
  coorte: Coorte,
  idsExcluidos: ReadonlySet<string> = new Set(),
) {
  function demos(comResposta: boolean) {
    const colunas = comResposta ? "id,demonstracao_mensagens!inner(id)" : "id";
    let q = db.from("demonstracoes_ayla").select(colunas, { count: "exact", head: true })
      .not("verificado_em", "is", null).not("iniciada_em", "is", null);
    if (comResposta) q = q.eq("demonstracao_mensagens.papel", "ayla");
    if (coorte === "nova") q = q.gte("iniciada_em", VIRADA);
    if (coorte === "historico") q = q.lt("iniciada_em", VIRADA);
    return contar(excluirIds(q, idsExcluidos));
  }
  let cliques = db.from("user_events").select("id", { count: "exact", head: true })
    .eq("evento", "clicou_assinar").eq("detalhe->>tela", "assinatura");
  if (coorte === "nova") cliques = cliques.gte("created_at", VIRADA);
  if (coorte === "historico") cliques = cliques.lt("created_at", VIRADA);
  const [iniciadas, usadas, cliquesNaAssinatura] = await Promise.all([demos(false), demos(true), contar(cliques)]);
  return { iniciadas, usadas, cliquesNaAssinatura };
}

type LinhaEventoDemo = { payload: unknown };
async function demosUnicasNoEvento(
  consulta: PromiseLike<{ data: LinhaEventoDemo[] | null; error: unknown }>,
  idsExcluidos: ReadonlySet<string>,
): Promise<number | "erro"> {
  try {
    const { data, error } = await consulta;
    if (error || !data) return "erro";
    return new Set(data.flatMap((linha) => {
      if (!linha.payload || typeof linha.payload !== "object") return [];
      const id = (linha.payload as Record<string, unknown>).demo_id;
      return typeof id === "string" && id && !idsExcluidos.has(id) ? [id] : [];
    })).size;
  } catch {
    return "erro";
  }
}

/** Funil da experiência, sempre contando demos únicas — nunca cliques brutos. */
export async function metricasEncantamentoDemo(
  db: SupabaseClient,
  coorte: Coorte,
  idsExcluidos: ReadonlySet<string> = new Set(),
) {
  const eventos = [
    "demo_contexto_concluido",
    "demo_avaliacao_compreensao_positiva",
    "demo_avaliacao_compreensao_ajuste",
    "demo_avaliacao_rotina_positiva",
    "demo_avaliacao_rotina_ajuste",
    "demo_avaliacao_utilidade_alta",
    "demo_avaliacao_utilidade_media",
    "demo_avaliacao_utilidade_baixa",
    "demo_encerramento_aberto",
    "demo_encerrada_satisfeita",
    "demo_resumo_preparado",
    "demo_resumo_enviado",
    "demo_indicacao_aberta",
    "demo_link_copiado",
    "demo_assinatura_aberta",
  ] as const;
  const contagens = await Promise.all(eventos.map(async (evento) => {
    let q = db.from("eventos_app").select("payload").eq("kind", evento);
    if (coorte === "nova") q = q.gte("created_at", VIRADA);
    if (coorte === "historico") q = q.lt("created_at", VIRADA);
    return [evento, await demosUnicasNoEvento(q, idsExcluidos)] as const;
  }));
  return Object.fromEntries(contagens) as Record<(typeof eventos)[number], number | "erro">;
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
