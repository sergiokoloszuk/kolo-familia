export type ProblemaQualidadeV5 =
  | "absolvicao_automatica"
  | "oferta_audio_indisponivel"
  | "escala_numerica"
  | "marcador_negrito_vazio"
  | "titulo_colado"
  | "pergunta_sem_respostas_guiadas"
  | "investigacao_sem_respostas_guiadas";

const normalizar = (texto: string) => texto
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase();

function linhasSemFalasLiterais(texto: string): string[] {
  return texto
    .replace(/[“"][^”"]*[”"]/gu, " ")
    .replace(/‘[^’]*’/gu, " ")
    .split(/\r?\n/u)
    .map((linha) => linha.trim())
    .filter(Boolean)
    .filter((linha) => !/^>/u.test(linha))
    .filter((linha) => !/^\*\*[^*\n]+\?\*\*$/u.test(linha))
    .filter((linha) => !/^#{1,6}\s+[^\n]+\?$/u.test(linha));
}

function ocorrenciaNaoNegada(texto: string, padrao: RegExp): boolean {
  for (const achado of texto.matchAll(padrao)) {
    const antes = texto.slice(Math.max(0, (achado.index ?? 0) - 80), achado.index ?? 0);
    if (!/(?:nao diga|evite(?: dizer)?|em vez de|sem dizer|nao use|troque)\s*[:—-]?\s*$/u.test(antes)) return true;
  }
  return false;
}

/**
 * Portão editorial comum da v5. A superfície informa somente capacidades
 * reais (áudio) e se o turno é investigação; a voz não muda entre canais.
 */
export function problemasQualidadeRespostaV5(params: {
  resposta: string;
  investigacao: boolean;
  sugestoes: readonly string[];
  audioDisponivel: boolean;
  /** Demo não permite pergunta fora da investigação; Temas permite com opções. */
  permitirPerguntaComOpcoes: boolean;
}): ProblemaQualidadeV5[] {
  const problemas: ProblemaQualidadeV5[] = [];
  const texto = normalizar(params.resposta);

  if (ocorrenciaNaoNegada(texto,
    /\b(?:voce nao (?:esta|ta) (?:criando|estragando|causando|fazendo)|voce nao (?:e|eh) (?:uma )?(?:mae|madrasta|avo|tia|responsavel)|nao (?:e|eh) culpa sua|voce nao tem culpa|voce fez bem em (?:contar|dizer|falar|trazer|admitir)|vicio de colo)\b/gu)) {
    problemas.push("absolvicao_automatica");
  }
  if (!params.audioDisponivel && ocorrenciaNaoNegada(texto,
    /\b(?:(?:pode|prefere|se quiser|manda|mande|envia|envie|responda)[^.?!\n]{0,70}(?:audio|gravacao)|por audio)\b/gu)) {
    problemas.push("oferta_audio_indisponivel");
  }
  if (/\b(?:(?:de )?0 a 10|zero a dez|nota (?:de )?(?:0|zero))\b/u.test(texto)) {
    problemas.push("escala_numerica");
  }
  if (/\*{4,}/u.test(params.resposta)) problemas.push("marcador_negrito_vazio");
  if (/(?:^|\n)\s*\*\*[^*\n]{3,80}\*\*(?=\S)/u.test(params.resposta)) problemas.push("titulo_colado");

  const temPergunta = linhasSemFalasLiterais(params.resposta).some((linha) => linha.includes("?"));
  if (params.investigacao) {
    if (params.sugestoes.length < 2) problemas.push("investigacao_sem_respostas_guiadas");
  } else if (temPergunta && (!params.permitirPerguntaComOpcoes || params.sugestoes.length < 2)) {
    problemas.push("pergunta_sem_respostas_guiadas");
  }
  return [...new Set(problemas)];
}

export function instrucaoReformularQualidadeV5(params: {
  problemas: readonly ProblemaQualidadeV5[];
  superficie: "demo" | "temas";
}): string {
  const transporte = params.superficie === "demo"
    ? "Esta Demo aceita somente TEXTO. Não ofereça áudio, gravação ou outro canal. Retorne o mesmo JSON exigido pelo turno."
    : "O microfone desta tela serve apenas para a pessoa ditar a própria resposta. Não desvie a conversa para outro canal. Retorne somente o Markdown da resposta, incluindo os marcadores [[OPCAO: ...]] quando houver pergunta ou próximas portas.";
  const pergunta = params.superficie === "demo"
    ? "Se uma pergunta factual realmente muda a orientação, retorne tipo investigacao e 2 ou 3 sugestões curtas de resposta. Fora da investigação, não faça pergunta à pessoa; a interface oferece as próximas portas."
    : "Toda pergunta dirigida à pessoa precisa vir com 2 ou 3 respostas curtas em linhas [[OPCAO: ...]], além do campo de texto livre. Se não precisa perguntar, termine com as portas de aprofundamento da v5.";

  return `<reformular_qualidade_v5>
A saída anterior foi rejeitada por: ${params.problemas.join(", ")}.
Reescreva preservando a leitura da cena, o conteúdo útil, a segurança e a hierarquia editorial, sem mencionar esta revisão.
- Acolha pela precisão e pelo reenquadramento. Não absolva com “não é culpa sua”, “você não está criando/estragando” ou “você fez bem em contar”. Se a pessoa revelou uma crença, mostre outra forma de ver e o que isso muda na prática.
- Não peça nota, escala de 0 a 10 nem avaliação dentro da resposta. A interface faz isso.
- Não emita marcadores vazios como ****. Título em negrito fica numa linha própria, seguido de uma linha em branco.
- ${pergunta}
${transporte}
</reformular_qualidade_v5>`;
}

/** Rede final mecânica para não persistir nem exibir marcação quebrada. */
export function normalizarMarcacaoV5(texto: string): string {
  return texto
    .replace(/\*{4,}/gu, "")
    .replace(/(^|\n)(\s*\*\*[^*\n]{3,80}\*\*)(?=\S)/gu, "$1$2\n\n")
    .replace(/\n{3,}/gu, "\n\n")
    .trim();
}
