import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { assinaturaLiberada } from "@/lib/auth/assinatura";

const fonte = (caminho: string) => readFileSync(join(process.cwd(), caminho), "utf8");

describe("inventário de criação de Trial", () => {
  it("os dois onboardings chegam apenas à casca que não concede", () => {
    expect(fonte("src/app/onboarding/actions.ts")).not.toContain("iniciarTrial");
    expect(fonte("src/lib/onboarding/salvar-conversacional.ts")).not.toContain("iniciarTrial");
    expect(fonte("src/lib/trial/iniciar.ts")).not.toMatch(/\.rpc\(\s*["']iniciar_trial_se_apto["']/);
  });

  it("cortesia nova não é rotulada como trialing", () => {
    const cortesia = fonte("src/app/admin/cortesias/actions.ts");
    expect(cortesia).toMatch(/status:\s*"canceled"/);
    expect(cortesia).toMatch(/trial_ends_at:\s*null/);
  });

  it("nem a ferramenta de QA cria trialing", () => {
    const qa = fonte("src/app/admin/teste/actions.ts");
    expect(qa).toContain('process.env.VERCEL_ENV !== "preview"');
    expect(qa).toContain('NEXT_PUBLIC_SUPABASE_URL');
    expect(qa).toContain("CONTAS_QA");
    expect(qa).not.toContain('status: "trialing"');
  });

  it("a antiga flag pós-Trial não consegue reabrir a Ayla", () => {
    const experimental = fonte("src/lib/ayla/experimental.ts");
    expect(experimental).toMatch(/export function posTrialAtivo\([\s\S]*?return false;/);
  });

  it("a jornada sem Trial é fail-safe mesmo sem configuração", () => {
    const virada = fonte("src/lib/billing/virada-comercial.ts");
    expect(virada).toMatch(/export async function jornadaSemTrial\([\s\S]*?return true;/);
  });
});

describe("direitos que a mudança precisa preservar", () => {
  const agora = Date.parse("2026-12-09T18:00:00Z");

  it("assinatura paga continua liberada", () => {
    expect(assinaturaLiberada({ status: "active" }, agora)).toBe(true);
  });

  it("cortesia válida continua liberada sem precisar de status trialing", () => {
    expect(assinaturaLiberada({
      status: "canceled",
      cortesia: true,
      cortesia_ate: "2026-12-20T00:00:00Z",
    }, agora)).toBe(true);
  });

  it("registro histórico de Trial não libera acesso, mesmo com data futura", () => {
    expect(assinaturaLiberada({
      status: "trialing",
      trial_ends_at: "2026-12-10T00:00:00Z",
    }, agora)).toBe(false);
    expect(assinaturaLiberada({
      status: "trialing",
      trial_ends_at: "2026-12-09T17:59:59Z",
    }, agora)).toBe(false);
  });

  it("a migração definitiva fecha RPCs, gatilho e estado auditável", () => {
    const sql = fonte("../../supabase/migrations/0105_sem_trial_definitivo.sql");
    expect(sql).toContain("TRIAL_ENCERRADO_DEFINITIVAMENTE");
    expect(sql).toContain("sem_trial_politica_definitiva");
    expect(sql).toContain("encerrado_definitivo_v1");
    expect(sql).toContain("black_friday_2026_estado', 'encerrada");
  });
});
