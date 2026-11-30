import { describe, expect, it } from "vitest";
import { enriquecerCatalogoComEntradasExistentes } from "./catalogo-skills";

describe("entradas de temas já cobertos por BPs", () => {
  it("telas, transições e rigidez chegam pela skill ativa de rotina", () => {
    const [rotina] = enriquecerCatalogoComEntradasExistentes([
      { name: "rotina", routing_keywords: ["horários"] },
    ]);
    expect(rotina.routing_keywords).toEqual(expect.arrayContaining([
      "tablet", "tela", "transição", "rigidez",
    ]));
  });

  it("MORDE: não cria uma skill tela_midia nem acrescenta emocional", () => {
    const catalogo = enriquecerCatalogoComEntradasExistentes([
      { name: "rotina", routing_keywords: [] },
      { name: "emocional", routing_keywords: ["emoção"] },
    ]);
    expect(catalogo.map((s) => s.name)).toEqual(["rotina", "emocional"]);
    expect(catalogo[1].routing_keywords).toEqual(["emoção"]);
  });
});
