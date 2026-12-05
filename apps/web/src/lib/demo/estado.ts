/**
 * Estado autoritativo da jornada v2. A interface só pede a transição; o
 * servidor decide se ela é válida. Assim o modelo nunca escolhe sozinho qual
 * tela, consentimento ou encerramento vem depois.
 */

export const ETAPAS_DEMO = [
  "boas_vindas",
  "momento",
  "lembrete_whatsapp",
  "lembrete_codigo",
  "lembrete_confirmado",
  "nome",
  "whatsapp",
  "codigo",
  "relato",
  "lendo",
  "crianca",
  "comunicacao",
  "conversa_1",
  "conversa_2",
  "conversa_3",
  "conversa_4",
  "conversa_5",
  "conversa_6",
  "conversa_7",
  "conversa_8",
  "conversa_9",
  "o_que_levamos",
  "resumo",
  "avaliacao",
  "indicacao",
  "convite",
  "ate_logo",
  "encerrada",
] as const;

export type EtapaDemo = (typeof ETAPAS_DEMO)[number];

const PROXIMAS: Record<EtapaDemo, readonly EtapaDemo[]> = {
  boas_vindas: ["momento"],
  momento: ["nome", "lembrete_whatsapp"],
  lembrete_whatsapp: ["lembrete_codigo", "momento"],
  lembrete_codigo: ["lembrete_confirmado", "lembrete_whatsapp"],
  lembrete_confirmado: ["ate_logo"],
  nome: ["whatsapp", "momento"],
  whatsapp: ["codigo", "nome"],
  codigo: ["relato", "whatsapp"],
  relato: ["lendo", "codigo"],
  lendo: ["crianca"],
  crianca: ["comunicacao", "relato"],
  comunicacao: ["conversa_1", "crianca"],
  conversa_1: ["conversa_2", "o_que_levamos"],
  conversa_2: ["conversa_3", "o_que_levamos"],
  conversa_3: ["conversa_4", "o_que_levamos"],
  conversa_4: ["conversa_5", "o_que_levamos"],
  conversa_5: ["conversa_6", "o_que_levamos"],
  conversa_6: ["conversa_7", "o_que_levamos"],
  conversa_7: ["conversa_8", "o_que_levamos"],
  conversa_8: ["conversa_9", "o_que_levamos"],
  conversa_9: ["o_que_levamos"],
  o_que_levamos: ["resumo"],
  resumo: ["avaliacao"],
  avaliacao: ["indicacao", "convite"],
  indicacao: ["convite"],
  convite: ["ate_logo"],
  ate_logo: ["encerrada"],
  encerrada: [],
};

export function etapaDemoValida(valor: unknown): valor is EtapaDemo {
  return typeof valor === "string" && (ETAPAS_DEMO as readonly string[]).includes(valor);
}

export function podeAvancarEtapa(atual: EtapaDemo, proxima: EtapaDemo): boolean {
  return PROXIMAS[atual].includes(proxima);
}

export function etapaDaConversa(numero: number): EtapaDemo | null {
  if (!Number.isInteger(numero) || numero < 1 || numero > 9) return null;
  return `conversa_${numero}` as EtapaDemo;
}

export type EstadoTempoDemo = {
  tempo_usado_segundos: number;
  retomar_ate: string | null;
  encerrada_em: string | null;
};

export const RETOMADA_HORAS = 24;
export const TEMPO_ATIVO_SEGUNDOS = 20 * 60;

export function tempoRestanteAtivo(estado: EstadoTempoDemo): number {
  return Math.max(0, TEMPO_ATIVO_SEGUNDOS - Math.max(0, estado.tempo_usado_segundos));
}

export function podeRetomarDemo(estado: EstadoTempoDemo, agora = Date.now()): boolean {
  if (estado.encerrada_em || tempoRestanteAtivo(estado) === 0 || !estado.retomar_ate) return false;
  return Date.parse(estado.retomar_ate) > agora;
}

/** O cliente informa tempo visível; o servidor limita pelo relógio real e por turno. */
export function consumoAtivoAceitavel(params: {
  informado: number;
  desdeUltimaAtividadeSegundos: number;
  restante: number;
}): number {
  if (!Number.isFinite(params.informado) || !Number.isFinite(params.desdeUltimaAtividadeSegundos)) return 0;
  return Math.max(
    0,
    Math.min(
      Math.floor(params.informado),
      Math.floor(params.desdeUltimaAtividadeSegundos),
      5 * 60,
      Math.floor(params.restante),
    ),
  );
}
