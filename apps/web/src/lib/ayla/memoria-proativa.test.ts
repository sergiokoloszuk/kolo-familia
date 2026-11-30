import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { assuntoRecenteParaRetomar, type FalaProativa } from "./memoria-proativa";

const agora = new Date("2026-09-26T11:00:00Z");
const sergio = [{ id: "andre", nome: "André" }];
const noticia: FalaProativa = {
  created_at: "2026-09-25T17:47:03Z", direcao: "inbound", tipo: null,
  texto: "Ele está se preparando para uma palestra piloto no dia 7/10",
  membro_atipico_id: null,
};

describe("retomada proativa do relato da família", () => {
  it("usa o provedor GPT do produto, não reabre uma geração Claude", () => {
    const fonte = readFileSync(new URL("./mensagemEspontanea.ts", import.meta.url), "utf8");
    expect(fonte).toContain('provider: "openai"');
    expect(fonte).toContain("const modelo = MODELO_CONVERSA.openai");
    expect(fonte).toContain("model: modelo");
    expect(fonte).not.toContain("getAylaAnthropicClient");
  });
  it("prioriza a palestra futura sem puxar Copa ou alimentação do Perfil", () => {
    expect(assuntoRecenteParaRetomar({ falas: [noticia], agora, membroFocoId: "andre", nomesMembros: sergio }))
      .toContain("palestra piloto");
  });
  it("não retoma depois de proativa mais recente", () => {
    const proativa: FalaProativa = { ...noticia, created_at: "2026-09-26T10:00:00Z", direcao: "outbound", tipo: "rotina" };
    expect(assuntoRecenteParaRetomar({ falas: [proativa, noticia], agora, membroFocoId: "andre", nomesMembros: sergio }))
      .toBeNull();
  });
  it("não mistura irmãos quando a entrada não informa a criança", () => {
    const nomesMembros = [{ id: "manu", nome: "Manu" }, { id: "mario", nome: "Mario" }];
    expect(assuntoRecenteParaRetomar({ falas: [noticia], agora, membroFocoId: "manu", nomesMembros }))
      .toBeNull();
    expect(assuntoRecenteParaRetomar({ falas: [{ ...noticia, texto: "A Manu vai para uma festa no sábado" }], agora, membroFocoId: "manu", nomesMembros }))
      .toContain("Manu");
  });
  it("não transforma notícia antiga em assunto do dia", () => {
    expect(assuntoRecenteParaRetomar({ falas: [{ ...noticia, created_at: "2026-09-01T10:00:00Z" }], agora, membroFocoId: "andre", nomesMembros: sergio }))
      .toBeNull();
  });
  it("não ignora uma resposta curta mais recente para ressuscitar outro assunto", () => {
    const resposta = { ...noticia, created_at: "2026-09-26T10:30:00Z", texto: "Não" };
    expect(assuntoRecenteParaRetomar({ falas: [resposta, noticia], agora, membroFocoId: "andre", nomesMembros: sergio }))
      .toBeNull();
  });
  it("reconhece nome com acento no relato ambíguo entre irmãos", () => {
    const nomesMembros = [{ id: "andre", nome: "André" }, { id: "mario", nome: "Mário" }];
    expect(assuntoRecenteParaRetomar({ falas: [{ ...noticia, texto: "O André vai apresentar uma palestra no dia 7" }], agora, membroFocoId: "andre", nomesMembros }))
      .toContain("André");
  });
});
