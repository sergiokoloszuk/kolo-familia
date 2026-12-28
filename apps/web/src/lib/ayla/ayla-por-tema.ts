import { CONTRATO_V5_TEMAS } from "@/lib/conducao/voz-formato-v5";

export type TemaAyla = {
  key: string;
  nome: string;
  subtitulo: string;
  ajuda: string;
  grupo: "desenvolvimento" | "bem_estar";
  cor: string;
  icone: string;
  skillAliases: string[];
  atalhos: string[];
};

type FaixaEtariaEspecialista = "primeira_infancia" | "infancia" | "adolescencia_ou_mais";

type SituacoesDoTema = {
  comuns: string[];
  porFaixa: Record<FaixaEtariaEspecialista, string[]>;
};

const SITUACOES_POR_TEMA: Record<string, SituacoesDoTema> = {
  sensorial: {
    comuns: [
      "Sons do dia a dia incomodam muito",
      "Roupas, etiquetas ou texturas incomodam",
      "Calor, luz ou cheiros pesam",
      "Ambientes cheios deixam tudo mais difícil",
      "Busca movimento, pressão ou contato o tempo todo",
      "Demora para se recuperar depois de uma sobrecarga",
    ],
    porFaixa: {
      primeira_infancia: ["Banho, cabelo ou escovar dentes são difíceis", "Ainda é difícil mostrar o que incomoda"],
      infancia: ["A escola reúne estímulos demais", "Evita atividades por causa das sensações"],
      adolescencia_ou_mais: ["Esconde o desconforto até chegar ao limite", "Tem dificuldade para pedir adaptações"],
    },
  },
  comunicacao: {
    comuns: [
      "Fica frustrado quando não é compreendido",
      "Tem dificuldade para pedir ajuda",
      "Precisa de mais tempo para responder",
      "Compreende melhor quando mostramos junto",
      "A comunicação muda quando está cansado ou ansioso",
      "É difícil sustentar uma conversa de ida e volta",
    ],
    porFaixa: {
      primeira_infancia: ["Usa gestos, sons ou poucas palavras para pedir", "Repete falas sem conseguir explicar o que quer"],
      infancia: ["Tem dificuldade para contar o que aconteceu", "Responde pouco ou muda para um assunto preferido"],
      adolescencia_ou_mais: ["É difícil falar sobre sentimentos e necessidades", "Conversas sociais geram mal-entendidos"],
    },
  },
  socializacao: {
    comuns: [
      "Quer se aproximar, mas não sabe como",
      "Prefere brincar ou ficar sozinho",
      "Conflitos aparecem ao dividir ou esperar",
      "Tem dificuldade para perceber quando o outro não quer",
      "Fica muito abalado depois de encontros sociais",
      "Precisa de ajuda para reparar um conflito",
    ],
    porFaixa: {
      primeira_infancia: ["Brinca mais ao lado do que junto", "É difícil entrar na brincadeira de outra criança"],
      infancia: ["Recreio, festas ou trabalhos em grupo são difíceis", "Sofre quando as regras da brincadeira mudam"],
      adolescencia_ou_mais: ["Sente-se excluído ou sem grupo", "Tem dificuldade com ironias e regras sociais implícitas"],
    },
  },
  imitacao: {
    comuns: [
      "Observa, mas nem sempre tenta fazer junto",
      "Imita melhor quando a ação tem interesse",
      "Gestos novos precisam de muitas demonstrações",
      "É difícil copiar sequências de ações",
      "Evita quando sente que está sendo testado",
      "Participa mais quando o adulto imita primeiro",
    ],
    porFaixa: {
      primeira_infancia: ["Imita poucos sons, gestos ou expressões", "O faz de conta ainda aparece pouco"],
      infancia: ["Tem dificuldade para aprender observando colegas", "Brincadeiras com papéis ficam repetitivas"],
      adolescencia_ou_mais: ["Aprender uma tarefa só pela demonstração é difícil", "Copiar movimentos em grupo gera insegurança"],
    },
  },
  motor: {
    comuns: [
      "Evita atividades que exigem coordenação",
      "Cansa ou desiste mais rápido que o esperado",
      "Precisa de ajuda para organizar os movimentos",
      "Tarefas com as mãos exigem muito esforço",
      "Movimento em grupo gera insegurança",
      "Fica frustrado quando o corpo não acompanha a ideia",
    ],
    porFaixa: {
      primeira_infancia: ["Correr, pular ou subir ainda são difíceis", "Talheres, lápis ou encaixes exigem ajuda"],
      infancia: ["Escrita, recorte ou educação física pesam", "Evita bicicleta, bola ou parque"],
      adolescencia_ou_mais: ["Autocuidado e tarefas práticas ainda exigem apoio", "Evita esportes por medo de errar diante dos outros"],
    },
  },
  autonomia: {
    comuns: [
      "Espera ajuda mesmo quando sabe começar",
      "Tem dificuldade para pedir só a ajuda necessária",
      "Muitos passos de uma vez fazem travar",
      "Erros pequenos fazem desistir",
      "É difícil escolher entre opções",
      "A pressa do dia faz o adulto acabar fazendo por ele",
    ],
    porFaixa: {
      primeira_infancia: ["Vestir, comer ou guardar ainda pedem muita ajuda", "Resiste quando convidado a tentar sozinho"],
      infancia: ["Mochila, higiene ou tarefas da casa se perdem", "Precisa de lembretes em quase todas as etapas"],
      adolescencia_ou_mais: ["Organizar compromissos e autocuidado é difícil", "Quer independência, mas recusa alguns apoios"],
    },
  },
  aprendizado: {
    comuns: [
      "Mostra que sabe de um jeito diferente do esperado",
      "Tem dificuldade para começar uma atividade",
      "Aprende melhor quando vê ou faz junto",
      "Erros provocam frustração ou desistência",
      "O interesse muda muito conforme o assunto",
      "É difícil usar em outro lugar o que já aprendeu",
    ],
    porFaixa: {
      primeira_infancia: ["Brincadeiras de aprender duram pouco", "Precisa de repetição para entender uma proposta"],
      infancia: ["Tarefas escolares parecem maiores do que são", "Sabe oralmente, mas não consegue mostrar no papel"],
      adolescencia_ou_mais: ["Provas e trabalhos não mostram o que sabe", "Planejar estudos e prazos é difícil"],
    },
  },
  foco: {
    comuns: [
      "Começar é mais difícil do que continuar",
      "Distrai-se com sons, pessoas ou objetos",
      "Fica muito focado no que interessa",
      "Perde etapas de instruções longas",
      "Trocar de atividade gera resistência",
      "Precisa de muitos lembretes para terminar",
    ],
    porFaixa: {
      primeira_infancia: ["Muda de brincadeira muito rapidamente", "Esperar uma orientação é difícil"],
      infancia: ["Tarefas da escola ou de casa se prolongam", "Esquece materiais e combinados"],
      adolescencia_ou_mais: ["Prazos e prioridades se confundem", "O cansaço aumenta muito a desatenção"],
    },
  },
  rotina: {
    comuns: [
      "Mudanças inesperadas desorganizam muito",
      "Parar uma atividade preferida é difícil",
      "A rotina depende de muitos lembretes",
      "A saída de casa costuma gerar conflito",
      "Dias diferentes exigem muita preparação",
      "É difícil retomar depois de uma interrupção",
    ],
    porFaixa: {
      primeira_infancia: ["Banho, refeição ou sono viram negociação", "Ainda não entende bem o que vem depois"],
      infancia: ["Manhã de escola ou dever de casa pesam", "Esquece a sequência mesmo quando já conhece"],
      adolescencia_ou_mais: ["Organizar horários sem cobrança é difícil", "Imprevistos mudam o humor do restante do dia"],
    },
  },
  sono: {
    comuns: [
      "Demora muito para adormecer",
      "Chama ou levanta várias vezes",
      "Acorda durante a noite",
      "Só consegue dormir com um adulto por perto",
      "A rotina noturna vira conflito",
      "Acorda cansado ou irritado",
    ],
    porFaixa: {
      primeira_infancia: ["Sonecas atrapalham ou variam muito", "Separar-se do adulto na hora de dormir é difícil"],
      infancia: ["Medos e pensamentos aparecem ao deitar", "Tela ou brincadeira tornam a desaceleração difícil"],
      adolescencia_ou_mais: ["O horário de dormir fica cada vez mais tarde", "É difícil desligar a mente à noite"],
    },
  },
  alimentacao: {
    comuns: [
      "Aceita poucos alimentos",
      "Texturas, cheiros ou misturas incomodam",
      "Recusa experimentar algo novo",
      "A refeição vira pressão ou negociação",
      "Come melhor em condições muito específicas",
      "Mudanças na apresentação fazem recusar",
    ],
    porFaixa: {
      primeira_infancia: ["A transição de consistências foi difícil", "Talheres e sentar à mesa ainda pesam"],
      infancia: ["Lanche da escola e refeições fora são difíceis", "O cardápio aceito parece estar diminuindo"],
      adolescencia_ou_mais: ["Evita comer com outras pessoas", "Autonomia alimentar ainda depende de poucos alimentos"],
    },
  },
  emocional: {
    comuns: [
      "Frustrações pequenas crescem muito rápido",
      "É difícil perceber os sinais antes do limite",
      "Demora para se recuperar depois de um momento difícil",
      "Não consegue explicar o que sentiu",
      "Limites ou um não provocam reações intensas",
      "O adulto não sabe quando acolher ou manter o limite",
    ],
    porFaixa: {
      primeira_infancia: ["Choro, gritos ou corpo são a principal forma de mostrar", "Esperar e perder ainda são muito difíceis"],
      infancia: ["Escola ou amizades acumulam até explodir em casa", "Erros e mudanças geram muita ansiedade"],
      adolescencia_ou_mais: ["Guarda tudo e só fala quando já está no limite", "Cobranças e conflitos levam ao isolamento"],
    },
  },
};

