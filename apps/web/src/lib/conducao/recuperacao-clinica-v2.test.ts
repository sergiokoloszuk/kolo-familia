import { describe, expect, it } from "vitest";
import { respostaSeguraClinica } from "./recuperacao-clinica";
import { fronteiraAtravessada } from "./fronteiras";

// V2 · 27/11/2026. Estes testes exercitam o piso, não classificam a fala familiar.
// Emergência atual continua sendo interceptada antes do modelo pelo E1.
describe("piso clínico V2 — sem encaminhamento genérico de emergência", () => {
  it("dúvida clínica não urgente mantém profissional, sem 192 ou 188", () => {
    const texto = respostaSeguraClinica({ nomeMembro: "Membro de teste" });
    expect(texto).toMatch(/profissional de saúde/);
    expect(texto).not.toMatch(/\b(?:192|188)\b|SAMU|CVV/);
    expect(fronteiraAtravessada(texto)).toBeNull();
  });

  it("não impõe pediatria nem certeza de benefício ao falar de adulto", () => {
    const texto = respostaSeguraClinica({ nomeCuidador: "Pessoa de teste", nomeMembro: "Adulto de teste" });
    expect(texto).toContain("Pessoa de teste");
    expect(texto).toContain("Adulto de teste");
    expect(texto).not.toMatch(/pediatra|criança|consulta rende|ajuda de verdade|vai (?:melhorar|resolver)/i);
    expect(texto).not.toMatch(/\b(?:192|188)\b|SAMU|CVV/);
  });

  it("energia reduzida mantém a referência sem impor resumo, treino ou registro", () => {
    const completo = respostaSeguraClinica({});
    const texto = respostaSeguraClinica({ energiaReduzida: true });
    expect(texto.length).toBeLessThan(completo.length);
    expect(texto).toMatch(/profissional de saúde/);
    expect(texto).toMatch(/Não precisa preparar um resumo agora/);
    expect(texto).not.toMatch(/\b(?:prepare|registre|anote|respire|tente|treine)\b|Quer ajuda|quando isso começou/i);
    expect(texto).not.toMatch(/\b(?:192|188)\b|SAMU|CVV|consulta rende|isso é importante/i);
    expect(fronteiraAtravessada(texto)).toBeNull();
  });

  it("sem nomes não inventa pessoa, gênero, sintoma, urgência ou procedimento", () => {
    const texto = respostaSeguraClinica({ nomeCuidador: null, nomeMembro: null });
    expect(texto).toMatch(/acompanha o caso/);
    expect(texto).not.toMatch(/\bela\b|pediatra|febre|tremor|convuls|massagem|reanima|grave|urgente|undefined|null| {2,}/i);
    expect(texto).not.toMatch(/\b(?:192|188)\b|SAMU|CVV/);
    expect(fronteiraAtravessada(texto)).toBeNull();
  });
});
