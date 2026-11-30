import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
export default defineConfig({
  root: fileURLToPath(new URL("../../../", import.meta.url)),
  resolve: { alias: { "@": fileURLToPath(new URL("../../../apps/web/src/", import.meta.url)) } },
  plugins: [{ name: "g02-baseline-export-privado", enforce: "pre", transform(code, id) {
    if (!id.replaceAll("\\", "/").endsWith("/lib/ayla/rotina-guiada.ts")) return;
    if (!code.includes("async function salvarTransicoes(")) throw Error("Função privada não localizada; não substituir por réplica.");
    return code.replace("async function salvarTransicoes(", "export async function salvarTransicoes(");
  } }],
  test: { include: ["scripts/bancada/ayla-referencias/g02-c2-remanescentes.test.mts"], environment: "node" },
});
