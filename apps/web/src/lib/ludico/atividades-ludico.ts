export const ATIVIDADES_PRIMEIRO_DEPOIS = [
  { nome: "Lição", emoji: "✏️", cor: "#FFF1C7" },
  { nome: "Brincar", emoji: "🧸", cor: "#F3EBFC" },
  { nome: "Banho", emoji: "🛁", cor: "#E3F1FA" },
  { nome: "Comer", emoji: "🍎", cor: "#FDE8E4" },
  { nome: "Dormir", emoji: "😴", cor: "#E9E6F8" },
  { nome: "Escola", emoji: "🏫", cor: "#FFF1C7" },
  { nome: "Escovar os dentes", emoji: "🪥", cor: "#E3F1FA" },
  { nome: "Sair de casa", emoji: "🚪", cor: "#EAF1E3" },
  { nome: "Parque", emoji: "🛝", cor: "#EAF1E3" },
  { nome: "Tablet", emoji: "📱", cor: "#F3EBFC" },
  { nome: "Desenhar", emoji: "🖍️", cor: "#FDE8E4" },
  { nome: "História", emoji: "📖", cor: "#FFF1C7" },
  { nome: "Princesa", emoji: "👑", cor: "#F3EBFC" },
  { nome: "Música", emoji: "🎵", cor: "#E3F1FA" },
  { nome: "Carro", emoji: "🚗", cor: "#E9E6F8" },
  { nome: "Médico", emoji: "🩺", cor: "#FDE8E4" },
] as const;

export type NomeAtividadePrimeiroDepois =
  (typeof ATIVIDADES_PRIMEIRO_DEPOIS)[number]["nome"];

export function atividadePrimeiroDepois(nome: NomeAtividadePrimeiroDepois) {
  return ATIVIDADES_PRIMEIRO_DEPOIS.find((atividade) => atividade.nome === nome)!;
}
