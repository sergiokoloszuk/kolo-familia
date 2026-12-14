export type ProblemaQualidadeV5 =
  | "absolvicao_automatica"
  | "oferta_audio_indisponivel"
  | "escala_numerica"
  | "marcador_negrito_vazio"
  | "negrito_atravessa_paragrafo"
  | "titulo_colado"
  | "multiplas_perguntas"
  | "pergunta_sem_respostas_guiadas"
  | "investigacao_sem_respostas_guiadas";

const PADRAO_ABSOLVICAO = /\b(?:voce nao (?:esta|ta) (?:criando|estragando|causando|fazendo)|voce nao (?:e|eh) (?:uma )?(?:mae|madrasta|avo|tia|responsavel)|nao (?:e|eh) culpa sua|voce nao tem culpa|voce fez bem em (?:contar|dizer|falar|trazer|admitir)|vicio de colo)\b/gu;
const PADRAO_AUDIO = /\b(?:(?:pode|prefere|se quiser|manda|mande|envia|envie|responda)[^.?!\n]{0,70}(?:audio|gravacao)|por audio)\b/gu;
const PADRAO_ESCALA = /\b(?:(?:de )?0 a 10|zero a dez|nota (?:de )?(?:0|zero))\b/u;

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
    PADRAO_ABSOLVICAO)) {
    problemas.push("absolvicao_automatica");
  }
  if (!params.audioDisponivel && ocorrenciaNaoNegada(texto,
    PADRAO_AUDIO)) {
    problemas.push("oferta_audio_indisponivel");
  }
  if (PADRAO_ESCALA.test(texto)) {
    problemas.push("escala_numerica");
  }
  if (/\*{4,}/u.test(params.resposta)) problemas.push("marcador_negrito_vazio");
  if (negritoAtravessaParagrafo(params.resposta)) {
    problemas.push("negrito_atravessa_paragrafo");
  }
  if (/(?:^|\n)\s*\*\*[^*\n]{3,80}\*\*(?=\S)/u.test(params.resposta)) problemas.push("titulo_colado");

  const quantidadePerguntas = linhasSemFalasLiterais(params.resposta)
    .reduce((total, linha) => total + (linha.match(/\?/gu) ?? []).length, 0);
  const temPergunta = quantidadePerguntas > 0;
  if (quantidadePerguntas > 1) problemas.push("multiplas_perguntas");
  if (params.investigacao) {
    if (params.sugestoes.length < 2) problemas.push("investigacao_sem_respostas_guiadas");
  } else if (temPergunta && (!params.permitirPerguntaComOpcoes || params.sugestoes.length < 2)) {
    problemas.push("pergunta_sem_respostas_guiadas");
  }
  return [...new Set(problemas)];
}

function negritoAtravessaParagrafo(texto: string): boolean {
  const marcadores = [...texto.matchAll(/(?<!\\)\*\*/gu)];
  let aberto = false;
  let fimAnterior = 0;
  for (const marcador of marcadores) {
    const inicio = marcador.index ?? 0;
    if (aberto && /\n/u.test(texto.slice(fimAnterior, inicio))) return true;
    aberto = !aberto;
    fimAnterior = inicio + marcador[0].length;
  }
  return false;
}

function frases(texto: string): string[] {
  return texto
    .split(/(?<=[.!?])(?=\s|$)|\n+/u)
    .map((parte) => parte.trim())
    .filter(Boolean);
}

