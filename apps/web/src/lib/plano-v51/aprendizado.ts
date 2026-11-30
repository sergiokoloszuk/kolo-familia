import type { SupabaseClient } from "@supabase/supabase-js";
import { lerPlanoV51, MARCADOR_V51 } from "./contrato";
import type { Resultado } from "./dominio";

export type CombinadoV51 = { planoId: string; membroId: string; titulo: string; estrategia: string; quando: string; voltarEm: string };
export type TentativaV51 = { planoId: string; membroId: string; titulo: string; em: string; tentou: boolean; resultado: Resultado | null; relato: string; aprendizado: string | null; conquista: string | null; registroId: string; conquistaEm: string | null };

export async function lerAprendizadoPlanosV51(db: SupabaseClient, familyId: string, membroId: string) {
  const combinados: CombinadoV51[] = [];
  const tentativas: TentativaV51[] = [];
  if (!familyId || !membroId) return { combinados, tentativas };
  const tamanho = 50;
  for (let inicio = 0; ; inicio += tamanho) {
    const { data, error } = await db.from("planos").select("id,secoes")
      .eq("family_account_id", familyId).eq("membro_atipico_id", membroId)
      .contains("secoes", JSON.stringify([{ tipo: MARCADOR_V51 }]))
      .order("id").range(inicio, inicio + tamanho - 1);
    if (error) throw new Error("Não foi possível ler as tentativas do Plano.");
    for (const linha of data ?? []) {
      const p = lerPlanoV51(linha.secoes);
      if (!p || p.id !== linha.id || p.familyId !== familyId || p.membroId !== membroId) continue;
      const estrategia = p.conteudo.estrategias.find(e => e.id === p.estrategiaId);
      if (p.confirmado && p.situacao === "ativo" && estrategia) combinados.push({
        planoId: p.id, membroId, titulo: p.titulo, estrategia: estrategia.titulo,
        quando: p.combinado.quando, voltarEm: p.combinado.voltarEm,
      });
      for (const r of p.registros) tentativas.push({
        planoId: p.id, membroId, titulo: p.titulo, registroId: r.id,
        em: r.em, tentou: r.tipo === "tentativa", resultado: r.resultado ?? null,
        relato: r.relato, aprendizado: r.aprendizado || null,
        conquista: r.conquista?.melhoria || null, conquistaEm: r.conquista?.confirmadaEm ?? null,
      });
    }
    if ((data?.length ?? 0) < tamanho) break;
  }
  tentativas.sort((a, b) => b.em.localeCompare(a.em));
  return { combinados, tentativas };
}

export function formatarAprendizadoPlanosV51(dados: { combinados: CombinadoV51[]; tentativas: TentativaV51[] }) {
  if (!dados.combinados.length && !dados.tentativas.length) return "";
  const resumo = {
    combinados: dados.combinados.slice(0, 3).map(c => ({ assunto: c.titulo, escolhido: c.estrategia, retornoPrevisto: c.voltarEm })),
    relatosDaFamilia: dados.tentativas.slice(0, 3).map(r => ({ em: r.em, assunto: r.titulo, tentou: r.tentou,
      resultadoRelatado: r.resultado, relato: r.relato.slice(0, 280), conquistaConfirmada: r.conquista?.slice(0, 180) })),
  };
  return "Contexto do Plano. Use somente se ajudar no assunto atual. Uma escolha não comprova tentativa nem eficácia.\n" + JSON.stringify(resumo);
}
