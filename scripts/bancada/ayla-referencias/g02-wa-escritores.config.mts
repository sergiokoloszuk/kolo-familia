import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
export default defineConfig({ root: fileURLToPath(new URL("../../../", import.meta.url)), resolve: { alias: { "@": fileURLToPath(new URL("../../../apps/web/src/", import.meta.url)) } },
  plugins: [{ name: "expor-escritores-reais-apenas-bancada", enforce: "pre", transform(code, id) {
    if (!id.replaceAll("\\", "/").endsWith("/lib/ayla/orchestrator.ts")) return;
    return code + "\nexport { aplicarSugestaoNoMembro, escreverKoloVivoComExtrator };\n";
  } }], test: { include: ["scripts/bancada/ayla-referencias/g02-wa-escritores.test.mts"], environment: "node" } });
