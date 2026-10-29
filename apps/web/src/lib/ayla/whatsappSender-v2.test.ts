import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ErroEnvioZapi, enviarTexto } from "./whatsappSender";

describe("classificação de resultado externo da Z-API", () => {
  const fetchOriginal = globalThis.fetch;

  beforeEach(() => {
    process.env.ZAPI_INSTANCE_ID = "instancia-teste";
    process.env.ZAPI_TOKEN = "token-teste";
    process.env.ZAPI_CLIENT_TOKEN = "cliente-teste";
  });

  afterEach(() => {
    globalThis.fetch = fetchOriginal;
    vi.restoreAllMocks();
  });

  it("classifica rejeição HTTP como resultado conhecido", async () => {
    globalThis.fetch = vi.fn(async () =>
      new Response("inválido", { status: 422 }),
    ) as typeof fetch;
    const erro = await enviarTexto({ phoneE164: "+5511999999999", texto: "teste" }).catch(
      (e) => e,
    );
    expect(erro).toBeInstanceOf(ErroEnvioZapi);
    expect((erro as ErroEnvioZapi).resultado).toBe("rejeitado");
  });

  it("classifica queda de transporte como resultado desconhecido", async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new Error("socket encerrado");
    }) as typeof fetch;
    const erro = await enviarTexto({ phoneE164: "+5511999999999", texto: "teste" }).catch(
      (e) => e,
    );
    expect(erro).toBeInstanceOf(ErroEnvioZapi);
    expect((erro as ErroEnvioZapi).resultado).toBe("desconhecido");
  });

  it("trata HTTP 200 com corpo ilegível como ambíguo", async () => {
    globalThis.fetch = vi.fn(async () =>
      new Response("não-json", { status: 200 }),
    ) as typeof fetch;
    const erro = await enviarTexto({ phoneE164: "+5511999999999", texto: "teste" }).catch(
      (e) => e,
    );
    expect(erro).toBeInstanceOf(ErroEnvioZapi);
    expect((erro as ErroEnvioZapi).resultado).toBe("desconhecido");
  });
});
