import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * O onboarding regravava o perfil inteiro. `categorias_extras` montado do zero
 * apagava transições, marcos, conflitos e o que a Ayla já tinha incorporado
 * (PEND-174). Estes escritores passam a ler a linha e devolver o que não é
 * deles.
 *
 * Chave reservada não é domínio de cadastro: o formulário não a substitui.
 */
const CHAVES_RESERVADAS = new Set([
  "transicoes",
  "marcos",
  "conflitos",
  "preferencias",
  "desafios_onboarding",
  "memoria_separada",
]);

export type PerfilExistente = {
  como_e?: unknown;
  essencial?: unknown;
  categorias_extras?: unknown;
} | null;

export type PedidoPerfilOnboarding = {
  existente: PerfilExistente;
  agora: string;
  chavesDominio: readonly string[];
  /** Onboarding conversacional: marca o tema sem apagar texto já preenchido. */
  desafiosChaves?: readonly string[];
  /** Wizard clássico: texto novo só nos domínios que o formulário preencheu. */
  dominiosTexto?: Record<string, string>;
  interesses?: readonly string[];
  conquista?: string | null;
  rotina?: string | null;
};

export type PerfilMesclado = {
  como_e: Record<string, unknown>;
  essencial: Record<string, unknown>;
  categorias_extras: Record<string, unknown>;
  completude_pct: number;
};

function comoObjeto(valor: unknown): Record<string, unknown> {
  if (valor && typeof valor === "object" && !Array.isArray(valor)) {
    return { ...(valor as Record<string, unknown>) };
  }
  return {};
}

/** Vazio de verdade: sem texto, sem lista e sem outra chave de conteúdo. */
function temConteudo(valor: unknown): boolean {
  if (typeof valor === "string") return valor.trim().length > 0;
  if (Array.isArray(valor)) return valor.length > 0;
  if (valor && typeof valor === "object") {
    const objeto = valor as Record<string, unknown>;
    if (typeof objeto.texto === "string" && objeto.texto.trim().length > 0) return true;
    return Object.entries(objeto).some(
      ([chave, item]) => chave !== "texto" && chave !== "atualizado_em" && item != null && item !== "",
    );
  }
  return false;
}

export function mesclarPerfilDoOnboarding(pedido: PedidoPerfilOnboarding): PerfilMesclado {
  const extras = comoObjeto(pedido.existente?.categorias_extras);
  let comoE = comoObjeto(pedido.existente?.como_e);
  let essencial = comoObjeto(pedido.existente?.essencial);

  if (pedido.desafiosChaves) {
    extras.desafios_onboarding = [...pedido.desafiosChaves];
    for (const chave of pedido.desafiosChaves) {
      if (CHAVES_RESERVADAS.has(chave)) continue;
      const atual = extras[chave];
      if (temConteudo(atual)) continue;
      const base = comoObjeto(atual);
      extras[chave] = {
        ...base,
        texto: typeof base.texto === "string" ? base.texto : "",
        atualizado_em: pedido.agora,
      };
    }
  }

  if (pedido.dominiosTexto) {
    for (const [chave, texto] of Object.entries(pedido.dominiosTexto)) {
      if (CHAVES_RESERVADAS.has(chave)) continue;
      const base = comoObjeto(extras[chave]);
      extras[chave] = { ...base, texto, atualizado_em: pedido.agora };
    }
  }

  if (pedido.rotina?.trim()) {
    const base = comoObjeto(extras.rotina);
    extras.rotina = { ...base, texto: pedido.rotina.trim(), atualizado_em: pedido.agora };
  }

  if (pedido.interesses && pedido.interesses.length > 0) {
    const preferencias = comoObjeto(extras.preferencias);
    extras.preferencias = {
      ...preferencias,
      temas: [...pedido.interesses],
      atualizado_em: pedido.agora,
    };
    comoE = { ...comoE, interesses: [...pedido.interesses] };
  }

  if (pedido.conquista?.trim()) {
    essencial = { ...essencial, conquista_inicial: pedido.conquista.trim() };
  }

  const preenchidos = pedido.chavesDominio.filter((chave) => extras[chave] != null).length;
  const completude_pct =
    pedido.chavesDominio.length === 0
      ? 0
      : Math.round((preenchidos / pedido.chavesDominio.length) * 100);

  return { como_e: comoE, essencial, categorias_extras: extras, completude_pct };
}

