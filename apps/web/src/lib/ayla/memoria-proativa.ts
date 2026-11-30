/** Retoma um assunto trazido pela família sem promover interesses antigos a pauta. */
export type FalaProativa = {
  created_at: string;
  direcao: string;
  tipo: string | null;
  texto: string | null;
  membro_atipico_id: string | null;
};

export function assuntoRecenteParaRetomar(params: {
  falas: readonly FalaProativa[];
  agora: Date;
  membroFocoId: string;
  nomesMembros: readonly { id: string; nome: string }[];
}): string | null {
  const { falas, agora, membroFocoId, nomesMembros } = params;
  const ultimaProativa = falas.find((f) => f.direcao === "outbound" && f.tipo === "rotina");
  const ultimaEntrada = falas.find((f) => f.direcao === "inbound");
  if (!ultimaEntrada) return null;
  // Uma resposta curta mais nova também muda o estado da conversa. Não
  // ressuscitar um relato antigo só porque ele tinha mais caracteres.
  if ((ultimaEntrada.texto ?? "").trim().length < 18) return null;
  const idadeMs = agora.getTime() - Date.parse(ultimaEntrada.created_at);
  if (!Number.isFinite(idadeMs) || idadeMs < 0 || idadeMs > 7 * 86_400_000) return null;
  if (ultimaProativa && Date.parse(ultimaProativa.created_at) > Date.parse(ultimaEntrada.created_at)) return null;
  if (ultimaEntrada.membro_atipico_id && ultimaEntrada.membro_atipico_id !== membroFocoId) return null;

  // Inbounds antigos não têm membro. Com irmãos, só retomar se o nome do foco
  // aparece e nenhum outro nome aparece. Ambiguidade não vira personalização.
  const texto = ultimaEntrada.texto!.trim();
  if (nomesMembros.length > 1 && !ultimaEntrada.membro_atipico_id) {
    const semAcentos = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const textoNormalizado = semAcentos(texto);
    const citados = nomesMembros.filter((m) => {
      const nome = semAcentos(m.nome).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(?:^|[^a-z])${nome}(?=$|[^a-z])`).test(textoNormalizado);
    });
    if (citados.length !== 1 || citados[0].id !== membroFocoId) return null;
  }
  return texto.slice(0, 280);
}
