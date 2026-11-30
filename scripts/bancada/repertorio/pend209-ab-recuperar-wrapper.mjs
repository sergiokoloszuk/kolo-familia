/**
 * Adaptador exclusivo da bancada PEND-209.
 *
 * A produção continua chamando `recuperar.ts` diretamente. Este módulo só é
 * resolvido pelo loader de `pend209-ab-local.mjs` para comparar o mesmo turno
 * com e sem um conteúdo editorial local, sem gravar catálogo ou mudar runtime.
 */
import {
  blocoBoasPraticas as blocoReal,
  recuperarBoasPraticas as recuperarReal,
} from "../../../apps/web/src/lib/conhecimento/recuperar.ts";
import { AMOSTRA_PEND209_LOCAL } from "../../../apps/web/src/lib/conhecimento/guia-de-teste.fixture.ts";

export const recuperarBoasPraticas = recuperarReal;

export function blocoBoasPraticas(bps) {
  const prova = globalThis.__PEND209_AB_LOCAL__ ?? {};
  const comGuia = prova.guiaTablet
    ? bps.map((bp) =>
        bp.id === AMOSTRA_PEND209_LOCAL.tablet_transicao.bpId
          ? { ...bp, guia_de_teste: AMOSTRA_PEND209_LOCAL.tablet_transicao.guia }
          : bp,
      )
    : bps;
  const escola = prova.escola ? [AMOSTRA_PEND209_LOCAL[prova.escola]] : [];
  return blocoReal(comGuia, escola);
}
