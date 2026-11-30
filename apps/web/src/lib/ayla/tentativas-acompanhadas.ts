import type { BoaPraticaRecuperada } from "@/lib/conhecimento/recuperar";
import { alcancaFamilia, estadoDeRollout, listaDeFamilias } from "@/lib/conducao/rollout";

/**
 * Formato v2 aplicado somente no rollout de tentativas acompanhadas.
 * A instrução é de produto: não presume emoção e não transforma todo turno
 * em atividade com nome. O contexto abaixo decide quando existe tentativa.
 */
export const FORMATO_TENTATIVAS_ACOMPANHADAS = `# Formato v2 — tentativas acompanhadas
- Acolha somente o que a pessoa DISSE sentir. O acolhimento é curto, proporcional e nunca atrasa a ajuda. Pedido objetivo recebe resposta objetiva, sem acolhimento emocional automático.
- Só faça uma pergunta quando a resposta mudar a próxima ação. Não pergunte por curiosidade nem repita dado que já está no contexto.
- Quando você propuser uma tentativa — inclusive na PRIMEIRA orientação prática — entregue primeiro uma ação concreta e o pequeno avanço observável de hoje. Na maioria dos casos, a primeira bolha tem 20–45 palavras; deixe uma linha em branco e use a segunda bolha só para o retorno. Não use esse par para uma pergunta necessária antes de agir, um pedido puramente objetivo ou uma situação de segurança.
- A segunda bolha deve oferecer: "Depois me diz: 1. Foi mais fácil  2. Ficou igual  3. Ficou mais difícil  4. Não deu para testar  5. Quero outra sugestão". Aceite também resposta livre.
- Use 🧩 apenas para uma tentativa, 📸 apenas para pedir foto/material, 📝 apenas para algo que vai para a escola, ✨ apenas diante de avanço relatado e 🌿 apenas diante de emoção ou sobrecarga explicitamente relatada. Emoji não é obrigatório.
- Não atribua emoção, causa ou sensibilidade sem dado: em vez de "ficou brava" ou "barulho pesa", descreva o observável e escolha uma única pergunta que mude a tentativa. Toque, abraço e redução de estímulos só são personalizados se o Perfil ou o relato os sustenta.
- Se a criança fez com apoio, trate esse apoio como dado a investigar — qual apoio, em que etapa e para qual objetivo. Não proponha retirada gradual de ajuda como conclusão automática.
- Quando o obstáculo for um material que uma foto esclarece (lição, comunicado, rótulo ou agenda), convide 📸 a enviar a foto antes de encaminhar para outra pessoa. Ajude o adulto a identificar o pedido, começar, pausar e celebrar; nunca faça a tarefa pela criança. Esta regra vale somente neste canal com imagem — não prometa foto no Web.
- Dê um nome curto à tentativa somente se ajudar a família a lembrá-la; nunca invente nome para crise, agitação ou situação sensível. Se o retorno for igual, piorou ou "outra sugestão", mude o MECANISMO — não apenas a frase, a atividade ou o nome — em vez de repetir o mesmo conselho. Se melhorou, trate isso como pista, não como prova de causa.`;

