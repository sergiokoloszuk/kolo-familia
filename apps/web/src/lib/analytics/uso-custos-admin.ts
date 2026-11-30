import type { SupabaseClient } from "@supabase/supabase-js";
import { procedenciaDaFeature, rotuloCanal } from "@/lib/billing/procedencia";

export const ALERTA_ORCAMENTO = 80;
export const diaBrasilia = (data: Date) => new Intl.DateTimeFormat("sv-SE", {
  year: "numeric", month: "2-digit", day: "2-digit", timeZone: "America/Sao_Paulo",
}).format(data);
export function primeiroDiaMesBR(data: Date) {
  return new Date(diaBrasilia(data).slice(0, 7) + "-01T00:00:00-03:00");
}

type Chamada = {
  id: string; feature: string; provider: string; created_at: string; family_account_id: string | null;
  custo_usd: number; input_tokens: number; output_tokens: number;
  ambiente: string | null; origem: string | null; canal: string | null;
};
export function classificarUso(c: Pick<Chamada,"feature" | "ambiente" | "origem" | "canal">, _preview: boolean) {
  // O segundo argumento não redefine a origem: o painel aberto no Preview
  // não transforma uma chamada antiga em teste.
  void _preview;
  const f = c.feature;
  const canal = rotuloCanal(c.canal) ?? procedenciaDaFeature(f)?.rotulo ?? null;
  const simulador = f.includes("simulador") || c.origem === "simulador";
  const teste = ["teste", "qa", "preview"].includes(c.ambiente ?? "");
  const real = (c.ambiente === "production" && c.origem === "landing") || c.origem === "real";
  const fonte = simulador ? "Simulador"
    : teste ? (canal ? `Teste · ${canal}` : "Teste")
    : real ? (canal ? `Uso real identificado · ${canal}` : "Uso real identificado")
    : (canal ?? "Origem sem confirmação");
  let recurso = "Outros recursos";
  // O produtor legado grava canal demo para o simulador. A feature exata
  // identifica este recurso sem alterar o canal/origem persistidos.
  if (f === "ayla_simulador") recurso = "Ayla · simulador";
  else if (/^(historias?|rotina|meditacao|desenho|avatar)_/.test(f) || f === "ludico_rotina_ia") {
    const atividade = f === "ludico_rotina_ia" ? "rotina" : f.split("_")[0];
    recurso = "Lúdico · " + ({historias:"Histórias",historia:"Histórias",rotina:"Rotina",meditacao:"Meditação",desenho:"Desenhos",avatar:"Avatar"}[atividade] ?? atividade);
  } else if (f.startsWith("plano_v51_")) recurso = "Plano V5.1";
  else if (f.startsWith("demo_") || c.canal === "demo") recurso = "Ayla · demo";
  else if (f === "conversa_web" || c.canal === "web") recurso = "Ayla · Web";
  else if (["ayla_experimental","ayla_responder","ayla_audio","ayla_espontanea","ayla_parser_pos","ayla_parser"].includes(f) || c.canal === "whatsapp") recurso = "Ayla · WhatsApp";
  else if (f.startsWith("ayla_")) recurso = "Ayla · canal sem confirmação";
  return { fonte, recurso };
}

function textoMeta(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v : null;
}

/** Lê canal/origem do objeto meta. O alias PostgREST `meta->>campo` não é a fonte. */
export function normalizarChamada(row: {
  id: string; feature: string; provider: string; created_at: string;
  family_account_id: string | null; custo_usd: number; input_tokens: number; output_tokens: number;
  ambiente?: string | null; origem?: string | null; canal?: string | null;
  meta?: Record<string, unknown> | null;
}): Chamada {
  const meta = row.meta && typeof row.meta === "object" ? row.meta : {};
  return {
    id: row.id,
    feature: row.feature,
    provider: row.provider,
    created_at: row.created_at,
    family_account_id: row.family_account_id,
    custo_usd: Number(row.custo_usd),
    input_tokens: Number(row.input_tokens),
    output_tokens: Number(row.output_tokens),
    ambiente: textoMeta(row.ambiente) ?? textoMeta(meta.ambiente),
    origem: textoMeta(row.origem) ?? textoMeta(meta.origem),
    canal: textoMeta(row.canal) ?? textoMeta(meta.canal),
  };
}

