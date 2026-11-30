import { defineConfig } from "vitest/config";
import { resolve } from "node:path";
import baseline from "./vitest-baseline.config.mjs";

// Reutiliza a conferência de SHA/worktree limpo e executa testes do próprio
// commit observado, sem copiar ou editar esses testes no checkout principal.
const source = process.env.AYLA_BASELINE_SOURCE;
export default defineConfig({
  ...baseline,
  test: {
    ...baseline.test,
    include: [
      ...["seguranca-sem-acesso.test.ts", "seguranca-gate-inbound.test.ts"]
        .map((name) => resolve(source, "apps/web/src/lib/ayla", name).replaceAll("\\", "/")),
      "scripts/bancada/conversa-continua/risco-fronteiras-antes.test.ts",
    ],
    setupFiles: [resolve("scripts/bancada/conversa-continua/risco-offline.setup.ts")],
  },
});
