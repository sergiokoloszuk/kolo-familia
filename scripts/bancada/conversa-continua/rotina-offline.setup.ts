import { afterEach, beforeEach, expect, vi } from "vitest";
const tentativas: string[] = [];
vi.mock("@/lib/log", () => ({ logEvent: async () => {}, logServerError: async () => {} }));
beforeEach(() => {
  tentativas.length = 0;
  for (const key of ["OPENAI_API_KEY", "ANTHROPIC_API_KEY", "SUPABASE_SERVICE_ROLE_KEY"])
    vi.stubEnv(key, "");
  vi.stubGlobal("fetch", async (input: unknown) => {
    tentativas.push(String(input));
    throw Error("Rede proibida na bancada offline de Rotina");
  });
});
afterEach(() => {
  const chamadas = [...tentativas];
  vi.unstubAllGlobals(); vi.unstubAllEnvs();
  expect(chamadas, "Rede inesperada, inclusive falha absorvida pelo runtime").toEqual([]);
});
