import type { Genero } from "@/lib/ayla/pronomes";

export type CenarioEspecialistaQA = {
  id: string;
  cuidador: { nome: string; relacao: string; genero: Genero };
  membro: {
    nome: string;
    idade: number;
    genero: Genero;
    perfil: string;
    perfilCodigo: string | null;
    diagnosticosFormais: string[];
    essencial: string;
  };
};

/**
 * Pessoas inteiramente fictícias. Não correspondem a contas, membros ou
 * registros do banco e nunca recebem um id de família.
 */
export const CENARIOS_ESPECIALISTAS_QA: CenarioEspecialistaQA[] = [
  {
    id: "lia-6",
    cuidador: { nome: "Paula", relacao: "mãe", genero: "feminino" },
    membro: {
      nome: "Lia",
      idade: 6,
      genero: "feminino",
      perfil: "Cenário sintético de QA. Não há diagnóstico informado.",
      perfilCodigo: null,
      diagnosticosFormais: [],
      essencial:
        "Lia fala frases curtas e também aponta. Entende melhor quando o adulto mostra junto e dá uma orientação por vez. Gosta de água, barquinhos e laços. Demora um pouco para responder quando está ansiosa.",
    },
  },
  {
    id: "caio-8",
    cuidador: { nome: "Renata", relacao: "mãe", genero: "feminino" },
    membro: {
      nome: "Caio",
      idade: 8,
      genero: "masculino",
      perfil: "Cenário sintético de QA. Diagnóstico fechado de autismo.",
      perfilCodigo: "TEA",
      diagnosticosFormais: ["TEA"],
      essencial:
        "Caio se comunica por fala e compreende instruções diretas. Linguagem implícita e mudanças sem aviso são mais difíceis. Planetas são um interesse confirmado e ajudam a iniciar conversas e atividades.",
    },
  },
  {
    id: "bento-5",
    cuidador: { nome: "Joana", relacao: "tia", genero: "feminino" },
    membro: {
      nome: "Bento",
      idade: 5,
      genero: "masculino",
      perfil: "Cenário sintético de QA. Está em investigação, sem diagnóstico fechado.",
      perfilCodigo: "EmInvestigacao",
      diagnosticosFormais: ["Em investigação"],
      essencial:
        "Bento usa palavras, gestos e leva o adulto até o que quer. Compreende melhor com objetos concretos e demonstração. Cozinha de brinquedo e potes são interesses confirmados. Sons contínuos incomodam.",
    },
  },
];

export function cenarioEspecialistaPorId(id: string): CenarioEspecialistaQA | null {
  return CENARIOS_ESPECIALISTAS_QA.find((cenario) => cenario.id === id) ?? null;
}
