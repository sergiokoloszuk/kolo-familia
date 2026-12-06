import type { TipoTurnoDemo } from "./sugestoes";

export type ProblemaQualidadeDemo =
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

export function problemasQualidadeRespostaDemo(params: {
  resposta: string;
  tipoTurno: TipoTurnoDemo;
  sugestoes: readonly string[];
}): ProblemaQualidadeDemo[] {
  const problemas: ProblemaQualidadeDemo[] = [];
  const texto = normalizar(params.resposta);

  if (ocorrenciaNaoNegada(texto,
    /\b(?:voce nao (?:esta|ta) (?:criando|estragando|causando|fazendo)|voce nao (?:e|eh) (?:uma )?(?:mae|madrasta|avo|tia|responsavel)|nao (?:e|eh) culpa sua|voce nao tem culpa|voce fez bem em (?:contar|dizer|falar|trazer|admitir)|vicio de colo)\b/gu)) {
    problemas.push("absolvicao_automatica");
  }
  if (ocorrenciaNaoNegada(texto,
    /\b(?:(?:pode|prefere|se quiser|manda|mande|envia|envie|responda)[^.?!\n]{0,70}(?:audio|gravacao)|por audio)\b/gu)) {
    problemas.push("oferta_audio_indisponivel");
  }
  if (/\b(?:(?:de )?0 a 10|zero a dez|nota (?:de )?(?:0|zero))\b/u.test(texto)) {
    problemas.push("escala_numerica");
  }
  if (/\*{4,}/u.test(params.resposta)) problemas.push("marcador_negrito_vazio");
  if (/(?:^|\n)\s*\*\*[^*\n]{3,80}\*\*(?=\S)/u.test(params.resposta)) problemas.push("titulo_colado");

  if (params.tipoTurno === "investigacao") {
    if (params.sugestoes.length < 2) problemas.push("investigacao_sem_respostas_guiadas");
  } else if (linhasSemFalasLiterais(params.resposta).some((linha) => linha.includes("?"))) {
    problemas.push("pergunta_sem_respostas_guiadas");
  }
  return [...new Set(problemas)];
}

export function instrucaoReformularQualidadeDemo(
  problemas: readonly ProblemaQualidadeDemo[],
): string {
  return `<reformular_qualidade_demo>
A saída anterior foi rejeitada por: ${problemas.join(", ")}.
Reescreva preservando a leitura da cena, o conteúdo útil, a segurança e a hierarquia editorial, sem mencionar esta revisão.
- Acolha pela precisão e pelo reenquadramento. Não absolva com “não é culpa sua”, “você não está criando/estragando” ou “você fez bem em contar”. Se a pessoa revelou uma crença, mostre outra forma de ver e o que isso muda na prática.
- Esta Demo aceita somente TEXTO. Não ofereça áudio, gravação ou outro canal.
- Não peça nota, escala de 0 a 10 nem avaliação dentro da resposta. A interface faz isso.
- Não emita marcadores vazios como ****. Título em negrito fica numa linha própria, seguido de uma linha em branco.
- Se uma pergunta factual realmente muda a orientação, retorne tipo investigacao e 2 ou 3 sugestões curtas de resposta. Fora da investigação, não faça pergunta à pessoa; a interface oferece as próximas portas.
Retorne o mesmo JSON exigido pelo turno.
</reformular_qualidade_demo>`;
}

/** Rede final mecânica para não persistir nem enviar marcação quebrada. */
export function normalizarMarcacaoDemo(texto: string): string {
  return texto
    .replace(/\*{4,}/gu, "")
    .replace(/(^|\n)(\s*\*\*[^*\n]{3,80}\*\*)(?=\S)/gu, "$1$2\n\n")
    .replace(/\n{3,}/gu, "\n\n")
    .trim();
}

export function problemasQualidadeResumoDemo(texto: string): ProblemaQualidadeDemo[] {
  return problemasQualidadeRespostaDemo({
    resposta: texto,
    tipoTurno: "orientacao",
    sugestoes: [],
  }).filter((problema) => problema !== "pergunta_sem_respostas_guiadas");
}

export function instrucaoReformularResumoDemo(
  problemas: readonly ProblemaQualidadeDemo[],
): string {
  return `<reformular_resumo_demo>
O resumo anterior foi rejeitado por: ${problemas.join(", ")}.
Reescreva o resumo em texto Markdown simples, preservando somente fatos e caminhos presentes na conversa.
Não absolva automaticamente, não ofereça áudio, não peça nota ou escala, não emita **** e mantenha títulos ou tópicos em linhas próprias.
Não mencione esta revisão e não devolva JSON.
</reformular_resumo_demo>`;
}
