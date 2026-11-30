import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("proteção estrutural do checkout Black Friday", () => {
  it("não reabre checkout concluído nem conta com assinatura vinculada", () => {
    const sql = readFileSync(
      join(process.cwd(), "../../supabase/migrations/0100_bloquear_checkout_duplicado_bf2026.sql"),
      "utf8",
    );
    expect(sql).toMatch(/checkout_concluido_em is null/);
    expect(sql).toMatch(/stripe_subscription_id is not null/);
    expect(sql).toMatch(/s\.status = 'active'/);
  });
});
