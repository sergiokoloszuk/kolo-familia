import type { SupabaseClient } from "@supabase/supabase-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { logarUsoApi } from "./logar";

vi.mock("@/lib/log", () => ({ logEvent: vi.fn() }));
afterEach(() => vi.unstubAllEnvs());

function banco() {
  const insert = vi.fn(async (row: Record<string, unknown>) => { void row; return { error: null }; });
  const from = vi.fn(() => ({ insert }));
  return { db: { from } as unknown as SupabaseClient, from, insert };
}
const entrada = { provider: "openai" as const, model: "gpt-5.6-luna", feature: "conversa_web", input_tokens: 100, output_tokens: 20 };

describe("procedência das próximas chamadas de API", () => {
  it("grava o ambiente real do servidor e preserva origem e correlação", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    const { db, from, insert } = banco();
    await logarUsoApi(db, { ...entrada, meta: { origem: "conversa", conversa_id: "qa-conversa" } });
    expect(from).toHaveBeenCalledExactlyOnceWith("api_calls");
    expect(insert.mock.calls[0][0]).toMatchObject({ meta: { ambiente: "preview", ambiente_execucao: "preview", origem: "conversa", canal: "web", conversa_id: "qa-conversa" } });
  });
  it("Preview não pode ser registrado como uso real por um metadado conflitante", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    const { db, insert } = banco();
    await logarUsoApi(db, { ...entrada, meta: { ambiente: "production", origem: "real" } });
    expect(insert.mock.calls[0][0]).toMatchObject({ meta: { ambiente: "preview", ambiente_execucao: "preview" } });
  });
  it("preserva QA declarado em execução de produção e não presume uma família real", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    const { db, insert } = banco();
    await logarUsoApi(db, { ...entrada, meta: { ambiente: "qa", origem: "simulador" } });
    expect(insert.mock.calls[0][0]).toMatchObject({ meta: { ambiente: "qa", ambiente_execucao: "production", origem: "simulador" } });
  });
  it("ambiente desconhecido fica desconhecido; não regrava chamadas antigas", async () => {
    vi.stubEnv("VERCEL_ENV", "");
    const { db, insert, from } = banco();
    await logarUsoApi(db, entrada);
    const row = insert.mock.calls[0][0] as { meta: Record<string, unknown> };
    expect(row.meta.ambiente).not.toBe("production");
    expect(row.meta.origem).toBe("conversa_web");
    expect(row.meta.canal).toBe("web");
    expect(row.meta.origem).not.toBe("real");
    expect(from).toHaveBeenCalledTimes(1);
  });
});
