import { describe, expect, it } from "vitest";
import { rotuloCargo } from "./cargo-admin";

describe("rótulo único do cargo", () => {
  it("traduz o valor gravado e não troca Suporte por Geral", () => {
    expect(rotuloCargo("admin_suporte")).toBe("Suporte");
    expect(rotuloCargo("admin_geral")).toBe("Geral");
    expect(rotuloCargo("admin_conteudo")).toBe("Conteúdo");
    expect(rotuloCargo("admin_suporte")).not.toBe("Geral");
    expect(rotuloCargo("cargo_novo")).toBe("cargo_novo");
  });
});
