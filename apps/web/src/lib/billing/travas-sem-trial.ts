/**
 * Travas definitivas da política sem Trial.
 *
 * O relatório das 10h e o health só confirmam o fechamento quando o banco
 * grava estes dois valores. A migração 0105 é quem os escreve. `pausada`
 * (deixada pela 0104) ainda não é encerramento.
 */

export const CHAVE_POLITICA_TRIAL = "politica_trial";
export const VALOR_POLITICA_TRIAL_DEFINITIVA = "encerrado_definitivo_v1";
export const VALOR_BLACK_FRIDAY_ENCERRADA = "encerrada";

export function politicaTrialDefinitivaConfirmada(valor: string | null | undefined): boolean {
  return String(valor ?? "").trim() === VALOR_POLITICA_TRIAL_DEFINITIVA;
}

export function blackFridayEncerrada(valor: string | null | undefined): boolean {
  return String(valor ?? "").trim() === VALOR_BLACK_FRIDAY_ENCERRADA;
}

export function travasSemTrialConfirmadas(params: {
  politicaTrial: string | null | undefined;
  blackFridayEstado: string | null | undefined;
}): boolean {
  return politicaTrialDefinitivaConfirmada(params.politicaTrial)
    && blackFridayEncerrada(params.blackFridayEstado);
}