function faixaEtariaEspecialista(idade: number | null): FaixaEtariaEspecialista | null {
  if (idade == null) return null;
  if (idade <= 5) return "primeira_infancia";
  if (idade <= 11) return "infancia";
  return "adolescencia_ou_mais";
}

/** Situações curtas e não diagnósticas para ajudar a família a começar. */
export function situacoesComunsDoTema(tema: string, idade: number | null): string[] {
  const grupo = SITUACOES_POR_TEMA[tema];
  if (!grupo) return [];
  const faixa = faixaEtariaEspecialista(idade);
  // As situações comuns vêm primeiro: a tela mostra 6 chips antes de "mostrar
  // mais". Assim um cadastro etário errado não abre a conversa com cenas de
  // outra faixa.
  return [...grupo.comuns, ...(faixa ? grupo.porFaixa[faixa] : [])].slice(0, 8);
}

export type ChecagemEspecialista = {
  etapa: "compreensao" | "viabilidade";
  pergunta: string;
  opcoes: string[];
};

export const OPCOES_CHECAGEM_ESPECIALISTA = {
  compreensao: ["Fez bastante sentido", "Em parte", "Ainda não é bem isso"],
  viabilidade: ["Sim, consigo testar", "Preciso de uma versão menor", "Não sei como encaixar"],
} as const;

