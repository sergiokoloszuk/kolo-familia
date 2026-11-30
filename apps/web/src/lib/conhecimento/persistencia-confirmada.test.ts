import { describe, it, expect, vi } from "vitest";
import { montarMundo } from "@/lib/ayla/__harness/cenario";
import { aplicarItensNoMembro } from "@/lib/kolo-vivo/incorporar";
import { motivoParaNaoIncorporar } from "./fato";
import { perfilConsultavelDaLinha } from "@/lib/kolo-vivo/consultar";
import { escolherLacunaDecisiva } from "@/lib/ayla/lacuna-decisiva";

const modelo = { item: {} as Record<string, unknown> };
vi.mock("@/lib/ia/anthropic", () => ({
  MODELS: { principal: "fake" },
  getAnthropicClient: () => ({ messages: { stream: () => ({ finalMessage: async () => ({
    content: [{ type: "text", text: JSON.stringify({ kolo_vivo: [modelo.item], conquista: null, desafio: null }) }],
    usage: { input_tokens: 1, output_tokens: 1 },
  }) }) } }),
}));
vi.mock("@/lib/billing/logar", () => ({ logarUsoApi: async () => {} }));
const { extrairAtualizacoes } = await import("./extrair");

describe("PEND-209 — extração real + guarda + escrita em memória", () => {
  it.each([
    ["padrao_confirmado", false, "Há meses ela cobre os ouvidos sempre que o liquidificador liga", true],
    ["episodio", false, "Hoje ela cobriu os ouvidos uma vez", false],
    ["hipotese", false, "Talvez o barulho incomode", false],
    ["padrao_confirmado", true, "Há meses ela cobre os ouvidos", false],
    [undefined, false, "Ela cobre os ouvidos", false],
  ])("natureza=%s, inferido=%s, entrada=%s, persistir=%s", async (natureza, inferido, entrada, salva) => {
    const mundo = montarMundo({ criancas: [{ nome: "Lia", nascimento: "2018-01-01" }] });
    modelo.item = { camada: "camada1", campo: "sensorial", subcampo: "sons", texto: entrada,
      operacao: "adicionar", citacao: entrada, inferido, natureza };
    const proposta = await extrairAtualizacoes({ transcript: entrada as string, entradaNormalizada: entrada as string,
      koloVivoResumo: "", membro: { nome: "Lia", idade: 8, perfil: "TEA" }, via: "whatsapp_texto", modo: "estrito" });
    const n = await aplicarItensNoMembro(mundo.db.cliente(), mundo.familyId, mundo.membros.Lia, proposta.koloVivo);
    expect(n).toBe(salva ? 1 : 0);
    expect(mundo.db.linhas("perfil_vivo_membro")).toHaveLength(salva ? 1 : 0);
    if (salva) {
      expect(JSON.stringify(mundo.db.linhas("perfil_vivo_membro"))).toContain(entrada);
      // Repetir a mesma confirmação não duplica o fato nem a linha.
      await aplicarItensNoMembro(mundo.db.cliente(), mundo.familyId, mundo.membros.Lia, proposta.koloVivo);
      expect(mundo.db.linhas("perfil_vivo_membro")).toHaveLength(1);
      const perfil = perfilConsultavelDaLinha(mundo.db.linhas("perfil_vivo_membro")[0], mundo.membros.Lia);
      expect(perfil.valorDe("sensorial", "sons")).toContain(entrada);
      expect(escolherLacunaDecisiva({ perfil, temas: ["sensorial"] }).candidatasChaves)
        .not.toContain("sensorial.sons");
    } else expect(proposta.rejeitados.length).toBeGreaterThan(0);
  });

  it("confirmação exige citação presente na fala atual; conselho no histórico não basta", () => {
    expect(motivoParaNaoIncorporar({ natureza: "padrao_confirmado", entrada: "Sim" })).toBe("citacao_ausente");
    expect(motivoParaNaoIncorporar({ natureza: "padrao_confirmado", entrada: "Sim",
      citacao: "sons incomodam" })).toBe("citacao_nao_comprovada");
  });

  it("falha de escrita não devolve contagem de sucesso", async () => {
    const cliente = { from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }),
      upsert: async () => ({ error: { message: "falha simulada" } }),
    }) };
    await expect(aplicarItensNoMembro(cliente as never, "f", "m", [{ camada: "camada1",
      campo: "sensorial", subcampo: "sons", texto: "cobre os ouvidos", operacao: "adicionar" }]))
      .rejects.toThrow("falha simulada");
  });

  it("falha ao ler não trata Perfil existente como vazio nem tenta sobrescrevê-lo", async () => {
    let upsertChamado = false;
    const cliente = { from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({
        data: null, error: { message: "leitura recusada" },
      }) }) }),
      upsert: async () => { upsertChamado = true; return { error: null }; },
    }) };
    await expect(aplicarItensNoMembro(cliente as never, "f", "m", [{ camada: "camada1",
      campo: "sensorial", subcampo: "sons", texto: "cobre os ouvidos", operacao: "adicionar" }]))
      .rejects.toThrow("leitura recusada");
    expect(upsertChamado).toBe(false);
  });
});
