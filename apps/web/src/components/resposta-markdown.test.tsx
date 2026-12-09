import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RespostaMarkdown } from "./resposta-markdown";

describe("RespostaMarkdown", () => {
  it("renderiza a fala quebrada de t08/t10 como um único negrito sem asterisco cru", () => {
    const html = renderToStaticMarkup(
      <RespostaMarkdown texto={'**“Vamos olhar um exemplo primeiro.\n\nDepois você tenta; eu espero.”**'} />,
    );
    expect(html).toContain("<strong");
    expect(html).toContain("Vamos olhar um exemplo primeiro. Depois você tenta; eu espero.");
    expect(html).not.toContain("**");
  });

  it("não expõe marcador órfão de histórico antigo", () => {
    const html = renderToStaticMarkup(<RespostaMarkdown texto="**Fala sem fecho" />);
    expect(html).toContain("Fala sem fecho");
    expect(html).not.toContain("*");
  });

  it("não apaga asterisco que faz parte do conteúdo", () => {
    const html = renderToStaticMarkup(<RespostaMarkdown texto="A conta é 2 * 3." />);
    expect(html).toContain("2 * 3");
  });

  it("separa opções numeradas que chegaram grudadas na mesma linha", () => {
    const html = renderToStaticMarkup(
      <RespostaMarkdown texto="Você pode tentar: 1. Avisar antes da troca. 2. Mostrar o que vem depois. 3. Dar uma escolha curta." />,
    );
    expect(html).toContain("<ol");
    expect(html.match(/<li/g)).toHaveLength(3);
    expect(html).toContain("Você pode tentar:");
  });
});
