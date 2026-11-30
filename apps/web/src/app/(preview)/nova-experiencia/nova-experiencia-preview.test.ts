import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const raiz = join(process.cwd(), "src", "app", "(preview)", "nova-experiencia");
const pagina = readFileSync(join(raiz, "page.tsx"), "utf8");
const preview = readFileSync(join(raiz, "nova-experiencia-preview.tsx"), "utf8");

describe("prévia da nova experiência assinada", () => {
  it("permanece fora dos buscadores e sem integração real", () => {
    expect(pagina).toMatch(/robots:\s*\{\s*index:\s*false,\s*follow:\s*false/);
    for (const proibido of ["fetch(", "createClient", "createServiceRoleClient", "enviarTexto", "mailer", "ANTHROPIC", "OPENAI"]) {
      expect(preview).not.toContain(proibido);
    }
    expect(preview).toContain("Nada aqui é salvo ou enviado");
  });

  it("começa pela escolha da família, não por uma jornada única", () => {
    expect(preview).toContain("O que você quer fazer agora?");
    expect(preview).toContain("Ajuda com um desafio");
    expect(preview).toContain("Criar algo para meu filho");
    expect(preview).toContain("Combinados e lembretes");
    expect(preview).toContain("Acompanhar o que já fizemos");
    expect(preview).toContain("Sem tarefa padrão");
  });

  it("só promete lembrete depois de uma confirmação explícita", () => {
    expect(preview).toContain("Confira antes de ativar");
    expect(preview).toContain("Confirmar combinado");
    expect(preview).toContain("esta confirmação só aparece depois que o agendamento for salvo e conferido");
    expect(preview).toContain("Pausar");
    expect(preview).toContain("Cancelar");
  });

  it("não antecipa preço, trial ou campanha", () => {
    expect(preview).not.toMatch(/dias? gr[aá]tis|\btrial\b|black friday|R\$\s*\d/i);
  });
});
