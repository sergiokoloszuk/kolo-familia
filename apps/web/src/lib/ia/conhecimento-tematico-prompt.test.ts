import { describe, expect, it } from "vitest";
import { selecionarConhecimentoTematico } from "@/lib/conducao/conhecimento-tematico";
import type { ContextoSkillResposta } from "./context";
import { buildContextBlock } from "./prompt";

function contexto(): ContextoSkillResposta {
  return {
    membroFoco: {
      id: "crianca-teste",
      nome: "Bento",
      idade: 7,
      perfil: "",
      genero: "masculino",
      diagnosticoRegistrado: null,
      secoes: {},
    },
    cuidador: null,
    membros: [],
    familia: {},
    diariosRecentes: [],
    ultimoCheckin: null,
    boasPraticas: [],
    base2: [],
    perfilConsultavel: null,
    historico: [],
    tentativaAcompanhada: "",
    conhecimentoTematico: selecionarConhecimentoTematico({
      tema: "comunicacao",
      relato: "Quero uma brincadeira para Bento pedir água sem me puxar pela mão",
    }),
  };
}

describe("entrega temática no prompt Web", () => {
  it("entra no turno cotidiano com identidade e atividade concreta", () => {
    const bloco = buildContextBlock(contexto(), "desafio");
    expect(bloco).toContain("nome: Bento");
    expect(bloco).toContain("<conhecimento_tematico>");
    expect(bloco).toContain("UMA brincadeira completa");
  });

  it.each(["crise", "desabafo"] as const)("não entra em %s", (intencao) => {
    expect(buildContextBlock(contexto(), intencao)).not.toContain("<conhecimento_tematico>");
  });

  it("não entra quando a pessoa em foco não está definida", () => {
    const ctx = contexto();
    ctx.membroFoco = null;
    expect(buildContextBlock(ctx, "desafio")).not.toContain("<conhecimento_tematico>");
  });

  it("não altera geradores de artefatos que reutilizam o mesmo contexto", () => {
    expect(buildContextBlock(contexto(), "desafio", false)).not.toContain("<conhecimento_tematico>");
  });
});
