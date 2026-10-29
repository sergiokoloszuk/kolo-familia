import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/log", () => ({ logEvent: vi.fn(async () => {}) }));

import {
  concluirTurnoV2,
  executarPublicacaoTurnoV2,
  finalizarEnvioTurnoV2,
  iniciarEnvioTurnoV2,
  reivindicarTurnoV2,
  reservarPublicacaoTurnoV2,
  recuperarTurnosExpiradosV2,
  turnoV2Ativo,
  type ControleTurnoV2,
} from "./turno-coordenacao";

type RpcResposta = { data: unknown; error: null | { message: string; code?: string } };

function cliente(respostas: RpcResposta[]) {
  const rpc = vi.fn<
    (nome: string, args?: Record<string, unknown>) => Promise<RpcResposta>
  >(async () => respostas.shift() ?? { data: null, error: null });
  return { rpc };
}

function controle(): ControleTurnoV2 {
  return {
    familyId: "fam-1",
    tentativaId: "tent-1",
    leaseId: "lease-1",
    versao: 7,
    fencingToken: 12,
    inboundIds: ["in-1", "in-2"],
    leaseExpiraEm: "2026-10-29T12:00:00.000Z",
    proximaParte: 1,
  };
}

describe("coordenação de turnos V2A", () => {
  const flagOriginal = process.env.AYLA_TURNO_V2_ENABLED;

  beforeEach(() => {
    process.env.AYLA_TURNO_V2_ENABLED = "false";
  });

  afterEach(() => {
    process.env.AYLA_TURNO_V2_ENABLED = flagOriginal;
    vi.restoreAllMocks();
  });

  it("mantém a feature desligada por padrão e exige o valor exato true", () => {
    delete process.env.AYLA_TURNO_V2_ENABLED;
    expect(turnoV2Ativo()).toBe(false);
    process.env.AYLA_TURNO_V2_ENABLED = "TRUE";
    expect(turnoV2Ativo()).toBe(false);
    process.env.AYLA_TURNO_V2_ENABLED = "true";
    expect(turnoV2Ativo()).toBe(true);
  });

  it("reconstrói a reivindicação com versão e fencing token", async () => {
    const db = cliente([
      {
        data: {
          status: "reivindicado",
          tentativa_id: "tent-1",
          lease_id: "lease-1",
          versao: 7,
          fencing_token: 12,
          lease_expira_em: "2026-10-29T12:00:00.000Z",
          inbound_ids: ["in-1", "in-2"],
          textos: ["primeira", "segunda"],
        },
        error: null,
      },
    ]);
    const r = await reivindicarTurnoV2(db as never, "fam-1");
    expect(r).toMatchObject({
      status: "reivindicado",
      controle: { versao: 7, fencingToken: 12, inboundIds: ["in-1", "in-2"] },
      textos: ["primeira", "segunda"],
    });
  });

  it("falha fechada quando a reserva atômica rejeita um turno obsoleto", async () => {
    const db = cliente([{ data: { status: "obsoleta" }, error: null }]);
    expect(
      await reservarPublicacaoTurnoV2(db as never, controle(), {
        tipo: "texto",
        payload: { texto: "resposta" },
      }),
    ).toBe(false);
  });

  it("reserva, inicia e finaliza usando o mesmo fencing token", async () => {
    const db = cliente([
      { data: { status: "reservada", outbox_id: "out-1" }, error: null },
      { data: { status: "enviando" }, error: null },
      { data: { status: "enviada" }, error: null },
    ]);
    const c = controle();
    expect(
      await reservarPublicacaoTurnoV2(db as never, c, {
        tipo: "texto",
        payload: { texto: "resposta" },
      }),
    ).toBe(true);
    expect(await iniciarEnvioTurnoV2(db as never, c)).toBe(true);
    await finalizarEnvioTurnoV2(db as never, c, "enviada", {
      providerMessageIds: ["zapi-1"],
    });
    const chamadas = db.rpc.mock.calls;
    expect(chamadas.map((c) => c[0])).toEqual([
      "ayla_turno_v2_reservar_publicacao",
      "ayla_turno_v2_iniciar_envio",
      "ayla_turno_v2_finalizar_envio",
    ]);
    expect(chamadas.every((c) => (c[1] as Record<string, unknown>).p_fencing_token === 12)).toBe(true);
    expect(c.outboxPendente).toBeUndefined();
  });

  it("registra resultado ambíguo sem converter em falha retentável", async () => {
    const db = cliente([{ data: { status: "ambigua" }, error: null }]);
    const c = controle();
    c.outboxPendente = { id: "out-1", parte: "texto-1" };
    await finalizarEnvioTurnoV2(db as never, c, "ambigua", {
      erroCodigo: "ZAPI_RESULTADO_DESCONHECIDO",
    });
    expect(db.rpc).toHaveBeenCalledWith(
      "ayla_turno_v2_finalizar_envio",
      expect.objectContaining({ p_resultado: "ambigua" }),
    );
  });

  it("protege publicação adicional com reserva, fence e finalização", async () => {
    const db = cliente([
      { data: { status: "reservada", outbox_id: "out-doc" }, error: null },
      { data: { status: "enviando" }, error: null },
      { data: { status: "enviada" }, error: null },
    ]);
    const enviar = vi.fn(async () => ({ messageId: "zapi-doc", raw: {} }));
    const r = await executarPublicacaoTurnoV2(
      db as never,
      controle(),
      { tipo: "documento", payload: { midia_path: "fam/plano/a.pdf" } },
      enviar,
    );
    expect(r.status).toBe("enviada");
    expect(enviar).toHaveBeenCalledTimes(1);
    expect(db.rpc.mock.calls.map((c) => c[0])).toEqual([
      "ayla_turno_v2_reservar_publicacao",
      "ayla_turno_v2_iniciar_envio",
      "ayla_turno_v2_finalizar_envio",
    ]);
  });

  it("marca como ambígua a publicação adicional com transporte inconclusivo", async () => {
    const db = cliente([
      { data: { status: "reservada", outbox_id: "out-doc" }, error: null },
      { data: { status: "enviando" }, error: null },
      { data: { status: "ambigua" }, error: null },
    ]);
    const r = await executarPublicacaoTurnoV2(
      db as never,
      controle(),
      { tipo: "documento", payload: { midia_path: "fam/plano/a.pdf" } },
      async () => {
        throw new Error("fetch failed");
      },
    );
    expect(r.status).toBe("ambigua");
    expect(db.rpc).toHaveBeenLastCalledWith(
      "ayla_turno_v2_finalizar_envio",
      expect.objectContaining({ p_resultado: "ambigua" }),
    );
  });

  it("libera o lease no finally sem depender do caminho de saída", async () => {
    const db = cliente([{ data: { status: "concluida" }, error: null }]);
    await concluirTurnoV2(db as never, controle(), "retorno_antecipado");
    expect(db.rpc).toHaveBeenCalledWith(
      "ayla_turno_v2_concluir",
      expect.objectContaining({ p_lease_id: "lease-1", p_fencing_token: 12 }),
    );
  });

  it("não trata fence rejeitado como conclusão bem-sucedida", async () => {
    const db = cliente([{ data: { status: "fence_rejeitado" }, error: null }]);
    const c = controle();
    await expect(concluirTurnoV2(db as never, c, "fim")).rejects.toThrow(
      "Conclusão V2 rejeitada",
    );
    expect(c.preservarLeaseAteRecuperacao).toBe(true);
  });

  it("não consulta recuperação com a flag desligada", async () => {
    const db = cliente([]);
    expect(await recuperarTurnosExpiradosV2(db as never)).toEqual([]);
    expect(db.rpc).not.toHaveBeenCalled();
  });
});
