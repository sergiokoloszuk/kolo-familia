/**
 * Um rótulo só para o cargo gravado em controle_acessos.
 * O cargo identifica a pessoa. A limitação de acesso por cargo ainda não
 * existe no servidor (PEND-244): esta função não concede nem nega nada.
 */
export const ROTULO_CARGO: Record<string, string> = {
  admin_geral: "Geral",
  admin_conteudo: "Conteúdo",
  admin_suporte: "Suporte",
};

export function rotuloCargo(role: string | null | undefined): string {
  if (!role) return "Cargo não gravado";
  return ROTULO_CARGO[role] ?? role;
}
