import { describe, expect, it } from "vitest";
import { montarContextoBase } from "./experimental-contexto";
import { planejarEscritaDeFatos } from "./extrator-escrita";

const dias = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
const montar = (perfilVivo: Parameters<typeof montarContextoBase>[0]["perfilVivo"]) => montarContextoBase({
  nomeResponsavel: "Ana", membro: { nome: "Mila", data_nascimento: "2022-06-10", diagnosticos_formais: [], genero: "feminino" },
  perfilVivo, skills: ["comunicacao"],
}).bloco;

describe("M02: o retrato preserva a idade da informação", () => {
  it("comunicação antiga mantém a marca mesmo quando a duplicata é removida", () => {
    const bloco = montar({ categorias_extras: { comunicacao: { texto: "Usa palavras soltas", atualizado_em: dias(95) } } });
    const linha = bloco.split("\n").find(l => l.includes("Usa palavras soltas"))!;
    expect(linha).toContain("informação antiga");
    expect(bloco.match(/Usa palavras soltas/g)).toHaveLength(1);
  });
  it("a data escolhida é a da comunicação atual, não a do legado", () => {
    const bloco = montar({ desafios_regulacao: { texto: "Não usava palavras", atualizado_em: dias(180) }, categorias_extras: { comunicacao: { texto: "Usa frases", atualizado_em: dias(2) } } });
    expect(bloco).toContain("Usa frases");
    expect(bloco).not.toContain("Não usava palavras");
    expect(bloco).not.toContain("informação antiga");
  });
  it("comunicação legada e sem data não é apresentada como recente", () => {
    const linha = montar({ desafios_regulacao: { texto: "Usa gestos" } }).split("\n").find(l => l.includes("Usa gestos"))!;
    expect(linha).toContain("sem data");
  });
  it("sensibilidade e descrição de interesses conservam o carimbo antigo", () => {
    const bloco = montar({ sensorial: { texto: "Recusa abraço", atualizado_em: dias(100) }, como_e: { texto: "Adora trens", atualizado_em: dias(100) } });
    for (const dado of ["Recusa abraço", "Adora trens"]) expect(bloco.split("\n").find(l => l.includes(dado))).toContain("informação antiga");
  });
});

describe("M02: uma novidade não apaga uma lista válida", () => {
  const planejar = (operacao: "adicionar" | "reescrever", texto: string) => planejarEscritaDeFatos(
    [{ campo: "gostos", subcampo: "hiperfocos", texto, operacao }],
    { gostos: "Paixões do momento: trens; dinossauros" },
  ).escritas[0].texto;
  it("adicionar soma o interesse novo", () => {
    const texto = planejar("adicionar", "animais");
    for (const item of ["trens", "dinossauros", "animais"]) expect(texto).toContain(item);
  });
  it("reescrever respeita retirada explícita sem ressuscitar a lista antiga", () => {
    expect(planejar("reescrever", "animais")).toBe("Paixões do momento: animais");
  });
  it("dois interesses adicionados ao mesmo subcampo são preservados", () => {
    const { escritas } = planejarEscritaDeFatos([
      { campo: "gostos", subcampo: "hiperfocos", texto: "animais", operacao: "adicionar" },
      { campo: "gostos", subcampo: "hiperfocos", texto: "espaço", operacao: "adicionar" },
    ], { gostos: "Paixões do momento: trens" });
    expect(escritas).toHaveLength(1);
    for (const item of ["trens", "animais", "espaço"]) expect(escritas[0].texto).toContain(item);
  });
});
