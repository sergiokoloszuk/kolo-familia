import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ItemKoloVivo } from "@/lib/conhecimento/extrair";
import type { RegistroAncorado } from "@/lib/conhecimento/fato";
import type { AlvoConhecimento } from "./conhecimento";
import type { ReciboOrigemDiario } from "./origem-diario";

/** Fila existente de propostas; não é autoridade concorrente do Perfil. */
export type ConteudoPropostaWeb =
  | { destino: "perfil"; item: ItemKoloVivo }
  | { destino: "diario"; campo: "conquista" | "desafio"; registro: RegistroAncorado };
export type ReferenciaPropostaWeb = { grupoId: string; ids: string[] };
export type PropostaWebLida = { id: string; status: "pendente" | "aprovada"; conteudo: ConteudoPropostaWeb; provaFonte?: ReciboOrigemDiario };
const FORMATO = "ayla.proposta-web.v1";
type Meta = {
  formato: typeof FORMATO; grupo_id: string; referencia_id: string;
  via: "web_conversa" | "web_diario"; alvo: AlvoConhecimento;
  conteudo: ConteudoPropostaWeb;
  prova_fonte?: ReciboOrigemDiario;
};

export async function registrarPropostasWeb(
  supabase: SupabaseClient,
  params: { alvo: AlvoConhecimento; via: Meta["via"]; referenciaId: string; conteudos: ConteudoPropostaWeb[]; provaFonte?: ReciboOrigemDiario },
): Promise<ReferenciaPropostaWeb> {
  const grupoId = randomUUID();
  const rows = params.conteudos.map(conteudo => {
    if (conteudo.destino === "perfil") {
      const i = conteudo.item, f = i.fato;
      if (!f?.fonte || i.camada !== f.camada || i.campo !== f.campo || (i.subcampo ?? null) !== f.subcampo || i.texto !== f.valor || i.operacao !== f.operacao) throw new Error("Proposta sem fonte verificável.");
    }
    const id = randomUUID();
    const meta: Meta = { formato: FORMATO, grupo_id: grupoId, referencia_id: params.referenciaId, via: params.via, alvo: params.alvo, conteudo, ...(params.provaFonte ? { prova_fonte: params.provaFonte } : {}) };
    return {
      id, family_account_id: params.alvo.family_account_id,
      membro_atipico_id: params.alvo.membro_atipico_id,
      camada: conteudo.destino === "perfil" ? conteudo.item.camada : "camada1",
      campo: conteudo.destino === "perfil" ? conteudo.item.campo : conteudo.campo,
      texto_sugerido: conteudo.destino === "perfil" ? conteudo.item.texto : conteudo.registro.texto,
      origem: "app", origem_detalhe: meta, status: "pendente",
    };
  });
  if (!rows.length) return { grupoId, ids: [] };
  const { data, error } = await supabase.from("sugestao_perfil_vivos").insert(rows).select("id");
  if (error || !data || data.length !== rows.length || rows.some(r => !data.some(d => d.id === r.id))) {
    throw new Error("Não consegui preparar uma proposta verificável. Tente novamente.");
  }
  return { grupoId, ids: rows.map(r => r.id) };
}

export async function carregarPropostasWeb(
  supabase: SupabaseClient,
  params: { alvo: AlvoConhecimento; via: Meta["via"]; referenciaId: string; grupoId: string; ids: string[] },
): Promise<PropostaWebLida[]> {
  const ids = [...new Set(params.ids)];
  if (!ids.length || ids.length > 40 || ids.length !== params.ids.length) throw new Error("Seleção de proposta inválida.");
  const { data, error } = await supabase.from("sugestao_perfil_vivos")
    .select("id, family_account_id, membro_atipico_id, origem, status, origem_detalhe")
    .eq("family_account_id", params.alvo.family_account_id).in("id", ids);
  if (error || !data || data.length !== ids.length) throw new Error("Não consegui conferir a proposta. Prepare uma nova antes de salvar.");
  return ids.map(id => {
    const row = data.find(r => r.id === id);
    const meta = row?.origem_detalhe as Meta | null;
    if (!row || row.origem !== "app" || !["pendente", "aprovada"].includes(row.status)
      || !meta || meta.formato !== FORMATO || meta.grupo_id !== params.grupoId || meta.via !== params.via
      || meta.referencia_id !== params.referenciaId
      || row.membro_atipico_id !== params.alvo.membro_atipico_id
      || meta.alvo?.family_account_id !== params.alvo.family_account_id
      || meta.alvo?.membro_atipico_id !== params.alvo.membro_atipico_id
      || !["perfil", "diario"].includes(meta.conteudo?.destino)) {
      throw new Error("Esta proposta não corresponde à conversa e à pessoa selecionadas.");
    }
    return { id, status: row.status as "pendente" | "aprovada", conteudo: meta.conteudo, provaFonte: meta.prova_fonte };
  });
}

export async function marcarPropostaWebAplicada(supabase: SupabaseClient, familyId: string, id: string) {
  const { data, error } = await supabase.from("sugestao_perfil_vivos")
    .update({ status: "aprovada", decidido_em: new Date().toISOString() })
    .eq("id", id).eq("family_account_id", familyId).eq("origem", "app").eq("status", "pendente")
    .select("id").maybeSingle();
  if (error || !data) throw new Error("O conteúdo foi aplicado, mas não consegui concluir o registro da revisão. Reabra a proposta para conferir.");
}

/** Pendências de diário continuam no fluxo de origem, não no editor do Perfil. */
export function propostaDestinadaAoDiario(meta: unknown): boolean {
  if (!meta || typeof meta !== "object") return false;
  const m = meta as Partial<Meta>;
  return m.formato === FORMATO && m.conteudo?.destino === "diario";
}
