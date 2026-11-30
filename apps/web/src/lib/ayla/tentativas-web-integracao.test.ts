import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = process.cwd();
const contexto = readFileSync(resolve(raiz, "src/lib/ia/context.ts"), "utf8");
const prompt = readFileSync(resolve(raiz, "src/lib/ia/prompt.ts"), "utf8");
const engine = readFileSync(resolve(raiz, "src/lib/ia/engine.ts"), "utf8");
const rota = readFileSync(resolve(raiz, "src/app/api/conversar/stream/route.ts"), "utf8");
const pagina = readFileSync(resolve(raiz, "src/app/(app)/conversar/[id]/page.tsx"), "utf8");
const streamer = readFileSync(resolve(raiz, "src/app/(app)/conversar/[id]/resposta-streamer.tsx"), "utf8");

describe("tentativas acompanhadas · integração Web", () => {
  it("recupera metadata da conversa e não cria contexto sem membro", () => {
    expect(contexto).toContain('.select("papel, conteudo, metadata")');
    expect(contexto).toMatch(/tentativasAcompanhadasAtivas\(familyId\) && membroAtipicoId/);
    expect(contexto).toContain("contextoDaTentativaAcompanhada");
    expect(contexto).toContain("membro_atipico_id: membroAtipicoId");
  });

  it("leva o estado recuperado ao prompt Web", () => {
    expect(prompt).toContain("ctx.tentativaAcompanhada");
    expect(prompt).toContain("partes.push(ctx.tentativaAcompanhada)");
  });

  it("cria e grava candidata somente com a flag comum", () => {
    expect(engine).toContain("tentativasAcompanhadasAtivas(familyId)");
    expect(engine).toContain("FORMATO_TENTATIVAS_ACOMPANHADAS_WEB");
    expect(engine).toContain("tentativaDaBoaPratica(ctx.boasPraticas[0], turno.tema)");
    expect(rota).toContain("tentativaCandidata");
    expect(rota).toContain("tentativa_acompanhada: tentativaCandidata");
  });

  it("oferece os cinco retornos no Web e preserva a resposta livre", () => {
    expect(pagina).toContain("tentativaAtiva={tentativaAtiva}");
    for (const retorno of [
      "Foi mais fácil",
      "Ficou igual",
      "Ficou mais difícil",
      "Não deu para testar",
      "Quero outra sugestão",
    ]) expect(streamer).toContain(retorno);
    expect(streamer).toContain("placeholder=\"Continuar conversando...\"");
    expect(streamer).toContain("tentativaAtiva && !streaming && !precisaResposta");
  });
});
