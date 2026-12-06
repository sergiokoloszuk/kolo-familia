import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const PAGINA = readFileSync(
  resolve(process.cwd(), "src/app/admin/demonstracao/page.tsx"),
  "utf8",
);
const ACTION = readFileSync(
  resolve(process.cwd(), "src/app/admin/demonstracao/actions.ts"),
  "utf8",
);
const SIMULADOR = readFileSync(
  resolve(process.cwd(), "src/app/admin/demonstracao/simulador-demo.tsx"),
  "utf8",
);

describe("admin da demonstração", () => {
  it("conta somente usos que confirmaram o código, sem exibir PII", () => {
    expect(PAGINA).toContain('from("demonstracoes_ayla")');
    expect(PAGINA).toContain('.not("verificado_em", "is", null)');
    expect(PAGINA).toContain("Usos confirmados da Demo");
    expect(PAGINA).not.toContain("telefone_e164");
    expect(PAGINA).not.toContain("item.nome");
  });

  it("explica que a chave normalizada impede outra tentativa", () => {
    expect(PAGINA).toContain("não liberam uma segunda tentativa");
  });

  it("retira os usos internos de QA da lista, do funil e das conversões", () => {
    expect(PAGINA).toContain("item.is_qa");
    expect(PAGINA).toContain('metricasDemo(db, "nova", idsQa)');
    expect(PAGINA).toContain('metricasEncantamentoDemo(db, "nova", idsQa)');
    expect(PAGINA).toContain("Os usos internos de QA não entram no funil nem nas conversões");
  });

  it("oferece teste ilimitado com o mesmo responder público sem OTP nem celular", () => {
    expect(ACTION).toContain("responderDemoPublica");
    expect(ACTION).not.toContain("simularNoAdmin");
    expect(ACTION).toContain("demo_admin_simulacao_falhou");
    expect(SIMULADOR).toContain("Teste ilimitado do Admin");
    expect(SIMULADOR).toContain("não envia WhatsApp");
    expect(PAGINA).toContain("roteixeira3003@gmail.com");
    expect(PAGINA).toContain('href="/admin/admins"');
  });
});
