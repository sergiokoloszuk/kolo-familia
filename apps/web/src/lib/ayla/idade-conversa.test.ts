import { describe, expect, it } from "vitest";
import {
  idadeDeclaradaNaConversa,
  idadeEfetivaDaConversa,
  notaIdadeDaConversa,
} from "./idade-conversa";

describe("idadeDeclaradaNaConversa", () => {
  it("caso Manu: a confirmação de 4 anos prevalece sobre o cadastro de 6", () => {
    const idade = idadeDeclaradaNaConversa({
      nome: "Manu",
      textos: [
        "A Manu tem 4 anos. Ela não quer fazer nada sozinha.",
        "A Manu tem 4 anos.",
      ],
    });
    expect(idade).toBe(4);
    expect(idadeEfetivaDaConversa(6, idade)).toBe(4);
  });

  it("caso Mario: a confirmação de 5 anos prevalece sobre o cadastro de 18", () => {
    const idade = idadeDeclaradaNaConversa({
      nome: "Mario",
      textos: [
        "O Mario tem 5 anos. Ele demora horas para dormir.",
        "O Mario tem 5 anos.",
      ],
    });
    expect(idade).toBe(5);
    expect(idadeEfetivaDaConversa(18, idade)).toBe(5);
  });

  it("aceita pronome e confirmação curta, e ignora duração no tempo", () => {
    expect(
      idadeDeclaradaNaConversa({
        nome: "Mario",
        textos: ["Ele tem 5 anos."],
      }),
    ).toBe(5);
    expect(
      idadeDeclaradaNaConversa({
        textos: ["Isso acontece há 4 anos.", "Quando tinha 3 anos era diferente."],
      }),
    ).toBeNull();
  });

  it("reconhece o nome mesmo com acento ou maiúscula", () => {
    expect(
      idadeDeclaradaNaConversa({
        nome: "João",
        textos: ["O JOÃO tem 7 anos."],
      }),
    ).toBe(7);
  });

  it("não aplica a idade de outra criança ao membro em foco", () => {
    expect(
      idadeDeclaradaNaConversa({
        nome: "Mario",
        textos: ["A Manu tem 4 anos."],
      }),
    ).toBeNull();
  });

  it("a última afirmação da conversa vence", () => {
    expect(
      idadeDeclaradaNaConversa({
        nome: "Manu",
        textos: ["A Manu tem 6 anos.", "Na verdade a Manu tem 4 anos."],
      }),
    ).toBe(4);
  });

  it("a nota de divergência manda orientar agora e não bloquear", () => {
    const nota = notaIdadeDaConversa({
      nome: "Mario",
      idadeEfetiva: 5,
      idadePerfil: 18,
    });
    expect(nota).toContain("Use 5 anos AGORA");
    expect(nota).toContain("Não recuse, não adie e não bloqueie");
    expect(nota).toContain("idade cadastrada (18 anos)");
    expect(
      notaIdadeDaConversa({ nome: "Mario", idadeEfetiva: 5, idadePerfil: 5 }),
    ).toBeNull();
  });
});
