import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { BancoMemoria } from "./__harness/banco-memoria";
import { esquecerCacheDeDocumentos } from "./documentos";
import { blocoDeFontes, blocoFontesAtivas, inventarioFontes, respiroLiberadoNoAmbiente } from "./fontes";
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

  it("em Preview, o rascunho entra só na skill deste turno", async () => {
    esquecerCacheDeDocumentos();
    const db = new BancoMemoria();
    db.semear("ayla_documentos", [
      { chave: "skill:emocional", status: "rascunho", versao: 1, conteudo: "MARCA-RASCUNHO-EMOCIONAL" },
      { chave: "skill:sono", status: "rascunho", versao: 1, conteudo: "MARCA-RASCUNHO-SONO" },
    ]);
    const env = { AYLA_RESPIRO_PREVIEW: "1" };
    const doTurno = await blocoFontesAtivas(db.cliente(), env, ["emocional"]);
    expect(doTurno).toContain("MARCA-RASCUNHO-EMOCIONAL");
    expect(doTurno).toContain("PENDENTE-APROVACAO-KARINA");
    expect(doTurno).not.toContain("MARCA-RASCUNHO-SONO");
    const semTurno = await blocoFontesAtivas(db.cliente(), env, []);
    expect(semTurno).not.toContain("MARCA-RASCUNHO-EMOCIONAL");
    esquecerCacheDeDocumentos();
  });
});

describe("documentos montados das 13 skills", () => {
  const pasta = resolve(__dirname, "../../../../../docs/ayla/skills");

  it("nenhuma das 13 ficou sem arquivo, e o Core não foi copiado para dentro delas", () => {
    const nomes = readdirSync(pasta).filter((n) => n.endsWith(".md") && n !== "INDICE.md");
    expect(nomes.sort()).toEqual([...SKILLS_CANONICAS].sort().map((s) => `${s}.md`));
    const indice = readFileSync(resolve(pasta, "INDICE.md"), "utf8");
    expect(indice).toContain("Skills sem unidade e sem BP neste pacote: nenhuma.");
    for (const nome of nomes) {
      const texto = readFileSync(resolve(pasta, nome), "utf8");
      expect(texto).toContain("status: PENDENTE-APROVACAO-KARINA");
      expect(texto).not.toContain("### K-SEG-01");
      expect(texto).not.toContain("### K-REG-11");
    }
  });
});
