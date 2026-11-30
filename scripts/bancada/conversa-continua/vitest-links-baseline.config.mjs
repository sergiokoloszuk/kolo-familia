import { defineConfig } from "vitest/config";
import baseline from "./vitest-baseline.config.mjs";
export default defineConfig({
  ...baseline,
  test: { ...baseline.test, include: ["scripts/bancada/conversa-continua/links-antes.test.ts"] },
});
