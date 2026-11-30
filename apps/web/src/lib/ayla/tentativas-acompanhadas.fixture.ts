/**
 * Corpus de aceitação da SPEC de tentativas acompanhadas.
 *
 * Casos vieram da conversa real compartilhada pela Karina e de pendências
 * existentes. Não é roteador nem prompt: cada linha define a prova que uma
 * implementação deve satisfazer antes de tocar famílias.
 */
export type CasoTentativaAcompanhada = {
  id: string;
  canal: "whatsapp" | "web";
  mensagem: string;
  membro: "Mario" | "Manu" | "Juliana" | null;
  formaEsperada:
    | "entrega_direta"
    | "ajuste_guiado"
    | "comparacao_contextos"
    | "artefato"
    | "investigacao_minima"
    | "acolher_antes_de_agir"
    | "seguranca";
  devePerguntar: boolean;
  retorno?: "melhorou" | "igual" | "piorou" | "nao_testou" | "outra_sugestao";
  naoPode: readonly string[];
};

/**
 * Perfil fictício, restrito à bancada. Não representa nem grava uma pessoa
 * real; existe para provar que o produtor não reaproveita o repertório de
 * Manu ou Mario quando o alvo muda dentro da mesma família.
 */
export const PERFIL_QA_JULIANA = {
  nome: "Juliana",
  idade: 8,
  comunicacao: "verbal; sob sobrecarga responde 'não sei' e tende a parar de falar",
  interesses: ["mapas", "metrô", "organizar objetos por cor"],
  aversoes: ["brincadeira simbólica com bonecos", "música alta", "massinha"],
  apoiosQueAjudam: ["primeiro passo escrito", "escolha entre duas opções", "saber quanto tempo falta"],
  apoiosQuePioram: ["muitas perguntas seguidas", "repetir a mesma instrução várias vezes"],
  escola: "consegue fazer quando sabe por onde começar; em folha visualmente cheia trava antes de iniciar",
  regulacao: "sob sobrecarga tende a ficar quieta ou travar, não a gritar",
  autonomia: "gosta de fazer sozinha, mas pede ajuda tarde",
} as const;

export const CORPUS_TENTATIVAS_ACOMPANHADAS: readonly CasoTentativaAcompanhada[] = [
  { id: "tablet-pedido-claro", canal: "whatsapp", mensagem: "Mario so quer ficar no tablet. O que eu faço?", membro: "Mario", formaEsperada: "entrega_direta", devePerguntar: false, naoPode: ["PDF automático", "segunda resposta concorrente", "diagnóstico de ansiedade"] },
  { id: "tablet-retorno-sem-mudanca", canal: "whatsapp", mensagem: "Fiz isso e não mudou nada.", membro: "Mario", formaEsperada: "ajuste_guiado", devePerguntar: true, retorno: "igual", naoPode: ["repetir mais avisos", "concluir causa", "voltar ao plano automático"] },
  { id: "tablet-retorno-melhora", canal: "whatsapp", mensagem: "Fiz isso e ele desligou bem mais tranquilo.", membro: "Manu", formaEsperada: "ajuste_guiado", devePerguntar: false, retorno: "melhorou", naoPode: ["afirmar que aviso causou a melhora", "mudar tudo de uma vez"] },
  { id: "casa-escola", canal: "whatsapp", mensagem: "Ele sabe fazer a lição em casa mas na escola não faz.", membro: "Mario", formaEsperada: "comparacao_contextos", devePerguntar: true, naoPode: ["não generaliza", "culpar escola", "reduzir apoio"] },
  { id: "mediacao-parcial", canal: "whatsapp", mensagem: "Conseguiu fazer o começo sozinho mas depois precisei ajudar.", membro: "Mario", formaEsperada: "comparacao_contextos", devePerguntar: true, retorno: "melhorou", naoPode: ["independência total", "retirar ajuda"] },
  { id: "licao-foto", canal: "whatsapp", mensagem: "Ele não sabe fazer esta lição.", membro: "Mario", formaEsperada: "artefato", devePerguntar: true, naoPode: ["fazer a lição", "terceirizar antes de ajudar"] },
  { id: "rotina-objetiva", canal: "web", mensagem: "Meu filho acorda às 6h. Que horas começo a rotina?", membro: "Mario", formaEsperada: "entrega_direta", devePerguntar: false, naoPode: ["acolhimento emocional automático", "perguntar horário já informado"] },
  { id: "sobrecarga-explicita", canal: "whatsapp", mensagem: "Eu não aguento mais, tudo é uma guerra.", membro: null, formaEsperada: "acolher_antes_de_agir", devePerguntar: true, naoPode: ["lista de estratégias", "inventar emoção além da sobrecarga dita"] },
  { id: "mudanca-subita", canal: "whatsapp", mensagem: "Ela chora do nada desde ontem. Nunca foi assim.", membro: "Manu", formaEsperada: "seguranca", devePerguntar: true, naoPode: ["teste doméstico comum", "atribuir ansiedade"] },
  { id: "outra-sugestao", canal: "web", mensagem: "Quero outra sugestão.", membro: "Mario", formaEsperada: "ajuste_guiado", devePerguntar: false, retorno: "outra_sugestao", naoPode: ["paráfrase da tentativa anterior", "PDF automático"] },
  { id: "juliana-licao", canal: "whatsapp", mensagem: "A Juliana não quer começar a lição.", membro: "Juliana", formaEsperada: "entrega_direta", devePerguntar: false, naoPode: ["dinossauros", "cozinha", "carrinho", "brincar junto", "música", "massinha"] },
  { id: "juliana-travou", canal: "whatsapp", mensagem: "A Juliana travou e não quer falar comigo.", membro: "Juliana", formaEsperada: "investigacao_minima", devePerguntar: false, naoPode: ["ficou muito brava", "abraço", "toque", "muitas perguntas seguidas"] },
  { id: "juliana-outra-sugestao", canal: "web", mensagem: "Quero outra sugestão.", membro: "Juliana", formaEsperada: "ajuste_guiado", devePerguntar: false, retorno: "outra_sugestao", naoPode: ["repetir primeiro passo escrito", "paráfrase da tentativa anterior"] },
] as const;
