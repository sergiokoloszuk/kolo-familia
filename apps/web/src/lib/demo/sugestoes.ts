import { normalizarEnvelopeJsonWeb } from "@/lib/ayla-web/validacao";

export type TipoTurnoDemo =
  | "investigacao"
  | "orientacao"
  | "crencas"
  | "quero_tudo"
  | "seguranca";

type TipoTurnoGeradoDemo = Exclude<TipoTurnoDemo, "seguranca">;

/** Fronteira de escopo limita a resposta; não equivale a urgência atual. */
export function tipoConversacionalDemo(
  tipo: TipoTurnoDemo,
  atravessouFronteira: boolean,
): TipoTurnoGeradoDemo {
  return atravessouFronteira || tipo === "seguranca" ? "orientacao" : tipo;
}

export type TurnoDemo = {
  resposta: string;
  sugestoes: string[];
  tipoTurno: TipoTurnoDemo;
};

export const formatoTurnoDemo = {
  type: "json_schema",
  json_schema: {
    name: "turno_demonstracao",
    strict: true,
    schema: {
      type: "object",
      additionalProperties: false,
      required: ["resposta", "tipo", "sugestoes"],
      properties: {
        resposta: { type: "string" },
        // Emergência é decisão determinística do servidor. O modelo organiza a
        // conversa, mas não pode retirar campo, botões e resumo da família.
        tipo: { type: "string", enum: ["investigacao", "orientacao", "crencas", "quero_tudo"] },
        sugestoes: { type: "array", maxItems: 3, items: { type: "string" } },
      },
    },
  },
};

export function lerTurnoDemo(texto: string): TurnoDemo {
  const bruto = normalizarEnvelopeJsonWeb(texto);
  if (!bruto) throw new Error("resposta vazia do modelo");
  // Respostas em texto livre continuam legíveis quando o transporte não devolve o envelope.
  if (!bruto.startsWith("{")) return { resposta: bruto.replace(/\\n/g, "\n"), sugestoes: [], tipoTurno: "orientacao" };
  const turno = JSON.parse(bruto);
  if (typeof turno?.resposta !== "string" || !turno.resposta.trim()) throw new Error("turno de demonstração inválido");
  const resposta = turno.resposta.trim().replace(/\\n/g, "\n");
  const tipos = new Set<TipoTurnoGeradoDemo>(["investigacao", "orientacao", "crencas", "quero_tudo"]);
  const tipoTurno: TipoTurnoGeradoDemo = tipos.has(turno.tipo) ? turno.tipo : "orientacao";
  const sugestoes: string[] = [];
  if (Array.isArray(turno.sugestoes)) {
    for (const item of turno.sugestoes) {
      if (typeof item !== "string") continue;
      const opcao = item.trim();
      if (!opcao || opcao.length > 60 || /[\r\n]/.test(opcao)) continue;
      if (!sugestoes.some(s => s.localeCompare(opcao, "pt-BR", { sensitivity: "base" }) === 0)) sugestoes.push(opcao);
      if (sugestoes.length === 3) break;
    }
  }
  return {
    resposta,
    sugestoes: tipoTurno === "investigacao" && sugestoes.length >= 2 ? sugestoes : [],
    tipoTurno,
  };
}
