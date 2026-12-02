import { normalizarEnvelopeJsonWeb } from "@/lib/ayla-web/validacao";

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
        sugestoes: { type: "array", items: { type: "string" } },
      },
    },
  },
};

export function lerTurnoDemo(texto: string): { resposta: string; sugestoes: string[] } {
  const bruto = normalizarEnvelopeJsonWeb(texto);
  if (!bruto) throw new Error("resposta vazia do modelo");
  // Respostas em texto livre continuam legíveis quando o transporte não devolve o envelope.
  if (!bruto.startsWith("{")) return { resposta: bruto, sugestoes: [] };
  const turno = JSON.parse(bruto);
  if (typeof turno?.resposta !== "string" || !turno.resposta.trim()) throw new Error("turno de demonstração inválido");
  const resposta = turno.resposta.trim();
  const sugestoes: string[] = [];
  if (turno.tipo === "investigacao" && Array.isArray(turno.sugestoes)) {
    for (const item of turno.sugestoes) {
      if (typeof item !== "string") continue;
      const opcao = item.trim();
      if (!opcao || opcao.length > 60 || /[\r\n]/.test(opcao)) continue;
      if (!sugestoes.some(s => s.localeCompare(opcao, "pt-BR", { sensitivity: "base" }) === 0)) sugestoes.push(opcao);
      if (sugestoes.length === 3) break;
    }
  }
  return { resposta, sugestoes: sugestoes.length >= 2 ? sugestoes : [] };
}
