/**
 * CAMADA ESCOLA — conteúdo editorial curto para entender, observar e conversar.
 *
 * Não é retriever, classificador nem fonte de decisão. A entrada só chega ao
 * contexto quando um chamador já a escolheu explicitamente; isso impede que
 * vocabulário escolar acione uma orientação automática por palavra-chave.
 * Proveniência fica no dado e nunca é formatada para o modelo.
 */
export type ConhecimentoEscola = {
  id: "generalizacao_casa_escola" | "grau_de_mediacao";
  titulo: string;
  entender: string;
  observar: string;
  conversar: string;
  limite: string;
  proveniencia: readonly {
    documento: string;
    secao: string;
    origem: "MEC" | "AET";
    idioma?: "en";
  }[];
};

const LEITURA_CONDICIONAL: Record<ConhecimentoEscola["id"], { melhorar: string; naoMudar: string }> = {
  generalizacao_casa_escola: {
    melhorar: "Se aparecer com mais pessoas ou contextos, isso sugere uso mais amplo naquele recorte.",
    naoMudar: "Se não aparecer, a diferença continua sendo informação para comparar contextos.",
  },
  grau_de_mediacao: {
    melhorar: "Se assumir mais partes ou a mesma parte com menos ajuda, isso mostra mudança naquele recorte.",
    naoMudar: "Se precisar da mesma ajuda, isso não prova ausência de aprendizagem.",
  },
};

/** Amostra controlada: duas entradas, não os 30 cartões EDU-FAMILIA. */
export const AMOSTRA_ESCOLA_CONTROLADA: readonly ConhecimentoEscola[] = [
  {
    id: "generalizacao_casa_escola",
    titulo: "A habilidade muda de contexto",
    entender:
      "A habilidade pode variar conforme o contexto.",
    observar: "Onde e com quem aparece?",
    conversar: "O que muda aí em relação a casa?",
    limite:
      "Não concluir falta de vontade ou “déficit de generalização”. AET é complementar.",
    proveniencia: [
      {
        documento: "AET Good Autism Practice — Full Report",
        secao: "Princípio 3",
        origem: "AET",
        idioma: "en",
      },
    ],
  },
  {
    id: "grau_de_mediacao",
    titulo: "O resultado inclui o apoio recebido",
    entender:
      "“Fez/não fez” não mostra qual apoio houve.",
    observar: "Que parte fez e com qual ajuda?",
    conversar: "Qual ajuda foi necessária?",
    limite:
      "Não recomendar reduzir apoio.",
    proveniencia: [
      {
        documento: "Cadernos Pedagógicos PNEEI, Vol. 13 — Profissional de Apoio Escolar",
        secao: "§3–4",
        origem: "MEC",
      },
    ],
  },
] as const;

export function blocoEscola(itens: readonly ConhecimentoEscola[] = []): string {
  if (itens.length === 0) return "";
  const conteudo = itens
    .map(
      (item, i) => {
        const leitura = LEITURA_CONDICIONAL[item.id];
        return `${i + 1}. ${item.titulo}\n   ENTENDER: ${item.entender}\n   OBSERVAR: ${item.observar}\n   USE NA RESPOSTA: inclua uma leitura condicional curta do efeito observado.\n   SE MELHORAR: ${leitura.melhorar}\n   SE NÃO MUDAR: ${leitura.naoMudar}\n   CONVERSAR: ${item.conversar}\n   LIMITE NESTE CASO: ${item.limite}`;
      },
    )
    .join("\n\n");

  return `<camada_escola>
Material interno para conversa sobre escola. Não cite fonte, não avalie a escola nem use checklist. Use um ângulo útil.

${conteudo}
</camada_escola>`;
}
