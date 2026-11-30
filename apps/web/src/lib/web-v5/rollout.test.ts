import { describe, expect, it } from "vitest";
import { webV5InternaPermitida } from "./rollout";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";

describe("Web V5 interna: exposição progressiva sem liberar famílias comuns", () => {
  it.each([undefined, "", "off", "on", "todas", "true", "1", "Admin", "erro"])("%s não libera por acidente", alvo => {
    expect(webV5InternaPermitida({ alvo, familyId: A, isStaff: true })).toBe(false);
  });
  it("admin libera somente staff explicitamente ativo", () => {
    expect(webV5InternaPermitida({ alvo: "admin", familyId: A, isStaff: true })).toBe(true);
    expect(webV5InternaPermitida({ alvo: "admin", familyId: A, isStaff: false })).toBe(false);
  });
  it("família comum na lista não ganha acesso à experiência interna", () => {
    expect(webV5InternaPermitida({ alvo: "teste", familias: A, familyId: A, isStaff: false })).toBe(false);
  });
  it("lista vazia não vira todas", () => {
    expect(webV5InternaPermitida({ alvo: "teste", familias: " , ", familyId: A, isStaff: true })).toBe(false);
  });
  it("lista distingue duas famílias e exige identidade", () => {
    expect(webV5InternaPermitida({ alvo: "teste", familias: A, familyId: A, isStaff: true })).toBe(true);
    expect(webV5InternaPermitida({ alvo: "teste", familias: A, familyId: B, isStaff: true })).toBe(false);
    expect(webV5InternaPermitida({ alvo: "admin", familyId: null, isStaff: true })).toBe(false);
  });
});
