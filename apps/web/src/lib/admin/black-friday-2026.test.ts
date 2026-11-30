import { describe, expect, it } from "vitest";
import {
  calcularJanelaNovoCadastroBlackFriday,
  classificarPublicoBlackFriday,
  FIM_EXCLUSIVO_BLACK_FRIDAY_2026,
  INICIO_BLACK_FRIDAY_2026,
  podeAssinarComPrecoBlackFriday,
  podeReceberBlackFriday,
  resumirPublicoBlackFriday,
  simularTrialBlackFriday,
  type LinhaAssinaturaBlackFriday,
} from "./black-friday-2026";

const AGORA = Date.parse("2026-11-01T10:00:00.000Z");
const DIA = 24 * 60 * 60 * 1000;

function linha(
  overrides: Partial<LinhaAssinaturaBlackFriday>,
): LinhaAssinaturaBlackFriday {
  return {
    family_account_id: crypto.randomUUID(),
    status: "trialing",
    created_at: new Date(AGORA - 5 * DIA).toISOString(),
    trial_ends_at: new Date(AGORA + 2 * DIA).toISOString(),
    cortesia: false,
    cortesia_ate: null,
    stripe_subscription_id: null,
    pagamento_falhou_em: null,
    ...overrides,
  };
}

describe("público da Black Friday 2026", () => {
  it("separa trial em curso de trial encerrado pela data real", () => {
    expect(classificarPublicoBlackFriday(linha({}), AGORA)).toBe("trial_em_curso");
    expect(
      classificarPublicoBlackFriday(
        linha({ trial_ends_at: new Date(AGORA - DIA).toISOString() }),
        AGORA,
      ),
    ).toBe("trial_encerrado");
  });

  it("preserva cortesia e a exclui mesmo quando o status parece pagante", () => {
    const grupo = classificarPublicoBlackFriday(
      linha({ status: "active", cortesia: true }),
      AGORA,
    );
    expect(grupo).toBe("cortesia");
    expect(podeReceberBlackFriday(grupo, true)).toBe(false);
  });

  it("exclui assinante atual e cobrança em recuperação", () => {
    expect(classificarPublicoBlackFriday(linha({ status: "active" }), AGORA)).toBe(
      "pagante",
    );
    expect(
      classificarPublicoBlackFriday(
        linha({ status: "past_due", pagamento_falhou_em: new Date(AGORA).toISOString() }),
        AGORA,
      ),
    ).toBe("pagamento_em_recuperacao");
  });

  it("reconhece ex-assinante só quando existe evidência de assinatura", () => {
    expect(
      classificarPublicoBlackFriday(
        linha({ status: "canceled", stripe_subscription_id: "sub_antiga" }),
        AGORA,
      ),
    ).toBe("ex_assinante");
    expect(
      classificarPublicoBlackFriday(
        linha({ status: "canceled", stripe_subscription_id: null }),
        AGORA,
      ),
    ).toBe("dados_incompletos");
  });

  it("inclui ex-assinantes somente quando a escolha está ligada", () => {
    expect(podeReceberBlackFriday("ex_assinante", true)).toBe(true);
    expect(podeReceberBlackFriday("ex_assinante", false)).toBe(false);
  });

  it("trial em curso completa 15 dias no total e nunca perde dias", () => {
    const base = linha({
      created_at: new Date(AGORA - 5 * DIA).toISOString(),
      trial_ends_at: new Date(AGORA + 2 * DIA).toISOString(),
    });
    expect(simularTrialBlackFriday(base, AGORA)).toEqual({
      acao: "completar_15_dias",
      novaData: new Date(AGORA + 10 * DIA).toISOString(),
    });

    const jaMaior = linha({ trial_ends_at: new Date(AGORA + 20 * DIA).toISOString() });
    expect(simularTrialBlackFriday(jaMaior, AGORA).novaData).toBe(
      new Date(AGORA + 20 * DIA).toISOString(),
    );
  });

  it("trial encerrado recebe 15 novos dias apenas na simulação", () => {
    const resultado = simularTrialBlackFriday(
      linha({ trial_ends_at: new Date(AGORA - DIA).toISOString() }),
      AGORA,
    );
    expect(resultado).toEqual({
      acao: "dar_15_novos_dias",
      novaData: new Date(AGORA + 15 * DIA).toISOString(),
    });
  });

  it("resume incluídas e excluídas sem duplicar famílias", () => {
    const linhas = [
      linha({}),
      linha({ trial_ends_at: new Date(AGORA - DIA).toISOString() }),
      linha({ status: "active" }),
      linha({ status: "active", cortesia: true }),
      linha({ status: "canceled", stripe_subscription_id: "sub_antiga" }),
    ];
    expect(resumirPublicoBlackFriday(linhas, AGORA, true)).toMatchObject({
      total: 5,
      receberiam: 3,
      excluidas: 2,
      porGrupo: {
        trial_em_curso: 1,
        trial_encerrado: 1,
        ex_assinante: 1,
        pagante: 1,
        cortesia: 1,
      },
    });
  });
});

describe("datas da Black Friday 2026", () => {
  it("inclui o primeiro instante da campanha e exclui o instante final", () => {
    expect(
      calcularJanelaNovoCadastroBlackFriday(INICIO_BLACK_FRIDAY_2026).elegivel,
    ).toBe(true);
    expect(
      calcularJanelaNovoCadastroBlackFriday(FIM_EXCLUSIVO_BLACK_FRIDAY_2026)
        .elegivel,
    ).toBe(false);
  });

  it("inclui todo o dia 30 de novembro no horário de Brasília", () => {
    expect(
      calcularJanelaNovoCadastroBlackFriday("2026-12-01T02:59:59.999Z")
        .elegivel,
    ).toBe(true);
  });

  it("prova a jornada aprovada de quem entra no último dia", () => {
    const janela = calcularJanelaNovoCadastroBlackFriday(
      "2026-11-30T10:00:00.000Z",
    );

    expect(janela).toEqual({
      elegivel: true,
      motivo: "Cadastro feito durante a campanha.",
      cadastradoEm: "2026-11-30T10:00:00.000Z",
      trialAte: "2026-12-15T10:00:00.000Z",
      podeAssinarAte: "2026-12-22T10:00:00.000Z",
    });
  });

  it("libera a compra apenas depois do trial e até o limite individual", () => {
    const janela = calcularJanelaNovoCadastroBlackFriday(
      "2026-11-30T10:00:00.000Z",
    );

    expect(
      podeAssinarComPrecoBlackFriday("2026-12-15T09:59:59.999Z", janela),
    ).toBe(false);
    expect(
      podeAssinarComPrecoBlackFriday("2026-12-15T10:00:00.000Z", janela),
    ).toBe(true);
    expect(
      podeAssinarComPrecoBlackFriday("2026-12-22T10:00:00.000Z", janela),
    ).toBe(true);
    expect(
      podeAssinarComPrecoBlackFriday("2026-12-22T10:00:00.001Z", janela),
    ).toBe(false);
  });

  it("falha de forma segura quando a data é inválida", () => {
    const janela = calcularJanelaNovoCadastroBlackFriday("data-inválida");
    expect(janela.elegivel).toBe(false);
    expect(podeAssinarComPrecoBlackFriday(Date.now(), janela)).toBe(false);
  });
});