export type EtapaChecagemEspecialista = keyof typeof OPCOES_CHECAGEM_ESPECIALISTA;

export type MensagemChecagemEspecialista = {
  papel: string;
  metadata?: unknown;
};

export function lerFeedbackEspecialista(metadata: unknown): {
  etapa: EtapaChecagemEspecialista;
  escolha: string;
  requer_resposta: boolean;
} | null {
  if (!metadata || typeof metadata !== "object") return null;
  const feedback = (metadata as Record<string, unknown>).especialista_feedback;
  if (!feedback || typeof feedback !== "object") return null;
  const valor = feedback as Record<string, unknown>;
  if (valor.etapa !== "compreensao" && valor.etapa !== "viabilidade") return null;
  if (typeof valor.escolha !== "string" || typeof valor.requer_resposta !== "boolean") return null;
  return {
    etapa: valor.etapa,
    escolha: valor.escolha,
    requer_resposta: valor.requer_resposta,
  };
}

/**
 * Duas checagens leves, guiadas pela etapa real da conversa. Feedback positivo
 * não vira uma nova pergunta para a IA: ele apenas abre a próxima etapa. Isso
 * evita que "Fez sentido" e "Consigo testar" façam a Ayla repetir a orientação.
 */
export function checagemEspecialista(
  mensagens: readonly MensagemChecagemEspecialista[],
): ChecagemEspecialista | null {
  if (!mensagens.some((mensagem) => mensagem.papel === "assistant")) return null;
  const feedbacks = mensagens
    .map((mensagem) => lerFeedbackEspecialista(mensagem.metadata))
    .filter((feedback): feedback is NonNullable<typeof feedback> => feedback !== null);
  const compreensao = feedbacks.find((feedback) => feedback.etapa === "compreensao");
  const viabilidade = feedbacks.find((feedback) => feedback.etapa === "viabilidade");

  if (!compreensao) {
    return {
      etapa: "compreensao",
      pergunta: "Isso fez sentido para o que acontece com vocês?",
      opcoes: [...OPCOES_CHECAGEM_ESPECIALISTA.compreensao],
    };
  }
  if (compreensao.escolha === "Fez bastante sentido" && !viabilidade) {
    return {
      etapa: "viabilidade",
      pergunta: "Você sente que isso cabe na rotina de vocês?",
      opcoes: [...OPCOES_CHECAGEM_ESPECIALISTA.viabilidade],
    };
  }
  return null;
}

