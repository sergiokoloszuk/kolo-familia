import { describe, it, expect } from "vitest";
import {
  classificarInteresses,
  etiquetaDaFala,
  JANELA_CONVERSA_MAX_DIAS,
} from "./memoria-temporal";

/**
 * MEMÓRIA É CONTEXTO, NÃO PAUTA — 19/11/2026.
 *
 * O caso que originou: álbum de figurinhas da Copa, seis meses depois, ainda
 * oferecido como gancho ("mais uma figurinha e depois banho"). Reproduzido na
 * bancada `memoria-respostas`, juiz 2/5.
 */
const AGORA = new Date("2026-11-19T22:00:00.000Z");
const dias = (n: number) => new Date(AGORA.getTime() - n * 86_400_000).toISOString();

describe("classificarInteresses", () => {
  it("B · interesse de 6 meses atrás, sem menção recente, NÃO é atual", () => {
    const r = classificarInteresses({
      interesses: ["álbum de figurinhas da Copa", "Futebol"],
      mencoes: [{ texto: "O Theo só fala do álbum de figurinhas da Copa", created_at: dias(186) }],
      membroId: "theo",
      perfilCriadoEm: dias(185),
      agora: AGORA,
    });
    expect(r.recentes).toEqual([]);
    expect(r.semConfirmacao).toEqual(["álbum de figurinhas da Copa", "Futebol"]);
  });

  it("I · caso legítimo: a família falou do interesse esta semana — continua valendo", () => {
    const r = classificarInteresses({
      interesses: ["Dinossauro", "Lego"],
      mencoes: [{ texto: "Agora ele só quer saber de dinossauros", created_at: dias(5), membro_atipico_id: "davi" }],
      membroId: "davi",
      perfilCriadoEm: dias(300),
      agora: AGORA,
    });
    expect(r.recentes).toEqual(["Dinossauro"]);
    expect(r.semConfirmacao).toEqual(["Lego"]);
  });

  it("perfil novo não certifica a origem nem a atualidade de cada interesse", () => {
    const r = classificarInteresses({
      interesses: ["Cozinha", "Massinha"],
      mencoes: [],
      membroId: "manu",
      perfilCriadoEm: dias(20),
      agora: AGORA,
    });
    expect(r.recentes).toEqual([]);
  });

  it("edição geral recente não rejuvenesce interesse legado", () => {
    const r = classificarInteresses({
      interesses: ["Cinema"],
      mencoes: [],
      membroId: "x",
      perfilCriadoEm: dias(400),
      preferenciasAtualizadasEm: dias(10),
      agora: AGORA,
    });
    expect(r.recentes).toEqual([]);
  });

  it("fala de abandono não confirma ('esqueceu a Patrulha Canina')", () => {
    const r = classificarInteresses({
      interesses: ["Patrulha Canina", "dinossauros"],
      mencoes: [
        { texto: "Agora a mania dele é dinossauro, esqueceu a Patrulha Canina.", created_at: dias(4), membro_atipico_id: "davi" },
        { texto: "Ele pediu um livro de dinossauro", created_at: dias(3), membro_atipico_id: "davi" },
      ],
      membroId: "davi",
      perfilCriadoEm: dias(200),
      agora: AGORA,
    });
    expect(r.recentes).toEqual(["dinossauros"]);
    expect(r.semConfirmacao).toEqual(["Patrulha Canina"]);
  });

  it("fala sobre o IRMÃO não confirma o gosto desta criança", () => {
    const r = classificarInteresses({
      interesses: ["Futebol"],
      mencoes: [{ texto: "O Tomás jogou futebol hoje", created_at: dias(2), membro_atipico_id: "tomas" }],
      membroId: "joana",
      perfilCriadoEm: dias(200),
      agora: AGORA,
    });
    expect(r.recentes).toEqual([]);
  });

  it("palavra curta ou vazia não casa por acidente", () => {
    const r = classificarInteresses({
      interesses: ["Carros de corrida"],
      mencoes: [{ texto: "Hoje de manhã foi difícil", created_at: dias(1) }],
      membroId: "x",
      perfilCriadoEm: dias(200),
      agora: AGORA,
    });
    expect(r.recentes).toEqual([]);
  });

  it("sem data nenhuma, nada é promovido a atual", () => {
    const r = classificarInteresses({ interesses: ["Lego"], mencoes: [], membroId: "x", agora: AGORA });
    expect(r.recentes).toEqual([]);
  });
});

