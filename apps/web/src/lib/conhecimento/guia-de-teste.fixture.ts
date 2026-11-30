import { AMOSTRA_ESCOLA_CONTROLADA } from "./escola";
import type { GuiaDeTeste } from "./recuperar";

/**
 * Amostra local e controlada para a primeira prova da PEND-209.
 * Não é importada pelo runtime e não escreve no Supabase.
 */
export const AMOSTRA_PEND209_LOCAL = {
  inicio_de_tarefa: {
    tipo: "lacuna" as const,
    motivo:
      "As BPs recuperadas no trace não são semanticamente específicas para iniciar uma tarefa; não forçar guia.",
  },
  tablet_transicao: {
    bpId: "9ff42d78-b964-41a0-b1a7-6d6dc4b88e46",
    /**
     * Proposta editorial local para a conversa da BP. Preserva as ações já
     * aprovadas; não é lida pelo runtime nem gravada no catálogo.
     */
    versao_conversa_local:
      "Quando uma brincadeira ou a tela termina sem aviso, a mudança pode ficar mais difícil de acompanhar. Um aviso faseado, uma sequência previsível e uma atividade-ponte deixam mais claro o que termina e o que vem depois.",
    guia: {
      mecanismo:
        "Antecipar a mudança deixa mais claro o que termina e qual é o próximo passo.",
      observar:
        "Observe se ele aceita melhor sair da tela quando recebe o aviso e já enxerga a próxima atividade.",
      interpretar: {
        se_melhorar: "Isso sugere que a previsibilidade ajudou naquela transição.",
        se_nao_mudar: "Podemos olhar o que muda entre os momentos em que a saída fica mais difícil.",
      },
      limite: "Não atribuir ansiedade nem supor que tela seja a única causa.",
      proveniencia: [
        {
          documento: "material-pos-v1-ORIGINAL.md",
          secao: "§7 — transições e previsibilidade",
          origem: "pos" as const,
        },
      ],
    } satisfies GuiaDeTeste,
  },
  comportamento_fisico: {
    tipo: "lacuna" as const,
    motivo:
      "As BPs ativas relevantes pressupõem raiva, frustração, intenção ou função. Para o relato genérico de comportamento físico recorrente, não forçar guia nem BP emocional.",
  },
  sono: {
    tipo: "lacuna" as const,
    motivo:
      "As BPs ativas encontradas são condicionais (por mudança/ansiedade), específicas a 1–3 anos ou pressupõem disputa, medo ou causa. Para “Não dormiu de novo.”, não adaptar uma delas como se fosse genérica.",
  },
  casa_escola_generalizacao: AMOSTRA_ESCOLA_CONTROLADA[0],
  grau_de_mediacao: AMOSTRA_ESCOLA_CONTROLADA[1],
} as const;
