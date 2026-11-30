import { beforeEach, describe, expect, it, vi } from "vitest";

const { enviarTextoMock, logServerErrorMock } = vi.hoisted(() => ({
  enviarTextoMock: vi.fn(),
  logServerErrorMock: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/ayla/whatsappSender", () => ({
  enviarTexto: enviarTextoMock,
}));
vi.mock("@/lib/log", () => ({
  logServerError: logServerErrorMock,
}));

import {
  confirmarCodigoDemonstracao,
  hashCodigoDemonstracao,
  hashTelefoneDemonstracao,
  hashTokenDemonstracao,
  mascararTelefone,
  normalizarTelefoneDemonstracao,
  solicitarCodigoDemonstracao,
} from "./identidade";

const SEGREDO = "segredo-de-teste-com-mais-de-trinta-e-dois-caracteres";

type RpcResult = { data: unknown; error: Error | null };

function adminCom(respostas: Record<string, RpcResult | RpcResult[]>) {
  const contadores = new Map<string, number>();
  const rpc = vi.fn(async (nome: string) => {
    const resposta = respostas[nome];
    if (Array.isArray(resposta)) {
      const indice = contadores.get(nome) ?? 0;
      contadores.set(nome, indice + 1);
      return resposta[Math.min(indice, resposta.length - 1)];
    }
    return resposta ?? { data: null, error: new Error(`RPC inesperada: ${nome}`) };
  });
  return { cliente: { rpc } as never, rpc };
}

const entrada = {
  nome: "Karina",
  email: "karina@example.com",
  whatsapp: "(11) 99999-9999",
  assunto: "Comunicação" as const,
  desafio: "Meu filho se frustra quando precisa pedir ajuda.",
  aceitaNovidades: false,
};

describe("identidade da demonstração pública", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    enviarTextoMock.mockResolvedValue({ ok: true });
  });

  it("normaliza telefone brasileiro e mascara sem devolvê-lo inteiro", () => {
    expect(normalizarTelefoneDemonstracao("(11) 99999-9999")).toBe("+5511999999999");
    expect(normalizarTelefoneDemonstracao("+55 11 99999-9999")).toBe("+5511999999999");
    expect(normalizarTelefoneDemonstracao("123")).toBeNull();
    expect(mascararTelefone("+5511999999999")).toBe("(11) *****-9999");
  });

  it("colapsa a variação brasileira com e sem nono dígito na mesma identidade", () => {
    expect(hashTelefoneDemonstracao(SEGREDO, "+5511999999999")).toBe(
      hashTelefoneDemonstracao(SEGREDO, "+551199999999"),
    );
  });

  it("amarra o hash do código ao token da sessão", () => {
    const a = hashTokenDemonstracao("sessao-a");
    const b = hashTokenDemonstracao("sessao-b");
    expect(hashCodigoDemonstracao(SEGREDO, a, "123456")).not.toBe(
      hashCodigoDemonstracao(SEGREDO, b, "123456"),
    );
  });

  it("reserva antes do envio e nunca devolve o código ao chamador", async () => {
    const { cliente, rpc } = adminCom({
      preparar_demonstracao_otp: { data: [{ status: "pronto", segundos_restantes: 0, reenvios: 0 }], error: null },
      finalizar_envio_demonstracao_otp: { data: true, error: null },
    });

    const resultado = await solicitarCodigoDemonstracao(cliente, entrada, SEGREDO);

    expect(resultado.ok).toBe(true);
    expect(enviarTextoMock).toHaveBeenCalledTimes(1);
    expect(enviarTextoMock.mock.calls[0][0].phoneE164).toBe("+5511999999999");
    expect(enviarTextoMock.mock.calls[0][0].texto).toMatch(/\d{6}/);
    expect(JSON.stringify(resultado)).not.toMatch(/c[oó]digo/i);
    expect(rpc.mock.calls.map((c) => c[0])).toEqual([
      "preparar_demonstracao_otp",
      "finalizar_envio_demonstracao_otp",
    ]);
  });

  it("respeita o cooldown durável sem enviar outra mensagem", async () => {
    const { cliente } = adminCom({
      preparar_demonstracao_otp: { data: [{ status: "cooldown", segundos_restantes: 41, reenvios: 0 }], error: null },
    });

    const resultado = await solicitarCodigoDemonstracao(cliente, entrada, SEGREDO);

    expect(resultado).toEqual({ ok: false, motivo: "cooldown", segundosRestantes: 41 });
    expect(enviarTextoMock).not.toHaveBeenCalled();
  });

  it("libera a reserva quando o provedor recusa o envio", async () => {
    enviarTextoMock.mockRejectedValueOnce(new Error("provider fora"));
    const { cliente, rpc } = adminCom({
      preparar_demonstracao_otp: { data: [{ status: "pronto", segundos_restantes: 0, reenvios: 0 }], error: null },
      finalizar_envio_demonstracao_otp: { data: true, error: null },
    });

    const resultado = await solicitarCodigoDemonstracao(cliente, entrada, SEGREDO);

    expect(resultado).toEqual({ ok: false, motivo: "envio_falhou" });
    expect(rpc.mock.calls[1][1]).toMatchObject({ p_enviado: false });
  });

  it("confirma, retoma o tempo restante e bloqueia novo uso conforme a RPC", async () => {
    const token = "token-opaco";
    const cenarios = [
      { data: [{ status: "verificada", segundos_restantes: 0 }], error: null },
      { data: [{ status: "retomar", segundos_restantes: 321 }], error: null },
      { data: [{ status: "ja_usou", segundos_restantes: 0 }], error: null },
    ];
    const { cliente } = adminCom({ confirmar_demonstracao_otp: cenarios });

    await expect(confirmarCodigoDemonstracao(cliente, { token, codigo: "123456" }, SEGREDO)).resolves.toEqual({
      ok: true,
      estado: "verificada",
      segundosRestantes: 0,
    });
    await expect(confirmarCodigoDemonstracao(cliente, { token, codigo: "123456" }, SEGREDO)).resolves.toEqual({
      ok: true,
      estado: "retomar",
      segundosRestantes: 321,
    });
    await expect(confirmarCodigoDemonstracao(cliente, { token, codigo: "123456" }, SEGREDO)).resolves.toEqual({
      ok: false,
      motivo: "ja_usou",
    });
  });
});
