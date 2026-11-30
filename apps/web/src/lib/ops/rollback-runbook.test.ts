import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const RUNBOOK = readFileSync(
  new URL("../../../../../docs/runbooks/rollback-publicacao-20261201.md", import.meta.url),
  "utf8",
);

const PENDENTES = [
  "0098_ayla_turnos_v2.sql",
  "0099_aceites_idempotentes.sql",
  "20261123170000_identidade_proveniencia.sql",
  "0087_boas_praticas_guia_de_teste.sql",
  "0098_demonstracao_publica_identidade.sql",
];

describe("runbook de rollback da publicação 01/12/2026", () => {
  it("separa o rollback de código, que cabe na janela, do SQL que só entra se a migração foi aplicada", () => {
    expect(RUNBOOK).toContain("menos de 3 minutos");
    expect(RUNBOOK).toContain("Promote to Production");
    expect(RUNBOOK).toContain("5a9bc579ef273a6e8e70d9863023e05ee688c7da");
    expect(RUNBOOK).toContain("O gate 0 não adiciona arquivo em `supabase/migrations/`");
  });

  it("nomeia cada migração pendente nas 29 branches e diz se há down", () => {
    for (const arquivo of PENDENTES) {
      expect(RUNBOOK).toContain(arquivo);
    }
    expect(RUNBOOK).toContain("### 3.1 Reversão");
    expect(RUNBOOK).toContain("### 3.2 Reversão");
    expect(RUNBOOK).toContain("### 3.3 Reversão");
    expect(RUNBOOK).toContain("### 3.4 Reversão");
    expect(RUNBOOK).toContain("### 3.5 Reversão");
  });

  it("a reversão da 0098 de turnos remove as funções, o trigger, as colunas e as tabelas novas", () => {
    expect(RUNBOOK).toContain("drop function if exists public.ayla_turno_v2_reivindicar(uuid, text, integer, integer);");
    expect(RUNBOOK).toContain("drop function if exists public.ayla_turno_v2_antes_inbound();");
    expect(RUNBOOK).toContain("drop trigger if exists ayla_turno_v2_antes_inbound on public.ayla_messages;");
    expect(RUNBOOK).toContain("drop column if exists turno_versao");
    expect(RUNBOOK).toContain("drop table if exists public.ayla_turnos_outbox;");
    expect(RUNBOOK).toContain("drop table if exists public.ayla_turnos_v2_config;");
  });

  it("a reversão da demonstração não apaga a tabela que a 0101 de main já criou", () => {
    expect(RUNBOOK).toContain("drop table if exists public.demonstracoes_publicas;");
    expect(RUNBOOK).toContain("Não dropar `demonstracoes_ayla`");
    expect(RUNBOOK).toContain("drop function if exists public.preparar_demonstracao_otp(text, text, text, text, text, text, boolean, text, text, timestamptz);");
  });

  it("a 0099 registra que o delete de aceites duplicados não volta sem backup", () => {
    expect(RUNBOOK).toContain("drop index if exists public.aceites_documentos_evento_unico_idx;");
    expect(RUNBOOK).toContain("não tem down");
  });

  it("a colisão do número 0098 fica explícita e nenhuma das duas deve ser aplicada com esse número", () => {
    expect(RUNBOOK).toContain("disputam o número 0098");
    expect(RUNBOOK).toContain("PEND-261");
  });

  it("o procedimento do Lauro diz o comando, o alvo que não é produção, e a evidência que fecha a PEND-092", () => {
    expect(RUNBOOK).toContain("pg_dump -Fc --no-owner --no-acl");
    expect(RUNBOOK).toContain("pg_restore --exit-on-error --no-owner --no-acl");
    expect(RUNBOOK).toContain("PEND-092");
    expect(RUNBOOK).toContain("Lauro");
    expect(RUNBOOK).toContain("family_accounts");
    expect(RUNBOOK).toContain("membros_atipicos");
    expect(RUNBOOK).toContain("ayla_messages");
    expect(RUNBOOK).toContain("Não é a connection string de");
  });

  it("não manda chamar produção nem colocar segredo no arquivo", () => {
    expect(RUNBOOK).not.toContain("app.kolofamilia.com.br/");
    expect(RUNBOOK).not.toContain("SUPABASE_SERVICE_ROLE_KEY=");
    expect(RUNBOOK).not.toContain("postgresql://");
  });
});
