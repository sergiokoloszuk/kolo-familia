import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("next/navigation", () => ({ usePathname: () => "/ayla-por-tema" }));
vi.mock("./seletor-crianca", () => ({ SeletorCrianca: () => null }));
vi.mock("./tour-guiado", () => ({ TourGuiado: () => null }));
import { Sidebar } from "./sidebar";
describe("Menu familiar mínimo", () => {
  it.each([true, false])("mantém cinco portas, com ou sem planos salvos (%s)", temPlanos => {
    const html = renderToStaticMarkup(createElement(Sidebar, { isAdmin: false, isAnalista: false, nomeUsuario: "QA", userInitial: "Q", diasNaKolo: 1, criancas: [], criancaAtivaId: null, sugestoesPendentes: 0, temPlanos }));
    const nav = html.match(/<nav[^>]*aria-label="Navegação principal"[\s\S]*?<\/nav>/)?.[0] ?? "";
    expect([...nav.matchAll(/<a /g)]).toHaveLength(5);
    for (const label of ["Home", "Perfil", "Ayla por tema", "Evolução", "Lúdico"]) expect(nav).toContain(`>${label}</span>`);
    expect(nav).not.toContain("Registro Diário");
    expect(nav).not.toContain("Meus Planos");
    expect(nav).not.toContain("/registrar/");
    expect(nav).not.toContain("Plano");
    expect(nav).not.toContain("/planos");
  });
});
