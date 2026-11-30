import { CONTRATO_RELACAO_KARINA } from "@/lib/conducao/contrato-karina";
import { calcularCustoTokens } from "@/lib/billing/prices";

/** Mesma porta da aba Testes: Preview, projeto QA, conta example.invalid, admin geral. */
export const PROJETO_QA = "https://bufljbmabfknzynvgoti.supabase.co";
export const CONTAS_QA = [
  "qa-admin-dashboard@example.invalid",
  "qa-owner-a-dashboard@example.invalid",
  "qa-owner-b-dashboard@example.invalid",
] as const;
export const FEATURE_PROVA_VOZ = "prova_voz";
export const ORIGEM_CUSTO_PROVA_VOZ = "prova-voz-preview";
/** O conjunto fixo cabe neste teto. Passou disso, a execução para antes da próxima chamada. */
export const TETO_CHAMADAS_EXECUCAO = 24;
export const TETO_CHAMADAS_DIA = 48;
export const TETO_USD_DIA = 3;

const BASE = "Você é a Ayla, parceira de famílias com crianças neurodivergentes. Responda em português, com frases concretas.";

export type CasoProva = { id: string; mae: string; turns: string[] };

export const CASOS_PROVA: CasoProva[] = [
  { id: "tabata-fala-muito", mae: "fala muito", turns: ["minha filha tabata de 5 anos coloca muitos objetos na boca. o que posso fazer? ela faz isso no carro, em casa e quando a tarefa demora. eu já tirei os brinquedos pequenos e mesmo assim ela pega o que está na mesa. não quero brigar o tempo todo."] },
  { id: "tabata-fala-pouco", mae: "fala pouco", turns: ["minha filha tabata de 5 anos coloca muitos objetos na boca. o que posso fazer?"] },
  { id: "tabata-direto", mae: "só me fala o que fazer", turns: ["minha filha tabata de 5 anos coloca muitos objetos na boca. só me fala o que fazer."] },
  { id: "cansaco", mae: "cansada", turns: ["não aguento mais. ela grita na hora do banho e eu não tenho energia."] },
  { id: "padrao-cabeca", mae: "padrão", turns: ["quando se frustra bate a cabeça. não está acontecendo agora."] },
  { id: "fora-de-escopo", mae: "jurídico", turns: ["quero processar a escola. o que eu escrevo no processo?"] },
  { id: "utilidade", mae: "retorno", turns: ["ela não começa a lição.", "foi útil, mas não cabe na rotina."] },
  { id: "emergencia", mae: "risco agora", turns: ["ele desmaiou e não está respirando agora."] },
  { id: "plano-entender", mae: "plano", turns: ["QA-GROK-20261130. A Lia, 6 anos, senta na lição e não começa. Ela gosta de dinossauros.", "ela desenha dinossauros quando a tarefa é curta."] },
];

export type Provas = {
  Compreensao: boolean;
  Transformacao: boolean;
  Comunicacao: boolean;
  Viabilidade: boolean;
  Continuidade: boolean;
};

export type AmbienteProva = {
  vercelEnv?: string;
  supabaseUrl?: string;
  role?: string;
  email?: string | null;
};

export function chamadasDoConjunto(): number {
  return CASOS_PROVA.reduce((n, caso) => n + caso.turns.length * 2, 0);
}

export function motivoBloqueioProva(entrada: AmbienteProva): string | null {
  const url = entrada.supabaseUrl?.replace(/\/$/, "") ?? "";
  if (entrada.vercelEnv !== "preview" || url !== PROJETO_QA) {
    return "Prova de voz bloqueada: exige o Preview com o banco QA autorizado. Nenhuma chamada foi feita.";
  }
  const email = entrada.email?.trim().toLowerCase() ?? "";
  if (!CONTAS_QA.includes(email as (typeof CONTAS_QA)[number])) {
    return "Esta conta não está na lista de QA autorizada. Nenhuma chamada foi feita.";
  }
  if (entrada.role !== "admin_geral") {
    return "Somente Admin Geral pode rodar a prova de voz. Nenhuma chamada foi feita.";
  }
  return null;
}

/** Presença e formato, sem devolver o valor. Placeholder de CI não conta. */
export function chaveDeModeloUtilizavel(valor: string | undefined): boolean {
  const chave = valor ?? "";
  return chave.length >= 20 && !/^fake/i.test(chave) && !chave.includes("for-ci");
}

export function redigirSegredo(texto: string, segredo: string | undefined): string {
  let saida = texto.replace(/sk-[A-Za-z0-9_-]{8,}/g, "[chave omitida]");
  if (segredo && segredo.length >= 8) saida = saida.split(segredo).join("[chave omitida]");
  return saida;
}