export async function lerChamadas(db: SupabaseClient, de: Date, ate: Date) {
  const resultado: Chamada[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await db.from("api_calls")
      .select("id,feature,provider,family_account_id,created_at,input_tokens,output_tokens,custo_usd,meta")
      .gte("created_at", de.toISOString()).lte("created_at", ate.toISOString())
      .order("created_at").order("id").range(offset, offset + 499);
    if (error || !data) throw new Error("Erro ao consultar o uso de API.");
    resultado.push(...(data as unknown as Parameters<typeof normalizarChamada>[0][]).map(normalizarChamada));
    if (data.length < 500) return resultado;
  }
}

export function avaliarOrcamento(gastoUsd: number, orcamentoUsd: number) {
  if (!(orcamentoUsd > 0) || !Number.isFinite(gastoUsd)) {
    return { configurado: false, percentual: null as number | null, alerta: false };
  }
  const percentual = (gastoUsd / orcamentoUsd) * 100;
  return { configurado: true, percentual, alerta: percentual >= ALERTA_ORCAMENTO };
}

export const ORCAMENTO_QA = { provider: "openai" as const, valorUsd: 1, marca: "QA-GROK-20261130" };

export async function gravarOrcamento(
  db: SupabaseClient,
  linha: { provider: string; mes: string; valor_usd: number },
): Promise<{ ok: true } | { ok: false; erro: string }> {
  const { error } = await db.from("api_budgets").upsert(linha, { onConflict: "provider,mes" });
  if (error) return { ok: false, erro: error.message };
  return { ok: true };
}

export function agruparCustos(chamadas: Chamada[], mes: string, preview: boolean) {
  type Linha = { periodo: string; recurso: string; fonte: string; entrada: number; saida: number; usd: number; chamadas: number };
  const grupos = new Map<string, Linha>();
  for (const c of chamadas) {
    const dia = diaBrasilia(new Date(c.created_at));
    if (!dia.startsWith(mes)) continue;
    const { recurso, fonte } = classificarUso(c, preview);
    for (const periodo of [mes, dia]) {
      const k = [periodo,recurso,fonte].join("|");
      const linha = grupos.get(k) ?? { periodo, recurso, fonte, entrada: 0, saida: 0, usd: 0, chamadas: 0 };
      linha.entrada += Number(c.input_tokens); linha.saida += Number(c.output_tokens);
      linha.usd += Number(c.custo_usd); linha.chamadas += 1;
      grupos.set(k, linha);
    }
  }
  return Array.from(grupos.values()).sort((a,b) => b.periodo.localeCompare(a.periodo) || b.usd - a.usd);
}

export function completarAtividadesMes(linhas: ReturnType<typeof agruparCustos>, mes: string) {
  const recursos = ["Ayla · Web", "Ayla · WhatsApp", "Ayla · demo", "Ayla · simulador", "Plano V5.1", "Lúdico · Rotina", "Lúdico · Meditação", "Lúdico · Histórias", "Lúdico · Desenhos", "Lúdico · Avatar"];
  return [...linhas, ...recursos.filter(recurso => !linhas.some(l => l.periodo === mes && l.recurso === recurso))
    .map(recurso => ({ periodo: mes, recurso, fonte: "Sem chamadas registradas", chamadas: 0, entrada: 0, saida: 0, usd: 0 }))];
}

export function deltaValidacao(nosso: number, provider: number): number | null {
  return provider > 0 ? ((nosso - provider) / provider) * 100 : null;
}
