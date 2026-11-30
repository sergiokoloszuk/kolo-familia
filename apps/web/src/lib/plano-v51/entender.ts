import { sugestoesCabem } from "@/lib/conducao/contrato-karina";
import type { MembroPlano } from "./dominio";

/**
 * Entender do Plano V5.1, no ritmo do protótipo: uma pergunta por vez,
 * rótulo "PERGUNTA X DE N", 2 ou 3 sugestões e texto livre.
 * Não copia o cenário fictício da lição. As perguntas saem do perfil e do relato.
 */
export type NaturezaFicha = "mae_sobre_si" | "observacao_crianca" | "interpretacao_mae" | "hipotese_ayla";

export type ItemFicha = {
  id: string;
  natureza: NaturezaFicha;
  texto: string;
  origem: string;
};

export type PerguntaEntender = {
  id: string;
  indice: number;
  total: number;
  rotulo: string;
  texto: string;
  sugestoes: string[];
};

export type TrilhaEntender = {
  interessesConhecidos: string[];
  perguntas: PerguntaEntender[];
  proxima: PerguntaEntender | null;
  ficha: ItemFicha[];
  primeiroPasso: string | null;
  podeCriar: boolean;
};

function semAcento(texto: string): string {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function interessesDoMembro(membro: MembroPlano | undefined): string[] {
  if (!membro) return [];
  return membro.cadastro
    .filter((c) => /interesse/i.test(c.origem))
    .map((c) => c.texto.trim())
    .filter(Boolean);
}

function querDirecao(relato: string): boolean {
  return /\bso me fala o que fazer\b|\bme fala o que fazer\b/.test(semAcento(relato));
}

function jaTentouNoRelato(relato: string): boolean {
  return /\bja tentei\b|\bja tentamos\b/.test(semAcento(relato));
}

type RascunhoPergunta = { id: string; texto: string; sugestoes: string[] };

function perguntasDoCaso(relato: string, temInteresse: boolean): RascunhoPergunta[] {
  const n = semAcento(relato);
  const lista: RascunhoPergunta[] = [];
  if (!temInteresse) {
    lista.push({
      id: "interesses",
      texto: "Do que essa criança gosta, ou o que ela já faz com vontade?",
      sugestoes: ["Brincar do jeito dela", "Uma história ou um desenho", "Ainda não sei dizer"],
    });
  } else {
    lista.push({
      id: "confirma_interesse",
      texto: "O que está no perfil ainda é o que ela gosta?",
      sugestoes: ["Sim, continua", "Mudou um pouco", "Quero contar outro"],
    });
  }
  if (!querDirecao(relato)) {
    if (!jaTentouNoRelato(relato)) {
      lista.push({
        id: "ja_tentou",
        texto: "O que vocês já tentaram nesse momento?",
        sugestoes: ["Já tentei algumas coisas", "Ainda não tentei", "Quero escrever do meu jeito"],
      });
    }
    if (/\bboca\b|\bobjeto\b|\bmorde\b/.test(n)) {
      lista.push({
        id: "quando",
        texto: "Em que momento isso aparece mais?",
        sugestoes: ["Quando está ociosa", "Em uma atividade", "Não reparei ainda"],
      });
    } else if (/\bfoco\b|\batencao\b|\blicao\b|\btarefa\b|\bescola\b/.test(n)) {
      lista.push({
        id: "onde",
        texto: "Onde isso pesa mais?",
        sugestoes: ["Na tarefa de casa", "Na escola", "Nos dois"],
      });
    } else if (relato.trim().length < 80) {
      lista.push({
        id: "cena",
        texto: "Me conta uma cena de hoje, do jeito que aconteceu?",
        sugestoes: ["Foi em casa", "Foi na saída ou na escola", "Prefiro escrever"],
      });
    }
  }
  return lista;
}

function rotular(lista: RascunhoPergunta[]): PerguntaEntender[] {
  return lista.map((p, i) => ({
    ...p,
    indice: i + 1,
    total: lista.length,
    rotulo: `PERGUNTA ${i + 1} DE ${lista.length}`,
  }));
}

function interesseEfetivo(conhecidos: string[], respostas: Record<string, string>): string | null {
  const confirmou = (respostas.confirma_interesse ?? "").trim();
  if (conhecidos.length && confirmou && !/^quero contar outro/i.test(confirmou)) return conhecidos[0];
  const novo = (respostas.interesses ?? "").trim();
  if (novo && !/^ainda não sei/i.test(novo)) return novo;
  return conhecidos[0] ?? null;
}

export function trilhaEntender(input: {
  membro?: MembroPlano;
  relato: string;
  respostas: Record<string, string>;
}): TrilhaEntender {
  const interessesConhecidos = interessesDoMembro(input.membro);
  const brutas = perguntasDoCaso(input.relato, interessesConhecidos.length > 0);
  for (const p of brutas) {
    if (!sugestoesCabem(p.sugestoes)) throw new Error(`Pergunta ${p.id} sem 2 ou 3 sugestões.`);
  }
  const perguntas = rotular(brutas);
  const proxima = perguntas.find((p) => !input.respostas[p.id]?.trim()) ?? null;
  const ficha: ItemFicha[] = [];
  const relato = input.relato.trim();
  if (relato) {
    ficha.push({ id: "relato", natureza: "observacao_crianca", texto: relato, origem: "relato_de_hoje" });
  }
  if (/\b(cansad|sem energia|nao aguento|não aguento)\b/i.test(relato)) {
    ficha.push({
      id: "cansaco",
      natureza: "mae_sobre_si",
      texto: "A mãe falou de cansaço ou de não aguentar mais.",
      origem: "relato_de_hoje",
    });
  }
  for (const interesse of interessesConhecidos) {
    ficha.push({ id: `perfil:${interesse}`, natureza: "observacao_crianca", texto: `Interesse no perfil: ${interesse}`, origem: "perfil" });
  }
  for (const p of perguntas) {
    const valor = input.respostas[p.id]?.trim();
    if (!valor) continue;
    const natureza: NaturezaFicha = p.id === "interesses" || p.id === "confirma_interesse"
      ? "observacao_crianca"
      : p.id === "ja_tentou"
        ? "interpretacao_mae"
        : "observacao_crianca";
    ficha.push({ id: `resposta:${p.id}`, natureza, texto: valor, origem: `resposta:${p.id}` });
  }
  const interesse = interesseEfetivo(interessesConhecidos, input.respostas);
  const primeiroPasso = interesse
    ? `O primeiro passo parte de "${interesse}": um momento curto em que isso já aparece, com um pedido pequeno dentro dele.`
    : null;
  if (primeiroPasso) {
    ficha.push({ id: "passo", natureza: "hipotese_ayla", texto: primeiroPasso, origem: "ayla" });
  }
  return {
    interessesConhecidos,
    perguntas,
    proxima,
    ficha,
    primeiroPasso,
    podeCriar: proxima == null && relato.length > 0,
  };
}

export function aberturaDaAyla(nomeMae: string, nomeCrianca: string): string {
  const quem = nomeMae.trim() || "Oi";
  return `${quem}, eu li o que você contou sobre ${nomeCrianca}. Vou ficar nesse ponto, sem completar o que você não disse. Uma coisa já dá para fazer hoje: um momento curto, concreto, sem reorganizar o dia inteiro. O que nessa cena pesou mais?`;
}

/** Só o que a família confirmou. Hipótese da Ayla fica de fora do relato gravado. */
export function complementoDoEntender(trilha: TrilhaEntender): string {
  const linhas = trilha.ficha
    .filter((i) => i.natureza !== "hipotese_ayla")
    .map((i) => `- (${i.natureza}, ${i.origem}) ${i.texto}`);
  const passo = trilha.primeiroPasso ? `Primeiro passo, como hipótese, não como fato: ${trilha.primeiroPasso}` : "";
  return ["[entender confirmado pela família]", ...linhas, passo].filter(Boolean).join("\n");
}

export function assuntoSugerido(relato: string): string {
  const t = relato.trim().replace(/\s+/g, " ");
  return t.slice(0, 48);
}
