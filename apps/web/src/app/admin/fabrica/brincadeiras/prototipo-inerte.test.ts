import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const pagina = readFileSync(new URL("./page.tsx", import.meta.url), "utf8");
const catalogo = readFileSync(
  new URL("../../../../lib/brincadeiras/catalogo-demo.ts", import.meta.url),
  "utf8",
);

describe("protótipo inerte do catálogo no Admin", () => {
  it("permanece protegido pelo acesso administrativo", () => {
    expect(pagina).toContain("requireAdmin()");
  });

  it("explica que não está conectado à Ayla nem às famílias", () => {
    expect(pagina).toContain("Nada foi salvo no");
    expect(pagina).toContain("conectado à Ayla");
    expect(pagina).toContain("significa disponível para famílias");
  });

  it("não contém escrita, publicação, storage, modelo ou envio", () => {
    const fonte = `${pagina}\n${catalogo}`;
    for (const proibido of [
      ".insert(",
      ".update(",
      ".upsert(",
      ".delete(",
      "openai",
      "anthropic",
      "whatsapp",
      ".storage",
    ]) {
      expect(fonte.toLowerCase()).not.toContain(proibido);
    }
  });
});
