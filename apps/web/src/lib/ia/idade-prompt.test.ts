import { describe, expect, it } from "vitest";
import { assemblePrompt } from "./prompt";
import type { ContextoSkillResposta } from "./context";

const ctx = {
  cuidador: null,
  membroFoco: {
    id: "m1",
    nome: "Mario",
    idade: 5,
    idadePerfil: 18,
    perfil: "TEA",
    genero: "masculino",
    diagnosticoRegistrado: null,
    secoes: {},
  },
  membros: [{ nome: "Mario", idade: 5, genero: "masculino", perfil: "TEA" }],
  familia: {},
  diariosRecentes: [],
  ultimoCheckin: null,
  perfilConsultavel: null,
  base2: [],
  boasPraticas: [],
  historico: [],
} as unknown as ContextoSkillResposta;

describe("idade da conversa no prompt web", () => {
  it("manda orientar pela idade afirmada e não bloquear pelo cadastro", () => {
    const prompt = assemblePrompt({
      skills: [],
      ctx,
      userInput: "O Mario tem 5 anos.",
      modo: { kind: "conversa" },
    });
    const contexto = String(prompt.messages.at(-1)?.content ?? "");
    expect(contexto).toContain("idade: 5 anos");
    expect(contexto).toContain("Mario tem 5 anos");
    expect(contexto).toContain("essa idade prevalece");
    expect(contexto).toContain("idade cadastrada (18 anos)");
    expect(contexto).toContain("Não recuse nem bloqueie");
    expect(contexto).not.toContain("NUNCA cite uma idade diferente");
  });
});