/** Mesma conduta, adaptada ao Web — que não oferece envio de foto. */
export const FORMATO_TENTATIVAS_ACOMPANHADAS_WEB = `# Formato v2 — tentativas acompanhadas
- Acolha somente o que a pessoa DISSE sentir. O acolhimento é curto, proporcional e nunca atrasa a ajuda. Pedido objetivo recebe resposta objetiva, sem acolhimento emocional automático.
- Só faça uma pergunta quando a resposta mudar a próxima ação. Não pergunte por curiosidade nem repita dado que já está no contexto.
- Quando você propuser uma tentativa — inclusive na PRIMEIRA orientação prática — entregue primeiro uma ação concreta e o pequeno avanço observável de hoje. A tela oferece os retornos dessa tentativa. Não use uma nova tentativa para repetir a mesma lógica depois de "ficou igual", "ficou mais difícil" ou "quero outra sugestão".
- A tela já oferece os cinco retornos e também resposta livre. Não os recite como uma lista nem peça que a pessoa copie números.
- Use 🧩 apenas para uma tentativa, 📝 apenas para algo que vai para a escola, ✨ apenas diante de avanço relatado e 🌿 apenas diante de emoção ou sobrecarga explicitamente relatada. Emoji não é obrigatório.
- Não atribua emoção, causa ou sensibilidade sem dado: descreva o observável e faça uma única pergunta que mude a tentativa. Se a criança fez com apoio, investigue qual apoio ainda funciona; não proponha retirada gradual como conclusão automática.
- Dê um nome curto à tentativa somente se ajudar a família a lembrá-la; nunca invente nome para crise, agitação ou situação sensível. Se o retorno for igual, piorou ou "outra sugestão", mude o MECANISMO — não apenas a frase, a atividade ou o nome. Se melhorou, trate isso como pista, não como prova de causa.`;

/** Flag e allowlist de rollout: ausente/off = ninguém; teste = lista; on = todos. */
export const FLAG_TENTATIVAS_ACOMPANHADAS = "AYLA_TENTATIVAS_ACOMPANHADAS";
export const FLAG_TENTATIVAS_ACOMPANHADAS_FAMILIAS = "AYLA_TENTATIVAS_ACOMPANHADAS_FAMILIAS";

export function estadoTentativasAcompanhadas() {
  return estadoDeRollout(process.env[FLAG_TENTATIVAS_ACOMPANHADAS], "teste", "on");
}

/** Rollout fechado e comum aos dois canais, sempre por família. */
export function tentativasAcompanhadasAtivas(familyAccountId?: string | null): boolean {
  return alcancaFamilia(
    estadoTentativasAcompanhadas(),
    listaDeFamilias(process.env[FLAG_TENTATIVAS_ACOMPANHADAS_FAMILIAS]),
    familyAccountId,
  );
}

/** Estado mínimo e auditável de uma tentativa que a Ayla acabou de propor. */
export type TentativaAcompanhada = {
  versao: 1;
  bp_id: string;
  tema: string | null;
  mecanismo: string;
  observar: string;
  limite: string | null;
  /** Fontes curadas da BP que permitem auditar de onde veio a tentativa. */
  base_usada: string[];
};

export type RetornoTentativa =
  | "melhorou"
  | "igual"
  | "piorou"
  | "nao_testou"
  | "outra_sugestao"
  | "nao_classificado";

export type FalaComTentativa = {
  direcao: string;
  membro_atipico_id?: string | null;
  metadata?: Record<string, unknown> | null;
};

const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/**
 * A tentativa nasce somente de uma BP que já passou pela curadoria do guia.
 * Sem guia, não fabricamos mecanismo/observável para preencher metadata.
 */
export function tentativaDaBoaPratica(
  bp: BoaPraticaRecuperada | null | undefined,
  tema: string | null | undefined,
): TentativaAcompanhada | null {
  const guia = bp?.guia_de_teste;
  if (!bp?.id || !guia?.mecanismo || !guia.observar) return null;
  const baseUsada = (guia.proveniencia ?? [])
    .map((p) => [p.documento, p.secao].filter(Boolean).join(" — "))
    .filter(Boolean);
  // Sem proveniência, a BP não dá à família nem à equipe uma base auditável.
  if (baseUsada.length === 0) return null;
  return {
    versao: 1,
    bp_id: bp.id,
    tema: tema?.trim() || null,
    mecanismo: guia.mecanismo,
    observar: guia.observar,
    limite: guia.limite?.trim() || null,
    base_usada: baseUsada,
  };
}

/**
 * Retornos escritos ou numerados da família. Resultado desconhecido fica
 * explícito para que o produtor peça uma cena, em vez de decidir por chute.
 */
