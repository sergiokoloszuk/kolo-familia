import { describe, expect, it } from "vitest";
import { classificarUso, completarAtividadesMes, deltaValidacao } from "./uso-custos-admin";
const c = { id: "ficticio", family_account_id: null, feature: "conversa_web", provider: "openai", created_at: "2026-11-29T10:00:00Z", input_tokens: 3, output_tokens: 4, custo_usd: 0.01, ambiente: null, origem: null, canal: null };
describe("Custos no Preview", () => {
  it("não reclassifica origem explícita de produção pelo ambiente da tela", () => {
    expect(classificarUso({ ...c, ambiente: "production", origem: "real" }, true).fonte).toBe("Uso real identificado · Web");
  });
  it("mostra o canal da feature sem chamar a chamada de teste só porque a tela é Preview", () => {
    expect(classificarUso(c, true).fonte).toBe("Web");
    expect(classificarUso({ ...c, feature: "recurso_sem_canal" }, true).fonte).toBe("Origem sem confirmação");
  });
  it("mantém todas as atividades visíveis sem inventar chamadas", () => {
    const linhas = completarAtividadesMes([], "2026-11");
    for (const recurso of ["Lúdico · Meditação", "Lúdico · Histórias", "Lúdico · Desenhos", "Lúdico · Avatar", "Ayla · WhatsApp", "Ayla · demo", "Ayla · simulador"])
      expect(linhas.find(l => l.recurso === recurso)).toMatchObject({ chamadas: 0, fonte: "Sem chamadas registradas" });
    expect(linhas.reduce((s, l) => s + l.usd, 0)).toBe(0);
  });
  it("preserva grupos e totais reais ao completar atividades", () => {
    const linha = { periodo: "2026-11", recurso: "Ayla · Web", fonte: "Origem sem confirmação", chamadas: 1, entrada: 3, saida: 4, usd: 0.01 };
    const linhas = completarAtividadesMes([linha], "2026-11");
    expect(linhas.filter(l => l.recurso === "Ayla · Web")).toEqual([linha]);
    expect(linhas.reduce((s, l) => s + l.chamadas, 0)).toBe(1);
  });
  it("snapshot zerado não comprova equivalência nem produz divisão por zero", () => {
    expect(deltaValidacao(1, 0)).toBeNull();
    expect(deltaValidacao(0, 0)).toBeNull();
    expect(deltaValidacao(1.1, 1)).toBeCloseTo(10);
  });
});
