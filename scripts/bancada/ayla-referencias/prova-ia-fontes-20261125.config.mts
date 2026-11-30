import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
export default defineConfig({
  root: fileURLToPath(new URL("../../../", import.meta.url)),
  resolve: { alias: { "@": fileURLToPath(new URL("../../../apps/web/src/", import.meta.url)) } },
  test: { include: ["scripts/bancada/ayla-referencias/prova-ia-fontes-20261125.test.mts"],
    environment: "node", fileParallelism: false, maxWorkers: 1, testTimeout: 300_000,
    // Sem arquivo do reporter: só a bancada escreve artefatos, todos com wx.
    // O wrapper não publica stdout/stderr potencialmente externos.
    reporters: ["dot"] },
});
