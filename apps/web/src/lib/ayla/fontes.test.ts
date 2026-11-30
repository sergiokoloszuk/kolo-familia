import { afterEach, describe, expect, it } from "vitest";
import { blocoDeFontes, inventarioFontes, respiroLiberadoNoAmbiente } from "./fontes";
import { SKILLS_CANONICAS, SKILLS_NO_ADMIN_SEED, chaveLivros, chaveSkill } from "./skills-canonicas";

const env = { ...process.env };

afterEach(() => {
  process.env = { ...env };
});

describe("fontes no prompt", () => {
  it("documento com texto entra; vazio não vira fonte", () => {
    const bloco = blocoDeFontes([
      { chave: chaveSkill("emocional"), conteudo: "MARCA-EMOCIONAL", versao: 3 },
      { chave: chaveSkill("foco"), conteudo: "   ", versao: 1 },
      { chave: "crencas", conteudo: "MARCA-CRENCAS", versao: 1 },
      { chave: "brincadeiras", conteudo: "MARCA-BRINCADEIRAS", versao: 1 },
      { chave: chaveLivros("sono"), conteudo: "MARCA-LIVROS-SONO", versao: 2 },
      { chave: "respiro_da_mae", conteudo: "MARCA-RESPIRO", versao: 1 },
      { chave: "trial", conteudo: "MARCA-TRIAL", versao: 1 },
    ], false);
    expect(bloco).toContain("MARCA-EMOCIONAL");
    expect(bloco).toContain("v3");
    expect(bloco).toContain("MARCA-CRENCAS");
    expect(bloco).toContain("MARCA-BRINCADEIRAS");
    expect(bloco).toContain("MARCA-LIVROS-SONO");
    expect(bloco).not.toContain("MARCA-RESPIRO");
    expect(bloco).not.toContain("MARCA-TRIAL");
    expect(bloco).not.toContain("foco");
  });

  it("Respiro só em Preview, com a marca de rascunho, e produção bloqueia mesmo com o flag", () => {
    const linhas = [{ chave: "respiro_da_mae", conteudo: "MARCA-RESPIRO", versao: 1 }];
    expect(blocoDeFontes(linhas, true)).toContain("PENDENTE DE APROVAÇÃO");
    expect(blocoDeFontes(linhas, true)).toContain("MARCA-RESPIRO");
    expect(respiroLiberadoNoAmbiente({ VERCEL_ENV: "preview" })).toBe(true);
    expect(respiroLiberadoNoAmbiente({ VERCEL_ENV: "production", AYLA_RESPIRO_PREVIEW: "1" })).toBe(false);
    expect(respiroLiberadoNoAmbiente({})).toBe(false);
  });

  it("inventário separa as 13 e não trata cadastro no Admin como conteúdo", () => {
    const itens = inventarioFontes([{ chave: chaveSkill("sensorial"), conteudo: "tem texto" }]);
    expect(itens).toHaveLength(13);
    expect(SKILLS_CANONICAS).toHaveLength(13);
    expect(SKILLS_NO_ADMIN_SEED).toHaveLength(7);
    const sensorial = itens.find((i) => i.skill === "sensorial");
    const foco = itens.find((i) => i.skill === "foco");
    expect(sensorial).toMatchObject({ documento: "com_conteudo", noAdminSeed: true });
    expect(foco).toMatchObject({ documento: "vazio", livros: "vazio", noAdminSeed: false });
    expect(itens.filter((i) => i.documento === "com_conteudo").map((i) => i.skill)).toEqual(["sensorial"]);
  });
});
