import { normalizar } from "./turno";

/** Assinaturas conservadoras de intervenção. Não são julgamento de qualidade
 * nem prova de uso de fonte; o detector cobre somente equivalências explícitas
 * da mesma ação/recurso/duração. Não usa modelo ou embeddings adicionais. */
function assinaturas(texto: string): Set<string> {
  const t = normalizar(texto).replace(/\bcinco\b/g, "5").replace(/\bdois\b/g, "2").replace(/\bum minuto\b/g, "1 minuto");
  const saida = new Set<string>();
  for (const frase of t.split(/[.!?\n]+/)) {
    if (/\b(?:nao (?:vamos |precisa |vou )?(?:repetir|repita|avise|avisar|usar|use)|evite|em vez de|proposta anterior|eu tinha sugerido)\b/.test(frase)) continue;
    if (/\b(?:ja tentou|ja chegou a|como foi|o que aconteceu|voce contou que)\b/.test(frase)) continue;
    if (/\b(?:avise|avisar|antecipe|antecipar|de (?:um )?aviso|aviso de)\b/.test(frase) && /\b(?:antes|antecedencia|faltam?|encerrar|terminar)\b/.test(frase)) {
      const minutos = frase.match(/\b(\d{1,2})\s*minut/)?.[1] ?? "sem_duracao";
      const recurso = /\b(?:cartao|figura|imagem|relogio visual|timer)\b/.test(frase) ? "visual" : "verbal";
      saida.add(`aviso_transicao:${recurso}:${minutos}`);
    }
    if (/\b(?:mostre|mostrar|use|usar|faca|fazer)\b/.test(frase) && /\b(?:cartao|figuras?|imagens?)\b/.test(frase) && /\bprimeiro\b/.test(frase) && /\bdepois\b/.test(frase)) saida.add("sequencia_visual:primeiro_depois");
    if (/\b(?:fale|falar|use|usar)\b/.test(frase) && /\b(?:voz|tom) (?:mais )?baix[oa]\b/.test(frase) && /\b(?:dormir|cama|sono)\b/.test(frase)) saida.add("fala_baixa:sono");
  }
  return saida;
}

export function propostaEquivalenteWeb(anterior: string, atual: string): boolean {
  const propostas = assinaturas(anterior), novas = assinaturas(atual);
  return [...propostas].some(p => novas.has(p));
}
