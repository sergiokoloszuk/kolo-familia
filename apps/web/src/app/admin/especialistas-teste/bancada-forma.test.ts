import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ACTION = readFileSync(
  resolve(process.cwd(), "src/app/admin/especialistas-teste/actions.ts"),
  "utf8",
);
const ROTA = readFileSync(
  resolve(process.cwd(), "src/app/api/conversar/stream/route.ts"),
  "utf8",
);

describe("bancada sintética dos Especialistas", () => {
  it("usa o mesmo motor temático da rota de produção", () => {
    expect(ACTION).toContain("gerarRespostaTematicaV5");
    expect(ROTA).toContain("gerarRespostaTematicaV5");
  });

  it("não contém escrita de conversa, perfil ou aprendizado", () => {
    expect(ACTION).not.toMatch(/\.insert\s*\(/u);
    expect(ACTION).not.toMatch(/\.update\s*\(/u);
    expect(ACTION).not.toMatch(/\.upsert\s*\(/u);
    expect(ACTION).not.toMatch(/\.delete\s*\(/u);
    expect(ACTION).not.toContain("aprenderComTurnoEspecialista");
    expect(ACTION).not.toContain("mensagens_skill");
  });

  it("reautentica o admin dentro da própria Server Action", () => {
    expect(ACTION).toContain("await requireAdmin()");
  });
});
