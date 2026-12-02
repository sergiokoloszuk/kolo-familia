import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const PAGE = readFileSync(resolve(process.cwd(), "src/app/admin/jornada-temas/page.tsx"), "utf8");
const SIMULADOR = readFileSync(resolve(process.cwd(), "src/app/admin/jornada-temas/simulador.tsx"), "utf8");

describe("simulador isolado da jornada por temas", () => {
  it("usa somente personagens fictícios e declara todas as fronteiras", () => {
    expect(PAGE).toContain("Personagens fictícios");
    expect(PAGE).toContain("sem IA");
    expect(PAGE).toContain("banco, Perfil, mensagem, notificação");
    expect(SIMULADOR).toContain("Família fictícia");
    expect(SIMULADOR).toContain("Recomeçar");
  });

  it("não tem caminho de rede, persistência, Perfil ou WhatsApp", () => {
    for (const proibido of ["fetch(", "localStorage", "sessionStorage", "createClient", ".from(", "enviarTexto", "server action"]) {
      expect(SIMULADOR, proibido).not.toContain(proibido);
    }
  });

  it("preserva prioridades do onboarding e Ayla sem bloqueio", () => {
    expect(SIMULADOR).toContain("Estas prioridades já vieram do onboarding");
    expect(SIMULADOR).toContain("Com a Ayla, nenhum assunto fica trancado");
    expect(SIMULADOR).toContain("A progressão organiza a Web");
  });

  it("separa tentativa, resultado, aprendizado e conquista confirmada", () => {
    expect(SIMULADOR).toContain("O que aconteceu?");
    expect(SIMULADOR).toContain("Não mudou desta vez");
    expect(SIMULADOR).toContain("Sem conquista automática");
    expect(SIMULADOR).toContain("Confirmo que essa melhoria aconteceu");
    expect(SIMULADOR).toContain("Conquista confirmada");
  });
});
