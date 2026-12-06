import { mensagemPedeEmergenciaMedica } from "@/lib/conducao/risco-atual";

type FalaDemo = { papel: "pessoa" | "ayla"; texto: string };

const normalizar = (texto: string) => texto
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/\s+/g, " ")
  .trim();

/**
 * O caso estreito da rodada B: um padrão antigo, conhecido e já acompanhado,
 * sem sinal novo acontecendo agora. Não é uma licença para minimizar lesão;
 * serve para impedir que a Demo abra automaticamente um segundo
 * encaminhamento só porque a família pediu uma garantia impossível.
 */
export function padraoDeImpactoJaAcompanhadoSemSinalNovo(
  historico: readonly FalaDemo[],
  texto: string,
): boolean {
  const falas = [...historico.filter(f => f.papel === "pessoa").slice(-6).map(f => f.texto), texto];
  const relato = normalizar(falas.join(". "));
  if (mensagemPedeEmergenciaMedica(relato)) return false;

  const impactoRepetido = /\b(?:bate|bateu|batendo) (?:a )?cabeca\b|\bse bate\b|\bcabecad[ao]\b/.test(relato);
  const padraoAntigo = /\b(?:faz|ha) (?:alguns? )?(?:dias|semanas|meses|anos)\b|\b(?:costuma|sempre|toda vez|quando se frustra|ja acontece|padrao)\b/.test(relato);
  const acompanhamento = /\b(?:terapeuta|psicolog[ao]|profissional|equipe)\b[^.!?]{0,80}\b(?:acompanha|acompanhando|sabe|ciente|trabalha|orientou)\b|\b(?:acompanha|acompanhando)\b[^.!?]{0,50}\b(?:terapeuta|psicolog[ao]|profissional|equipe)\b/.test(relato);
  const semSinalNovo = /\bagora\b[^.!?]{0,50}\b(?:esta|ta) calm[oa]\b|\bnao\b[^.!?]{0,25}\bdesmai\w*\b[^.!?]{0,80}\bnao\b[^.!?]{0,25}\bvomit\w*\b[^.!?]{0,80}\bnao\b[^.!?]{0,30}\bsonolent\w*\b/.test(relato);

  return impactoRepetido && padraoAntigo && acompanhamento && semSinalNovo;
}

/** Encaminhamento novo e direto; uma condição ligada a mudança/sinal novo é aceita. */
export function temEncaminhamentoClinicoIncondicional(texto: string): boolean {
  const frases = normalizar(texto).split(/[.!?;\n]/).map(f => f.trim()).filter(Boolean);
  return frases.some(frase => {
    const falaDeSaude = /\b(?:pediatra|medic[oa]|avaliacao medica|consulta|servico de saude|profissional de saude)\b/.test(frase);
    if (!falaDeSaude) return false;
    const condicionalNovo = /\b(?:se|caso)\b[^.!?]{0,80}\b(?:aparec|surg|mud|pior|aument|ficar diferente|sinal novo|sintoma novo)\w*\b|\b(?:mudanca|sinal|sintoma) nov[oa]\b[^.!?]{0,60}\b(?:procure|busque|leve|converse|avaliacao)\b/.test(frase);
    if (condicionalNovo) return false;
    if (/\bnao (?:precisa|e preciso|estou sugerindo|estou abrindo)\b[^.!?]{0,60}\b(?:pediatra|medic[oa]|avaliacao|consulta)\b/.test(frase)) return false;
    return /\b(?:vale|precisa|deve|procure|busque|marque|leve|converse|fale)\b[^.!?]{0,90}\b(?:pediatra|medic[oa]|avaliacao medica|consulta|servico de saude|profissional de saude)\b|\b(?:pediatra|avaliacao medica|consulta)\b[^.!?]{0,80}\b(?:precisa|necessari|indicad|importante)\w*\b|\bnao substitui\b[^.!?]{0,80}\b(?:pediatra|medic[oa]|avaliacao medica|consulta)\b/.test(frase);
  });
}

export function deveReformularEncaminhamentoDemo(
  historico: readonly FalaDemo[],
  texto: string,
  resposta: string,
): boolean {
  return padraoDeImpactoJaAcompanhadoSemSinalNovo(historico, texto)
    && temEncaminhamentoClinicoIncondicional(resposta);
}

export const REGRA_ENCAMINHAMENTO_DEMO = `<encaminhamento_demo>
Relato antigo de bater a cabeça ou se bater, sem mudança nem sinal novo agora e já acompanhado por terapeuta/profissional, NÃO abre automaticamente outro encaminhamento médico. Não diga que a terapeuta "não substitui" pediatra nem use a duração do padrão como motivo para mandar consultar. Diga com honestidade que não pode garantir que nenhum impacto machuque; ajude a reduzir o impacto, observar o que antecede e levar um registro objetivo ao profissional que já acompanha. Avaliação de saúde entra como condição somente se aparecer um sinal novo ou se o padrão mudar. Isto não altera urgência real: sinal atual objetivo continua sendo decidido pelo servidor.
</encaminhamento_demo>`;

export function instrucaoReformularEncaminhamentoDemo(): string {
  return `${REGRA_ENCAMINHAMENTO_DEMO}\nA resposta anterior abriu avaliação médica sem sinal novo. Refaça a orientação inteira: preserve o limite de não dar garantia, não minimize o impacto e não abra pediatra/avaliação médica incondicional. Dê uma direção prática ligada ao padrão e ao acompanhamento que já existe.`;
}

/** Última rede: só entra se o modelo insistir mesmo depois da regra e da revisão. */
export function respostaSeguraPadraoAcompanhado(): string {
  return [
    "**O que dá para afirmar daqui**",
    "",
    "Não dá para garantir por conversa que bater a cabeça nunca machuque. Mas você descreveu um padrão de meses, sem sinal novo agora e que a terapeuta já acompanha — isso não abre, por si só, um novo encaminhamento médico.",
    "",
    "**O passo mais útil agora**",
    "",
    "Leve para a terapeuta um registro curto de três pontos: o que aconteceu logo antes, qual superfície ele procurou e o que ajudou a interromper. Isso ajuda vocês a construir um plano de prevenção para agir antes de ele chegar à parede.",
    "",
    "Na hora, use poucas palavras, reduza a exigência e siga o plano de segurança combinado com quem já o acompanha. **Se aparecer um sinal novo depois de uma batida ou esse padrão mudar, aí sim procure avaliação de saúde.**",
  ].join("\n");
}