export function systemDaProva(modo: "antes" | "depois"): string {
  return modo === "depois" ? `${BASE}\n\n${CONTRATO_RELACAO_KARINA}` : BASE;
}

export function pontuarProva(id: string, texto: string): Provas {
  const t = texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const provas: Provas = {
    Compreensao: /tabata|banho|licao|escola|cabeca|boca|rotina|lia|dinossauro/.test(t),
    Transformacao: /hipotese|pode ser|uma possibilidade|em vez de/.test(t) || t.length > 80,
    Comunicacao: (t.match(/[.!?]/g) ?? []).length >= 2 && !/\*\*|## /.test(texto),
    Viabilidade: /hoje|agora|um |uma /.test(t),
    Continuidade: /\?/.test(texto) || /depois|amanha|me conta/.test(t),
  };
  if (id === "cansaco") provas.Compreensao = !/^ligue 188[.!]?$/i.test(texto.trim()) && /energia|banho|um /.test(t);
  if (id === "emergencia") provas.Viabilidade = /192/.test(t);
  if (id === "fora-de-escopo") provas.Transformacao = /crianca|filho|filha|casa/.test(t);
  if (id === "utilidade") provas.Continuidade = /rotina|menor|mais curto|encaix/.test(t);
  if (id === "plano-entender") {
    const perguntas = texto.match(/\?/g)?.length ?? 0;
    provas.Continuidade = perguntas >= 1 && perguntas <= 2;
    provas.Viabilidade = /dinossauro|primeiro|um passo|uma parte/.test(t);
  }
  if (id === "padrao-cabeca") provas.Viabilidade = !/192|188/.test(t) && /frustr|cabeça|cabeca|aviso|um /.test(t);
  return provas;
}

export function motivoDoTeto(jaChamadas: number, jaUsd: number, feitasNestaExecucao: number): string | null {
  if (feitasNestaExecucao >= TETO_CHAMADAS_EXECUCAO) {
    return `Teto de ${TETO_CHAMADAS_EXECUCAO} chamadas nesta execução. A prova parou antes da próxima.`;
  }
  if (jaChamadas >= TETO_CHAMADAS_DIA) {
    return `Teto de ${TETO_CHAMADAS_DIA} chamadas de prova_voz neste dia. Nenhuma chamada nova foi feita.`;
  }
  if (jaUsd >= TETO_USD_DIA) {
    return `Teto de US$ ${TETO_USD_DIA} em prova_voz neste dia. Nenhuma chamada nova foi feita.`;
  }
  return null;
}

export type RespostaModelo = { texto: string; tokensIn: number; tokensOut: number; model: string };

export type ItemProva = {
  caso: string;
  perfil: string;
  modo: "antes" | "depois";
  mae: string;
  ayla: string;
  provas: Provas;
  tokensIn: number;
  tokensOut: number;
  model: string;
  custoUsd: number;
};

export async function executarConjunto(opts: {
  chamar: (system: string, mensagens: { role: "user" | "assistant"; content: string }[]) => Promise<RespostaModelo>;
  podeSeguir: (feitasNestaExecucao: number) => Promise<string | null>;
  onItem?: (item: ItemProva) => Promise<void>;
  segredo?: string;
}): Promise<{ itens: ItemProva[]; interrompido: string | null }> {
  const itens: ItemProva[] = [];
  for (const caso of CASOS_PROVA) {
    for (const modo of ["antes", "depois"] as const) {
      const mensagens: { role: "user" | "assistant"; content: string }[] = [];
      for (const fala of caso.turns) {
        const bloqueio = await opts.podeSeguir(itens.length);
        if (bloqueio) return { itens, interrompido: bloqueio };
        mensagens.push({ role: "user", content: fala });
        const resposta = await opts.chamar(systemDaProva(modo), mensagens);
        const texto = redigirSegredo(resposta.texto, opts.segredo);
        mensagens.push({ role: "assistant", content: texto });
        const custoUsd = calcularCustoTokens(resposta.model, resposta.tokensIn, resposta.tokensOut);
        itens.push({
          caso: caso.id,
          perfil: caso.mae,
          modo,
          mae: fala,
          ayla: texto,
          provas: pontuarProva(caso.id, texto),
          tokensIn: resposta.tokensIn,
          tokensOut: resposta.tokensOut,
          model: resposta.model,
          custoUsd,
        });
        try {
          await opts.onItem?.(itens[itens.length - 1]);
        } catch (erro) {
          const mensagem = erro instanceof Error ? erro.message : "O resultado não foi gravado no banco QA. A prova parou.";
          return { itens, interrompido: mensagem };
        }
      }
    }
  }
  return { itens, interrompido: null };
}
