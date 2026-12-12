import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { TEMAS_AYLA } from "@/lib/ayla/ayla-por-tema";
import { PERFIL_ESSENCIAL_VAZIO } from "@/lib/ayla/perfil-essencial-especialistas";
import { AylaPorTemaClient } from "./ayla-por-tema-client";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

const membroId = "11111111-1111-4111-8111-111111111111";
const card = {
  tema: TEMAS_AYLA[0],
  disponivel: true,
  retrato: { texto: "Evita etiquetas", atualizadoEm: "2026-12-02T10:00:00Z" },
};
const perfilCompleto = {
  ...PERFIL_ESSENCIAL_VAZIO,
  comunicacao: ["Conversa usando frases"],
  compreensao: ["Com frases curtas e concretas"],
  interacao: ["Responde melhor quando recebe tempo"],
  interesses: ["Animais"],
};

describe("entrada da Ayla por tema", () => {
  it("na primeira entrada oferece o Perfil sem bloquear os temas", () => {
    const html = renderToStaticMarkup(
      createElement(AylaPorTemaClient, {
        membroId,
        membroNome: "Manu",
        perfilEssencial: PERFIL_ESSENCIAL_VAZIO,
        cards: [card],
      }),
    );
    expect(html).toContain("Completar Perfil (opcional)");
    expect(html).toContain("Isso não impede a conversa");
    expect(html).toContain("Iniciar nova conversa");
    expect(html).not.toContain("Um retrato rápido de Manu");
    expect(html).not.toContain("Retrato deste tema");
  });

  it("na segunda entrada oferece sempre uma nova conversa no cartão inteiro", () => {
    const html = renderToStaticMarkup(
      createElement(AylaPorTemaClient, {
        membroId,
        membroNome: "Manu",
        perfilEssencial: perfilCompleto,
        cards: [card],
      }),
    );
    expect(html).toContain("A Ayla já sabe como orientar Manu");
    expect(html).toContain("Ver e atualizar");
    expect(html).toContain("Iniciar nova conversa");
    expect(html).not.toContain("Continuar conversa");
    expect(html).not.toContain("Retrato deste tema");
    expect(html).toContain("Sensorial");
  });

  it.each(TEMAS_AYLA.map((tema) => tema.key))(
    "oferece nova conversa no tema %s",
    (temaKey) => {
      const tema = TEMAS_AYLA.find((item) => item.key === temaKey)!;
      const html = renderToStaticMarkup(
        createElement(AylaPorTemaClient, {
          membroId,
          membroNome: "Manu",
          perfilEssencial: perfilCompleto,
          cards: [
            {
              tema,
              disponivel: true,
              retrato: { texto: "", atualizadoEm: null },
            },
          ],
        }),
      );
      expect(html).toContain(`Iniciar nova conversa sobre ${tema.nome}`);
      expect(html).toContain("Iniciar nova conversa");
      expect(html).not.toContain("Continuar conversa");
    },
  );

  it("abre a memória sob demanda quando chega pelo atalho da conversa", () => {
    const html = renderToStaticMarkup(
      createElement(AylaPorTemaClient, {
        membroId,
        membroNome: "Manu",
        perfilEssencial: perfilCompleto,
        cards: [card],
        retratoInicialKey: card.tema.key,
      }),
    );
    expect(html).toContain("O que a Ayla sabe sobre Manu");
    expect(html).toContain("Evita etiquetas");
    expect(html).toContain("Como se comunica hoje:");
  });

  it("não repete na seção temática um bullet compartilhado idêntico", () => {
    const html = renderToStaticMarkup(
      createElement(AylaPorTemaClient, {
        membroId,
        membroNome: "Manu",
        perfilEssencial: perfilCompleto,
        cards: [
          {
            ...card,
            retrato: {
              texto: "Como se comunica hoje: Conversa usando frases\nAceita fones",
              atualizadoEm: "2026-12-02T10:00:00Z",
            },
          },
        ],
        retratoInicialKey: card.tema.key,
      }),
    );
    expect(html.match(/Como se comunica hoje:/g)).toHaveLength(1);
    expect(html).toContain("Aceita fones");
  });
});
