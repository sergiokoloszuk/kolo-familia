import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const raiz = join(process.cwd(), "..", "..");
const migracao = readFileSync(
  join(raiz, "supabase", "migrations", "0098_demonstracao_publica_identidade.sql"),
  "utf8",
);
const solicitar = readFileSync(
  join(process.cwd(), "src", "app", "api", "demonstracao", "codigo", "solicitar", "route.ts"),
  "utf8",
);
const confirmar = readFileSync(
  join(process.cwd(), "src", "app", "api", "demonstracao", "codigo", "confirmar", "route.ts"),
  "utf8",
);

describe("estrutura segura da demonstração", () => {
  it("não cria conta, trial, membro ou perfil", () => {
    expect(migracao).not.toMatch(/references\s+public\.family_accounts/i);
    expect(migracao).not.toMatch(/insert\s+into\s+public\.family_accounts/i);
    expect(migracao).not.toMatch(/insert\s+into\s+public\.subscription_accesses/i);
    expect(migracao).not.toMatch(/insert\s+into\s+public\.family_members/i);
    expect(migracao).not.toMatch(/insert\s+into\s+public\.ayla_memory/i);
  });

  it("garante um número, uma sessão durável e consumo no primeiro valor", () => {
    expect(migracao).toMatch(/unique index[\s\S]*telefone_hash/);
    expect(migracao).toContain("for update");
    expect(migracao).toContain("consumir_demonstracao_primeiro_valor");
    expect(migracao).toContain("primeiro_valor_em = v_agora");
    expect(migracao).toContain("interval '20 minutes'");
  });

  it("fecha tabela e RPCs para navegador", () => {
    expect(migracao).toContain("enable row level security");
    expect(migracao).toMatch(/revoke all on table[\s\S]*public, anon, authenticated/);
    expect(migracao).toMatch(/revoke all on function public\.preparar_demonstracao_otp/);
    expect(migracao).toMatch(/grant execute[\s\S]*to service_role/);
  });

  it("as rotas são fail-closed, validam origem e usam cookie httpOnly", () => {
    for (const rota of [solicitar, confirmar]) {
      expect(rota).toContain("demonstracaoRealAtiva()");
      expect(rota).toContain("origemValida(request)");
      expect(rota).toContain('"cache-control": "no-store"');
    }
    expect(solicitar).toContain("httpOnly: true");
    expect(solicitar).toContain('sameSite: "strict"');
    expect(solicitar).not.toContain("DEMONSTRACAO_OTP_SECRET");
  });
});
