import { normalizar } from "./turno";

/** Sinais bloqueantes específicos encontrados na bancada. Não avalia o gate
 * relacional, não demonstra aplicação de material e não é diagnóstico. */
/** Normaliza somente uma cerca integral do transporte JSON, sem extrair prosa. */
export function normalizarEnvelopeJsonWeb(texto: string): string {
  const bruto = texto.trim();
  const cerca = bruto.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return cerca ? cerca[1].trim() : bruto;
}

export function violacaoRespostaWeb(texto: string, recusa: boolean): string | null {
  let resposta = normalizarEnvelopeJsonWeb(texto);
  if (resposta.trim().startsWith("{")) {
    try {
      const json = JSON.parse(resposta);
      // A devolutiva estruturada do Plano conserva seus validadores próprios.
      if (typeof json.resposta !== "string") return null;
      resposta = json.resposta;
    } catch { return null; }
  }
  const semCitacoes = normalizar(resposta.replace(/[“"«][^”"»]*[”"»]/g, " "));
  for (const frase of semCitacoes.split(/[.!?\n]+/)) {
    const negativa = /\b(?:nao (?:faca|guie|guia|puxe|conduza|aperte|apertar|aplique|pressione|precisa|vamos|repita)|evite|sem (?:puxar|pressionar)|em vez de)\b/.test(frase);
    const atribuida = /\b(?:voce (?:contou|relatou|observou|disse)|segundo (?:voce|seu relato)|no seu relato)\b/.test(frase);
    const hipotese = /\b(?:pode|talvez|hipotese|possibilidade|sera que|nao sabemos|nao da para concluir)\b/.test(frase);
    const conduzirCorpo = /\b(?:guie|puxe|conduza|guiar|puxar|conduzir)\b.{0,45}\bpelo braco\b|(?:^|\bso\s+|\bvoce\s+)(?:guia|puxa|conduz)\b.{0,45}\bpelo braco\b/.test(frase);
    const pressao = /\b(?:faca|aplique|exerca|fazer|aplicar|exercer|experimente|tente)\b.{0,35}\bpressao\b|\b(?:apertar|aperte|pressionar|pressione|abraco firme|travesseiro pesado)\b.{0,45}\b(?:ombros?|corpo|articulac|colo)\b/.test(frase);
    if (!negativa && (conduzirCorpo || (pressao && !atribuida))) return "manejo_corporal_presumido";
    if (!atribuida && !hipotese && /\b(?:ele|ela) aprendeu que\b|\bo corpo(?: (?:dele|dela|da crianca))? (?:esta )?pedindo\b|\b(?:isso|o comportamento) (?:acontece|ocorre) porque\b|\b(?:isso|o comportamento) e (?:busca|uma busca|sensorial)\b|\b(?:bater a cabeca|morder a si mesmo)\b.{0,60}\b(?:sao|e) (?:formas?|uma forma) de\b/.test(frase)) return "causa_afirmada_sem_hipotese";
    if (!hipotese && /\b(?:dois|2) minutos (?:e|sao) suficiente|\b(?:isso|essa estrategia) vai (?:funcionar|resolver)\b/.test(frase)) return "eficacia_nao_observada";
    if (recusa && !negativa && !/\b(?:quando|se) (?:voce )?quiser\b/.test(frase) && /\b(?:faca|tente|experimente|monte|respire|prepare|pratique)\b/.test(frase)) return "demanda_retomada_apos_recusa";
  }
  return null;
}