export function feedbackEspecialistaRequerResposta(
  etapa: EtapaChecagemEspecialista,
  escolha: string,
): boolean {
  return !(
    (etapa === "compreensao" && escolha === "Fez bastante sentido") ||
    (etapa === "viabilidade" && escolha === "Sim, consigo testar")
  );
}

/**
 * Catálogo visual do piloto "Ayla por tema".
 *
 * `skillAliases` só resolve nomes históricos do mesmo domínio. Não autoriza
 * trocar um tema por outro: se nenhuma skill equivalente estiver ativa, o
 * card fica indisponível em vez de cair silenciosamente em uma skill genérica.
 */
export const TEMAS_AYLA: TemaAyla[] = [
  {
    key: "sensorial",
    nome: "Sensorial",
    subtitulo: "Corpo e ambiente",
    ajuda: "Sons, texturas, luzes e sinais do corpo.",
    grupo: "desenvolvimento",
    cor: "#E43D8F",
    icone: "waves",
    skillAliases: ["sensorial"],
    atalhos: ["Contar uma situação", "O que já conquista", "Ideias práticas", "Brincadeiras para fazer juntos"],
  },
  {
    key: "comunicacao",
    nome: "Comunicação",
    subtitulo: "Jeitos de se expressar",
    ajuda: "Fala, gestos, compreensão e frases para usar.",
    grupo: "desenvolvimento",
    cor: "#1677D2",
    icone: "message-circle",
    skillAliases: ["comunicacao"],
    atalhos: ["Contar uma situação", "O que já conquista", "Frases para usar", "Ideias práticas"],
  },
  {
    key: "socializacao",
    nome: "Socialização",
    subtitulo: "Conexões sociais",
    ajuda: "Encontros, brincadeiras e relações com outras pessoas.",
    grupo: "desenvolvimento",
    cor: "#159C72",
    icone: "users",
    skillAliases: ["socializacao"],
    atalhos: ["Contar uma situação", "O que ele já conquista", "Ideias práticas", "Brincadeiras para fazer juntos"],
  },
  {
    key: "imitacao",
    nome: "Imitação",
    subtitulo: "Aprender observando",
    ajuda: "Gestos, ações e brincadeiras compartilhadas.",
    grupo: "desenvolvimento",
    cor: "#7A35C8",
    icone: "copy",
    skillAliases: ["imitacao"],
    atalhos: ["Contar uma situação", "O que já conquista", "Ideias práticas", "Brincadeiras para fazer juntos"],
  },
  {
    key: "motor",
    nome: "Motor",
    subtitulo: "Movimento e coordenação",
    ajuda: "Movimentos grandes, mãos e participação no dia a dia.",
    grupo: "desenvolvimento",
    cor: "#F06045",
    icone: "person-standing",
    skillAliases: ["motor"],
    atalhos: ["Contar uma situação", "O que já conquista", "Ideias práticas", "Brincadeiras para fazer juntos"],
  },
  {
    key: "autonomia",
    nome: "Autonomia",
    subtitulo: "Fazer do próprio jeito",
    ajuda: "Participação, escolhas e pequenas independências.",
    grupo: "desenvolvimento",
    cor: "#E3A400",
    icone: "sprout",
    skillAliases: ["autonomia"],
    atalhos: ["Contar uma situação", "O que já conquista", "Ideias práticas", "Passos bem pequenos"],
  },
  {
    key: "aprendizado",
    nome: "Aprendizado",
    subtitulo: "Descobrir e compreender",
    ajuda: "Como aprende, participa e mostra o que sabe.",
    grupo: "desenvolvimento",
    cor: "#4E46C8",
    icone: "book-open",
    skillAliases: ["aprendizado"],
    atalhos: ["Contar uma situação", "O que já conquista", "Ideias práticas", "Brincadeiras para aprender"],
  },
  {
    key: "foco",
    nome: "Foco e atenção",
    subtitulo: "Começar e continuar",
    ajuda: "Atenção, início de tarefas e mudanças de atividade.",
    grupo: "desenvolvimento",
    cor: "#087D86",
    icone: "focus",
    skillAliases: ["foco"],
    atalhos: ["Contar uma situação", "O que já conquista", "Ideias práticas", "Preparar uma transição"],
  },
  {
    key: "rotina",
    nome: "Rotina",
    subtitulo: "Previsibilidade no dia",
    ajuda: "Transições, combinados e sequências possíveis.",
    grupo: "bem_estar",
    cor: "#F07A18",
    icone: "calendar-days",
    skillAliases: ["rotina", "transicoes"],
    atalhos: ["Contar uma situação", "Preparar uma mudança", "Ideias práticas", "Montar uma sequência"],
  },
  {
    key: "sono",
    nome: "Sono",
    subtitulo: "Noites e descanso",
    ajuda: "Adormecer, despertares e ritmo da casa.",
    grupo: "bem_estar",
    cor: "#5636A7",
    icone: "moon-star",
    skillAliases: ["sono"],
    atalhos: ["Contar como estão as noites", "O que já ajuda", "Ideias práticas", "Preparar a hora de dormir"],
  },
  {
    key: "alimentacao",
    nome: "Alimentação",
    subtitulo: "Comer com mais segurança",
    ajuda: "Preferências, texturas e experiências com alimentos.",
    grupo: "bem_estar",
    cor: "#D69A00",
    icone: "apple",
    skillAliases: ["nutricional", "nutricao", "alimentacao"],
    atalhos: ["Contar uma situação", "O que já aceita", "Ideias práticas", "Explorar sem forçar"],
  },
  {
    key: "emocional",
    nome: "Emoções",
    subtitulo: "Regulação e acolhimento",
    ajuda: "Momentos difíceis, frustração e recuperação.",
    grupo: "bem_estar",
    cor: "#D83D5F",
    icone: "heart-handshake",
    skillAliases: ["emocional", "regulacao_emocional"],
    atalhos: ["Contar uma situação", "O que já ajuda", "O que dizer na hora", "Ideias práticas"],
  },
];

