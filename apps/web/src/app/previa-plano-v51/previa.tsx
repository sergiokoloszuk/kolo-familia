"use client";

import { PlanoV51 } from "@/components/plano-v51/plano-v51";
import { conteudoDemonstrativo } from "@/lib/plano-v51/demonstracao";
import { criarPlanoV51, PASSOS, type PlanoV51 as Plano } from "@/lib/plano-v51/dominio";

const FAMILIA = "11111111-1111-4111-8111-111111111111";
const CRIANCA = "22222222-2222-4222-8222-222222222222";
const PLANO = "44444444-4444-4444-8444-444444444444";
const AGORA = "2026-11-30T15:00:00.000Z";
const RELATO = "QA-GROK-20261130 na lição, senta mas não começa.";

const membro = {
  id: CRIANCA,
  nome: "Lia",
  cadastro: [
    { texto: "QA-GROK-20261130", origem: "Cadastro do membro" },
    { texto: "dinossauros", origem: "Interesse no perfil" },
  ],
};

function planoNaEtapa(etapa: string): Plano | null {
  const indice = PASSOS.findIndex(passo => passo.id === etapa);
  if (indice < 0) return null;
  const plano = criarPlanoV51({
    id: PLANO,
    familyId: FAMILIA,
    membro,
    titulo: "Começar a lição",
    relato: RELATO,
    conteudo: conteudoDemonstrativo(RELATO),
    agora: AGORA,
  });
  plano.passo = indice;
  plano.alcance = indice;
  plano.respostas = { momento: "Começar" };
  const estrategia = plano.conteudo.estrategias[0].id;
  if (indice >= 8) {
    plano.estrategiaId = estrategia;
    plano.estados[estrategia] = "escolhido";
  }
  if (indice >= 12) {
    plano.confirmado = true;
    plano.alcance = 13;
    plano.combinado = { quando: "no lanche", frequencia: "uma vez", quem: "a mãe", voltarEm: "2026-12-07", confirmadoEm: AGORA };
    plano.estados[estrategia] = indice === 13 ? "conquista_confirmada" : "tentado";
    plano.registros = [{
      id: "55555555-5555-4555-8555-555555555555",
      em: "2026-12-01T15:00:00.000Z",
      origem: "web",
      tipo: "tentativa",
      estrategiaId: estrategia,
      relato: "QA-GROK-20261130 ela começou o primeiro passo.",
      resultado: "ajudou",
      ...(indice === 13 ? { conquista: { melhoria: "começou sozinha o primeiro passo", confirmadaEm: "2026-12-02T15:00:00.000Z" } } : {}),
    }];
  }
  return plano;
}

export function PreviaPlano({ etapa }: { etapa: string }) {
  const plano = etapa === "entrada" || etapa === "entender" ? null : planoNaEtapa(etapa);
  return <PlanoV51
    familyId={FAMILIA}
    nome="QA-GROK-20261130"
    membros={[membro]}
    membroInicialId={CRIANCA}
    interno
    cenaInicial={etapa === "entender" ? "entender" : "entrada"}
    planosIniciais={plano ? [plano] : []}
    planoInicialId={plano?.id}
    servicos={{ preparar: async () => conteudoDemonstrativo(RELATO) }}
    agora={() => AGORA}
  />;
}
