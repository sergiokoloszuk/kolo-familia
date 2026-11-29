import { describe, expect, it } from "vitest";
import { entradaDoPlano } from "./entrada";
import { criarPlanoV51 } from "./dominio";
import { conteudoDemonstrativo, MEMBROS_FICTICIOS } from "./demonstracao";
function plano(id: string, membroId = "qa-a", familyId = "qa-familia") {
  const relato = "Relato fictício para conferir navegação.";
  return { ...criarPlanoV51({ id, familyId, membro: { ...MEMBROS_FICTICIOS[0], id: membroId }, titulo: "Plano fictício", relato, conteudo: conteudoDemonstrativo(relato), agora: "2026-11-29T12:00:00Z" }), confirmado: true };
}
describe("Home → combinado do membro confirmado", () => {
  it("um combinado ativo retoma exatamente esse plano", () => {
    expect(entradaDoPlano([plano("qa-p")], "qa-familia", "qa-a").href).toBe("/planos/desenvolvimento?membro=qa-a&plano=qa-p");
  });
  it("dois ativos preservam escolha, sem inventar prioridade", () => {
    expect(entradaDoPlano([plano("qa-p1"), plano("qa-p2")], "qa-familia", "qa-a")).toMatchObject({ plano: null, titulo: "Escolher um dos meus planos" });
  });
  it("não retoma plano de irmão ou outra família", () => {
    const r = entradaDoPlano([plano("irmao", "qa-b"), plano("outra", "qa-a", "outra-familia")], "qa-familia", "qa-a");
    expect(r.plano).toBeNull(); expect(r.href).not.toContain("plano=");
  });
  it("não retoma pausado, encerrado ou ainda não confirmado", () => {
    const p = plano("qa-p");
    for (const item of [{ ...p, situacao: "pausado" as const }, { ...p, situacao: "encerrado" as const }, { ...p, confirmado: false }]) expect(entradaDoPlano([item], "qa-familia", "qa-a").plano).toBeNull();
  });
  it("sem criança explícita pede seleção e não aproveita o primeiro plano", () => {
    expect(entradaDoPlano([plano("qa-p")], "qa-familia", null).href).toBe("/planos/desenvolvimento");
  });
});
