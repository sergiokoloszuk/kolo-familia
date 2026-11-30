import { describe, expect, it } from "vitest";
import { BRINCADEIRAS_DEMO } from "./catalogo-demo";
import {
  filtrarCatalogo,
  normalizarFiltrosCatalogo,
} from "./filtrar-catalogo";

describe("catálogo inerte de brincadeiras", () => {
  it("combina tema, idade e status", () => {
    const resultado = filtrarCatalogo(BRINCADEIRAS_DEMO, {
      tema: "comunicacao",
      idade: 2,
      status: "aprovada",
    });

    expect(resultado.map((item) => item.codigo)).toEqual([
      "KB-01-001",
      "KB-01-003",
    ]);
  });

  it("inclui as duas bordas da faixa etária", () => {
    const minimo = filtrarCatalogo(BRINCADEIRAS_DEMO, {
      tema: null,
      idade: 3,
      status: null,
    });
    const maximo = filtrarCatalogo(BRINCADEIRAS_DEMO, {
      tema: null,
      idade: 12,
      status: null,
    });

    expect(minimo).toHaveLength(5);
    expect(maximo.map((item) => item.codigo)).toEqual(["KB-01-004"]);
  });

  it("não transforma filtros inválidos em filtro oculto", () => {
    expect(
      normalizarFiltrosCatalogo({
        tema: "inventado",
        idade: "cinco",
        status: "publicada",
      }),
    ).toEqual({ tema: null, idade: null, status: null });
  });

  it("retorna vazio quando nenhum item atende à combinação", () => {
    expect(
      filtrarCatalogo(BRINCADEIRAS_DEMO, {
        tema: "sensorial",
        idade: 5,
        status: "aprovada",
      }),
    ).toEqual([]);
  });
});
