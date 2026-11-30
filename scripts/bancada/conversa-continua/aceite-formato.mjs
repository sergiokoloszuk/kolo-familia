/** Aceite limitado a F1–F5; nunca aprova o portão completo nem o canal. */
export const FORMAT_CASES = ["F1-tres-brincadeiras", "F2-crencas", "F3-fala-partida", "F4-historia-titulo-colado", "F5-choro-pergunta-orfa"];

export function avaliarFormato(report, sha) {
  const faltantes = [];
  const falhas = [];
  if (!/^[a-f0-9]{40}$/.test(sha ?? "")) faltantes.push("SHA de referência inválido");
  const rows = Array.isArray(report) ? report : [];
  if (rows.length !== FORMAT_CASES.length || rows.some((r) => !FORMAT_CASES.includes(r?.id))) faltantes.push("Conjunto de casos diferente de F1–F5");
  for (const id of FORMAT_CASES) {
    const matches = rows.filter((r) => r?.id === id);
    if (matches.length !== 1) { faltantes.push(`${id}: ausente ou duplicado`); continue; }
    const r = matches[0];
    if (r.sha !== sha) faltantes.push(`${id}: SHA divergente`);
    if (!Number.isInteger(r.bolhas) || r.bolhas < 1 || !Array.isArray(r.sintaxeCrua)
      || typeof r.segundaPassagemIgual !== "boolean" || typeof r.tituloColado !== "boolean") {
      faltantes.push(`${id}: medição incompleta`); continue;
    }
    // A expectativa vem do contrato, não do resultado: remover uma flag não libera o caso.
    if (id !== "F4-historia-titulo-colado" && r.bolhas !== 1) falhas.push(`${id}: entrega fragmentada em ${r.bolhas} bolhas`);
    if (r.sintaxeCrua.length) falhas.push(`${id}: sintaxe crua após normalização`);
    if (!r.segundaPassagemIgual) falhas.push(`${id}: segunda normalização altera a entrega`);
    if (r.tituloColado) falhas.push(`${id}: título colado à prosa`);
  }
  return {
    scope: "aceite-deterministico-parcial-F1-F5-nao-canal",
    sha,
    veredito: falhas.length ? "FALHOU" : faltantes.length ? "BLOQUEADO" : "PASSOU",
    falhas, faltantes,
    portaoCompletoAprovado: false,
    provasAindaNecessarias: ["F6–F8 completos: menu/link, idempotência abrangente, comprimento/fallback", "Conteúdo e profundidade por tipo de entrega", "Consulta pertinente, injeção e uso de Pós + Boas Práticas", "Caminho integrado e mensagem renderizada no WhatsApp interno"],
  };
}
