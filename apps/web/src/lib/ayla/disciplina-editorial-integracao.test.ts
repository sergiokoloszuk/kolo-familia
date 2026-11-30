import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const ler = (caminho: string) => readFileSync(caminho, "utf8");

describe("disciplina editorial nos canais vivos", () => {
  it("entra no caminho oficial do WhatsApp, inclusive sem a flag v2", () => {
    const fonte = ler("src/lib/ayla/experimental.ts");
    expect(fonte).toContain("DISCIPLINA_DE_EVIDENCIA_E_CONTINUIDADE");
    expect(fonte).toMatch(/FORMATO_WHATSAPP,\s*\n\s*DISCIPLINA_DE_EVIDENCIA_E_CONTINUIDADE/);
  });

  it("entra no system prompt da conversa Web", () => {
    const fonte = ler("src/lib/ia/prompt.ts");
    expect(fonte).toContain("DISCIPLINA_DE_EVIDENCIA_E_CONTINUIDADE");
    expect(fonte).toMatch(/\$\{DISCIPLINA_DE_EVIDENCIA_E_CONTINUIDADE\}/);
  });
});
