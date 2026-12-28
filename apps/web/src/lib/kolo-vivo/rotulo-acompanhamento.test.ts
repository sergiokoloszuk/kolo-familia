import { describe, expect, it } from "vitest";
import { rotuloAcompanhamento } from "./rotulo-acompanhamento";

describe("rotuloAcompanhamento", () => {
  it("respeita o gênero registrado e usa forma neutra quando falta o dado", () => {
    expect(rotuloAcompanhamento("masculino", 12)).toBe("Acompanhado há 12 dias");
    expect(rotuloAcompanhamento("feminino", 1)).toBe("Acompanhada há 1 dia");
    expect(rotuloAcompanhamento(null, 3)).toBe("Em acompanhamento há 3 dias");
    expect(rotuloAcompanhamento("neutro", 3)).toBe("Em acompanhamento há 3 dias");
  });
});
