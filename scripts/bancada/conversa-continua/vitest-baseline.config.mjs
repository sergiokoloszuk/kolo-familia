import { defineConfig } from "vitest/config";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const source = process.env.AYLA_BASELINE_SOURCE;
const sha = process.env.AYLA_BASELINE_SHA;
if (!source || !sha) throw new Error("Defina worktree e SHA do baseline");
const actual = execFileSync("git", ["-C", source, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
if (actual !== sha) throw new Error("Worktree não corresponde ao SHA esperado");
if (execFileSync("git", ["-C", source, "status", "--porcelain", "--", "apps/web/src"], { encoding: "utf8" }).trim()) throw new Error("Módulos do baseline modificados");

export default defineConfig({
  resolve: { alias: { "@": resolve(source, "apps/web/src") } },
  test: {
    include: ["scripts/bancada/conversa-continua/orquestrador-antes.test.ts", "scripts/bancada/conversa-continua/identidade-antes.test.ts", "scripts/bancada/conversa-continua/contexto-antes.test.ts", "scripts/bancada/conversa-continua/silencio-antes.test.ts", "scripts/bancada/conversa-continua/audio-antes.test.ts", "scripts/bancada/conversa-continua/feedback-rotina-antes.test.ts"],
    environment: "node", fileParallelism: false, testTimeout: 15000,
  },
});
