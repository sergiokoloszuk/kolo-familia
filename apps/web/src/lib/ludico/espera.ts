/**
 * Relato da espera. Três “Esperou bem” no mesmo tempo são resultado observado.
 * Subir o tempo é um experimento que a família pode recusar e desfazer.
 * Nada aqui declara que a criança está pronta, e o histórico não nasce preenchido.
 */

export type RelatoEspera = "bem" | "ajuda" | "dificil";

export const RELATOS_ESPERA: { id: RelatoEspera; rotulo: string }[] = [
  { id: "bem", rotulo: "Esperou bem" },
  { id: "ajuda", rotulo: "Esperou com ajuda" },
  { id: "dificil", rotulo: "Foi difícil hoje" },
];

/** Escada do protótipo, sem o rótulo “quando já espera bem”. */
const ESCADA = [3, 5, 10, 15] as const;

export type ConviteDeTempo = {
  atual: number;
  proximo: number;
  vezes: number;
  titulo: string;
  texto: string;
};

export function conviteDeTempo(duracaoMin: number, vezesBem: number): ConviteDeTempo | null {
  if (vezesBem < 3) return null;
  const i = ESCADA.indexOf(duracaoMin as (typeof ESCADA)[number]);
  if (i < 0 || i === ESCADA.length - 1) return null;
  const proximo = ESCADA[i + 1]!;
  return {
    atual: duracaoMin,
    proximo,
    vezes: vezesBem,
    titulo: "Quer experimentar um pouco mais de tempo?",
    texto: `Vocês registraram ${vezesBem} esperas que correram bem com ${duracaoMin} minutos. Quer tentar ${proximo} minutos da próxima vez?`,
  };
}

export function textoAoRecusar(atual: number): string {
  return `Continuar com ${atual} por enquanto`;
}

export function textoAoVoltar(anterior: number): string {
  return `Voltar para ${anterior} minutos`;
}
