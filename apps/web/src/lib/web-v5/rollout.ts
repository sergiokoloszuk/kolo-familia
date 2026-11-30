import { alcancaFamilia, estadoDeRollout, listaDeFamilias } from "@/lib/conducao/rollout";

/** Mesmo mecanismo de rollout existente, limitado a staff nesta entrega. */
export function webV5InternaPermitida(params: {
  alvo?: string | null;
  familias?: string | null;
  familyId: string | null;
  isStaff: boolean;
}): boolean {
  if (!params.isStaff || !params.familyId) return false;
  // "admin" exige configuração explícita; on/todas/true não ampliam exposição.
  const estado = estadoDeRollout(params.alvo, "teste", "admin");
  return alcancaFamilia(estado, listaDeFamilias(params.familias), params.familyId);
}
