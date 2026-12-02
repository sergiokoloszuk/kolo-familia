import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const PAGINA = readFileSync(
  resolve(process.cwd(), "src/app/admin/demonstracao/page.tsx"),
  "utf8",
);

describe("admin da demonstração", () => {
  it("lista somente celulares que confirmaram o código", () => {
    expect(PAGINA).toContain('from("demonstracoes_ayla")');
    expect(PAGINA).toContain('.not("verificado_em", "is", null)');
    expect(PAGINA).toContain("Celulares que já usaram a Demo");
  });

  it("explica que a chave normalizada impede outra tentativa", () => {
    expect(PAGINA).toContain("não liberam uma segunda tentativa");
  });
});
