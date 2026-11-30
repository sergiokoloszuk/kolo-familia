import type { SupabaseClient } from "@supabase/supabase-js";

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
  // Parâmetro mantido por compatibilidade; o leitor não define a origem da chamada.
  void _preview;
  const f = c.feature;
  const fonte = f.includes("simulador") || c.origem === "simulador" ? "Simulador" :
    ["teste","qa","preview"].includes(c.ambiente ?? "") ? "Teste" :
    (c.ambiente === "production" && c.origem === "landing") || c.origem === "real" ? "Uso real identificado" : "Origem sem confirmação";
  let recurso = "Outros recursos";
  if (/^(historias?|rotina|meditacao|desenho|avatar)_/.test(f) || f === "ludico_rotina_ia") {
    const atividade = f === "ludico_rotina_ia" ? "rotina" : f.split("_")[0];
    recurso = "Lúdico · " + ({historias:"Histórias",historia:"Histórias",rotina:"Rotina",meditacao:"Meditação",desenho:"Desenhos",avatar:"Avatar"}[atividade] ?? atividade);
  } else if (f.startsWith("plano_v51_")) recurso = "Plano V5.1";
  else if (f.startsWith("demo_") || c.canal === "demo") recurso = "Ayla · demo";
  else if (f === "conversa_web" || c.canal === "web") recurso = "Ayla · Web";
  else if (f === "ayla_simulador") recurso = "Ayla · simulador";
  else if (["ayla_experimental","ayla_responder","ayla_audio","ayla_espontanea","ayla_parser_pos","ayla_parser"].includes(f) || c.canal === "whatsapp") recurso = "Ayla · WhatsApp";
  else if (f.startsWith("ayla_")) recurso = "Ayla · canal sem confirmação";
  return { fonte, recurso };
}

export async function lerChamadas(db: SupabaseClient, de: Date, ate: Date) {
  const resultado: Chamada[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await db.from("api_calls")
      .select("id,feature,provider,family_account_id,created_at,input_tokens,output_tokens,custo_usd,ambiente:meta->>ambiente,origem:meta->>origem,canal:meta->>canal")
      .gte("created_at", de.toISOString()).lte("created_at", ate.toISOString())
      .order("created_at").order("id").range(offset, offset + 499);
    if (error || !data) throw new Error("Erro ao consultar o uso de API.");
    resultado.push(...data as unknown as Chamada[]);
    if (data.length < 500) return resultado;
  }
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
