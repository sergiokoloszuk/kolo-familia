/** Isolamento adicional para reexecutar os testes históricos, sem rede real. */
import { afterEach, beforeEach, expect, vi } from "vitest";
const tentativas: string[] = [];
vi.mock("@/lib/log", () => ({ logEvent: async () => {}, logServerError: async () => {} }));
beforeEach(() => {
  tentativas.length = 0;
  vi.stubEnv("AYLA_EXPERIMENTAL_TODAS", "false");
  vi.stubEnv("AYLA_POS_TRIAL", "off");
  vi.stubEnv("KOLO_EXTRATOR_SOMBRA", "false");
  vi.stubEnv("OPENAI_API_KEY", "");
  vi.stubEnv("ANTHROPIC_API_KEY", "");
  vi.stubGlobal("fetch", async (input: unknown) => {
    tentativas.push(String(input));
    throw Error("Rede proibida na bancada offline de risco");
  });
});
afterEach(() => {
  const chamadas = [...tentativas];
  vi.unstubAllGlobals(); vi.unstubAllEnvs();
  expect(chamadas, "I/O inesperado, mesmo se o aplicativo absorveu a falha").toEqual([]);
});
