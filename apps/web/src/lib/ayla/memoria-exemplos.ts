type Fala = { direcao: string; texto: string | null; membro_atipico_id: string | null };

const normalizar = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Exemplos do Perfil que a própria Ayla já reutilizou demais nesta conversa. */
export function blocoDeExemplosRepetidos(params: {
  textoDoPerfil: string | null;
  interesses: readonly string[];
  falasRecentes: readonly Fala[];
  membroId: string;
  pedidoAtual: string;
}): string {
  const extraidos = [...(params.textoDoPerfil ?? "").matchAll(/\b(?:adora|gosta (?:muito )?de)\s+([^.!?\n]{3,35})/gi)]
    .map((m) => m[1].trim());
  const candidatos = [...new Set([...params.interesses, ...extraidos].map((s) => s.trim()).filter(Boolean))];
  const saidas = params.falasRecentes.filter((f) =>
    f.direcao === "outbound" && f.membro_atipico_id === params.membroId && f.texto,
  ).slice(0, 8);
  const repetidos = candidatos.filter((c) => {
    const chave = normalizar(c);
    if (chave.length < 4 || normalizar(params.pedidoAtual).includes(chave)) return false;
    return saidas.filter((f) => normalizar(f.texto ?? "").includes(chave)).length >= 2;
  }).slice(0, 3);
  if (!repetidos.length) return "";
  return `<exemplos_ja_repetidos>\n${repetidos.join(", ")}\nSão gostos reais, mas apareceram várias vezes nas respostas recentes da Ayla. Só use de novo se mudarem a orientação deste pedido; prefira uma ideia nova quando a família pedir alternativa. Não diga à família que fez esta contagem.\n</exemplos_ja_repetidos>`;
}
