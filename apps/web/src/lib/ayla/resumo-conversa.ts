const LIMITE_RESUMO = 76;

/**
 * Transforma a primeira fala da família em um rótulo curto para o histórico.
 * Não chama modelo nem altera a mensagem original.
 */
export function resumoConversaAnterior(texto: unknown): string {
  if (typeof texto !== "string") return "Ainda sem assunto";

  const limpo = texto
    .replace(/[*_#>`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!limpo) return "Ainda sem assunto";
  if (limpo.length <= LIMITE_RESUMO) return limpo;

  const candidato = limpo.slice(0, LIMITE_RESUMO + 1);
  const ultimoEspaco = candidato.lastIndexOf(" ");
  const corte = ultimoEspaco >= 48 ? ultimoEspaco : LIMITE_RESUMO;
  return `${candidato.slice(0, corte).replace(/[,:;.!?\s]+$/g, "")}…`;
}
