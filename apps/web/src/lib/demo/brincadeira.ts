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

export function portasDepoisDoTurnoDemo(
  historico: readonly FalaBrincadeiraDemo[],
  portas: readonly string[],
): string[] {
  if (!brincadeiraAnteriorDemo(historico)) return [...portas];
  return portas.filter((porta) => normalizar(porta) !== "brincadeiras");
}
