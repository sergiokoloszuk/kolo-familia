import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const migracao = readFileSync(
  resolve(
    dirname(fileURLToPath(import.meta.url)),
    "../../../../../supabase/migrations/0099_aceites_idempotentes.sql",
  ),
  "utf8",
);

describe("migração 0099 — aceites idempotentes", () => {
  it("remove apenas repetições do mesmo evento antes de criar a trava única", () => {
    expect(migracao).toMatch(
      /partition by[\s\S]+family_account_id,[\s\S]+documento,[\s\S]+versao,[\s\S]+aceito,[\s\S]+origem,[\s\S]+registrado_em/,
    );
    expect(migracao).toMatch(/and r\.ordem > 1/);
    expect(migracao).toMatch(/create unique index if not exists aceites_documentos_evento_unico_idx/);
  });

  it("faz o retry dos três documentos sem duplicar o histórico", () => {
    expect(migracao.match(/on conflict do nothing/g)).toHaveLength(2);
    expect(migracao).toContain("'termos'");
    expect(migracao).toContain("'privacidade'");
    expect(migracao).toContain("'marketing'");
  });
});
