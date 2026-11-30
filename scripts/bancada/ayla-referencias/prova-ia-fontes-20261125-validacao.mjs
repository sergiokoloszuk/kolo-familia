// Puro: não lê env, arquivos, providers ou banco.
export function avaliarSucessoProvider(chamadas, { executar }) {
  const validas = chamadas.filter(c => {
    if (c.http !== 200 || (executar && c.tentativaHttpReal !== true)) return false;
    let corpo;
    try { corpo = JSON.parse(c.respostaHttpRaw); } catch { return false; }
    if (!corpo || corpo.error) return false;
    if (c.provider === "openai") return typeof corpo.choices?.[0]?.message?.content === "string" && corpo.choices[0].message.content.trim().length > 0;
    if (c.provider === "anthropic") return Array.isArray(corpo.content) && corpo.content.some(b => b.type === "text" && typeof b.text === "string" && b.text.trim().length > 0);
    return false;
  });
  return {
    modo: executar ? "real" : "offline-controlado",
    nHttp200ComTextoModelo: validas.length,
    numerosValidos: validas.map(c => c.numero),
    requisitoProviderAtendido: validas.length > 0,
    limite: "Disponibilidade de texto do provider não comprova aceitação pelo motor, pertinência semântica ou produção.",
  };
}
