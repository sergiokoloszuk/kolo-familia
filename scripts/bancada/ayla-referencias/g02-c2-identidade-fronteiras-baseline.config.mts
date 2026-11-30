import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
export default defineConfig({ root: fileURLToPath(new URL("../../../", import.meta.url)), resolve: { alias: { "@": fileURLToPath(new URL("../../../apps/web/src/", import.meta.url)) } }, test: { include: ["scripts/bancada/ayla-referencias/g02-c2-identidade-fronteiras-baseline.test.mts"], environment: "node" } });
