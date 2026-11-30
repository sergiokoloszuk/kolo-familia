import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
export default defineConfig({ root: fileURLToPath(new URL("../../../", import.meta.url)), resolve: { alias: { "@": fileURLToPath(new URL("../../../apps/web/src/", import.meta.url)) } },
  plugins: [{ name: "expor-confirmador-real-apenas-revisao", enforce: "pre", transform(code, id) { if (!id.replaceAll("\\", "/").endsWith("/lib/ayla/orchestrator.ts")) return; return code + "\nexport { confirmarSugestaoPendente };\n"; } }],
  test: { include: ["scripts/bancada/ayla-referencias/g02-c2-revisao-root-baseline.test.mts"], environment: "node" } });
