"use client";

import { useSyncExternalStore } from "react";

type Troca = {
  escopo: string | null;
  destinoId: string | null;
  pendente: boolean;
  gravada: boolean;
  versao: number;
};
const inicial: Troca = { escopo: null, destinoId: null, pendente: false, gravada: false, versao: 0 };
let atual = inicial;
const ouvintes = new Set<() => void>();
function publicar(novo: Troca) { atual = novo; ouvintes.forEach((ouvir) => ouvir()); }
function assinar(ouvir: () => void) { ouvintes.add(ouvir); return () => { ouvintes.delete(ouvir); }; }

/** Só coordena a tela durante a troca; não persiste identidade nem dados. */
export function escopoDasCriancas(ids: string[]) { return [...ids].sort().join("|"); }
export function useTrocaCrianca() { return useSyncExternalStore(assinar, () => atual, () => inicial); }
export function iniciarTrocaCrianca(escopo: string, destinoId: string): number | null {
  if (atual.pendente && atual.escopo === escopo) return null;
  const versao = atual.versao + 1;
  publicar({ escopo, destinoId, pendente: true, gravada: false, versao });
  return versao;
}
export function confirmarCookieDaTroca(versao: number) {
  if (atual.versao === versao) publicar({ ...atual, gravada: true });
}
export function confirmarTelaDaCrianca(escopo: string, membroId: string) {
  if (atual.escopo === escopo && atual.destinoId === membroId && atual.pendente && atual.gravada)
    publicar({ ...atual, pendente: false });
}
export function cancelarTrocaCrianca(versao: number, anteriorId: string) {
  if (atual.versao === versao) publicar({ ...atual, destinoId: anteriorId, pendente: false, gravada: false });
}