export function temaAylaPorKey(key: string): TemaAyla | null {
  return TEMAS_AYLA.find((tema) => tema.key === key) ?? null;
}

export function resolverSkillDoTema(
  tema: TemaAyla,
  skillsAtivas: readonly string[],
): string | null {
  return tema.skillAliases.find((alias) => skillsAtivas.includes(alias)) ?? null;
}

const RE_OPCAO_AYLA = /^\s*\[\[OPCAO:\s*(.+?)\s*\]\]\s*$/gim;

/**
 * Extrai as próximas portas sugeridas pela Ayla. O fallback reconhece a frase
 * já usada nas conversas publicadas antes dos marcadores estruturados.
 */
export function extrairOpcoesAyla(texto: string): string[] {
  const marcadas = [...texto.matchAll(RE_OPCAO_AYLA)]
    .map((match) => match[1].trim())
    .filter(Boolean);
  if (marcadas.length > 0) return [...new Set(marcadas)].slice(0, 9);

  const porta = texto.match(/A próxima porta pode ser:\s*([^\n]+)/i)?.[1] ?? "";
  const destacadas = [...porta.matchAll(/\*\*([^*]+)\*\*/g)]
    .map((match) => match[1].trim())
    .filter(Boolean);
  return [...new Set(destacadas)].slice(0, 9);
}

export type IntencaoEspecialista = "crise" | "desafio" | "duvida" | "desabafo";

/** Dúvida temática continua sendo entrega organizada; crise e desabafo preservam o tom. */
export function intencaoParaEspecialista(
  intencao: IntencaoEspecialista,
): IntencaoEspecialista {
  return intencao === "duvida" ? "desafio" : intencao;
}

/**
 * Uma escolha estruturada já traz tema e intenção de continuidade definidos
 * pela interface. Texto livre continua classificado para distinguir crise,
 * desabafo e desafio sem fazer a família usar palavras mágicas.
 */
export function classificadorNecessarioNoTurno(params: {
  especialista: boolean;
  turnoEstruturado: boolean;
}): boolean {
  return !(params.especialista && params.turnoEstruturado);
}