export function classificarRetornoTentativa(texto: string | null | undefined): RetornoTentativa {
  const t = normalizar(texto ?? "");
  if (!t) return "nao_classificado";
  if (/^(5[.)]?)\s*$/.test(t) || /\b(outra sugestao|outra ideia|algo diferente)\b/.test(t)) {
    return "outra_sugestao";
  }
  if (/^(4[.)]?)\s*$/.test(t) || /\b(nao (deu|consegui) (pra |para )?testar|nao testei)\b/.test(t)) {
    return "nao_testou";
  }
  if (/^(3[.)]?)\s*$/.test(t) || /\b(piorou|mais dificil|ficou pior)\b/.test(t)) return "piorou";
  if (/^(2[.)]?)\s*$/.test(t) || /\b(nao mudou|ficou igual|mesma coisa|igual)\b/.test(t)) return "igual";
  if (/^(1[.)]?)\s*$/.test(t) || /\b(melhorou|mais facil|mais tranquilo|deu certo)\b/.test(t)) return "melhorou";
  return "nao_classificado";
}

function tentativaValida(v: unknown): TentativaAcompanhada | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const t = v as Record<string, unknown>;
  if (
    t.versao !== 1 ||
    typeof t.bp_id !== "string" ||
    typeof t.mecanismo !== "string" ||
    typeof t.observar !== "string" ||
    !Array.isArray(t.base_usada) ||
    t.base_usada.length === 0 ||
    !t.base_usada.every((v) => typeof v === "string" && v.trim().length > 0)
  ) {
    return null;
  }
  return {
    versao: 1,
    bp_id: t.bp_id,
    tema: typeof t.tema === "string" ? t.tema : null,
    mecanismo: t.mecanismo,
    observar: t.observar,
    limite: typeof t.limite === "string" ? t.limite : null,
    base_usada: t.base_usada,
  };
}

/** Última tentativa da mesma criança; irmãos nunca compartilham o estado. */
export function ultimaTentativaAcompanhada(
  falas: readonly FalaComTentativa[],
  membroId: string | null | undefined,
): TentativaAcompanhada | null {
  if (!membroId) return null;
  for (const fala of [...falas].reverse()) {
    if (fala.direcao === "inbound" || fala.membro_atipico_id !== membroId) continue;
    const tentativa = tentativaValida(fala.metadata?.tentativa_acompanhada);
    if (tentativa) return tentativa;
  }
  return null;
}

/** Contexto explícito para o produtor; não afirma que a família testou algo. */
export function blocoTentativaAcompanhada(params: {
  tentativa: TentativaAcompanhada | null;
  retorno: RetornoTentativa;
}): string {
  const { tentativa, retorno } = params;
  if (!tentativa) return "";
  return [
    "<tentativa_acompanhada>",
    `BP: ${tentativa.bp_id}`,
    `tema: ${tentativa.tema ?? "não informado"}`,
    `mecanismo sugerido: ${tentativa.mecanismo}`,
    `observável combinado: ${tentativa.observar}`,
    `base usada: ${tentativa.base_usada.join(" | ")}`,
    tentativa.limite ? `limite: ${tentativa.limite}` : "",
    `retorno atual: ${retorno}`,
    "Se retorno for igual, piorou ou outra_sugestao, não repita a mesma lógica. Se não estiver claro, pergunte sobre a cena antes de concluir.",
    "</tentativa_acompanhada>",
  ].filter(Boolean).join("\n");
}

/**
 * Ponto único de retomada: o histórico só produz contexto quando há alvo
 * confirmado e uma tentativa válida daquele mesmo membro.
 */
export function contextoDaTentativaAcompanhada(params: {
  falas: readonly FalaComTentativa[];
  membroId: string | null | undefined;
  mensagem: string | null | undefined;
}): string {
  const tentativa = ultimaTentativaAcompanhada(params.falas, params.membroId);
  return blocoTentativaAcompanhada({
    tentativa,
    retorno: classificarRetornoTentativa(params.mensagem),
  });
}
