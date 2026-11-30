import { describe, expect, it } from "vitest";
import {
  montarReferenciaDeBrincadeira,
  selecionarBrincadeirasParaAyla,
  type BrincadeiraParaAyla,
} from "./selecao-ayla";

function atividade(
  id: string,
  overrides: Partial<BrincadeiraParaAyla> = {},
): BrincadeiraParaAyla {
  return {
    id,
    versao: 1,
    status: "publicada",
    titulo: `Brincadeira ${id}`,
    resumo: "Uma brincadeira simples.",
    temaPrincipal: "comunicacao",
    temasSecundarios: [],
    idadeMin: 3,
    idadeMax: 8,
    duracao: "5 min",
    materiais: ["Papel"],
    passos: [
      {
        ordem: 1,
        titulo: "Comece",
        adulto: "Ofereça duas escolhas.",
        crianca: "Pode escolher, observar ou parar.",
      },
    ],
    cuidados: ["Use material adequado à idade."],
    linkPublico: "/brincadeiras/exemplo",
    ...overrides,
  };
}

describe("seleção segura de brincadeira para a Ayla", () => {
  it("usa apenas atividade publicada, do tema e da idade", () => {
    const catalogo = [
      atividade("publicada"),
      atividade("rascunho", { status: "rascunho_ia" }),
      atividade("fora-da-idade", { idadeMin: 9 }),
      atividade("outro-tema", { temaPrincipal: "sono" }),
    ];

    expect(
      selecionarBrincadeirasParaAyla(catalogo, {
        tema: "comunicacao",
        idade: 5,
      }).map((item) => item.id),
    ).toEqual(["publicada"]);
  });

  it("prioriza tema principal e aceita tema secundário", () => {
    const catalogo = [
      atividade("secundaria", {
        titulo: "A primeira em ordem alfabética",
        temaPrincipal: "socializacao",
        temasSecundarios: ["comunicacao"],
      }),
      atividade("principal", { titulo: "Z última em ordem alfabética" }),
    ];

    expect(
      selecionarBrincadeirasParaAyla(catalogo, {
        tema: "comunicacao",
        idade: 5,
      }).map((item) => item.id),
    ).toEqual(["principal", "secundaria"]);
  });

  it("não oferece rascunho à Ayla nem monta contexto para ele", () => {
    expect(
      montarReferenciaDeBrincadeira(atividade("x", { status: "em_revisao" }), {
        paginaDasFamiliasAberta: false,
      }),
    ).toBe("");
  });

  it("com a página fechada entrega o conteúdo sem link nem promessa de imagem", () => {
    const bloco = montarReferenciaDeBrincadeira(atividade("x"), {
      paginaDasFamiliasAberta: false,
    });
    expect(bloco).toContain("entregue a brincadeira na conversa");
    expect(bloco).toContain("sem link e sem prometer imagem");
    expect(bloco).not.toContain("/brincadeiras/exemplo");
  });

  it("a personalização é opcional e não exige cinco dicas", () => {
    const bloco = montarReferenciaDeBrincadeira(atividade("x"), {
      paginaDasFamiliasAberta: false,
    });
    expect(bloco).toContain("somente se");
    expect(bloco).toMatch(/Não é\s+obrigatório preencher uma lista fixa/);
    expect(bloco).toContain("pode ser feita como está");
  });

  it("só inclui o link quando a página está aberta e o link foi aprovado", () => {
    const bloco = montarReferenciaDeBrincadeira(atividade("x"), {
      paginaDasFamiliasAberta: true,
    });
    expect(bloco).toContain("Link público aprovado: /brincadeiras/exemplo");
  });
});
