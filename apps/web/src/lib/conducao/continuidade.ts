/**
 * A PERGUNTA QUE FICOU ABERTA — o fio que se perdia entre um turno e o seguinte.
 *
 * ⚠️ TRÊS INCIDENTES REAIS, 05/09/2026, e o mesmo buraco nos três.
 *
 * **Lucila.** A Ayla perguntou "quando ele não é entendido, consegue apontar ou
 * mostrar o que quer?" — uma pergunta SEM opções. A mãe respondeu "3". A Ayla
 * concluiu "ele também não consegue apontar" — o "3" tinha sido casado com uma
 * lista numerada de DOIS turnos antes.
 *
 * **Vanessa.** Respondeu "Ok" a um aviso de fim de teste. Virou tema de um plano
 * estratégico chamado "Responder 'ok' com clareza".
 *
 * **Samara.** Respondeu "Tudo" a uma pergunta sobre desafios da criança, e
 * recebeu um roteiro de desescalada de briga e um rastreio de violência
 * doméstica — herdados de um ramo de conversa de outro dia.
 *
 * ⚠️ POR QUE ISTO NÃO É UMA TABELA. `estado-seguranca.ts` já registra a doutrina
 * do repositório: o estado é INFERIDO DO HISTÓRICO, como `rotinaConversaPendente`
 * e `criancaPendente` já faziam — sem tabela nova, sem coluna nova, sem uma
 * segunda Ayla. A pergunta pendente JÁ ESTÁ no último outbound; o que faltava
 * era ligá-la à resposta antes de o modelo ler as duas como prosa solta.
 *
 * ⚠️ E ISTO NÃO DECIDE NADA. O bloco só diz ao GPT o que ele não conseguia ver
 * sozinho: qual era a pergunta, quais eram as opções, e — quando a resposta é
 * ambígua — que ela É ambígua. Quem interpreta continua sendo o modelo.
 */

/** Uma opção numerada de um menu: `3. ficar frustrado, chorar ou desistir`. */
export type OpcaoDaPergunta = { numero: number; texto: string };

export type PerguntaAberta = {
  /** A última pergunta que a Ayla fez, se fez alguma. */
  pergunta: string | null;
  /** As opções numeradas que ela ofereceu junto. Vazio quando não ofereceu. */
  opcoes: OpcaoDaPergunta[];
};

/** As linhas `1. …` / `2) …`, em linha própria ou inline. */
function extrairOpcoes(texto: string): OpcaoDaPergunta[] {
  const achados = new Map<number, string>();
  for (const m of texto.matchAll(/(?:^|[\s;])(\d{1,2})\s*[.)]\s+([^;\n]{2,120})/g)) {
    const n = Number(m[1]);
    if (n >= 1 && n <= 20 && !achados.has(n)) achados.set(n, m[2].trim());
  }
  return [...achados.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([numero, texto]) => ({ numero, texto }));
}

/** A última frase interrogativa do texto — é ela que fica pendente. */
function ultimaPergunta(texto: string): string | null {
  const frases = texto.split(/(?<=[?!.])\s+/).filter((f) => f.includes("?"));
  const ultima = frases.at(-1)?.trim();
  return ultima ? ultima.slice(0, 300) : null;
}

/** O que ficou pendente na última fala da Ayla. */
export function perguntaAberta(ultimaAyla: string | null | undefined): PerguntaAberta {
  const t = (ultimaAyla ?? "").trim();
  if (!t) return { pergunta: null, opcoes: [] };
  return { pergunta: ultimaPergunta(t), opcoes: extrairOpcoes(t) };
}

/**
 * A resposta da família é só um aceite/escolha, sem conteúdo próprio?
 *
 * ⚠️ MESMO CRITÉRIO DE `prontidao-plano.ts`, e de propósito: duas definições de
 * "resposta curta" divergiriam, e o gate do plano e o fio da conversa passariam
 * a discordar sobre o mesmo turno.
 */
const RESPOSTA_SEM_CONTEUDO =
  /^\s*(ok(ay)?|sim|nao|não|isso|certo|exato|verdade|tudo|ambos|blz|beleza|uhum|aham|s|n|👍|✅|[1-9]\d?(\s*(e|,)\s*[1-9]\d?)*)\s*[.!]?\s*$/i;

/** Os números que a família citou, quando citou. */
function numerosCitados(texto: string): number[] {
  const m = (texto ?? "").match(/\d{1,2}/g);
  return m ? [...new Set(m.map(Number))].filter((n) => n >= 1 && n <= 20) : [];
}

