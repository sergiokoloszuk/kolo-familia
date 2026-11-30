import { describe, it, expect, vi } from "vitest";
import { agruparCustos, avaliarOrcamento, classificarUso, diaBrasilia, gravarOrcamento, lerChamadas, normalizarChamada, ORCAMENTO_QA, primeiroDiaMesBR } from "./uso-custos-admin";
import { retornoWeb } from "./uso-comportamento-admin";
import type { SupabaseClient } from "@supabase/supabase-js";

const amostra = { id: "qa", family_account_id: null, feature:"rotina_card", provider:"openai", created_at:"2026-12-01T03:00:00Z", input_tokens:3, output_tokens:5, custo_usd:0.008, ambiente:null, origem:null, canal:null };
function paginado(paginas: unknown[][], falha = -1) {
  const q = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), not: vi.fn().mockReturnThis(), gte: vi.fn().mockReturnThis(), lte: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(), range: vi.fn((i:number) => Promise.resolve({data:paginas[i / 500], error: i === falha ? {} : null})) };
  return { db: { from: () => q } as unknown as SupabaseClient, q };
}
describe("Uso, custos e recorrência", () => {
  it.each([["avatar_geracao","Lúdico · Avatar"],["rotina_card","Lúdico · Rotina"],["meditacao_roteiro","Lúdico · Meditação"],["historias_roteiro","Lúdico · Histórias"],["plano_v51_conversa","Plano V5.1"],["demo_simulador","Ayla · demo"],["conversa_web","Ayla · Web"],["ayla_experimental","Ayla · WhatsApp"]])("classifica %s", (feature, recurso) => {
    expect(classificarUso({...amostra,feature},false).recurso).toBe(recurso);
  });
  it("separa simulador, teste, marca explícita e legado sem origem", () => {
    expect(classificarUso({...amostra,feature:"demo_simulador"},true).fonte).toBe("Simulador");
    // A origem pertence à chamada, não ao ambiente que abriu este painel.
    expect(classificarUso({...amostra,ambiente:"preview"},true).fonte).toBe("Teste · Lúdico");
    expect(classificarUso(amostra,false).fonte).toBe("Lúdico");
    expect(classificarUso({...amostra,feature:"coisa_desconhecida"},false).fonte).toBe("Origem sem confirmação");
    expect(classificarUso({...amostra,ambiente:"production",origem:"landing"},false).fonte).toBe("Uso real identificado · Lúdico");
  });
  it("soma mês e dia com corte em Brasília e sem somar janelas entre si", () => {
    expect(diaBrasilia(new Date("2026-12-01T01:00:00Z"))).toBe("2026-11-30");
    expect(primeiroDiaMesBR(new Date("2026-12-01T01:00:00Z")).toISOString()).toBe("2026-11-01T03:00:00.000Z");
    const linhas = agruparCustos([amostra,amostra,{...amostra,created_at:"2026-12-01T02:00:00Z"}],"2026-12",true);
    expect(linhas).toHaveLength(2);
    for(const l of linhas) expect(l).toMatchObject({ chamadas:2,entrada:6,saida:10,usd:0.016 });
  });
  it("pagina até o fim e rejeita uma soma parcial quando há erro",async () => {
    const rows = Array.from({length:500},()=>amostra);
    const args = [new Date("2026-11-01"),new Date("2026-12-02")] as const;
    expect((await lerChamadas(paginado([rows,[amostra]]).db,...args))).toHaveLength(501);
    await expect(lerChamadas(paginado([rows,[]],500).db,...args)).rejects.toThrow();
  });
  it("lê o canal dentro de meta e alerta aos 80% de um orçamento fictício", async () => {
    expect(normalizarChamada({ ...amostra, meta: { canal: "web", origem: "conversa_web" } }).canal).toBe("web");
    expect(classificarUso(normalizarChamada({ ...amostra, meta: { canal: "web" } }), false).fonte).toBe("Web");
    expect(avaliarOrcamento(0.8, ORCAMENTO_QA.valorUsd)).toMatchObject({ configurado: true, alerta: true });
    expect(avaliarOrcamento(0.79, 1).alerta).toBe(false);
    expect(avaliarOrcamento(5, 0)).toEqual({ configurado: false, percentual: null, alerta: false });
    const ok = await gravarOrcamento({ from: () => ({ upsert: async () => ({ error: null }) }) } as never, { provider: "openai", mes: "2026-11-01", valor_usd: 1 });
    expect(ok).toEqual({ ok: true });
    const ruim = await gravarOrcamento({ from: () => ({ upsert: async () => ({ error: { message: "falhou" } }) }) } as never, { provider: "openai", mes: "2026-11-01", valor_usd: 1 });
    expect(ruim).toEqual({ ok: false, erro: "falhou" });
  });
  it("retorno exige outra data de Brasília na mesma conta", async () => {
    const db = paginado([[{family_account_id:"a",created_at:"2026-12-01T23:59:00Z"},{family_account_id:"a",created_at:"2026-12-02T01:00:00Z"},{family_account_id:"b",created_at:"2026-12-02T04:00:00Z"},{family_account_id:"a",created_at:"2026-12-02T05:00:00Z"}]]).db;
    expect(await retornoWeb(db,"2026-12-01","2026-12-03")).toEqual({visitaram:2,voltaram:1});
  });
});
