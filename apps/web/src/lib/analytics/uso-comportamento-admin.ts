import type { SupabaseClient } from "@supabase/supabase-js";
import { MARCADOR_V51 } from "@/lib/plano-v51/contrato";
import { diaBrasilia } from "./uso-custos-admin";
import { familiasInternas } from "./internos";

export async function comportamentoAtual(db: SupabaseClient, agora: Date, opcoes: { incluirTestes?: boolean } = {}) {
  const excluidas = opcoes.incluirTestes === false ? await familiasInternas(db) : new Set<string>();
  const escopar = <T extends { not: (coluna: string, operador: string, valor: string) => unknown }>(q: T): T =>
    excluidas.size ? q.not("family_account_id", "in", `(${[...excluidas].join(",")})`) as T : q;
  const ate = agora.toISOString(), desde = new Date(agora.getTime() - 90 * 86400000).toISOString();
  const count = async (q: PromiseLike<{ count: number | null; error: unknown }>) => {
    const { error, count } = await q;
    if (error || count === null) throw new Error("Erro ao consultar o comportamento.");
    return count;
  };
  const marcador = JSON.stringify([{ tipo: MARCADOR_V51 }]);
  const planos = () => escopar(db.from("planos").select("id", { count: "exact", head: true }));
  const [avatares, timer, totalPlanos, v51, combinados, demos, retorno] = await Promise.all([
    count(escopar(db.from("avatares_membros_atipicos").select("membro_atipico_id", { count: "exact", head: true }).not("imagem_url", "is", null))),
    count(escopar(db.from("user_events").select("id", { count: "exact", head: true }).eq("evento", "timer_iniciado").gte("created_at", desde).lte("created_at", ate))),
    count(planos()), count(planos().contains("secoes", marcador)),
    count(planos().contains("secoes", JSON.stringify([{ tipo: MARCADOR_V51, plano: { confirmado: true } }]))),
    count(db.from("demonstracoes_ayla").select("id", { count: "exact", head: true }).not("verificado_em", "is", null).gte("iniciada_em", desde).lte("iniciada_em", ate)),
    retornoWeb(db, desde, ate, excluidas),
  ]);
  return { avatares, timer, antigos: totalPlanos - v51, v51, combinados, demos, retorno };
}

export async function retornoWeb(db: SupabaseClient, desde: string, ate: string, excluidas = new Set<string>()) {
  const primeiroDia = new Map<string, string>(), voltaram = new Set<string>();
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await db.from("user_events").select("family_account_id,created_at")
      .eq("evento", "tela_visitada").not("family_account_id", "is", null)
      .gte("created_at", desde).lte("created_at", ate).order("created_at").order("id").range(offset, offset + 499);
    if (error || !data) throw new Error("Erro ao consultar o retorno à Web.");
    for (const e of data) {
      if (excluidas.has(e.family_account_id)) continue;
      const dia = diaBrasilia(new Date(e.created_at));
      const anterior = primeiroDia.get(e.family_account_id);
      if (!anterior) primeiroDia.set(e.family_account_id, dia);
      else if (dia !== anterior) voltaram.add(e.family_account_id);
    }
    if (data.length < 500) break;
  }
  return { visitaram: primeiroDia.size, voltaram: voltaram.size };
}
