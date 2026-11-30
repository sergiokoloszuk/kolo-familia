import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Quatro gavetas. Não se misturam e não reescrevem o que a família já gravou
 * em outros campos do perfil. A escrita lê a linha e devolve o resto.
 */
export const NATUREZAS_MEMORIA = [
  "mae_sobre_si",
  "observacao_crianca",
  "interpretacao_mae",
  "hipotese_ayla",
] as const;

export type NaturezaMemoria = (typeof NATUREZAS_MEMORIA)[number];

export type ItemMemoria = {
  natureza: NaturezaMemoria;
  texto: string;
  /** Trecho que sustenta o item, quando veio de uma fala. */
  citacao: string | null;
  origem: string;
  em: string;
};

export type UtilidadeRegistrada = {
  util: "alta" | "media" | "baixa" | "nao";
  cabeNaRotina: "sim" | "parcial" | "nao" | "incerto";
  citacao: string;
};

function semAcento(texto: string): string {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/** Só a resposta à pergunta de utilidade. Conversa comum devolve null. */
export function interpretarUtilidade(texto: string): UtilidadeRegistrada | null {
  const t = semAcento(texto);
  const falaDeUtilidade = /\b(foi util|nao foi util|pouco util|muito util|nao ajudou|ajudou pouco|ajudou sim)\b/.test(t)
    || /\b(cabe na rotina|nao cabe|da para colocar|nao da para colocar|consigo encaixar|nao consigo encaixar)\b/.test(t);
  if (!falaDeUtilidade) return null;
  const util = /\bnao foi util\b|\bnao ajudou\b/.test(t)
    ? "nao"
    : /\bpouco util\b|\bajudou pouco\b/.test(t)
      ? "baixa"
      : /\bmuito util\b|\bajudou sim\b|\bfoi util\b/.test(t)
        ? "alta"
        : "media";
  const cabeNaRotina = /\bnao cabe\b|\bnao da para colocar\b|\bnao consigo encaixar\b/.test(t)
    ? "nao"
    : /\bcabe na rotina\b|\bda para colocar\b|\bconsigo encaixar\b/.test(t)
      ? "sim"
      : "incerto";
  return { util, cabeNaRotina, citacao: texto.trim().slice(0, 500) };
}

export function itemDeUtilidade(u: UtilidadeRegistrada, em: string): ItemMemoria {
  return {
    natureza: "mae_sobre_si",
    texto: `Sobre a orientação: utilidade ${u.util}; cabe na rotina: ${u.cabeNaRotina}.`,
    citacao: u.citacao,
    origem: "resposta_utilidade",
    em,
  };
}

function objeto(valor: unknown): Record<string, unknown> {
  if (valor && typeof valor === "object" && !Array.isArray(valor)) return { ...(valor as Record<string, unknown>) };
  return {};
}

/**
 * Acrescenta um item. Não mexe em interesses, domínios nem texto já escrito
 * pela família. Se a leitura falha, não grava.
 */
export async function anexarMemoriaSeparada(
  supabase: SupabaseClient,
  input: { familyId: string; membroId: string; item: ItemMemoria },
): Promise<{ error: string | null }> {
  const { data, error: erroLeitura } = await supabase
    .from("perfil_vivo_membro")
    .select("como_e, essencial, categorias_extras")
    .eq("membro_atipico_id", input.membroId)
    .maybeSingle();
  if (erroLeitura) return { error: erroLeitura.message ?? "falha ao ler o perfil" };

  const extras = objeto((data as { categorias_extras?: unknown } | null)?.categorias_extras);
  const atual = Array.isArray(extras.memoria_separada) ? extras.memoria_separada : [];
  extras.memoria_separada = [...atual, input.item];

  const { error } = await supabase.from("perfil_vivo_membro").upsert(
    {
      membro_atipico_id: input.membroId,
      family_account_id: input.familyId,
      como_e: (data as { como_e?: unknown } | null)?.como_e ?? {},
      essencial: (data as { essencial?: unknown } | null)?.essencial ?? {},
      categorias_extras: extras,
    },
    { onConflict: "membro_atipico_id" },
  );
  if (error) return { error: error.message ?? "falha ao gravar a memória" };
  return { error: null };
}