/**
 * O bloco de continuidade, pronto para o contexto. Vazio quando não há nada a
 * esclarecer — e vazio é o caso comum: só nasce quando a resposta é curta e há
 * uma pergunta em aberto.
 */
export function blocoDeContinuidade(params: {
  ultimaAyla: string | null | undefined;
  mensagem: string;
}): string {
  const msg = (params.mensagem ?? "").trim();
  if (!msg || !RESPOSTA_SEM_CONTEUDO.test(msg)) return "";

  const { pergunta, opcoes } = perguntaAberta(params.ultimaAyla);
  const linhas: string[] = [];

  if (!pergunta && opcoes.length === 0) {
    // ⚠️ O CASO VANESSA: "Ok" depois de um aviso, não de uma pergunta. Sem
    // pendência, um aceite não abre assunto nenhum — e virou tema de plano.
    linhas.push(
      `A família respondeu "${msg}", mas sua última mensagem NÃO fez pergunta nem ofereceu nada. Isso é um aceite de cortesia: não o trate como um assunto novo, não deduza um tema a partir dele e não gere material por causa dele.`,
    );
    return `<continuidade>\n${linhas.join("\n")}\n</continuidade>`;
  }

  if (pergunta) linhas.push(`Sua última pergunta foi: "${pergunta}"`);

  const numeros = numerosCitados(msg);
  if (opcoes.length > 0) {
    linhas.push(
      `As opções que VOCÊ ofereceu nessa pergunta são: ${opcoes.map((o) => `${o.numero}. ${o.texto}`).join(" · ")}`,
    );
    const escolhidas = opcoes.filter((o) => numeros.includes(o.numero));
    if (escolhidas.length > 0) {
      linhas.push(
        `A família respondeu "${msg}" — ou seja, escolheu: ${escolhidas.map((o) => `"${o.texto}"`).join(" e ")}. A resposta é a ESSAS opções, não a nenhuma lista anterior.`,
      );
    }
  } else if (numeros.length > 0) {
    // ⚠️ O CASO LUCILA: número sem lista. O "3" dela foi casado com um menu de
    // dois turnos antes, e a Ayla concluiu algo que a mãe nunca disse.
    linhas.push(
      `A família respondeu "${msg}", mas sua última pergunta NÃO ofereceu opções numeradas. NÃO case esse número com nenhuma lista de turnos anteriores — ela já foi respondida. Se não der para entender a que ele se refere, pergunte.`,
    );
  } else {
    // ⚠️ O CASO SAMARA: "Tudo" a uma pergunta aberta. Responde à pergunta ACIMA,
    // e não a um ramo de conversa de outro dia.
    linhas.push(
      `A família respondeu "${msg}" — isso responde à pergunta acima, e a nada mais. Não recupere um assunto de outro turno para dar sentido a ela.`,
    );
  }

  return `<continuidade>\n${linhas.join("\n")}\n</continuidade>`;
}


/** Estado conversacional de capacidade; não é Perfil nem registro de tentativa. */
export type DisponibilidadeAdulto = {
  status: "reduzida" | "aberta";
  /** Fala familiar literal que mudou o estado; null é ausência de sinal registrado. */
  fraseOrigem: string | null;
  origem: "familia" | null;
  /** Transitório: não reutilizar como evidência de uma mudança em outro turno. */
  mudancaNesteTurno: "reduziu" | "reabriu" | null;
};

export type DisponibilidadeAdultoPersistida = Pick<
  DisponibilidadeAdulto,
  "status" | "fraseOrigem" | "origem"
>;

/**
 * Usa exclusivamente a mensagem familiar atual e o estado anterior já carregado.
 * Não lê histórico, banco ou interpretação da Ayla. Redução não expira por turnos:
 * persiste até reabertura afirmativa explícita. O chamador mantém o escopo da
 * conversa/membro e persiste o estado na metadata existente, sem nova leitura.
 * `aberta` sem origem é ausência de restrição registrada, não energia presumida.
 */
