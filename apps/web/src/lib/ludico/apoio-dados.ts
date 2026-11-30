/**
 * Leitura e escrita dos apoios do Lúdico.
 * Não grava perfil, categorias_extras nem family_profiles.
 * Se a 0102 ainda não foi aplicada, a tela segue com o padrão e avisa que não guardou.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import {
  atividadePorNome,
  lugarDoKit,
  minutosAnunciados,
  type LugarKit,
  type NomeAtividade,
} from "./atividades-ludico";
import type { RelatoEspera } from "./espera";

export type PrimeiroDepoisGuardado = { primeiro: NomeAtividade; depois: NomeAtividade };
export type KitGuardado = { lugar: LugarKit; minutos: number };
export type EsperaGuardada = { minutos: number; anterior: number | null };
export type RelatoGuardado = { duracaoMin: number; relato: RelatoEspera };

export type ApoiosDaCrianca = {
  persistencia: boolean;
  primeiroDepois: PrimeiroDepoisGuardado;
  kit: KitGuardado;
  espera: EsperaGuardada;
  relatos: RelatoGuardado[];
};

const PADRAO: ApoiosDaCrianca = {
  persistencia: true,
  primeiroDepois: { primeiro: "Lição", depois: "Princesa" },
  kit: { lugar: "consultorio", minutos: 5 },
  espera: { minutos: 5, anterior: null },
  relatos: [],
};

function objeto(valor: unknown): Record<string, unknown> {
  if (valor && typeof valor === "object" && !Array.isArray(valor)) return valor as Record<string, unknown>;
  return {};
}

export function lerPayloadPrimeiroDepois(payload: unknown): PrimeiroDepoisGuardado {
  const o = objeto(payload);
  const primeiro = atividadePorNome(typeof o.primeiro === "string" ? o.primeiro : null);
  const depois = atividadePorNome(typeof o.depois === "string" ? o.depois : null);
  return {
    primeiro: primeiro?.nome ?? PADRAO.primeiroDepois.primeiro,
    depois: depois?.nome ?? PADRAO.primeiroDepois.depois,
  };
}

export function lerPayloadKit(payload: unknown): KitGuardado {
  const o = objeto(payload);
  const minutos = typeof o.minutos === "number" ? o.minutos : null;
  return { lugar: lugarDoKit(typeof o.lugar === "string" ? o.lugar : null), minutos: minutosAnunciados(minutos) };
}

export function lerPayloadEspera(payload: unknown): EsperaGuardada {
  const o = objeto(payload);
  const minutos = typeof o.minutos === "number" ? o.minutos : null;
  const anterior = typeof o.anterior === "number" ? minutosAnunciados(o.anterior) : null;
  return { minutos: minutosAnunciados(minutos), anterior };
}

function tabelaAusente(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "42P01" || error.code === "PGRST205" || /ludico_apoios|ludico_esperas/.test(error.message ?? "");
}

export async function carregarApoios(
  supabase: SupabaseClient,
  membroId: string,
): Promise<ApoiosDaCrianca> {
  const [apoios, esperas] = await Promise.all([
    supabase.from("ludico_apoios").select("tipo, payload").eq("membro_atipico_id", membroId),
    supabase
      .from("ludico_esperas")
      .select("duracao_min, relato")
      .eq("membro_atipico_id", membroId)
      .order("created_at", { ascending: false })
      .limit(60),
  ]);

  if (tabelaAusente(apoios.error) || tabelaAusente(esperas.error)) {
    return { ...PADRAO, persistencia: false };
  }
  if (apoios.error || esperas.error) {
    console.error("[ludico] leitura dos apoios:", apoios.error?.message ?? esperas.error?.message);
    return { ...PADRAO, persistencia: false };
  }

  const porTipo = new Map((apoios.data ?? []).map((l) => [l.tipo as string, l.payload]));
  const relatos: RelatoGuardado[] = [];
  for (const linha of esperas.data ?? []) {
    const relato = linha.relato as string;
    if (relato !== "bem" && relato !== "ajuda" && relato !== "dificil") continue;
    relatos.push({ duracaoMin: linha.duracao_min as number, relato });
  }

  return {
    persistencia: true,
    primeiroDepois: porTipo.has("primeiro_depois")
      ? lerPayloadPrimeiroDepois(porTipo.get("primeiro_depois"))
      : PADRAO.primeiroDepois,
    kit: porTipo.has("kit_espera") ? lerPayloadKit(porTipo.get("kit_espera")) : PADRAO.kit,
    espera: porTipo.has("espera") ? lerPayloadEspera(porTipo.get("espera")) : PADRAO.espera,
    relatos,
  };
}

export function contagemBem(relatos: readonly RelatoGuardado[], duracaoMin: number): number {
  return relatos.filter((r) => r.duracaoMin === duracaoMin && r.relato === "bem").length;
}
