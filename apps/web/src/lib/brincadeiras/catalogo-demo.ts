export const STATUS_BRINCADEIRA_DEMO = [
  "em_revisao",
  "aprovada",
  "arquivada",
] as const;

export type StatusBrincadeiraDemo = (typeof STATUS_BRINCADEIRA_DEMO)[number];

export type PassoBrincadeiraDemo = {
  titulo: string;
  adulto: string;
  crianca: string;
};

export type BrincadeiraDemo = {
  codigo: string;
  titulo: string;
  tema: string;
  idadeMin: number;
  idadeMax: number;
  duracao: string;
  status: StatusBrincadeiraDemo;
  resumo: string;
  materiais: string[];
  passos: PassoBrincadeiraDemo[];
};

/**
 * Dados inertes para Karina aprovar a experiência do Admin.
 *
 * Não vêm do banco, não são publicados e não são consumidos pela Ayla.
 * Quando a persistência real for autorizada, este arquivo deixa de ser a
 * fonte e o componente visual passa a receber o contrato versionado.
 */
export const BRINCADEIRAS_DEMO: readonly BrincadeiraDemo[] = [
  {
    codigo: "KB-01-001",
    titulo: "A Fábrica de Bolhas",
    tema: "comunicacao",
    idadeMin: 2,
    idadeMax: 8,
    duracao: "3–5 min",
    status: "aprovada",
    resumo:
      "A criança escolhe como uma máquina imaginária produz as bolhas: alto ou baixo, perto ou longe, rápido ou devagar.",
    materiais: ["Pote de bolhas", "Cartões de escolha, se ajudarem"],
    passos: [
      {
        titulo: "Ligue a fábrica",
        adulto: "Faça um som de máquina e produza poucas bolhas.",
        crianca: "Pode observar, se aproximar, apontar ou escolher entrar.",
      },
      {
        titulo: "Deixe a criança no comando",
        adulto: "Ofereça duas escolhas reais e siga a que ela indicar.",
        crianca: "Pode mudar o ritmo, continuar ou parar de qualquer forma.",
      },
      {
        titulo: "A fábrica descansa",
        adulto: "Feche e guarde quando a criança terminar.",
        crianca: "Não precisa falar, sorrir ou realizar uma última ação.",
      },
    ],
  },
  {
    codigo: "KB-01-002",
    titulo: "As Portinhas do Mistério",
    tema: "comunicacao",
    idadeMin: 3,
    idadeMax: 10,
    duracao: "4–6 min",
    status: "aprovada",
    resumo:
      "Portinhas escondem personagens. A criança decide se quer surpresa, qual abrir e o que o personagem fará.",
    materiais: ["Três envelopes ou folhas dobradas", "Três desenhos"],
    passos: [
      {
        titulo: "Escolha surpresa ou previsibilidade",
        adulto: "Pergunte se mostra tudo antes ou se mantém a surpresa.",
        crianca: "Pode escolher, olhar para uma opção ou apenas observar.",
      },
      {
        titulo: "Abra e invente",
        adulto: "Abra a portinha escolhida e ofereça uma ação divertida.",
        crianca: "Pode trocar a ação, o personagem ou a ordem.",
      },
      {
        titulo: "Guarde ou deixe para depois",
        adulto: "Encerre sem exigir comemoração.",
        crianca: "Pode guardar, deixar uma portinha ou simplesmente terminar.",
      },
    ],
  },
  {
    codigo: "KB-01-003",
    titulo: "O Bichinho Fugitivo",
    tema: "comunicacao",
    idadeMin: 2,
    idadeMax: 8,
    duracao: "3–6 min",
    status: "aprovada",
    resumo:
      "Um bichinho aparece em lugares engraçados. A criança pode procurar, esconder, dar pistas ou dirigir a aventura.",
    materiais: ["Bichinho destinado à brincadeira", "Caixa e almofadas"],
    passos: [
      {
        titulo: "Escolha lugares seguros",
        adulto: "Mostre os esconderijos antes e nunca use objeto de conforto.",
        crianca: "Pode aprovar os lugares ou pedir que nada seja escondido.",
      },
      {
        titulo: "Troque os papéis",
        adulto: "Procure, esconda ou siga as pistas conforme a escolha.",
        crianca: "Pode apontar, mover o bichinho, procurar ou assistir.",
      },
      {
        titulo: "Volte para a casinha",
        adulto: "Coloque o bichinho em sua casinha e encerre.",
        crianca: "Pode ajudar ou só observar.",
      },
    ],
  },
  {
    codigo: "KB-01-004",
    titulo: "Planeta dos Movimentos Inventados",
    tema: "comunicacao",
    idadeMin: 3,
    idadeMax: 12,
    duracao: "4–7 min",
    status: "em_revisao",
    resumo:
      "Cada pessoa inventa um jeito próprio de explorar um planeta imaginário, sem movimento certo e sem obrigação de imitar.",
    materiais: ["Nenhum", "Cartões de cenários são opcionais"],
    passos: [
      {
        titulo: "Escolha o planeta",
        adulto: "Ofereça dois cenários imaginários.",
        crianca: "Pode escolher, observar ou propor outro cenário.",
      },
      {
        titulo: "Explore do seu jeito",
        adulto: "Invente um movimento próprio sem apresentá-lo como modelo.",
        crianca: "Pode mover qualquer parte do corpo, ficar sentada ou não participar.",
      },
      {
        titulo: "A nave volta",
        adulto: "Ofereça um retorno ou termine sem uma etapa adicional.",
        crianca: "Pode escolher o retorno ou permanecer onde está.",
      },
    ],
  },
  {
    codigo: "KB-01-005",
    titulo: "A Máquina das Invenções Impossíveis",
    tema: "comunicacao",
    idadeMin: 3,
    idadeMax: 10,
    duracao: "5–8 min",
    status: "em_revisao",
    resumo:
      "Uma caixa combina objetos comuns e cria invenções absurdas. A criança decide o que construir e o que aquilo faz.",
    materiais: ["Caixa", "Três a seis objetos domésticos seguros"],
    passos: [
      {
        titulo: "Ligue a máquina",
        adulto: "Apresente a caixa com os objetos visíveis e acessíveis.",
        crianca: "Pode observar, explorar ou escolher não usar a caixa.",
      },
      {
        titulo: "Invente junto",
        adulto: "Combine objetos e siga as mudanças propostas.",
        crianca: "Pode manipular, entregar, retirar, apontar ou orientar.",
      },
      {
        titulo: "A máquina descansa",
        adulto: "Ofereça guardar ou deixar a invenção disponível.",
        crianca: "Pode escolher ou apenas terminar.",
      },
    ],
  },
] as const;
