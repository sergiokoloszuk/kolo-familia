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
  conversaId: null,
  retrato: { texto: "Evita etiquetas", atualizadoEm: "2026-12-02T10:00:00Z" },
};

describe("entrada da Ayla por tema", () => {
  it("na primeira entrada mostra o Perfil Essencial antes dos temas", () => {
    const html = renderToStaticMarkup(
      createElement(AylaPorTemaClient, {
        membroId,
        membroNome: "Manu",
        perfilEssencial: PERFIL_ESSENCIAL_VAZIO,
        cards: [card],
      }),
    );
    expect(html).toContain("Um retrato rápido de Manu");
    expect(html).toContain("Como Manu se comunica hoje?");
    expect(html).not.toContain("Retrato deste tema");
  });

  it("na segunda entrada vai aos temas e deixa consultar ou atualizar", () => {
    const html = renderToStaticMarkup(
      createElement(AylaPorTemaClient, {
        membroId,
        membroNome: "Manu",
        perfilEssencial: {
          ...PERFIL_ESSENCIAL_VAZIO,
          comunicacao: ["Conversa usando frases"],
          compreensao: ["Com frases curtas e concretas"],
          interacao: ["Responde melhor quando recebe tempo"],
          interesses: ["Animais"],
        },
        cards: [card],
      }),
    );
    expect(html).toContain("A Ayla já sabe como orientar Manu");
    expect(html).toContain("Ver e atualizar");
    expect(html).toContain("Retrato deste tema");
    expect(html).toContain("Sensorial");
  });
});
