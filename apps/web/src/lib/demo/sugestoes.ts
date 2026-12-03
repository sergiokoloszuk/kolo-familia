import { normalizarEnvelopeJsonWeb } from "@/lib/ayla-web/validacao";

export type TipoTurnoDemo = "investigacao" | "outra";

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
        tipo: { type: "string", enum: ["investigacao", "outra"] },
        sugestoes: { type: "array", maxItems: 5, items: { type: "string" } },
      },
    },
  },
};

export function lerTurnoDemo(texto: string): TurnoDemo {
  const bruto = normalizarEnvelopeJsonWeb(texto);
  if (!bruto) throw new Error("resposta vazia do modelo");
  // Respostas em texto livre continuam legíveis quando o transporte não devolve o envelope.
  if (!bruto.startsWith("{")) return { resposta: bruto, sugestoes: [], tipoTurno: "outra" };
  const turno = JSON.parse(bruto);
  if (typeof turno?.resposta !== "string" || !turno.resposta.trim()) throw new Error("turno de demonstração inválido");
  const resposta = turno.resposta.trim();
  const tipoTurno: TipoTurnoDemo = turno.tipo === "investigacao" ? "investigacao" : "outra";
  const sugestoes: string[] = [];
  if (Array.isArray(turno.sugestoes)) {
    for (const item of turno.sugestoes) {
      if (typeof item !== "string") continue;
      const opcao = item.trim();
      if (!opcao || opcao.length > 60 || /[\r\n]/.test(opcao)) continue;
      if (!sugestoes.some(s => s.localeCompare(opcao, "pt-BR", { sensitivity: "base" }) === 0)) sugestoes.push(opcao);
      if (sugestoes.length === 5) break;
    }
  }
  return { resposta, sugestoes: sugestoes.length >= 2 ? sugestoes : [], tipoTurno };
}
