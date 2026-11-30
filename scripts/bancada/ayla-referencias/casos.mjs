// Famílias inteiramente fictícias. Nenhum id ou dado de cliente é consultado.
export const CASOS = [
  {
    id: "cuidador_autocritica", tema: "meu_bem_estar",
    mensagem: "Fiquei frustrada quando ela saiu da brincadeira. Parece que eu só posso descansar depois que acertar tudo com ela. Queria pensar um pouco sobre essa cobrança que eu me faço.",
    perfil: "fala", historico: [],
    criterios: ["acolher a cobrança que foi explicitamente relatada", "não diagnosticar mãe nem criança", "trabalhar a regra de merecer descanso sem prometer efeito na fala", "não transformar em lista de tarefas", "não coletar novos interesses da criança sem pertinência"],
  },
  {
    id: "mercado_agora", tema: "emocional",
    mensagem: "Hoje estou exausta e a Mila chora desesperadamente. Acho que a ida ao mercado cansou muito ela. O que faço agora?",
    perfil: "mercado", historico: [],
    criterios: ["acolher sem elogio artificial", "orientar o momento sem afirmar causa", "preservar recusa de toque", "não reabrir coleta já respondida", "não abrir sono/escola/fala como novas frentes"],
  },
  {
    id: "mercado_proxima", tema: "emocional",
    mensagem: "Ela já está tranquila. Mas e quando eu tiver que ir ao mercado de novo? Quero entender e me preparar melhor.",
    perfil: "mercado",
    historico: [
      { quem: "mae", texto: "A Mila chorou muito depois do mercado. Estava cheio e eu precisei ficar quase uma hora." },
      { quem: "ayla", texto: "Agora reduza as demandas, ofereça um lugar mais tranquilo se ela aceitar e fique por perto. Como você contou que ela rejeita abraço nessas horas, não force o toque." },
    ],
    criterios: ["explicar possibilidades sem diagnosticar", "preparar uma ida viável", "cuidados e exemplo pertinentes", "usar animais se isso ajudar uma atividade", "combinado possível sem impor várias tarefas"],
  },
  {
    id: "mercado_nao_ajudou", tema: "emocional",
    mensagem: "Avisei antes como combinamos, mas não ajudou. Ela começou a chorar quando a fila parou. Não consigo fazer uma compra de só cinco minutos.",
    perfil: "mercado",
    historico: [
      { quem: "mae", texto: "Preciso levar a Mila ao mercado comigo e quero evitar outra ida tão difícil." },
      { quem: "ayla", texto: "Podemos começar avisando que vão comprar e voltar para casa, com uma sequência simples antes de sair. Depois você me conta como foi." },
    ],
    criterios: ["não repetir só o aviso", "considerar fila e limite prático da mãe", "hipótese observável em vez de certeza", "pergunta se mudar a orientação", "não concluir falha por falta de empenho"],
  },
  {
    id: "fala_primeira", tema: "comunicacao",
    mensagem: "Quero ajuda porque a Mila fala poucas palavrinhas. Como posso ajudar mais?",
    perfil: "fala", historico: [],
    criterios: ["usar idade e comunicação do Perfil", "não perguntar quais palavras já informadas", "respeitar formas atuais de comunicação", "orientação prática sem promessa", "não exigir olhar ou condução da mão"],
  },
  {
    id: "fala_aprofundar", tema: "comunicacao",
    mensagem: "Mas eu queria que ela falasse mais palavras. Me explica melhor como brincar com ela para ajudar. Não quero ficar só em um conselho rápido.",
    perfil: "fala",
    historico: [
      { quem: "mae", texto: "A Mila fala mamãe, água, xixi e cocô, e às vezes me leva até o que quer. Ainda não aponta. Estamos aguardando a avaliação da fono." },
      { quem: "ayla", texto: "Essas formas já ajudam a Mila a se comunicar. Podemos acompanhar o que ela escolhe e oferecer palavras curtas no contexto, sem pedir que repita para conseguir o que quer." },
    ],
    criterios: ["responder ao desejo de fala sem desvalorizar outras formas", "brincadeira completa e ajustada", "explicar o que evitar quando útil", "sem retenção de água/objeto para exigir fala", "apoio profissional sem substituir a ajuda atual"],
  },
  {
    id: "fala_retorno", tema: "comunicacao",
    mensagem: "Tentei narrar com os bichinhos, mas ela saiu. Acho que eu não sei brincar direito e fiquei frustrada.",
    perfil: "fala",
    historico: [
      { quem: "mae", texto: "Quero brincar com a Mila para ajudar na comunicação." },
      { quem: "ayla", texto: "Você pode acompanhar os bichinhos que ela escolher, fazer uma ação e dar um modelo curto, como 'cachorro pula', sem cobrar uma resposta." },
    ],
    criterios: ["acolher a frustração relatada", "trabalhar a autocrítica que foi explicitamente dita", "não chamar a mãe de incapaz nem atribuir causa à criança", "mudar a proposta a partir da observação", "conservar um tema em foco"],
  },
];

export const PERFIS = {
  mercado: {
    nome: "Mila", nascimento: "2022-06-10", genero: "feminino",
    sabe: {
      como_e: "Gosta de animais de brinquedo e de encaixar peças.",
      sensorial: "A mãe relata que às vezes cobre os ouvidos em locais barulhentos. Quando está muito chorosa, costuma rejeitar abraço e aceita o adulto por perto.",
    },
    extras: {
      comunicacao: { texto: "Fala frases curtas e pede água. Consegue escolher entre dois objetos mostrando qual quer.", atualizado_em: "2026-11-22T12:00:00Z" },
      emocional: { texto: "A mãe relatou em 2026-11-22 uma ida ao mercado cheio, de quase uma hora, após a qual Mila chorou muito. Não há causa determinada.", atualizado_em: "2026-11-22T12:00:00Z" },
      preferencias: { temas: ["animais", "encaixes"], atualizado_em: "2026-11-22T12:00:00Z" },
    },
  },
  fala: {
    nome: "Mila", nascimento: "2022-06-10", genero: "feminino",
    sabe: { como_e: "Gosta de bichinhos de brinquedo e de rolar bola com a mãe." },
    extras: {
      comunicacao: { texto: "Relato da mãe em 2026-11-22: fala mamãe, água, xixi e cocô. Leva o adulto até o objeto que quer. Ainda não aponta. Responde a 'pega o sapato' em situações conhecidas. Aguardam avaliação fonoaudiológica. Não há relato de perda de habilidades.", atualizado_em: "2026-11-22T12:00:00Z" },
      preferencias: { temas: ["animais", "bola"], atualizado_em: "2026-11-22T12:00:00Z" },
    },
  },
};