describe("C1 · evidência por interesse, sem converter hipótese em confirmação", () => {
  const classificar = (texto: string, extra: Partial<Parameters<typeof classificarInteresses>[0]> = {}) =>
    classificarInteresses({ interesses: ["dinossauros", "trens"], mencoes: [{ texto, created_at: dias(1), membro_atipico_id: "mila" }], membroId: "mila", perfilCriadoEm: dias(300), agora: AGORA, ...extra });

  it.each([
    "Talvez ela goste de dinossauros, mas agora prefere trens.",
    "Antes gostava de dinossauros; agora gosta de trens.",
    "Não gosta mais de dinossauros, agora adora trens.",
    "Ela adora trens e talvez dinossauros.",
    "Não sei como brincar, mas ela adora trens.",
  ])("preserva só o interesse confirmado na própria cláusula: %s", (texto) => {
    expect(classificar(texto).recentes).toEqual(["trens"]);
  });
  it.each([
    "Será que ela gosta de dinossauros?", "Ela não gosta de dinossauros.",
    "A terapeuta sugeriu dinossauros; não sabemos se ela gosta.",
  ])("não promove por pergunta, negação ou sugestão: %s", (texto) => {
    expect(classificar(texto).recentes).toEqual([]);
  });
  it("retirada recente prevalece sobre menção antiga confirmada e data geral", () => {
    const r = classificar("Não gosta mais de dinossauros.", { preferenciasAtualizadasEm: dias(1), mencoes: [
      { texto: "Ela gosta de dinossauros", created_at: dias(10), membro_atipico_id: "mila" },
      { texto: "Não gosta mais de dinossauros", created_at: dias(1), membro_atipico_id: "mila" },
    ] });
    expect(r.recentes).not.toContain("dinossauros");
  });
  it("uma dúvida não apaga uma confirmação independente recente", () => {
    const r = classificar("Talvez dinossauros", { mencoes: [
      { texto: "Talvez ela queira dinossauros?", created_at: dias(1), membro_atipico_id: "mila" },
      { texto: "Ela adora dinossauros", created_at: dias(5), membro_atipico_id: "mila" },
    ] });
    expect(r.recentes).toContain("dinossauros");
  });
  it("confirmação de outro filho não restaura um interesse retirado", () => {
    const r = classificar("", { mencoes: [
      { texto: "Não gosta mais de dinossauros", created_at: dias(2), membro_atipico_id: "mila" },
      { texto: "Agora adora dinossauros", created_at: dias(1), membro_atipico_id: "irma" },
    ] });
    expect(r.recentes).not.toContain("dinossauros");
  });
  it("ordena pelo instante real mesmo quando os timestamps usam offsets diferentes", () => {
    const r = classificar("", { mencoes: [
      { texto: "Agora adora dinossauros", created_at: "2026-11-19T23:00:00+02:00", membro_atipico_id: "mila" },
      { texto: "Não gosta mais de dinossauros", created_at: "2026-11-19T19:30:00-02:00", membro_atipico_id: "mila" },
    ] });
    expect(r.recentes).not.toContain("dinossauros");
  });
});

describe("etiquetaDaFala", () => {
  it("até 72 h entra sem etiqueta", () => {
    expect(etiquetaDaFala(dias(0.5), AGORA)).toBe("");
    expect(etiquetaDaFala(dias(2.9), AGORA)).toBe("");
  });
  it("de 3 a 30 dias entra datada", () => {
    expect(etiquetaDaFala(dias(5), AGORA)).toBe("[há 5 dias]");
    expect(etiquetaDaFala(dias(JANELA_CONVERSA_MAX_DIAS), AGORA)).toBe(`[há ${JANELA_CONVERSA_MAX_DIAS} dias]`);
  });
  it("mais de 30 dias, ou sem data, não entra", () => {
    expect(etiquetaDaFala(dias(186), AGORA)).toBeNull();
    expect(etiquetaDaFala(null, AGORA)).toBeNull();
    expect(etiquetaDaFala("lixo", AGORA)).toBeNull();
  });
});
