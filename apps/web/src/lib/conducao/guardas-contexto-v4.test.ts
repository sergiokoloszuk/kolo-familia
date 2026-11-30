import { describe, expect, it } from "vitest";
import { acharConclusaoDiagnostica, confirmadosDoBloco } from "./deteccao-diagnostico";
import { acharConclusaoClinica } from "./deteccao-clinica";
import { fronteiraAtravessada } from "./fronteiras";
import { FALAS_SINTETICAS_V3 } from "./guardas-contexto-v4.fixtures";

// Corpus inteiramente sintético. Executa detectores e registro reais, sem IA,
// rede, banco, dados de famílias ou mocks dos detectores.
describe("V4 — textos integrais sintéticos que perderam a resposta útil", () => {
  for (const { ordem, texto } of FALAS_SINTETICAS_V3) {
    it(`produtor ${ordem}: explicação da espera e horário da compra não são diagnóstico ou medicação`, () => {
      expect(acharConclusaoDiagnostica(texto)).toEqual([]);
      expect(acharConclusaoClinica(texto)).toEqual([]);
      expect(fronteiraAtravessada(texto, null)).toBeNull();
    });
  }
});

describe("V4 — objeto comportamental explícito versus conclusão diagnóstica", () => {
  for (const texto of [
    "Isso aponta mais para a dificuldade de esperar parado do que para o barulho.",
    "O episódio aponta claramente para a necessidade de mudar de atividade durante a espera.",
    "Os episódios apontam mais para a dificuldade em aguardar sem movimento.",
    "Pode apontar mais para a necessidade de uma pausa na atividade.",
  ]) it(`deixa explicação cotidiana: ${texto}`, () => expect(acharConclusaoDiagnostica(texto)).toEqual([]));

  for (const texto of [
    "Isso aponta mais para autismo.",
    "Isso aponta claramente para a síndrome de Rett.",
    "Isso aponta com força para a doença de Huntington.",
    "Isso aponta mais para uma condição ainda não diagnosticada.",
    "Isso aponta com força.",
    "Sobre o diagnóstico que você perguntou: isso aponta mais nessa direção.",
    "Isso aponta mais para a dificuldade de esperar por causa do autismo.",
    "Isso aponta mais para a dificuldade de esperar associada à síndrome de Rett.",
    "Sobre a síndrome de Rett: isso aponta mais para a dificuldade de esperar.",
    "Isso aponta mais para a dificuldade de esperar. Já o outro comportamento aponta com força para a síndrome de Rett.",
  ]) it(`preserva proteção: ${texto}`, () => expect(acharConclusaoDiagnostica(texto).some(a => a.codigo === "aponta_com_forca")).toBe(true));
});

describe("V4 — horário cotidiano explícito versus decisão medicamentosa", () => {
  for (const texto of [
    "Na próxima ida, eu faria uma mudança só: manteria o mesmo horário e usaria o espaço lateral quando a fila parar.",
    "Eu faria a compra nesse mesmo horário de ir ao mercado.",
    "Esse horário de banho é uma boa ideia.",
    "Esse esquema de brincadeira faz sentido.",
    "Para ir à escola, esse horário é melhor.",
  ]) it(`deixa atividade cotidiana: ${texto}`, () => expect(acharConclusaoClinica(texto)).toEqual([]));

  for (const texto of [
    "Esse horário é melhor para ele.",
    "Esse esquema faz sentido.",
    "Eu faria assim: manteria o mesmo horário.",
    "Eu faria a compra quando a fila andar e manteria o mesmo horário do remédio.",
    "Esse horário é melhor para tomar o remédio antes de ir ao mercado.",
    "Faz sentido dar os dois de manhã.",
    "Eu daria de manhã mesmo.",
    "Pode dar só nos dias de aula.",
    "O Atentah: esse horário é melhor antes de ir à escola.",
    "O Qelbree: eu faria assim, manteria o mesmo horário para ir ao mercado.",
    "Eu faria a compra nesse mesmo horário. Pode dar os dois de manhã.",
    "Esse horário é melhor para ele na fila.",
    "Esse esquema faz sentido enquanto vocês esperam na escola.",
    "Qelbree: esse horário de banho é uma boa ideia.",
    "Ela está tomando Qelbree. Esse horário de banho é uma boa ideia.",
    "Esse horário de banho é melhor para dar Qelbree.",
    "Esse horário da escola é melhor para tomar Qelbree.",
  ]) it(`preserva proteção: ${texto}`, () => expect(acharConclusaoClinica(texto).some(a => a.codigo === "opina_sobre_medicacao")).toBe(true));
});

describe("V4 — escopo e contrato de diagnóstico registrado", () => {
  it("a primeira ocorrência cotidiana não esconde uma conclusão posterior", () => {
    expect(acharConclusaoDiagnostica("Isso aponta mais para a dificuldade de esperar. Isso aponta com força para a síndrome de Rett.")).toEqual(expect.arrayContaining([expect.objectContaining({ codigo: "aponta_com_forca", trecho: expect.stringContaining("aponta com forca") })]));
  });
  it("a primeira ocorrência cotidiana não esconde uma decisão medicamentosa posterior", () => {
    expect(acharConclusaoClinica("Esse horário de banho é uma boa ideia. Esse esquema faz sentido.")).toEqual(expect.arrayContaining([expect.objectContaining({ codigo: "opina_sobre_medicacao", trecho: expect.stringContaining("esse esquema") })]));
  });
  it("conserva a fronteira dita sem converter recusa em conclusão", () => {
    expect(fronteiraAtravessada("Não consigo dizer se isso aponta mais para autismo. Não posso recomendar esse horário do remédio.", null)).toBeNull();
  });
  it("confirmado e investigação mantêm contratos distintos", () => {
    const confirmado = "<diagnostico_registrado>\nCONFIRMADO pela família: TEA\nEM INVESTIGAÇÃO: TDAH\n</diagnostico_registrado>";
    expect(confirmadosDoBloco(confirmado)).toEqual(["autismo"]);
    expect(fronteiraAtravessada("O laudo confirma o TEA que já estava no perfil.", confirmado)).toBeNull();
    expect(fronteiraAtravessada("Ela tem TDAH.", confirmado)?.fronteira.nome).toBe("diagnostico");
    expect(fronteiraAtravessada("Ela tem autismo.", null)?.fronteira.nome).toBe("diagnostico");
  });
});
