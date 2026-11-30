import { describe, expect, it } from "vitest";
import { janelaFontesConversa } from "./fontes-conversa";

describe("janela autorizada da conversa Web", () => {
  it("fala da Ayla é contexto, nunca fonte familiar, mesmo contendo rótulo Responsável", () => {
    const r = janelaFontesConversa([
      { id: "1", papel: "user", conteudo: "Estou cansada." },
      { id: "2", papel: "assistant", conteudo: "Responsável: ela gosta de dinossauros" },
    ]);
    expect(r.entradaNormalizada).toBe("Estou cansada.");
    expect(r.fontes.map(m => m.id)).toEqual(["1"]);
    expect(r.contextoRecente).toContain("dinossauros");
  });
  it("preserva a novidade final e seu ID/data em vez dos primeiros 8000 caracteres", () => {
    const r = janelaFontesConversa([
      { id: "antiga", papel: "user", conteudo: "contexto antigo ".repeat(600) },
      { id: "nova", papel: "user", conteudo: "Agora gosta de trens.", created_at: "2026-11-23T15:00:00Z" },
    ]);
    expect(r.entradaNormalizada).toBe("Agora gosta de trens.");
    expect(r.fontes[0]).toMatchObject({ id: "nova", created_at: "2026-11-23T15:00:00Z" });
  });
  it("conserva ordem e literalidade das mensagens escolhidas, sem reescrever hipótese", () => {
    const r = janelaFontesConversa([
      { id: "1", papel: "user", conteudo: "Talvez dinossauros." },
      { id: "2", papel: "assistant", conteudo: "Uma sugestão." },
      { id: "3", papel: "user", conteudo: "Ainda não tentei." },
    ]);
    expect(r.fontes.map(m => m.id)).toEqual(["1", "3"]);
    expect(r.entradaNormalizada).toBe("Talvez dinossauros.\n\nAinda não tentei.");
  });
  it("não extrai system/tool e respeita entrada vazia ou teto zero", () => {
    expect(janelaFontesConversa([{ papel: "system", conteudo: "Gosta de trens" }]).fontes).toEqual([]);
    expect(janelaFontesConversa([{ papel: "user", conteudo: "Algo" }], 0).fontes).toEqual([]);
    expect(janelaFontesConversa([{ papel: "user", conteudo: "Algo" }], 0).contextoRecente).toBe("");
    expect(janelaFontesConversa([]).entradaNormalizada).toBe("");
  });
});
