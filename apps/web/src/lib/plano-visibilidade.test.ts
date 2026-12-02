import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PLANO_VISIVEL_PARA_FAMILIAS } from "./plano-visibilidade";

const src = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");

describe("Plano oculto para famílias", () => {
  it("mantém a decisão em uma flag única e fechada", () => {
    expect(PLANO_VISIVEL_PARA_FAMILIAS).toBe(false);
  });

  it.each([
    "../app/(app)/planos/page.tsx",
    "../app/(app)/planos/desenvolvimento/page.tsx",
    "../app/(app)/planos/[id]/page.tsx",
  ])("redireciona a rota direta %s antes de carregar dados", (arquivo) => {
    const codigo = src(arquivo);
    expect(codigo).toContain('if (!PLANO_VISIVEL_PARA_FAMILIAS) redirect("/painel")');
  });

  it("não expõe Plano no menu, nos atalhos, no tour nem na Home", () => {
    for (const arquivo of [
      "../app/(app)/sidebar.tsx",
      "../app/(app)/tour-guiado.tsx",
      "../app/(app)/painel/atalhos-kolo.tsx",
      "../app/(app)/painel/page.tsx",
      "../app/(app)/evolucao/page.tsx",
    ]) {
      expect(src(arquivo)).not.toContain('href: "/planos/desenvolvimento"');
      expect(src(arquivo)).not.toContain("<EntradaPlano");
    }
  });

  it("não deixa atalhos ativos apontarem para a rota antiga do Plano", () => {
    for (const arquivo of [
      "../app/(app)/painel/primeiro-passo.tsx",
      "../app/(app)/painel/balao-primeiros-passos.tsx",
      "../app/(app)/painel/page.tsx",
      "../app/(app)/apoio/[key]/page.tsx",
      "../app/(app)/kolo-vivo/dominio-card.tsx",
      "../app/(app)/ajuda/actions.ts",
    ]) {
      expect(src(arquivo)).not.toContain('href="/estrategias"');
      expect(src(arquivo)).not.toContain('ctaHref: "/estrategias');
    }
  });
});
