import { describe, expect, it } from "vitest";
import { provarPrompt } from "./prova-prompt";

const fonte = "# Skill comunicacao (documento skill:comunicacao, v1)\n### K-COMP-07\n# Brincadeiras\n### K-BRI-02";
const prova = (system: string) => provarPrompt({ system, provider: "openai", modelo: "modelo-teste",
  core: { conteudo: "CORE-TESTE", origem: "admin", versao: 2 }, contrato: "VOZ-TESTE", fontes: fonte,
  repertorio: "BP-TESTE", bpIds: ["bp-fixture-01"] });

describe("rastro do payload, sem aprovar sua qualidade", () => {
  it("somente declara fonte e BP enviadas se os blocos estiverem no payload", () => {
    const ausente = prova("CORE-TESTE VOZ-TESTE");
    expect(ausente.documentos).toEqual([]);
    expect(ausente.conhecimentos).toEqual([]);
    expect(ausente.bpsRecuperadas).toEqual(["bp-fixture-01"]);
    expect(ausente.bpsEnviadas).toEqual([]);
    expect(ausente.fontesPresentes).toBe(false);
  });
  it("registra os IDs que chegaram, sem fabricar IDs além do recorte", () => {
    const enviado = prova(`CORE-TESTE VOZ-TESTE\n${fonte}\nBP-TESTE`);
    expect(enviado.documentos).toEqual(["skill:comunicacao", "brincadeiras"]);
    expect(enviado.conhecimentos).toEqual(["K-COMP-07", "K-BRI-02"]);
    expect(enviado.bpsEnviadas).toEqual(["bp-fixture-01"]);
    expect(enviado.core).toMatchObject({ origem: "admin", versao: 2, presente: true });
    expect(enviado.contratoPresente).toBe(true);
  });
  it("o hash muda com o payload e o rastro não devolve falas ou o prompt", () => {
    const p = prova(`CORE-TESTE VOZ-TESTE\n${fonte}\nRELATO-FICTICIO-PRIVADO`);
    expect(p.sha256).toMatch(/^[a-f0-9]{64}$/);
    expect(p.sha256).not.toEqual(prova("outro").sha256);
    expect(JSON.stringify(p)).not.toContain("RELATO-FICTICIO-PRIVADO");
    expect(p).not.toHaveProperty("system");
    expect(p).not.toHaveProperty("aplicou");
  });
  it("um ID citado no índice não é declarado como unidade projetada", () => {
    const p = provarPrompt({ system: "Unidades: K-BRI-02\n### K-COMP-07\nTexto parcial.", provider: "p", modelo: "m",
      core: { conteudo: "", origem: "fallback", versao: null }, contrato: "", repertorio: "", bpIds: [],
      fontes: "Unidades: K-BRI-02\n### K-COMP-07\nTexto parcial." });
    expect(p.conhecimentos).toEqual(["K-COMP-07"]);
  });
});
