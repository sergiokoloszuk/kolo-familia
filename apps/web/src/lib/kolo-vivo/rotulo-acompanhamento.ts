import type { Genero } from "@/lib/ayla/pronomes";

/** Concordância do selo de tempo no Perfil. Sem gênero, a forma é neutra. */
export function rotuloAcompanhamento(
  genero: Genero,
  dias: number,
): string {
  const unidade = dias === 1 ? "dia" : "dias";
  if (genero === "masculino") return `Acompanhado há ${dias} ${unidade}`;
  if (genero === "feminino") return `Acompanhada há ${dias} ${unidade}`;
  return `Em acompanhamento há ${dias} ${unidade}`;
}
