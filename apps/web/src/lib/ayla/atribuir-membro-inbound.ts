import type { SupabaseClient } from "@supabase/supabase-js";
import type { FonteFato } from "@/lib/conhecimento/fato";
import { resolverMembroAlvo, type MembroConhecido } from "./membro-alvo";

export type ParamsAtribuicaoInbound = {
  familyId: string;
  inboundIds: readonly string[];
  membroId: string | null;
  /** Roster obtido pelo servidor; nunca uma lista recebida do navegador. */
  membros: readonly MembroConhecido[];
  textoDoTurno: string;
  membroContextoId?: string | null;
};
export type ReciboAtribuicaoInbound =
  | { status: "aplicado" | "sem_mudanca"; ids: string[]; fontes: FonteFato[] }
  | { status: "sem_atribuicao"; codigo: "alvo_ausente" | "alvo_ambiguo"; ids: []; fontes: [] }
  | { status: "falhou" | "conflito" | "parcial"; codigo: string; ids: string[]; fontes: FonteFato[] };

type LinhaInbound = {
  id: string; family_account_id: string; membro_atipico_id: string | null;
  direcao: string; texto: string; recebida_em: string | null; created_at: string;
};
const COLUNAS = "id,family_account_id,membro_atipico_id,direcao,texto,recebida_em,created_at";
const instanteValido = (v: unknown): v is string => typeof v === "string" && Number.isFinite(Date.parse(v));
const erro = (status: "falhou" | "conflito", codigo: string): ReciboAtribuicaoInbound => ({ status, codigo, ids: [], fontes: [] });
const compativel = (a: LinhaInbound, b: LinhaInbound, membroId: string) =>
  a.id === b.id && a.family_account_id === b.family_account_id && b.direcao === "inbound"
  && b.membro_atipico_id === membroId && a.texto === b.texto
  && a.recebida_em === b.recebida_em && a.created_at === b.created_at;

/**
 * Atribui fontes já persistidas; não cria fatos do Perfil nem interpreta sua
 * certeza. Texto/data permanecem originais, inclusive a data desconhecida.
 * CAS por fonte impede sobrescrever irmão ou uma mensagem editada no intervalo.
 */
export async function atribuirMembroInbounds(
  supabase: SupabaseClient,
  p: ParamsAtribuicaoInbound,
): Promise<ReciboAtribuicaoInbound> {
  if (!p.membroId) return { status: "sem_atribuicao", codigo: "alvo_ausente", ids: [], fontes: [] };
  const alvo = resolverMembroAlvo({ texto: p.textoDoTurno, membros: p.membros, membroContexto: p.membroContextoId });
  if (alvo.tipo !== "resolvido" || alvo.membroId !== p.membroId) {
    return { status: "sem_atribuicao", codigo: "alvo_ambiguo", ids: [], fontes: [] };
  }
  const ids = [...new Set(p.inboundIds)];
  if (!p.familyId || !ids.length || ids.length > 12 || ids.length !== p.inboundIds.length || ids.some(id => !id)) return erro("falhou", "ids_invalidos");
  try {
    const membro = await supabase.from("membros_atipicos").select("id")
      .eq("id", p.membroId).eq("family_account_id", p.familyId).eq("ativo", true).maybeSingle();
    if (membro.error) return erro("falhou", "leitura_alvo");
    if (!membro.data) return erro("conflito", "alvo_indisponivel");

    const leitura = await supabase.from("ayla_messages").select(COLUNAS)
      .eq("family_account_id", p.familyId).eq("direcao", "inbound").in("id", ids);
    if (leitura.error) return erro("falhou", "leitura_fontes");
    const linhas = (leitura.data ?? []) as LinhaInbound[];
    if (linhas.length !== ids.length || ids.some(id => linhas.filter(r => r.id === id).length !== 1)) return erro("conflito", "fontes_indisponiveis");
    for (const r of linhas) {
      if (r.family_account_id !== p.familyId || r.direcao !== "inbound" || typeof r.texto !== "string" || !instanteValido(r.created_at)
        || (r.recebida_em != null && !instanteValido(r.recebida_em))) return erro("falhou", "fonte_invalida");
      if (r.membro_atipico_id && r.membro_atipico_id !== p.membroId) return erro("conflito", "fonte_de_outro_membro");
      const individual = resolverMembroAlvo({ texto: r.texto, membros: p.membros, membroContexto: p.membroId });
      if (individual.tipo !== "resolvido" || individual.membroId !== p.membroId) return erro("conflito", "fonte_ambigua");
    }
    const pendentes = linhas.filter(r => !r.membro_atipico_id);
    // Fontes distintas não competem entre si. Cada UPDATE preserva o próprio
    // texto/carimbo; o resultado do lote é conferido depois, sem fingir atomicidade.
    const escritas = await Promise.all(pendentes.map(async r => {
      let q = supabase.from("ayla_messages").update({ membro_atipico_id: p.membroId })
        .eq("id", r.id).eq("family_account_id", p.familyId).eq("direcao", "inbound")
        .is("membro_atipico_id", null).eq("texto", r.texto).eq("created_at", r.created_at);
      q = r.recebida_em === null || r.recebida_em === undefined ? q.is("recebida_em", null) : q.eq("recebida_em", r.recebida_em);
      const escrita = await q.select(COLUNAS).maybeSingle();
      return { erro: Boolean(escrita.error), linha: escrita.data as LinhaInbound | null };
    }));
    const releitura = await supabase.from("ayla_messages").select(COLUNAS)
      .eq("family_account_id", p.familyId).eq("direcao", "inbound").in("id", ids);
    if (releitura.error) return erro("falhou", "releitura_fontes");
    const depois = (releitura.data ?? []) as LinhaInbound[];
    const confirmadas = linhas.filter(antes => depois.filter(d => compativel(antes, d, p.membroId!)).length === 1);
    const fontes: FonteFato[] = confirmadas.map(r => ({
      id: `ayla_messages:${r.id}`, alvo: { family_account_id: p.familyId, membro_atipico_id: p.membroId },
      papel: "familia", texto: r.texto, em: r.recebida_em ?? null,
    }));
    const idsConfirmados = confirmadas.map(r => r.id);
    const falhaEscrita = escritas.some(e => e.erro || !e.linha || !linhas.some(antes => compativel(antes, e.linha!, p.membroId!)));
    if (falhaEscrita || confirmadas.length !== ids.length) return {
      status: confirmadas.length ? "parcial" : escritas.some(e => e.erro) ? "falhou" : "conflito",
      codigo: "atribuicao_nao_confirmada", ids: idsConfirmados, fontes,
    };
    return { status: pendentes.length ? "aplicado" : "sem_mudanca", ids: idsConfirmados, fontes };
  } catch {
    return erro("falhou", "atribuicao_indisponivel");
  }
}
