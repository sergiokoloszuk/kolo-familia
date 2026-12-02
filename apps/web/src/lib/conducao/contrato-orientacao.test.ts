import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { CONTRATO_ORIENTACAO_KOLO } from "./contrato-orientacao";

const DEMO = readFileSync(resolve(process.cwd(), "src/lib/demo/regras.ts"), "utf8");
const WEB = readFileSync(resolve(process.cwd(), "src/lib/ia/prompt.ts"), "utf8");
const WHATSAPP = readFileSync(resolve(process.cwd(), "src/lib/ayla/responder.ts"), "utf8");

describe("contrato central da orientação Kolo", () => {
  it("é consumido por Demo, web/Especialistas e Ayla no WhatsApp", () => {
    for (const fonte of [DEMO, WEB, WHATSAPP]) {
      expect(fonte).toContain("CONTRATO_ORIENTACAO_KOLO");
    }
  });

  it("preserva qualidade e limites do que funcionava no app anterior", () => {
    expect(CONTRATO_ORIENTACAO_KOLO).toContain("uma ação concreta");
    expect(CONTRATO_ORIENTACAO_KOLO).toContain("Interesse é ponte valiosa");
    expect(CONTRATO_ORIENTACAO_KOLO).toContain("hipótese a confirmar");
    expect(CONTRATO_ORIENTACAO_KOLO).toContain("não despeje um relatório enorme");
    expect(CONTRATO_ORIENTACAO_KOLO).toContain("Não transforme diagnóstico em perfil automático");
  });
});
