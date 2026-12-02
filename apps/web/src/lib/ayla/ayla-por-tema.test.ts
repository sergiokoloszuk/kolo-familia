import { describe, expect, it } from "vitest";
import {
  PROMPT_PILOTO_AYLA_POR_TEMA,
  TEMAS_AYLA,
  resolverSkillDoTema,
  temaAylaPorKey,
} from "./ayla-por-tema";

describe("Ayla por tema", () => {
  it("oferece os 12 temas da proposta em dois grupos sem chaves repetidas", () => {
    expect(TEMAS_AYLA).toHaveLength(12);
    expect(new Set(TEMAS_AYLA.map((tema) => tema.key)).size).toBe(12);
    expect(TEMAS_AYLA.filter((tema) => tema.grupo === "desenvolvimento")).toHaveLength(8);
    expect(TEMAS_AYLA.filter((tema) => tema.grupo === "bem_estar")).toHaveLength(4);
  });

  it("não substitui silenciosamente uma skill temática ausente", () => {
    const socializacao = temaAylaPorKey("socializacao");
    expect(socializacao).not.toBeNull();
    expect(resolverSkillDoTema(socializacao!, ["sensorial", "comunicacao"])).toBeNull();
    expect(resolverSkillDoTema(socializacao!, ["socializacao"])).toBe("socializacao");
  });

  it("mantém aliases apenas para nomes históricos do mesmo domínio", () => {
    const rotina = temaAylaPorKey("rotina");
    const emocional = temaAylaPorKey("emocional");
    expect(resolverSkillDoTema(rotina!, ["transicoes"])).toBe("transicoes");
    expect(resolverSkillDoTema(emocional!, ["regulacao_emocional"])).toBe(
      "regulacao_emocional",
    );
  });

  it("prende o formato explicadinho e a navegação progressiva no prompt", () => {
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("Por que funciona:");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("crenças comuns PARA VERIFICAR");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("o que evitar");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("uma brincadeira");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("listas numeradas");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("uma linha em branco");
    expect(PROMPT_PILOTO_AYLA_POR_TEMA).toContain("quero tudo");
  });
});
