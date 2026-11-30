import { describe, it, expect } from "vitest";
import { classificarInteresses } from "./memoria-temporal";
const agora = new Date("2026-11-23T12:00:00Z");
const data = "2026-11-23T10:00:00Z";
describe("recência não comprova autoria, alvo ou preferência", () => {
  it("datas gerais não confirmam cada item legado", () => {
    expect(classificarInteresses({ interesses: ["trens"], membroId: "mila", mencoes: [], perfilCriadoEm: data, preferenciasAtualizadasEm: data, agora }).recentes).toEqual([]);
  });
  it.each([
    ["Ela gosta de trens", null, data],
    ["Eu gosto de trens", "mila", data],
    ["A Ayla disse que ela gosta de trens", "mila", data],
    ["Ela gosta de trens", "mila", "2026-11-24T10:00:00Z"],
    ["Quero uma história com trens", "mila", data],
  ])("não promove a atual sem suporte: %s / %s / %s", (texto, membro_atipico_id, created_at) => {
    expect(classificarInteresses({ interesses: ["trens"], membroId: "mila", mencoes: [{ texto, membro_atipico_id, created_at }], agora }).recentes).toEqual([]);
  });
  it("mantém relato explícito associado ao membro", () => {
    expect(classificarInteresses({ interesses: ["trens"], membroId: "mila", mencoes: [{ texto: "Ela gosta de trens", membro_atipico_id: "mila", created_at: data }], agora }).recentes).toEqual(["trens"]);
  });
});
