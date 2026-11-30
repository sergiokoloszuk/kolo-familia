import { lerPlanoV51 } from "./contrato";

export type LeituraEvolucao = {
  id: string;
  data: string;
  titulo: string;
  detalhe: string;
};

/**
 * A Evolução lê o Plano V5.1 em `planos.secoes`.
 * Hipótese não entra como fato da família. Plano antigo sem o marcador some daqui.
 */
export function leiturasDoPlanoV51(id: string, secoes: unknown): LeituraEvolucao[] {
  const plano = lerPlanoV51(secoes);
  if (!plano || plano.id !== id) return [];
  const saida: LeituraEvolucao[] = [{
    id: `${id}:plano`,
    data: plano.criadoEm,
    titulo: plano.titulo,
    detalhe: "Plano V5.1 aberto a partir do que a família contou.",
  }];
  for (const r of plano.registros) {
    saida.push({
      id: r.id,
      data: r.em,
      titulo: r.tipo === "tentativa" ? "Tentativa contada" : "Ainda sem oportunidade",
      detalhe: r.relato || "Sem relato.",
    });
    if (r.conquista) {
      saida.push({
        id: `${r.id}:conquista`,
        data: r.conquista.confirmadaEm,
        titulo: "Conquista confirmada pela família",
        detalhe: r.conquista.melhoria,
      });
    }
  }
  return saida;
}
