const DIA_MS = 24 * 60 * 60 * 1000;

export const DIAS_TRIAL_BLACK_FRIDAY = 15;
export const DIAS_TRIAL_NOVO_CADASTRO_BLACK_FRIDAY = 15;
export const DIAS_PARA_ASSINAR_APOS_TRIAL_BLACK_FRIDAY = 7;

// A campanha pública ocupa novembro inteiro: de 01/11/2026 00:00 até o fim de 30/11/2026,
// no horário de Brasília (UTC-3). O fim é exclusivo para evitar dúvidas no
// último milissegundo: 01/12/2026 00:00 já está fora da campanha.
export const INICIO_BLACK_FRIDAY_2026 = "2026-11-01T03:00:00.000Z";
export const FIM_EXCLUSIVO_BLACK_FRIDAY_2026 = "2026-12-01T03:00:00.000Z";

export type JanelaNovoCadastroBlackFriday = {
  elegivel: boolean;
  motivo: string;
  cadastradoEm: string | null;
  trialAte: string | null;
  podeAssinarAte: string | null;
};

export type LinhaAssinaturaBlackFriday = {
  family_account_id: string;
  status: string | null;
  trial_ends_at?: string | null;
  created_at?: string | null;
  cortesia?: boolean | null;
  cortesia_ate?: string | null;
  stripe_subscription_id?: string | null;
  pagamento_falhou_em?: string | null;
};

export type GrupoBlackFriday =
  | "trial_em_curso"
  | "trial_encerrado"
  | "ex_assinante"
  | "pagante"
  | "cortesia"
  | "pagamento_em_recuperacao"
  | "assinatura_pausada"
  | "dados_incompletos";

export const GRUPOS_BLACK_FRIDAY: ReadonlyArray<{
  value: GrupoBlackFriday;
  label: string;
  tratamento: string;
}> = [
  {
    value: "trial_em_curso",
    label: "Período gratuito em curso",
    tratamento: "Pode receber; completa 15 dias de período gratuito, sem perder dias.",
  },
  {
    value: "trial_encerrado",
    label: "Período gratuito encerrado",
    tratamento: "Pode receber; ganha 15 novos dias.",
  },
  {
    value: "ex_assinante",
    label: "Ex-assinante",
    tratamento: "Pode receber somente se a inclusão de ex-assinantes estiver confirmada.",
  },
  {
    value: "pagante",
    label: "Assinante atual",
    tratamento: "Não recebe a promoção.",
  },
  {
    value: "cortesia",
    label: "Cortesia",
    tratamento: "Não recebe e não tem o acesso alterado.",
  },
  {
    value: "pagamento_em_recuperacao",
    label: "Pagamento com problema",
    tratamento: "Não recebe esta promoção; segue o atendimento de cobrança já existente.",
  },
  {
    value: "assinatura_pausada",
    label: "Assinatura pausada",
    tratamento: "Fica fora até existir uma decisão específica.",
  },
  {
    value: "dados_incompletos",
    label: "Precisa de revisão",
    tratamento: "Fica fora por segurança até os dados serem conferidos.",
  },
] as const;

function dataValida(valor: string | null | undefined): number | null {
  if (!valor) return null;
  const ms = new Date(valor).getTime();
  return Number.isFinite(ms) ? ms : null;
}

/**
 * Calcula a jornada individual sem gravar nada e sem consultar o Stripe.
 *
 * Regra aprovada: quem se cadastra durante novembro recebe 15 dias
 * de trial e, depois, mais 7 dias para contratar pelo preço promocional.
 */
export function calcularJanelaNovoCadastroBlackFriday(
  cadastradoEm: string | null | undefined,
): JanelaNovoCadastroBlackFriday {
  const cadastro = dataValida(cadastradoEm);
  const inicio = Date.parse(INICIO_BLACK_FRIDAY_2026);
  const fimExclusivo = Date.parse(FIM_EXCLUSIVO_BLACK_FRIDAY_2026);

  if (cadastro === null) {
    return {
      elegivel: false,
      motivo: "A data de cadastro está ausente ou inválida.",
      cadastradoEm: null,
      trialAte: null,
      podeAssinarAte: null,
    };
  }

  if (cadastro < inicio || cadastro >= fimExclusivo) {
    return {
      elegivel: false,
      motivo: "O cadastro foi feito fora do período da campanha.",
      cadastradoEm: new Date(cadastro).toISOString(),
      trialAte: null,
      podeAssinarAte: null,
    };
  }

  const trialAte = cadastro + DIAS_TRIAL_NOVO_CADASTRO_BLACK_FRIDAY * DIA_MS;
  const podeAssinarAte =
    trialAte + DIAS_PARA_ASSINAR_APOS_TRIAL_BLACK_FRIDAY * DIA_MS;

  return {
    elegivel: true,
    motivo: "Cadastro feito durante a campanha.",
    cadastradoEm: new Date(cadastro).toISOString(),
    trialAte: new Date(trialAte).toISOString(),
    podeAssinarAte: new Date(podeAssinarAte).toISOString(),
  };
}

