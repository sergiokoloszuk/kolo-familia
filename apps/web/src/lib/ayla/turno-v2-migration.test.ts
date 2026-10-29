import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const sql = readFileSync(
  resolve(process.cwd(), "../../supabase/migrations/0098_ayla_turnos_v2.sql"),
  "utf8",
);

describe("contrato SQL da coordenação V2A", () => {
  it("nasce desligada e separa estado, tentativa e outbox", () => {
    expect(sql).toMatch(/enabled boolean not null default false/i);
    expect(sql).toMatch(/create table if not exists public\.ayla_turnos_estado/i);
    expect(sql).toMatch(/create table if not exists public\.ayla_turnos_tentativas/i);
    expect(sql).toMatch(/create table if not exists public\.ayla_turnos_outbox/i);
  });

  it("serializa operações críticas com row lock e fencing monotônico", () => {
    expect(sql.match(/for update/gi)?.length).toBeGreaterThanOrEqual(4);
    expect(sql).toMatch(/v_estado\.fencing_token := v_estado\.fencing_token \+ 1/i);
    expect(sql).toMatch(/lease_fencing_token is distinct from p_fencing_token/i);
  });

  it("não reenvia automaticamente resultados externos desconhecidos", () => {
    expect(sql).toMatch(/estado = 'ambigua'/i);
    expect(sql).toMatch(/reenvio automático bloqueado/i);
    expect(sql).toMatch(/ambigua_sem_reenvio/i);
  });

  it("recupera com SKIP LOCKED e deixa o pré-envio reprocessável", () => {
    expect(sql).toMatch(/for update of e skip locked/i);
    expect(sql).toMatch(/set processada_em = null, turno_tentativa_id = null/i);
    expect(sql).toMatch(/desfecho := 'reprocessar'/i);
  });

  it("isola tabelas e RPCs do cliente e recarrega o schema do PostgREST", () => {
    expect(sql.match(/enable row level security/gi)?.length).toBe(4);
    expect(sql).toMatch(/revoke all on public\.ayla_turnos_outbox from anon, authenticated/i);
    expect(sql).toMatch(/grant execute on function public\.ayla_turno_v2_reivindicar/i);
    expect(sql).toMatch(/notify pgrst, 'reload schema'/i);
  });
});