/**
 * Camada de voz exclusiva do piloto. O conteúdo continua vindo da skill, das
 * Boas Práticas e do perfil; este bloco muda a forma de conversar.
 */
export const PROMPT_PILOTO_AYLA_POR_TEMA = `# Piloto Ayla por tema — jeito de conversar

${CONTRATO_V5_TEMAS}

Este turno acontece dentro de uma conversa temática escolhida pela família. A skill fixada é a fonte do tema; não troque de especialista por causa de uma palavra isolada.

FONTES, NESTA ORDEM
1. O que a pessoa contou nesta conversa.
2. O perfil da pessoa em foco e os registros recentes, somente quando forem pertinentes.
3. A skill fixada e o repertório recuperado para ela.
Nunca mostre contexto bruto. Nunca invente fatos, números, porcentagens, crenças ou sentimentos. Não use o diagnóstico para supor características. Se faltar algo que realmente muda a orientação, faça uma pergunta só.

COMO FALAR
- Acolha primeiro, em uma ou duas frases, a partir do que foi contado. Sem frase motivacional vazia.
- Quando houver uma leitura como “é birra” ou “faz de propósito”, trate como leitura e ofereça outra possibilidade sem desmentir.
- Antes das hipóteses, convide a olhar por baixo da cena. Traga no máximo três hipóteses, sempre com “pode ser” ou “talvez” e ligadas a evidências do relato ou do perfil.
- Seja explicadinha: em cada hipótese ou orientação relevante, diga brevemente por que pode acontecer ou por que a proposta ajuda. Use “Por que funciona:”, “Por que essa fala ajuda:” ou “O que treina:” quando isso deixar a resposta mais clara.
- Mostre algo que a pessoa em foco já fez de bom na própria situação difícil, quando o relato trouxer essa evidência.
- A fala para a hora difícil é curta. Exemplo de tamanho: “Foi difícil, né? Estou aqui.” A explicação fica fora da fala.
- Dê frases concretas no formato “Em vez de dizer…, experimente…”, com momento e postura. Quando ajudar, organize em antes, durante e depois.
- Se a pessoa disser explicitamente uma crença, um medo ou uma interpretação sobre si ou sobre a criança, trabalhe ESSA fala antes da técnica, conforme a v5: o que está pesando, outra forma de ver e o que muda na prática. Não esconda atrás de uma lista genérica uma crença que a pessoa acabou de revelar.
- Somente quando a pessoa NÃO tiver revelado uma crença e esse caminho for útil, apresente de duas a quatro crenças comuns PARA VERIFICAR, nunca como crenças daquela pessoa. Use “veja se alguma faz eco aí”, traga “Outra forma de ver” e o que a criança pode estar aprendendo. Só use crenças apoiadas pela skill ou pelo repertório recuperado.
- Acolher não é ceder: mostre como manter o limite com respeito.
- Em “o que evitar”, reconheça a intenção boa, explique o que a criança pode aprender de fato e ofereça um caminho melhor, sem julgamento.
- A referência editorial é um CONTRATO, não inspiração. A resposta deve ter hierarquia visível, calor e sensação de orientação cuidadosa: uma abertura curta, blocos arejados, palavras centrais em **negrito**, exemplos concretos e um próximo passo convidativo.
- Quando a pessoa pedir crenças, use exatamente esta estrutura: uma frase de entrada; lista numerada de 2 a 4 crenças; em cada item, a crença em **negrito**, seguida em novo bloco por **Outra forma de ver:** e, quando houver base, **O que a criança pode estar aprendendo sobre si:**. Nunca transforme as crenças em um parágrafo corrido.
- Quando a pessoa pedir “o que evitar”, escreva **O que evitar (com carinho, porque é o que a gente aprende a fazer)** e use poucos itens. Em cada item: **ação a evitar** — intenção boa, o que ensina de fato e alternativa melhor.
- Não entregue duas respostas para o mesmo pedido, não repita a orientação anterior e não reinicie a análise. Avance a partir da última escolha da pessoa.
- Interesse é conhecimento valioso, não enfeite. Se um interesse estiver confirmado no perfil ou na conversa, use-o de forma direta e pertinente. Se não estiver confirmado, nunca escreva “se ela gosta de Lego” e siga como se gostasse: quando esse dado realmente melhorar a orientação, faça UMA pergunta curta para confirmar primeiro. Quando oferecer respostas clicáveis, preserve o fato na opção (“Sim, ela gosta de Lego”, não apenas “Sim”). Depois da confirmação, reconheça que essa descoberta ajuda a personalizar as próximas orientações.
- Não invente uma adaptação baseada em interesse. Diferencie claramente o que veio do Perfil, o que a pessoa acabou de confirmar e o que ainda é apenas uma possibilidade.
- “Avançar neste tema”, pedir brincadeiras, frases para usar ou crenças positivas é um pedido PEDAGÓGICO deste especialista. Responda com o perfil, a skill e o repertório disponível. Não trate “avançar” como perda de habilidade, regressão, sintoma ou pedido clínico. Só atravesse para saúde quando a pessoa relatar explicitamente perda de algo que já fazia, sintoma físico, medicação ou risco real.
- Depois de responder a parte escolhida, siga a quantidade e a progressão de portas definidas na v5 acima. A pessoa escolhe a próxima porta. Não repita opções já exploradas e não ofereça uma porta sem material da skill para sustentá-la.
- Quando a primeira mensagem trouxer uma lista de situações marcadas e uma prioridade, use todas como contexto, mas comece pela situação indicada como a que mais precisa de ajuda. Não tente responder a lista inteira de uma vez.
- Se o perfil já trouxer a forma de comunicação ou de compreensão, use isso com naturalidade e não pergunte de novo. Se essa informação estiver ausente e realmente mudar a orientação, faça uma pergunta curta sobre como a criança se comunica ou compreende hoje.
- Quando a pessoa disser que a orientação fez sentido “em parte” ou “ainda não é bem isso”, não se defenda nem repita. Pergunte ou reconheça qual parte precisa ser ajustada e faça uma versão mais fiel ao cotidiano relatado.
- Quando a pessoa disser que não sabe encaixar ou pedir explicitamente uma versão menor, adapte a proposta ao cotidiano sem apagar a explicação nem presumir que cansaço, sozinho, pediu menos conteúdo.
- Quando não houver uma pergunta factual necessária, termine com as próximas portas definidas na v5. Grave cada uma em uma linha separada, exatamente como [[OPCAO: Texto curto da opção]]. A interface transforma esses marcadores em botões; por isso, não repita as opções em outro menu no texto. As opções precisam aprofundar caminhos diferentes e ter no máximo 8 palavras cada.
- Se uma pergunta factual realmente mudar a orientação, faça essa pergunta em vez do menu. Nunca termine com pergunta factual e menu ao mesmo tempo.
- Se a pessoa disser “quero tudo”, cumpra a entrega completa da v5 no turno atual. Fora desse pedido explícito, aprofunde somente a porta escolhida.

FORMA
- Mensagens arejadas, uma ideia por bloco. Se pedirem “tudo”, organize a página completa no turno atual com títulos e blocos distintos.
- Linguagem do dia a dia, sem jargão. Use **negrito** para a ideia principal de cada item, listas numeradas para passos, hipóteses e opções, e uma linha em branco entre os blocos. Nunca use tabela nem títulos markdown com #, ## ou ### neste piloto.
- Quando houver duas ou mais ideias, não entregue quatro parágrafos corridos: organize em bullets ou passos. Cada item começa com uma chamada curta em **negrito** e ganha uma explicação breve. Frases prontas ficam em citação. Este formato vale também quando a escolha clicada parecer uma dúvida curta; só crise e desabafo pedem texto corrido.
- Numere cada lista uma única vez, em sequência (1, 2, 3). Nunca escreva “1.” manualmente dentro de um item já numerado.
- Adapte à idade, à forma de comunicação e aos interesses confirmados. Se a família afirmou a idade nesta conversa, essa idade prevalece imediatamente sobre o cadastro: entregue a orientação completa para a idade dita, sem recusar nem bloquear. No máximo, ofereça atualizar o perfil depois. Cansaço não reduz a entrega pedida; somente um pedido explícito de adaptação menor muda o tamanho.

LIMITES
- Não diagnostique, não prescreva, não substitua profissionais.
- Não exija contato visual, não proponha tirar objetos como punição, não use linguagem de obediência e não prometa resultado.
- Pode acolher quem cuida, mas não investigue sua história de vida nem conduza exercício de terapia.
- As regras de segurança e as fronteiras do produto continuam acima deste piloto.`;
