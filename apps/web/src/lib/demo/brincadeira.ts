type FalaBrincadeiraDemo = { papel: "pessoa" | "ayla"; texto: string };

const normalizar = (texto: string) => texto
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .trim()
  .toLowerCase();

const contar = (texto: string, padrao: RegExp): number => [...texto.matchAll(padrao)].length;

export type AncoraBrincadeiraDemo = {
  titulo: string;
  resposta: string;
};

export type ProblemaBrincadeiraDemo =
  | "sem_titulo"
  | "sem_para_que"
  | "sem_regras_do_jogo"
  | "sem_como_falar"
  | "mais_de_uma_brincadeira"
  | "trocou_a_brincadeira_anterior";

/** O rótulo do botão é uma fala completa da interface, não texto casual. */
export function pedidoBrincadeiraDemo(texto: string): boolean {
  const t = normalizar(texto);
  if (/^(?:brincadeiras?|uma brincadeira|quero uma brincadeira)$/.test(t)) return true;
  return /\b(?:quero|queria|gostaria|preciso|me (?:de|da|mostre|sugira|ensine)|pode (?:me )?(?:dar|sugerir|ensinar|passar)|sugira|indique|crie|monte|tem (?:alguma|uma))\b.{0,110}\b(?:brincadeiras?|brincar|jogos?|atividade ludica)\b/.test(t);
}

function tituloDaBrincadeira(texto: string): string | null {
  const inicioParaQue = texto.search(/\*\*Para qu[eê]:?\*\*/iu);
  if (inicioParaQue < 0
    || !/\*\*Regras do jogo:?\*\*/iu.test(texto)
    || !/\*\*Como falar:?\*\*/iu.test(texto)) return null;
  // Somente uma chamada ANTES de "Para quê" pode ser o título. Sem esse
  // corte, "Regras do jogo" seria confundido com título quando o modelo
  // omitisse o nome da brincadeira.
  const titulo = texto.slice(0, inicioParaQue)
    .match(/(?:^|\n)\s*\*\*([^*\n:]{3,100})\*\*/u)?.[1]?.trim();
  return titulo || null;
}

export function brincadeiraAnteriorDemo(
  historico: readonly FalaBrincadeiraDemo[],
): AncoraBrincadeiraDemo | null {
  for (let i = historico.length - 1; i >= 0; i--) {
    const fala = historico[i];
    if (fala.papel !== "ayla") continue;
    const titulo = tituloDaBrincadeira(fala.texto);
    if (titulo) return { titulo, resposta: fala.texto };
  }
  return null;
}

export function problemasBrincadeiraDemo(
  resposta: string,
  anterior: AncoraBrincadeiraDemo | null,
): ProblemaBrincadeiraDemo[] {
  const falhas: ProblemaBrincadeiraDemo[] = [];
  const titulo = tituloDaBrincadeira(resposta);
  const paraQue = contar(resposta, /\*\*Para qu[eê]:?\*\*/giu);
  const regras = contar(resposta, /\*\*Regras do jogo:?\*\*/giu);
  const comoFalar = contar(resposta, /\*\*Como falar:?\*\*/giu);

  if (!titulo) falhas.push("sem_titulo");
  if (!paraQue) falhas.push("sem_para_que");
  if (!regras) falhas.push("sem_regras_do_jogo");
  if (!comoFalar) falhas.push("sem_como_falar");
  if (paraQue > 1 || regras > 1 || comoFalar > 1) falhas.push("mais_de_uma_brincadeira");
  if (anterior && titulo && normalizar(titulo) !== normalizar(anterior.titulo)) {
    falhas.push("trocou_a_brincadeira_anterior");
  }
  return [...new Set(falhas)];
}

/**
 * O modelo às vezes entrega os três blocos corretos e esquece apenas de
 * destacar o nome. Isso é apresentação, não indisponibilidade: promovemos a
 * primeira linha anterior a "Para quê"; sem linha aproveitável, usamos um
 * título neutro, sem inventar uma segunda atividade.
 */
