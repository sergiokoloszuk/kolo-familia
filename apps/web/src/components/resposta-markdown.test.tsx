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

  it("não transforma a numeração dentro da fala literal em itens externos", () => {
    const html = renderToStaticMarkup(
      <RespostaMarkdown texto={'1. Prepare antes de sair e escreva: "1. Faça as marcadas. 2. Confira. 3. Me chame." 2. Combine uma regra curta. 3. Faça uma checagem breve.'} />,
    );
    expect(html).toContain("Faça as marcadas. 2. Confira. 3. Me chame.");
    expect(html.match(/<li/g)).toHaveLength(3);
  });

  it("remove itens vazios e o marcador final sem conteúdo", () => {
    const vazia = renderToStaticMarkup(
      <RespostaMarkdown texto={'**O que observar**\n\n1.\n2.\n3.\n\nO próximo passo depende desse ponto.'} />,
    );
    expect(vazia).not.toContain("<ol");
    expect(vazia).not.toMatch(/>\s*[123]\.\s*</u);
    expect(vazia).toContain("O próximo passo depende desse ponto.");

    const marcadorCru = renderToStaticMarkup(
      <RespostaMarkdown texto="1. Toque um trecho. 2. Aponte o cartão. 3. Volte olhando o cartão seguinte. 4." />,
    );
    expect(marcadorCru.match(/<li/g)).toHaveLength(3);
    expect(marcadorCru).not.toMatch(/>\s*4\.\s*</u);
  });
});
