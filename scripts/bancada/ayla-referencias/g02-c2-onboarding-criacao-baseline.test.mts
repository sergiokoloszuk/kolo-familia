import { describe, it, expect, vi } from "vitest";
import { writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { BancoMemoria } from "../../../apps/web/src/lib/ayla/__harness/banco-memoria";
vi.mock("@/lib/whatsapp/porta", () => ({ numeroDeOutraConta: async () => { throw new Error("Fora do escopo"); } }));
vi.mock("@/lib/familia/limite-criancas", () => ({ checarLimiteDeCriancas: async () => ({ ok: true }) }));
const { cpMembro } = await import("../../../apps/web/src/lib/onboarding/salvar-conversacional");
describe("Antes da criação concorrente do checkpoint", () => {
  it("duas chamadas sobre família vazia criam dois IDs, sem alvo idempotente atômico", async () => {
    const path = fileURLToPath(new URL("../../../outputs/g02-c2-20261123/baseline-onboarding-criacao.json", import.meta.url));
    if (existsSync(path)) throw new Error("Antes de criação congelado");
    const db = new BancoMemoria().semear("family_accounts", [{ id: "ficticia", onboarding_step: 1 }]);
    const m = { nome: "Mila", genero: "feminino" as const, nascimento: "10/06/2022", laudo: ["TEA"], investigacao: [], interesses: ["trens"] };
    const resultado = await Promise.all([cpMembro(db.cliente(), "ficticia", m, []), cpMembro(db.cliente(), "ficticia", m, [])]);
    expect(resultado).toEqual([{ ok: true }, { ok: true }]); expect(db.linhas("membros_atipicos")).toHaveLength(2);
    writeFileSync(path, JSON.stringify({ tipo: "Antes; cpMembro real; banco em memória; limite controlado como aprovado nas duas leituras concorrentes; sem rede/env/produção", resultado, membros: db.linhas("membros_atipicos"), limite: "Não mede frequência/limite comercial real. Mostra que criação não tem recibo/idempotência atômica; check de limite não é uma reserva." }, null, 2));
  });
});
