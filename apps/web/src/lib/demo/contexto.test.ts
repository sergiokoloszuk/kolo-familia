import { describe, expect, it } from "vitest";
import {
  aliasesDeSkillsDoContexto,
  mensagemInicialContextoDemo,
  normalizarContextoDemo,
  situacoesParaContextoDemo,
  textoContextoDemo,
} from "./contexto";

const base = {
  versao: 1,
  nomeCrianca: "Manu",
  idade: 6,
  situacaoDiagnostica: "investigacao",
  diagnosticos: [],
  outroDiagnostico: "",
  comunicacao: "Conversa usando frases",
  compreensao: "Quando alguém demonstra junto",
  interacao: "Participa mais com seus interesses",
  temas: ["sensorial", "rotina"],
  situacoes: ["A escola reúne estímulos demais"],
  prioridade: "A escola reúne estímulos demais",
  questaoLivre: "Na entrada da escola, barulho e mudança se misturam.",
};

describe("contexto mínimo da Demo", () => {
  it("normaliza contexto misto sem transformá-lo em Perfil", () => {
    const contexto = normalizarContextoDemo(base);
    expect(contexto).not.toBeNull();
    expect(contexto?.temas).toEqual(["sensorial", "rotina"]);
    expect(aliasesDeSkillsDoContexto(contexto!)).toEqual(["sensorial", "rotina", "transicoes"]);
    expect(textoContextoDemo(contexto!)).toContain("Situação diagnóstica informada pelo responsável");
    expect(mensagemInicialContextoDemo(contexto!)).toBe(base.questaoLivre);
  });

  it("mistura situações por tema em vez de deixar o primeiro dominar", () => {
    const opcoes = situacoesParaContextoDemo(["sensorial", "rotina"], 6);
    expect(opcoes).toHaveLength(6);
    expect(opcoes.some((opcao) => /escola|sons|roupas/i.test(opcao))).toBe(true);
    expect(opcoes.some((opcao) => /mudanças|atividade|rotina/i.test(opcao))).toBe(true);
  });

  it("falha fechada quando faltam dados que mudam a orientação", () => {
    expect(normalizarContextoDemo({ ...base, comunicacao: "" })).toBeNull();
    expect(normalizarContextoDemo({ ...base, idade: 44 })).toBeNull();
    expect(normalizarContextoDemo({
      ...base,
      situacaoDiagnostica: "confirmado",
      diagnosticos: [],
    })).toBeNull();
  });

  it("aceita não saber o tema, desde que exista um desafio descrito", () => {
    const contexto = normalizarContextoDemo({
      ...base,
      temas: ["nao_sei"],
      situacoes: [],
      prioridade: "",
    });
    expect(contexto?.temas).toEqual(["nao_sei"]);
  });
});
