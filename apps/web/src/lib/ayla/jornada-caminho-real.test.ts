import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { assinaturaLiberada } from "@/lib/auth/assinatura";

const fonte = (caminho: string) => readFileSync(join(process.cwd(), caminho), "utf8");

/** A antiga jornada D0–D7 deixou de ser contrato em 10/12/2026. */
describe("jornada definitiva sem Trial", () => {
  it("um registro com prazo futuro não libera a conversa", () => {
    expect(assinaturaLiberada({
      status: "trialing",
      trial_ends_at: "2099-01-01T00:00:00.000Z",
    })).toBe(false);
  });

  it("o cron comercial histórico não seleciona famílias nem envia D3/D1/D0", () => {
    const cron = fonte("src/app/api/ayla/cron/route.ts");
    const bloco = cron.slice(
      cron.indexOf("async function runComercial"),
      cron.indexOf("async function runEmocional"),
    );
    expect(bloco).toContain('politica: "sem_trial_definitivo"');
    expect(bloco).toContain("processadas: 0");
    expect(bloco).not.toContain("sendTrial");
    expect(bloco).not.toContain('status", "trialing"');
  });

  it("o fato comercial proíbe promessa de período grátis", () => {
    const fatos = fonte("src/lib/billing/fatos-comerciais.ts");
    expect(fatos).toContain("Nunca prometa nem ofereça dias grátis");
    expect(fatos).toContain("demonstração pública breve, separada da conta");
  });
});