type ErroCliente = { message?: string } | null;

/**
 * Lê antes de gravar. Se a leitura falha, não grava: gravar em cima de um
 * perfil que não foi lido recriaria o apagamento que esta função existe para
 * impedir.
 */
export async function gravarPerfilDoOnboarding(
  supabase: SupabaseClient,
  input: {
    membroId: string;
    familyId: string;
    agora?: string;
  } & Omit<PedidoPerfilOnboarding, "existente" | "agora">,
): Promise<{ error: string | null }> {
  const { data, error: erroLeitura } = await supabase
    .from("perfil_vivo_membro")
    .select("como_e, essencial, categorias_extras")
    .eq("membro_atipico_id", input.membroId)
    .maybeSingle();
  if (erroLeitura) return { error: (erroLeitura as ErroCliente)?.message ?? "falha ao ler o perfil" };

  const gravado = mesclarPerfilDoOnboarding({
    existente: data as PerfilExistente,
    agora: input.agora ?? new Date().toISOString(),
    chavesDominio: input.chavesDominio,
    desafiosChaves: input.desafiosChaves,
    dominiosTexto: input.dominiosTexto,
    interesses: input.interesses,
    conquista: input.conquista,
    rotina: input.rotina,
  });

  const { error } = await supabase.from("perfil_vivo_membro").upsert(
    {
      membro_atipico_id: input.membroId,
      family_account_id: input.familyId,
      ...gravado,
    },
    { onConflict: "membro_atipico_id" },
  );
  if (error) return { error: (error as ErroCliente)?.message ?? "falha ao gravar o perfil" };
  return { error: null };
}

export type PedidoComposicao = {
  irmaos: unknown;
  quem_mora?: readonly string[];
  quem_mora_outro?: string;
  observacao?: string;
};

/** A tela 3 é dona de irmãos. Texto e outras chaves já gravadas ficam. */
export function mesclarComposicaoFamiliar(existente: unknown, pedido: PedidoComposicao): Record<string, unknown> {
  const composicao: Record<string, unknown> = { ...comoObjeto(existente), irmaos: pedido.irmaos };
  if (pedido.quem_mora && pedido.quem_mora.length > 0) composicao.quem_mora = [...pedido.quem_mora];
  if (pedido.quem_mora_outro?.trim()) composicao.quem_mora_outro = pedido.quem_mora_outro.trim();
  if (pedido.observacao?.trim()) composicao.texto = pedido.observacao.trim();
  return composicao;
}

export async function gravarComposicaoOnboarding(
  supabase: SupabaseClient,
  familyId: string,
  pedido: PedidoComposicao & { completude_pct: number },
): Promise<{ error: string | null }> {
  const { data, error: erroLeitura } = await supabase
    .from("perfil_vivo_familia")
    .select("composicao")
    .eq("family_account_id", familyId)
    .maybeSingle();
  if (erroLeitura) return { error: (erroLeitura as ErroCliente)?.message ?? "falha ao ler o contexto da família" };

  const composicao = mesclarComposicaoFamiliar(
    (data as { composicao?: unknown } | null)?.composicao,
    pedido,
  );
  const { error } = await supabase.from("perfil_vivo_familia").upsert(
    {
      family_account_id: familyId,
      composicao,
      completude_pct: pedido.completude_pct,
    },
    { onConflict: "family_account_id" },
  );
  if (error) return { error: (error as ErroCliente)?.message ?? "falha ao gravar o contexto da família" };
  return { error: null };
}
