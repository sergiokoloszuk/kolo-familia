import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = resolve(__dirname, "../../../../..");
const script = resolve(raiz, "scripts/seed-fontes-ayla-preview.mjs");
const executar = (env: Record<string, string>, args: string[] = []) => spawnSync(process.execPath,
  [script, ...args], { cwd: raiz, env: { NODE_ENV: "test", ...env }, encoding: "utf8", timeout: 15000 });

describe("seed fechado ao QA, sem obter credenciais para o teste", () => {
  it("sem alvo explícito não faz nem leitura", () => {
    const r = executar({ NEXT_PUBLIC_SUPABASE_URL: "https://example.invalid", SUPABASE_SERVICE_ROLE_KEY: "fixture" });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("AYLA_SEED_ALVO=preview");
  });
  it("o nome preview em outro host não autoriza o banco", () => {
    const r = executar({ AYLA_SEED_ALVO: "preview", NEXT_PUBLIC_SUPABASE_URL: "https://outro-preview.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "fixture" });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("somente o identificador QA");
  });
  it("prepara 14 rascunhos sem chave nem banco, retendo as unidades de segurança e preservando o restante", () => {
    const r = executar({ AYLA_SEED_ALVO: "preview" }, ["--preparar-sql"]);
    expect(r.status).toBe(0);
    const pasta = resolve(raiz, "outputs/ayla-pr174-prova-20261130");
    const manifesto = JSON.parse(readFileSync(resolve(pasta, "SEED-MANIFESTO.json"), "utf8"));
    const sql = readFileSync(resolve(pasta, "SEED-QA.local.sql"), "utf8");
    expect(manifesto.documentos).toHaveLength(14);
    expect(manifesto.unidadesRetidasRemovidas).toHaveLength(5);
    expect(manifesto.trechosRetidosRemovidos).toEqual([expect.objectContaining({ secao: "Parte C, item 7" })]);
    expect(sql).not.toMatch(/^### K-SEG-0[1-7]\b/m);
    expect(sql).not.toMatch(/CVV|SAMU|\b188\b|\b192\b|massagem card[ií]aca|ressuscita[cç][aã]o/i);
    expect(sql).toContain("## Boas práticas ativas mapeadas");
    expect(sql).toContain("BP-SON-24");
    expect(sql).toContain("NOT EXISTS");
    expect(sql).not.toMatch(/\bUPDATE\s+public|\bDELETE\s+FROM|\bALTER\s+TABLE/i);
  });
});
