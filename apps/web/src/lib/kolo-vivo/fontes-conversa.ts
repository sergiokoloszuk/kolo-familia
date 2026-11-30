import { resolverMembroAlvo, type MembroConhecido } from "@/lib/ayla/membro-alvo";
import type { NaturezaInformacao } from "@/lib/conhecimento/fato";

export type MensagemFonteConversa = { id?: string; papel: string; conteudo: string; created_at?: string | null };
/** Citação não autoriza uma paráfrase inventada: só este valor literal é gravável. */
export function textoLiteralDoRegistro(citacao: string | null | undefined, natureza?: NaturezaInformacao) {
  const texto = citacao?.trim();
  if (!texto || !natureza || natureza === "hipotese_ayla") return null;
  if (natureza === "interpretacao_familia") return `Interpretação relatada pela família (não confirmada): ${texto}`;
  if (natureza === "relato_sobre_si") return `Relato do adulto sobre si: ${texto}`;
  return texto;
}
function normalizar(s: string) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }

/** Adapta nomes compostos ao resolvedor existente; token compartilhado não distingue irmãos. */
export function resolverAlvoConversa(texto: string, membros: readonly MembroConhecido[], membroContexto: string | null) {
  const t = normalizar(texto);
  const tokensPorMembro: string[][] = membros.map((m) => normalizar(m.nome ?? "").match(/[\p{L}]+/gu) ?? []);
  const referencias = membros.map((m) => {
    const tokens: string[] = normalizar(m.nome ?? "").match(/[\p{L}]+/gu) ?? [];
    const encontrados = tokens.filter((p) => p.length >= 3 && new RegExp(`(^|[^\\p{L}])${p}([^\\p{L}]|$)`, "u").test(t));
    return encontrados.find((p) => tokensPorMembro.filter((nomes) => nomes.includes(p)).length === 1) ?? null;
  });
  const temReferenciaUnica = referencias.some(Boolean);
  const comReferencia = membros.map((m, i) => ({ ...m, nome: temReferenciaUnica ? referencias[i] ?? "" : m.nome }));
  return resolverMembroAlvo({ texto, membros: comReferencia, membroContexto });
}

/** Reaproveita a janela da candidata C2: só user é fonte; Ayla é contexto. */
export function janelaFontesConversa(mensagens: readonly MensagemFonteConversa[], limite = 8000) {
  const teto = Number.isFinite(limite) ? Math.max(0, Math.floor(limite)) : 0;
  const fontes: MensagemFonteConversa[] = [];
  let usado = 0;
  for (const m of [...mensagens].reverse()) {
    if (m.papel !== "user" || !m.conteudo.trim()) continue;
    const saldo = teto - usado - (fontes.length ? 2 : 0);
    if (saldo <= 0) break;
    if (m.conteudo.length > saldo && fontes.length > 0) break;
    const conteudo = m.conteudo.slice(-saldo);
    fontes.unshift({ ...m, conteudo });
    usado += conteudo.length + (fontes.length > 1 ? 2 : 0);
  }
  return {
    fontes,
    entradaNormalizada: fontes.map((m) => m.conteudo).join("\n\n"),
    transcript: fontes.map((m) => `Responsável: ${m.conteudo}`).join("\n\n"),
    contextoRecente: teto > 0 ? mensagens.filter((m) => m.papel === "user" || m.papel === "assistant")
      .map((m) => `${m.papel === "user" ? "Responsável" : "Kolo"}: ${m.conteudo}`).join("\n\n").slice(-teto) : "",
  };
}

/**
 * Uma fala user pode citar a Ayla sem assumir sua interpretação como observação.
 * A guarda usa offsets do texto original (inclusive aspas/acentos), não do texto
 * normalizado. Conservadora: repetir o conteúdo atribuído não comprova sua causa;
 * uma observação nova, fora desse trecho, continua podendo ser fonte.
 */
function citacaoSemAtribuicaoAyla(conteudo: string, citacao: string): boolean {
  const atribuicoes = /\b(?:(?:voc[eê]|ayla|kolo|assistente|a ia)\s+(?:(?:me|nos)\s+)?(?:disse|diz|falou|afirmou|sugeriu|interpretou|sup[oô]s|comentou|explicou|escreveu|concluiu|prometeu|prop[oô]s|achou)|(?:segundo|conforme)\s+(?:voc[eê]|a?\s*ayla|a?\s*kolo))(?![\p{L}\p{N}_])/giu;
  const trechos: Array<{ inicio: number; fim: number; fala: string }> = [];
  const limpar = (s: string) => normalizar(s).replace(/^[\s“”"'«»]+|[\s“”"'«».!?;]+$/g, "");
  for (const m of conteudo.matchAll(atribuicoes)) {
    const depois = m.index + m[0].length;
    const resto = conteudo.slice(depois);
    const abertura = resto.match(/^\s*(?:que\s*)?[:,]?\s*([“"'«])/i);
    const pares: Record<string, string> = { "“": "”", '"': '"', "'": "'", "«": "»" };
    const inicioFala = abertura ? depois + abertura[0].length : depois + (resto.match(/^\s*(?:que\s*)?[:,]?\s*/i)?.[0].length ?? 0);
    const fecha = abertura ? conteudo.indexOf(pares[abertura[1]], inicioFala) : -1;
    const fronteira = conteudo.slice(inicioFala).search(/[\n.!?;]|\bmas\s+(?:hoje|eu|agora|na verdade)\b|\bpor[eé]m\s+(?:hoje|eu|agora)\b/i);
    const fimFala = fecha >= 0 ? fecha : fronteira >= 0 ? inicioFala + fronteira : conteudo.length;
    trechos.push({ inicio: m.index, fim: fecha >= 0 ? fecha + 1 : fimFala, fala: limpar(conteudo.slice(inicioFala, fimFala)) });
  }
  // "Você disse X, e eu observei isso/X" não basta para transformar a
  // interpretação atribuída em observação. Um relato próprio independente
  // pode ser proposto com sua própria citação, sem promover a fala da Ayla.
  if (trechos.some((t) => t.fala && t.fala === limpar(citacao))) return false;
  let inicio = conteudo.indexOf(citacao);
  while (inicio >= 0) {
    const fim = inicio + citacao.length;
    if (!trechos.some((t) => inicio < t.fim && fim > t.inicio)) return true;
    inicio = conteudo.indexOf(citacao, inicio + 1);
  }
  return false;
}

/** O papel, a autoria e a citação são conferidos contra a linha original. */
export function fonteFamiliarDoMembro(p: {
  citacao?: string | null;
  fonteId?: string | null;
  mensagens: readonly MensagemFonteConversa[];
  membroId: string | null;
  membros: readonly MembroConhecido[];
  daFamilia?: boolean;
}) {
  const citacao = p.citacao?.trim();
  if (!citacao) return null;
  let contexto = p.membroId;
  for (const m of p.mensagens) {
    if (m.papel !== "user") continue;
    const alvo = resolverAlvoConversa(m.conteudo, p.membros, contexto);
    contexto = alvo.tipo === "resolvido" ? alvo.membroId : null;
    if ((!p.fonteId || m.id === p.fonteId) && m.conteudo.includes(citacao) && citacaoSemAtribuicaoAyla(m.conteudo, citacao)) {
      if (p.daFamilia || (alvo.tipo === "resolvido" && alvo.membroId === p.membroId)) return m;
    }
  }
  return null;
}