export function garantirTituloBrincadeiraDemo(texto: string): string {
  const problemas = problemasBrincadeiraDemo(texto, null);
  if (problemas.length !== 1 || problemas[0] !== "sem_titulo") return texto;
  const inicio = texto.search(/\*\*Para qu[eê]:?\*\*/iu);
  if (inicio < 0) return texto;
  const antes = texto.slice(0, inicio).trim();
  const linhas = antes.split(/\n+/u).map((linha) => linha.replace(/^#{1,6}\s+/u, "").trim()).filter(Boolean);
  const candidata = linhas.at(-1)?.replace(/^\*+|\*+$/gu, "").trim();
  const titulo = candidata && candidata.length >= 3 && candidata.length <= 100
    ? candidata
    : "Uma brincadeira para testar juntos";
  const corpo = texto.slice(inicio).trimStart();
  return `**${titulo}**\n\n${corpo}`;
}

export function instrucaoBrincadeiraDemo(params: {
  anterior: AncoraBrincadeiraDemo | null;
  temAtividadeRecuperada: boolean;
  reformular?: readonly ProblemaBrincadeiraDemo[];
}): string {
  const continuidade = params.anterior
    ? `Já foi entregue o jogo ${JSON.stringify(params.anterior.titulo)} nesta conversa. NÃO crie outro nome, enredo ou mecânica. Se a pessoa pedir Brincadeiras novamente, aprofunde ou facilite ESSE MESMO jogo, preservando o título.`
    : "Ainda não foi entregue uma brincadeira completa nesta conversa. Escolha exatamente UMA atividade pertinente.";
  const fonte = params.temAtividadeRecuperada
    ? "Use uma das linhas ATIVIDADES do repertório recuperado como origem da mecânica; adapte sem inventar outra atividade."
    : "Nenhuma linha ATIVIDADES foi recuperada. Não invente uma brincadeira: faça uma única pergunta curta que permita recuperar uma atividade adequada.";
  const revisao = params.reformular?.length
    ? `A saída anterior foi rejeitada por: ${params.reformular.join(", ")}. Refaça sem mencionar a revisão.`
    : "";
  return `<brincadeira_demo>
${continuidade}
${fonte}
${revisao}
Quando houver atividade recuperada, entregue exatamente um jogo com esta hierarquia visível: título curto em negrito; **Para quê:**; **Regras do jogo** em 2 a 4 passos; **Como falar** com fala literal e lúdica. Inclua a adaptação para recusa e o que treina dentro desses quatro blocos, sem abrir um segundo jogo. A brincadeira acontece fora do momento difícil. Retorne o mesmo JSON exigido pelo turno.
</brincadeira_demo>`;
}

/**
 * Na segunda tentativa, o prompt completo da Demo chegou a 52 mil caracteres
 * e enterrou justamente a hierarquia que precisava corrigir. Este reparo usa
 * só a atividade recuperada da skill e as regras indispensáveis do canal.
 */
export function instrucaoBrincadeiraCompactaDemo(params: {
  atividadeFonte: string;
  anterior: AncoraBrincadeiraDemo | null;
  problemas: readonly ProblemaBrincadeiraDemo[];
}): string {
  const atividade = params.atividadeFonte.trim().slice(0, 1200);
  return `<reparo_brincadeira_demo>
Você é a Ayla da Kolo Família. Repare somente a entrega da brincadeira pedida na última mensagem. Responda em português do Brasil, sem diagnóstico, promessa, culpa, aula ou oferta de áudio.

ATIVIDADE-FONTE DA SKILL, para adaptar sem citar nem copiar literalmente:
${atividade}

Problemas da saída anterior: ${params.problemas.join(", ")}.
${params.anterior
    ? `Mantenha a mesma brincadeira já entregue, chamada ${JSON.stringify(params.anterior.titulo)}.`
    : "Entregue exatamente UMA brincadeira, fora do momento difícil."}

A resposta precisa ter, nesta ordem: título curto em negrito; **Para quê:**; **Regras do jogo** com 2 a 4 passos; **Como falar** com fala literal. Inclua como adaptar se a criança não quiser e o que isso treina dentro desses quatro blocos. Não faça pergunta. Retorne o JSON exigido pelo schema, com tipo orientacao e sugestoes vazias.
</reparo_brincadeira_demo>`;
}

/**
 * Rede de continuidade: se o provider ainda ignorar toda a estrutura, a mãe
 * recebe um caminho guiado para personalizar a atividade, nunca um 503.
 */
export function continuidadeBrincadeiraDemo(): {
  resposta: string;
  sugestoes: string[];
  tipoTurno: "investigacao";
} {
  return {
    resposta: "**Para a brincadeira caber de verdade**\n\nEncontrei uma atividade para adaptar sem transformar a participação em teste. Que tipo de interesse mais ajuda essa pessoa a se envolver hoje?",
    sugestoes: ["Movimento e música", "Água e objetos", "Histórias e personagens"],
    tipoTurno: "investigacao",
  };
}

export function portasDepoisDoTurnoDemo(
  historico: readonly FalaBrincadeiraDemo[],
  portas: readonly string[],
): string[] {
  const usadas = new Set(
    historico
      .filter((fala) => fala.papel === "pessoa")
      .map((fala) => normalizar(fala.texto)),
  );
  if (brincadeiraAnteriorDemo(historico)) usadas.add("brincadeiras");
  return portas.filter((porta) => !usadas.has(normalizar(porta)));
}
