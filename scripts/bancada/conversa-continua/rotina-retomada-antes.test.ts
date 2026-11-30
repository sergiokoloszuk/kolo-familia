import { beforeEach, describe, expect, it, vi } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
const link = vi.hoisted(() => vi.fn());
vi.mock("@/lib/ayla/ponte", () => ({ gerarMagicLink: link }));
import { listarRotinasDaCrianca, trazerRotinaExistente } from "@/lib/ayla/rotina-guiada";

let db: BancoMemoria;
const params = { familyId: "familia-a", membroId: "lia", nome: "Lia", texto: "Traz a rotina do banho" };
beforeEach(() => {
  link.mockReset().mockResolvedValue("https://example.invalid/acesso-sintetico");
  db = new BancoMemoria();
  db.semear("rotinas", [
    { id: "banho-lia", family_account_id: "familia-a", membro_atipico_id: "lia", nome: "Banho de Lia", cards_status: "aguardando", created_at: "2026-10-01T10:00:00Z" },
    { id: "banho-gabriel", family_account_id: "familia-a", membro_atipico_id: "gabriel", nome: "Banho de Gabriel", cards_status: "pronto", created_at: "2026-10-01T11:00:00Z" },
    { id: "banho-externo", family_account_id: "familia-b", membro_atipico_id: "lia-externa", nome: "Banho externo", cards_status: "pronto", created_at: "2026-10-01T12:00:00Z" },
  ]);
  db.semear("rotina_tarefas", [
    { id: "t2", rotina_id: "banho-lia", texto: "Toalha", ordem: 1 },
    { id: "t1", rotina_id: "banho-lia", texto: "Lavar", ordem: 0 },
    { id: "t3", rotina_id: "banho-gabriel", texto: "Etapa do irmão", ordem: 0 },
    { id: "t4", rotina_id: "banho-externo", texto: "Etapa externa", ordem: 0 },
  ]);
});
const abrir = () => trazerRotinaExistente(db.cliente() as never, params);
describe("Retomada ANTES: comportamento em memória, não navegador nem RLS", () => {
  it("lista apenas o membro solicitado da família", async () => {
    const r = await listarRotinasDaCrianca(db.cliente() as never, params);
    expect(r).toContain("Banho de Lia");
    expect(r).not.toMatch(/Gabriel|externo/);
    expect(link).not.toHaveBeenCalled();
  });
  it("abre duas vezes o mesmo ID, preserva ordem e não duplica nem altera tarefas", async () => {
    const antes = JSON.stringify([db.linhas("rotinas"), db.linhas("rotina_tarefas")]);
    for (let i = 0; i < 2; i++) {
      const r = await abrir();
      expect(r).toContain("1. Lavar\n2. Toalha");
      expect(r).not.toMatch(/irmão|externa|cartões estão prontos/);
      expect(r).toContain("revisar ou continuar");
    }
    expect(link).toHaveBeenCalledTimes(2);
    expect(link.mock.calls.every(([, p]) => p.familyId === "familia-a" && p.next === "/ludico/rotinas/banho-lia")).toBe(true);
    expect(JSON.stringify([db.linhas("rotinas"), db.linhas("rotina_tarefas")])).toBe(antes);
  });
  it("falha de link não vira entrega com URL inventada", async () => {
    link.mockResolvedValue(null);
    expect(await abrir()).toBeNull();
  });
  it("títulos igualmente aderentes pedem escolha, sem link arbitrário", async () => {
    db.semear("rotinas", [{ id: "banho-lia-2", family_account_id: "familia-a", membro_atipico_id: "lia", nome: "Banho da noite", cards_status: "aguardando", created_at: "2026-10-02T10:00:00Z" }]);
    expect(await abrir()).toContain("Qual delas");
    expect(link).not.toHaveBeenCalled();
  });
  it("baseline: status pronto basta para afirmar cartões prontos, sem conferir imagem", async () => {
    db.linhas("rotinas")[0].cards_status = "pronto";
    expect(db.linhas("rotina_tarefas").some(t => t.imagem_url)).toBe(false);
    expect(await abrir()).toContain("Os cartões estão prontos aqui:");
    // Reproduzir o risco não o aprova. Prova integrada deve conferir o artefato.
  });
});