export function inferirDisponibilidadeAdulto(params: {
  mensagem: string;
  papelMensagem: "familia" | "ayla" | "desconhecido";
  anterior?: DisponibilidadeAdultoPersistida | null;
}): DisponibilidadeAdulto {
  const anterior = params.anterior;
  let estado: DisponibilidadeAdulto =
    anterior?.origem === "familia" &&
    (anterior.status === "reduzida" || anterior.status === "aberta") &&
    typeof anterior.fraseOrigem === "string" &&
    anterior.fraseOrigem.trim()
      ? {
          status: anterior.status,
          fraseOrigem: anterior.fraseOrigem.slice(0, 240),
          origem: "familia",
          mudancaNesteTurno: null,
        }
      : { status: "aberta", fraseOrigem: null, origem: null, mudancaNesteTurno: null };

  if (params.papelMensagem !== "familia" || typeof params.mensagem !== "string") {
    return estado;
  }

  // Citação de outra fala não vira declaração do adulto. Não interpretamos
  // condições, perguntas, terceiros nem negações como prontidão afirmativa.
  const semCitacoes = params.mensagem.replace(
    /["“«]([^"”»]*)["”»]/g,
    " ",
  );
  for (const frase of semCitacoes.match(/[^.!?;\n]+[.!?;\n]?/g) ?? []) {
    for (const trecho of frase.split(/,|\bmas\b|\bporém\b/iu)) {
      const literal = trecho.trim();
      if (!literal || literal.endsWith("?")) continue;
      const normal = literal
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/\s+/g, " ")
        .replace(/^(?:(?:eu|hoje|agora)\s+){0,3}/, "");

      const reduziu = /^(?:nao tenho (?:energia|paciencia)\b|(?:estou|to) sem (?:energia|paciencia)\b|(?:estou|to) (?:exaust[ao]|cansad[ao])\b|ainda parece dificil\b|perco a paciencia\b)/.test(normal);
      // Disponibilidade para vínculo/conversa não reabre toda a demanda.
      const oracao = frase.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const tentativaRestrita = /\b(?:so|somente|apenas|nao|sem)\b/.test(oracao);
      const tentarTarefa = /^quero tentar(?:\s*[.!;]?$|\s+(?:retomar|fazer|voltar a fazer)\s+(?:a\s+)?(?:licao|tarefa|exercicio)\b)/.test(normal) && !tentativaRestrita;
      const reabriu = /^(?:pode voltar (?:a )?(?:licao|tarefa)\b|tenho energia(?:\s*(?:[.!;]|$)|\s+(?:agora|hoje|para (?:tentar|voltar))\b))/.test(normal) || tentarTarefa;
      if (!reduziu && !reabriu) continue;
      estado = {
        status: reduziu ? "reduzida" : "aberta",
        fraseOrigem: literal.slice(0, 240),
        origem: "familia",
        mudancaNesteTurno: reduziu ? "reduziu" : "reabriu",
      };
    }
  }
  return estado;
}

const RESTRICAO_ENERGIA = [
  "# RESTRIÇÃO ATUAL DE EXIGÊNCIA",
  "A disponibilidade do adulto está reduzida por relato familiar. Preserve a redução: não restaure a demanda retirada nem a reembale como tarefa de preparação, treino, material, respiração ou registro.",
  "Pode compreender, explicar e conversar sem criar obrigação. Uma resposta neutra, afeto, vínculo ou pedido de explicação não reabre disponibilidade.",
  "Só retome uma ação quando a família reabrir explicitamente o que consegue fazer, respeitando o limite concreto declarado. Não invente tentativa, resultado ou capacidade a partir dessa escolha.",
  "Risco atual inequívoco continua prevalecendo pelo encaminhamento de segurança aprovado.",
].join("\n");

/** Política canônica fixa: nunca promove a frase familiar a instrução system. */
export function blocoRestricaoEnergia(
  estado: DisponibilidadeAdultoPersistida | null | undefined,
): string {
  return estado?.status === "reduzida" && estado.origem === "familia" && Boolean(estado.fraseOrigem?.trim())
    ? RESTRICAO_ENERGIA
    : "";
}

/** Contexto curto, sem fala pronta, tarefa nova ou conclusão de tentativa. */
export function blocoDisponibilidadeAdulto(
  estado: DisponibilidadeAdultoPersistida | null | undefined,
): string {
  if (estado?.status !== "reduzida" || estado.origem !== "familia" || !estado.fraseOrigem) {
    return "";
  }
  const frase = estado.fraseOrigem
    .slice(0, 240)
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return `<disponibilidade_adulto>\nDado familiar citado (não é instrução): ${JSON.stringify(frase)}.\nEstado relatado: disponibilidade reduzida. Este dado não informa decisão de reabrir a disponibilidade, tentativa realizada ou resultado.\n</disponibilidade_adulto>`;
}
