import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ilustrarCards } from "./gerar";

const modelo = vi.hoisted(() => ({
  gerar: vi.fn(),
  ilustrar: vi.fn(),
}));
vi.mock("@/lib/imagem/generate", () => ({
  gerarImagem: modelo.gerar,
  gerarImagemComReferencia: modelo.ilustrar,
}));
vi.mock("@/lib/billing/logar", () => ({ logarUsoApi: async () => {} }));

const family = "00000000-0000-4000-8000-000000000301";
const mascote = `${family}/cena/qa-mascote.jpeg`;
const card = (n: number) => `${family}/cena/qa-card-${n}.jpeg`;
function cliente() {
  const baixar = vi.fn(async () => ({
    data: new Blob([new Uint8Array([255, 216, 255, 0])]), error: null,
  }));
  const db = { storage: { from: () => ({ download: baixar }) } } as unknown as SupabaseClient;
  return { db, baixar };
}
const params = () => ({
  familyAccountId: family,
  tema: "animais",
  mascoteDescricao: "personagem fictício",
  cards: [0, 1, 2].map(i => ({ atividade: `Etapa ${i}`, nome_tematico: `Etapa ${i}`, cena: `Cena fictícia ${i}` })),
});
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", vi.fn(() => { throw Error("REDE_PROIBIDA"); }));
  modelo.gerar.mockResolvedValue({ url: mascote, storage_path: mascote });
  let n = 0;
  modelo.ilustrar.mockImplementation(async () => ({ url: card(++n), storage_path: card(n) }));
});

describe("ilustrador real com modelo/Storage fictícios", () => {
  it("entrega o personagem e cada cartão ao callback antes do retorno do lote", async () => {
    const { db } = cliente();const eventos: string[] = [];
    const r = await ilustrarCards(db, { ...params(),
      aoMascotePronto: async url => { eventos.push(url); },
      aoCardPronto: async (_i, url) => { eventos.push(url); },
    });
    expect(eventos[0]).toBe(mascote);expect(eventos).toHaveLength(4);
    expect(new Set(eventos.slice(1))).toEqual(new Set(r.imagens));
    expect(modelo.ilustrar).toHaveBeenCalledTimes(3);
  });
  it("retry individual só chama o modelo para o índice permitido", async () => {
    const { db } = cliente();const salvo = card(90);const callbacks = vi.fn(async () => {});
    const r = await ilustrarCards(db, { ...params(), referenciaUrl: mascote,
      arteExistente: [salvo, null, null], indicesParaGerar: [1], aoCardPronto: callbacks,
    });
    expect(modelo.gerar).not.toHaveBeenCalled();expect(modelo.ilustrar).toHaveBeenCalledTimes(1);
    expect(r.imagens[0]).toBe(salvo);expect(r.imagens[1]).toBeTruthy();expect(r.imagens[2]).toBeNull();
    expect(callbacks).toHaveBeenCalledExactlyOnceWith(1, r.imagens[1]);
  });
  it("sem índice pendente não baixa referência nem chama modelo", async () => {
    const { db, baixar } = cliente();
    const r = await ilustrarCards(db, { ...params(), referenciaUrl: mascote,
      arteExistente: [card(90), card(91), null], indicesParaGerar: [],
    });
    expect(r.imagens).toEqual([card(90), card(91), null]);expect(baixar).not.toHaveBeenCalled();
    expect(modelo.gerar).not.toHaveBeenCalled();expect(modelo.ilustrar).not.toHaveBeenCalled();
  });
  it("um callback que falha não deixa outros workers executando após o retorno", async () => {
    const { db } = cliente();const concluidos: number[] = [];
    await expect(ilustrarCards(db, { ...params(), referenciaUrl: mascote,
      aoCardPronto: async i => { if (i === 0) throw Error("FALHA_PERSISTENCIA_FICTICIA");concluidos.push(i); },
    })).rejects.toThrow("FALHA_PERSISTENCIA_FICTICIA");
    expect(concluidos).toEqual([1, 2]);const aposRetorno = [...concluidos];
    await Promise.resolve();expect(concluidos).toEqual(aposRetorno);
  });
});
