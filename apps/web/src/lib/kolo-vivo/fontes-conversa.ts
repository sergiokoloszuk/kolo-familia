import { membrosCitados, type Membro } from "@/lib/ayla/experimental-foco";
import { clausulaDaCitacao } from "@/lib/conhecimento/fato";

/** Nomes explícitos de outro membro não herdam o alvo da conversa. */
export function citacaoCompativelComMembro(citacao: string | null | undefined, membroId: string | null, membros: Membro[], textoFonte?: string): boolean {
  if (!membroId || !citacao) return false;
  const clausula = textoFonte !== undefined ? clausulaDaCitacao(citacao, textoFonte) : { texto: citacao, ambigua: false };
  if (clausula.ambigua || !clausula.texto) return false;
  const citados = membrosCitados(clausula.texto, membros);
  return !citados.some(m => m.id !== membroId);
}

/** Mensagens em ordem cronológica, já autorizadas pela conversa/família. */
export type MensagemFonteConversa = {
  id?: string;
  papel: string;
  conteudo: string;
  created_at?: string | null;
};

/** Contexto pode conter Ayla; a entrada extraível só contém falas da família. */
export function janelaFontesConversa(
  mensagens: readonly MensagemFonteConversa[],
  limite = 8000,
) {
  const teto = Number.isFinite(limite) ? Math.max(0, Math.floor(limite)) : 0;
  const fontes: MensagemFonteConversa[] = [];
  let usado = 0;
  for (const m of [...mensagens].reverse()) {
    if (m.papel !== "user" || !m.conteudo.trim()) continue;
    const saldo = teto - usado - (fontes.length ? 2 : 0);
    if (saldo <= 0) break;
    // O último relato não desaparece porque uma mensagem antiga é longa.
    // Quando só ele excede o teto, preservamos seu final e o mesmo ID/data.
    if (m.conteudo.length > saldo && fontes.length > 0) break;
    const conteudo = m.conteudo.slice(-saldo);
    fontes.unshift({ ...m, conteudo });
    usado += conteudo.length + (fontes.length > 1 ? 2 : 0);
  }
  return {
    fontes,
    entradaNormalizada: fontes.map(m => m.conteudo).join("\n\n"),
    transcript: fontes.map(m => `Responsável: ${m.conteudo}`).join("\n\n"),
    contextoRecente: teto > 0 ? mensagens
      .filter(m => m.papel === "user" || m.papel === "assistant")
      .map(m => `${m.papel === "user" ? "Responsável" : "Kolo"}: ${m.conteudo}`)
      .join("\n\n").slice(-teto) : "",
  };
}
