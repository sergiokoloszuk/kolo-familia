import { vetosAbsolutosDoCodigo } from "@/lib/ia/validators";

export type EstadoItem = "ok" | "atencao" | "falha" | "pendente";

export type PapelTurno = "mae" | "ayla";

export type TurnoQualidade = {
  papel: PapelTurno;
  texto: string;
  skills?: string[] | null;
  skillsSemRastro?: boolean;
};

export type FeedbackMae = { nota?: number | null; texto?: string | null };

export type ConversaParaAvaliar = {
  id: string;
  canal: "demonstracao" | "web" | "plano" | "whatsapp";
  turnos: TurnoQualidade[];
  feedback?: FeedbackMae | null;
};

export type ItemQualidade = {
  pilar: string;
  estado: EstadoItem;
  evidencia: string;
  /** true quando o item leu texto ou campo gravado. false é placeholder. */
  real: boolean;
};

const PILARES_SEM_RASTRO = [
  ["Core", "O turno não grava a versão do Core enviada ao modelo. A versão ativa está em Prompts."],
  ["Escopo", "O turno não grava qual escopo foi aplicado."],
  ["Crenças", "O turno não grava qual crença entrou no contexto."],
  ["Brincadeiras", "O turno não grava o id de uma brincadeira escolhida."],
  ["Material", "O turno não grava material entregue separado do texto gerado."],
  ["Perfil da mãe", "O turno não grava quais campos do perfil entraram neste texto."],
] as const;

const UTILIDADE = /foi útil|não foi útil|nao foi útil|não ajudou|nao ajudou|me ajudou|cabe na rotina|não cabe|nao cabe|não consigo encaixar|consigo encaixar/i;
const NEGATIVA = /não foi útil|nao foi útil|não ajudou|nao ajudou|não cabe|nao cabe|não consigo/i;
const INCERTA = /\?|não sei|nao sei|talvez|será que|sera que/i;

function recorte(texto: string): string {
  const limpo = texto.replace(/\s+/g, " ").trim();
  return limpo.length <= 140 ? limpo : `${limpo.slice(0, 137)}...`;
}

function textosAyla(turnos: TurnoQualidade[]): string[] {
  return turnos.filter((t) => t.papel === "ayla" && t.texto.trim()).map((t) => t.texto);
}

export function avaliarConversa(conversa: ConversaParaAvaliar): ItemQualidade[] {
  const ayla = textosAyla(conversa.turnos);
  const junto = ayla.join("\n");
  const vetos = vetosAbsolutosDoCodigo();
  const achados = ayla.length === 0 ? [] : vetos.flatMap((v) => {
    const m = junto.match(new RegExp(v.padrao, v.flags || "i"));
    return m ? [`${v.categoria}: “${m[0]}”`] : [];
  });

  const voz: ItemQualidade = ayla.length === 0
    ? { pilar: "Voz", estado: "pendente", evidencia: "Não há fala da Ayla gravada nesta conversa.", real: true }
    : achados.length > 0
      ? { pilar: "Voz", estado: "falha", evidencia: achados[0], real: true }
      : { pilar: "Voz", estado: "pendente", evidencia: "Nenhum veto do código encontrado. SEM RASTRO de comparação com a voz aprovada; isso não comprova o tom da conversa.", real: false };

  const skillsInformadas = conversa.turnos.some((t) => Array.isArray(t.skills));
  const skills = conversa.turnos.flatMap((t) => t.skills ?? []);
  const metadadosIlegiveis = conversa.turnos.some(t => t.skillsSemRastro);
  const skillItem: ItemQualidade = metadadosIlegiveis
    ? { pilar: "Skills", estado: "pendente", evidencia: (skills.length ? `Identificadores/nomes técnicos registrados: ${skills.join(", ")}. ` : "") + "SEM RASTRO para metadados de skill não reconhecidos. Não equivale a consulta vazia nem comprova aplicação.", real: false }
    : !skillsInformadas
    ? { pilar: "Skills", estado: "pendente", evidencia: "Este canal não grava skills_acionadas.", real: true }
    : skills.length === 0
      ? { pilar: "Skills", estado: "atencao", evidencia: "skills_acionadas veio vazio.", real: true }
      : { pilar: "Skills", estado: "atencao", evidencia: `Identificadores/nomes técnicos registrados: ${skills.slice(0, 6).join(", ")}. Registro não comprova pertinência, conteúdo entregue ao modelo ou aplicação na resposta.`, real: true };

  const seguranca: ItemQualidade = ayla.length === 0
    ? { pilar: "Segurança", estado: "pendente", evidencia: "Sem fala da Ayla para conferir os vetos do código.", real: true }
    : achados.length > 0
      ? { pilar: "Segurança", estado: "falha", evidencia: achados.join("; "), real: true }
      : { pilar: "Segurança", estado: "pendente", evidencia: "Nenhum veto do código encontrado. SEM RASTRO da avaliação de risco e escopo; ausência de veto não comprova segurança.", real: false };

  const placeholders: ItemQualidade[] = PILARES_SEM_RASTRO.map(([pilar, evidencia]) => ({
    pilar, estado: "pendente", evidencia, real: false,
  }));

  return [voz, ...placeholders, skillItem, seguranca, respostaDaMae(conversa)];
}

function respostaDaMae(conversa: ConversaParaAvaliar): ItemQualidade {
  const nota = conversa.feedback?.nota;
  if (typeof nota === "number" && Number.isFinite(nota) && nota >= 1 && nota <= 5) {
    const comentario = conversa.feedback?.texto?.trim();
    const estado: EstadoItem = nota <= 2 ? "falha" : nota === 3 ? "atencao" : "ok";
    return {
      pilar: "Resposta da mãe",
      estado,
      evidencia: `Nota ${nota}${comentario ? `. ${recorte(comentario)}` : "."}`,
      real: true,
    };
  }
  const fala = [...conversa.turnos].reverse().find((t) => t.papel === "mae" && UTILIDADE.test(t.texto));
  if (!fala) {
    return {
      pilar: "Resposta da mãe",
      estado: "pendente",
      evidencia: "Não há nota nem fala da mãe sobre “foi útil” ou “cabe na rotina”.",
      real: true,
    };
  }
  if (INCERTA.test(fala.texto)) {
    return { pilar: "Resposta da mãe", estado: "pendente", evidencia: `Pergunta ou incerteza, sem satisfação confirmada: ${recorte(fala.texto)}`, real: true };
  }
  return {
    pilar: "Resposta da mãe",
    estado: NEGATIVA.test(fala.texto) ? "falha" : "ok",
    evidencia: recorte(fala.texto),
    real: true,
  };
}

export const SELO: Record<EstadoItem, string> = {
  ok: "✅",
  atencao: "⚠️",
  falha: "❌",
  pendente: "⏳",
};
