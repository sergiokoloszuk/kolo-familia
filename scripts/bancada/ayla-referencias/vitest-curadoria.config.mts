import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
const raiz = fileURLToPath(new URL("../../../", import.meta.url));
export default defineConfig({
  root: raiz,
  resolve: { alias: { "@": fileURLToPath(new URL("../../../apps/web/src/", import.meta.url)) } },
  test: { include: ["scripts/bancada/ayla-referencias/consulta-canais.test.mts"], environment: "node" },
});
