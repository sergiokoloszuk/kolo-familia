import { defineConfig } from "vitest/config";
import { resolve } from "node:path";
import baseline from "./vitest-baseline.config.mjs";

// O config base exige SHA correto e código limpo. Sem editar o runtime servido.
const source = process.env.AYLA_BASELINE_SOURCE;
export default defineConfig({
  ...baseline,
  test: {
    ...baseline.test,
    include: [
      ...["rotina-proposta", "rotina-ciclo-e2e", "rotina-reencontro",
        "rotina-reconciliacao", "rotina-link-tema-29-09", "rotina-karina-29-09",
        "rotina-fala-coerente", "rotina-pdf-rota"]
        .map(name => resolve(source, `apps/web/src/lib/ayla/${name}.test.ts`).replaceAll("\\", "/")),
      "scripts/bancada/conversa-continua/rotina-retomada-antes.test.ts",
    ],
    setupFiles: [resolve("scripts/bancada/conversa-continua/rotina-offline.setup.ts")],
  },
});
