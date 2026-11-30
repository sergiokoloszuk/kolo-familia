import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AtribuicaoAgregada } from "@/components/dashboard/atribuicao";

describe("Atribuição no caminho que o Admin importa", () => {
  it("componente e página existem fora de apps/web/apps/web", () => {
    const raiz = resolve(__dirname, "../..");
    expect(existsSync(resolve(raiz, "components/dashboard/atribuicao.tsx"))).toBe(true);
    expect(existsSync(resolve(raiz, "app/(app)/dashboards/atribuicao/page.tsx"))).toBe(true);
  });

  it("renderiza a qualidade da atribuição sem campanha livre", () => {
    const html = renderToStaticMarkup(
      <AtribuicaoAgregada
        j={{
          qualidadeAtribuicao: {
            coberturaPct: 0, identificada: 0, total: 1, semOrigem: 1, landingSemCanal: 0, desconhecida: 0,
          },
          porOrigem: [],
          porCampanha: [],
          porCriativo: [],
          dorRank: [],
        }}
      />,
    );
    expect(html).toContain("Qualidade da atribuição");
    expect(html).toContain("Ainda sem leads por origem.");
  });
});
