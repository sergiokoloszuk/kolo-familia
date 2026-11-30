const MS_DIA = 86_400_000;
const CORTE_SEM_TRIAL_ADMIN = Date.parse("2026-12-01T00:00:00-03:00");
const DATA_BRASILIA = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" });
function diaCivil(data: Date): number {
  const p = Object.fromEntries(DATA_BRASILIA.formatToParts(data).filter(p => p.type !== "literal").map(p => [p.type, Number(p.value)]));
  return Date.UTC(p.year, p.month - 1, p.day) / MS_DIA;
}
function valida(valor: string | null | undefined): Date | null { if (!valor) return null; const d = new Date(valor); return Number.isFinite(d.getTime()) ? d : null; }
export type ParticipacaoBlackFridayTrial = { trial_inicio_em?: string | null; trial_fim_em?: string | null } | null;
export type ResumoTrialAdmin = {
  regime: "historico" | "sem_trial" | "incerto";
  diasUsados: number | null; diasRestantes: number | null; duracaoDias: 15 | null;
  fimCalculado: string | null; fimRegistrado: string | null; divergencia: boolean;
};
/** Projeção somente leitura da regra aprovada em 30/11/2026. Não concede,
 * estende, remove ou recalcula acesso; o fim persistido continua separado. */
export function resumoTrialAdmin({ inicioPadrao, fim, hoje }: {
  inicioPadrao: string; fim?: string | null; hoje: Date;
  participacaoBlackFriday?: ParticipacaoBlackFridayTrial;
}): ResumoTrialAdmin {
  const inicio = valida(inicioPadrao); const gravado = valida(fim);
  const base = { diasUsados: null, diasRestantes: null, duracaoDias: null, fimCalculado: null, fimRegistrado: gravado ? fim ?? null : null, divergencia: false };
  if (!inicio || !Number.isFinite(hoje.getTime())) return { ...base, regime: "incerto" };
  if (inicio.getTime() >= CORTE_SEM_TRIAL_ADMIN) return { ...base, regime: "sem_trial", divergencia: gravado != null };
  const fimCalculado = new Date(inicio.getTime() + 15 * MS_DIA);
  return { regime: "historico", duracaoDias: 15, diasUsados: Math.min(15, Math.max(1, diaCivil(hoje) - diaCivil(inicio) + 1)), diasRestantes: diaCivil(fimCalculado) - diaCivil(hoje), fimCalculado: fimCalculado.toISOString(), fimRegistrado: base.fimRegistrado, divergencia: gravado != null && gravado.getTime() !== fimCalculado.getTime() };
}
const formatar = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
export function descricaoTrialAdmin(resumo: ResumoTrialAdmin): string {
  if (resumo.regime === "sem_trial") return resumo.divergencia ? "Assinatura direta · há prazo legado registrado; conferir sem alterar o acesso." : "Assinatura direta";
  if (resumo.regime === "incerto" || !resumo.fimCalculado) return "Data de entrada não confirmada";
  const calculado = "Trial histórico · dia " + resumo.diasUsados + "/15 · fim calculado " + formatar(resumo.fimCalculado);
  return resumo.divergencia && resumo.fimRegistrado ? calculado + " · fim registrado " + formatar(resumo.fimRegistrado) + " (divergente; preservado)" : calculado;
}