/** O instante final ainda vale; um milissegundo depois já não vale. */
export function podeAssinarComPrecoBlackFriday(
  agora: string | number | Date,
  janela: JanelaNovoCadastroBlackFriday,
): boolean {
  if (!janela.elegivel || !janela.trialAte || !janela.podeAssinarAte) {
    return false;
  }

  const instante = new Date(agora).getTime();
  const inicioDaCompra = Date.parse(janela.trialAte);
  const fimDaCompra = Date.parse(janela.podeAssinarAte);
  return (
    Number.isFinite(instante) &&
    instante >= inicioDaCompra &&
    instante <= fimDaCompra
  );
}

function cortesiaValida(
  linha: LinhaAssinaturaBlackFriday,
  agora: number,
): boolean {
  if (linha.cortesia !== true) return false;
  const ate = dataValida(linha.cortesia_ate);
  return linha.cortesia_ate == null || (ate !== null && ate > agora);
}

/**
 * Classificação conservadora do público da Black Friday.
 *
 * Qualquer dado ambíguo fica fora. A campanha não pode transformar ausência
 * de informação em autorização para contatar uma família.
 */
export function classificarPublicoBlackFriday(
  linha: LinhaAssinaturaBlackFriday,
  agora: number = Date.now(),
): GrupoBlackFriday {
  if (cortesiaValida(linha, agora)) return "cortesia";

  if (linha.status === "active") return "pagante";

  if (linha.status === "trialing") {
    const fim = dataValida(linha.trial_ends_at);
    if (fim === null) return "dados_incompletos";
    return fim > agora ? "trial_em_curso" : "trial_encerrado";
  }

  // No produto, past_due sem carimbo é o estado deixado por um trial que
  // acabou sem cartão. Com carimbo, é cobrança de assinante em recuperação.
  if (linha.status === "past_due") {
    return linha.pagamento_falhou_em
      ? "pagamento_em_recuperacao"
      : "trial_encerrado";
  }

  if (linha.status === "paused") return "assinatura_pausada";

  if (linha.status === "canceled") {
    return linha.stripe_subscription_id ? "ex_assinante" : "dados_incompletos";
  }

  return "dados_incompletos";
}

export function podeReceberBlackFriday(
  grupo: GrupoBlackFriday,
  incluirExAssinantes: boolean,
): boolean {
  if (grupo === "trial_em_curso" || grupo === "trial_encerrado") return true;
  return grupo === "ex_assinante" && incluirExAssinantes;
}

export type SimulacaoTrialBlackFriday = {
  acao: "completar_15_dias" | "dar_15_novos_dias" | "nenhuma";
  novaData: string | null;
};

/** Calcula a mudança sem gravar nada no banco. Nunca encurta um acesso. */
export function simularTrialBlackFriday(
  linha: LinhaAssinaturaBlackFriday,
  agora: number = Date.now(),
): SimulacaoTrialBlackFriday {
  const grupo = classificarPublicoBlackFriday(linha, agora);

  if (grupo === "trial_em_curso") {
    const inicio = dataValida(linha.created_at);
    const fimAtual = dataValida(linha.trial_ends_at);
    if (inicio === null || fimAtual === null) {
      return { acao: "nenhuma", novaData: null };
    }
    const quinzeDiasDesdeInicio = inicio + DIAS_TRIAL_BLACK_FRIDAY * DIA_MS;
    return {
      acao: "completar_15_dias",
      novaData: new Date(Math.max(fimAtual, quinzeDiasDesdeInicio)).toISOString(),
    };
  }

  if (grupo === "trial_encerrado") {
    return {
      acao: "dar_15_novos_dias",
      novaData: new Date(agora + DIAS_TRIAL_BLACK_FRIDAY * DIA_MS).toISOString(),
    };
  }

  return { acao: "nenhuma", novaData: null };
}

export function resumirPublicoBlackFriday(
  linhas: LinhaAssinaturaBlackFriday[],
  agora: number = Date.now(),
  incluirExAssinantes = true,
) {
  const porGrupo = Object.fromEntries(
    GRUPOS_BLACK_FRIDAY.map((g) => [g.value, 0]),
  ) as Record<GrupoBlackFriday, number>;

  let receberiam = 0;
  for (const linha of linhas) {
    const grupo = classificarPublicoBlackFriday(linha, agora);
    porGrupo[grupo]++;
    if (podeReceberBlackFriday(grupo, incluirExAssinantes)) receberiam++;
  }

  return {
    total: linhas.length,
    receberiam,
    excluidas: linhas.length - receberiam,
    porGrupo,
  };
}