function falaLiteral(frase: string): boolean {
  return /[“"][^”"]*[?”"]/u.test(frase) || /^\s*>/u.test(frase);
}

/**
 * Última rede depois da regeneração editorial. Ela não inventa orientação:
 * remove somente a frase que o portão já provou ser imprópria e preserva o
 * restante da resposta. Perguntas da Demo saem porque as portas ficam na UI;
 * em Temas, as portas reais são anexadas como marcadores estruturados.
 */
export function recuperarRespostaQualidadeV5(params: {
  resposta: string;
  problemas: readonly ProblemaQualidadeV5[];
  superficie: "demo" | "temas";
  portasTemas?: readonly string[];
}): string {
  const proibidos = new Set(params.problemas);
  let perguntasMantidas = 0;
  let partes = frases(normalizarMarcacaoV5(params.resposta)).filter((frase) => {
    const n = normalizar(frase);
    if (proibidos.has("absolvicao_automatica") && ocorrenciaNaoNegada(n, PADRAO_ABSOLVICAO)) return false;
    if (proibidos.has("oferta_audio_indisponivel") && ocorrenciaNaoNegada(n, PADRAO_AUDIO)) return false;
    if (proibidos.has("escala_numerica") && PADRAO_ESCALA.test(n)) return false;
    if (proibidos.has("pergunta_sem_respostas_guiadas") && params.superficie === "demo"
      && frase.includes("?") && !falaLiteral(frase)) return false;
    if (proibidos.has("investigacao_sem_respostas_guiadas") && params.superficie === "demo"
      && frase.includes("?") && !falaLiteral(frase)) return false;
    if (proibidos.has("multiplas_perguntas")
      && frase.includes("?") && !falaLiteral(frase)) {
      perguntasMantidas += 1;
      if (perguntasMantidas > 1) return false;
    }
    return true;
  }).filter((frase) => !/^[—–-]\s*,/u.test(frase));

  if (!partes.length) partes = ["**Vamos por uma parte de cada vez**", "Escolha abaixo o que você quer aprofundar agora."];
  let resposta = partes.join("\n\n");

  if (params.superficie === "temas"
    && proibidos.has("pergunta_sem_respostas_guiadas")
    && !/\[\[OPCAO:\s*[^\]]+\]\]/u.test(resposta)) {
    const portas = [...new Set(params.portasTemas ?? [])].filter(Boolean).slice(0, 3);
    if (portas.length) resposta += `\n\n${portas.map((porta) => `[[OPCAO: ${porta}]]`).join("\n")}`;
  }

  return normalizarMarcacaoV5(resposta);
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
- Uma fala entre **negritos** precisa abrir e fechar no mesmo parágrafo. Nunca atravesse quebra de linha dentro de **...**.
- Faça no máximo uma pergunta factual por resposta. Não junte duas perguntas no mesmo turno.
- ${pergunta}
${transporte}
</reformular_qualidade_v5>`;
}

/** Rede final mecânica para não persistir nem exibir marcação quebrada. */
export function normalizarMarcacaoV5(texto: string): string {
  const marcacaoEquivalente = texto
    // Resíduo literal do JSON/modelo não pode aparecer como os caracteres "\\n".
    .replace(/\\n/gu, "\n")
    .replace(/\*{4,}/gu, "")
    // Uma fala literal é uma unidade: o modelo às vezes abre aspas curvas,
    // insere um parágrafo entre duas frases da mesma fala e só então fecha.
    // Preserva todas as palavras e remove somente a quebra editorial interna.
    .replace(/“([^”]{1,800})”/gu, (trecho, conteudo: string) => {
      if (!conteudo.includes("\n")) return trecho;
      return `“${conteudo.replace(/\s*\n+\s*/gu, " ").trim()}”`;
    })
    .replace(/"([^"\r]{1,800})"/gu, (trecho, conteudo: string) => {
      if (!conteudo.includes("\n")) return trecho;
      return `"${conteudo.replace(/\s*\n+\s*/gu, " ").trim()}"`;
    })
    // O caso observado abriu ** numa fala e fechou dois parágrafos depois.
    // Quando há um par delimitado e curto, preserva todas as palavras e traz a
    // fala para o único parágrafo que Markdown e WhatsApp conseguem renderizar.
    .replace(/\*\*([^*]{1,600})\*\*/gu, (trecho, conteudo: string) => {
      if (!conteudo.includes("\n")) return trecho;
      if (/\n\s*(?:[-*•]|\d+[.)]|#{1,6}\s|>)/u.test(conteudo)) return trecho;
      return `**${conteudo.replace(/\s*\n+\s*/gu, " ").trim()}**`;
    })
    // A Web entende a marcação equivalente; convertemos depois de reparar o
    // par original para não usar um `__...__` posterior como fecho de `**`
    // órfão em outra linha.
    .replace(/__(?!\s)([^_\n]+?)(?<!\s)__/gu, "**$1**")
    .replace(/~~(?!\s)([^~\n]+?)(?<!\s)~~/gu, "$1")
    .replace(/(?<![\p{L}\p{N}_])_(?!\s)([^_\n]+?)(?<!\s)_(?![\p{L}\p{N}_])/gu, "*$1*")
    .replace(/(^|\n)(\s*\*\*[^*\n]{3,80}\*\*)(?=\S)/gu, "$1$2\n\n")
    .replace(/\n{3,}/gu, "\n\n")
    .trim();

  // Um marcador sem par não é conteúdo. Remove somente o marcador daquela
  // linha, preservando integralmente as palavras; pares válidos ficam intactos.
  const linhas = marcacaoEquivalente.split("\n");
  return linhas
    .map((linha) => {
      if (/^\s*(?:[-*•]|\d+[.)])\s*$/u.test(linha)) return "";
      const marcadores = [...linha.matchAll(/(?:^|\s)(?:\d+[.)]|[-*•])(?:\s+|$)/gu)];
      const semMarcadorFinal = marcadores.length >= 2
        ? linha.replace(/\s+(?:\d+[.)]|[-*•])\s*$/u, "")
        : linha;
      return (semMarcadorFinal.match(/\*\*/gu) ?? []).length % 2 === 1
        ? semMarcadorFinal.replace(/\*\*/gu, "")
        : semMarcadorFinal;
    })
    .filter((linha, indice, todas) => linha || (todas[indice - 1] && todas[indice + 1]))
    .join("\n");
}
