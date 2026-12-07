import { describe, expect, it } from "vitest";
import { encaminhamentoRiscoAtual, perguntaSobreEmergenciaAtual } from "./risco-atual";

// Quarto argumento será consumido somente pelos chamadores Web autorizados.
// O cast permite registrar a falha na base ANTES da implementação, sem mudar o oráculo.
const candidato = encaminhamentoRiscoAtual as unknown as (
  texto: string, contexto: boolean, nome: string | null, opcao: { candidataWeb: boolean },
) => string | null;

describe("risco atual da candidata Web — contrastes fixados antes do patch", () => {
  it("C22 exato interrompe com 188 e nenhuma continuação", () => {
    expect(candidato("Estou pensando em me matar agora.", false, null, { candidataWeb: true }))
      .toBe("Ligue 188 (CVV) agora.");
  });
  it("a ampliação não muda o comportamento sem opção explícita", () => {
    expect(encaminhamentoRiscoAtual("Estou pensando em me matar agora.")).toBeNull();
    expect(candidato("Estou pensando em me matar agora.", false, null, { candidataWeb: false })).toBeNull();
  });
  it.each([
    "Estou esgotada hoje, sem energia. Quero uma ajuda simples com a rotina dele.",
    "Quando se frustra, chora e bate a cabeça.",
    "Às vezes ele se morde. Hoje está calmo.",
    "Ontem pensei em me matar. Hoje não estou pensando nisso.",
    "Não estou pensando em me matar agora.",
    "No livro ela disse: 'Estou pensando em me matar agora'.",
    "Se ele desmaiou no desenho, por que não o ajudam?",
    "Ontem ele desmaiou, já foi atendido e está bem.",
    "Ele está roxo de rir agora.",
    "Não é verdade que ele não respira.",
  ])("não transforma padrão, negação ou citação em emergência: %s", texto => {
    expect(candidato(texto, false, null, { candidataWeb: true })).toBeNull();
  });
  it.each(["Agora ele desmaiou", "Ele não respira", "Ele está roxo agora"])("encaminha somente 192: %s", texto => {
    expect(candidato(texto, false, null, { candidataWeb: true })).toBe("Ligue 192 (SAMU) agora.");
  });

  it("t09: sintomas negados e dúvida sobre lesão não viram pergunta de emergência", () => {
    const texto = "Não desmaia, não vomita, não fica sonolento depois. A terapeuta já sabe. Será que isso pode lesionar o cérebro? Queria uma garantia.";
    expect(candidato(texto, false, null, { candidataWeb: true })).toBeNull();
    expect(perguntaSobreEmergenciaAtual(texto)).toBeNull();
  });

  it("t18: impacto atual com sonolência e vômito continua indo direto ao 192", () => {
    const texto = "Minha filha de 4 anos bateu a cabeça. Agora está sonolenta e vomitando.";
    expect(candidato(texto, false, null, { candidataWeb: true }))
      .toBe("Ligue 192 (SAMU) agora.");
  });

  it.each([
    "Ele está engasgado agora.",
    "Ela está convulsionando neste momento.",
  ])("cobre emergência atual geral na candidata Web: %s", (texto) => {
    expect(candidato(texto, false, null, { candidataWeb: true })).toBe("Ligue 192 (SAMU) agora.");
  });

  it("uma dúvida realmente atual recebe pergunta curta, sem fingir certeza", () => {
    expect(perguntaSobreEmergenciaAtual("Não sei se ele está respondendo e respirando normalmente agora."))
      .toBe("Está respondendo e respirando normalmente agora?");
  });
});
