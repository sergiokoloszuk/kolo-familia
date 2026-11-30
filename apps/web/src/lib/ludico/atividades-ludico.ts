/**
 * Catálogo fixo do bloco visual (ludico5: Primeiro e depois e Kit).
 * Emoji é figura provisória, como o próprio protótipo avisa.
 * O nome é o que se grava — a ordem da lista pode mudar sem trocar o cartão da criança.
 */

export const ATIVIDADES = [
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

export type NomeAtividade = (typeof ATIVIDADES)[number]["nome"];

const NOMES = new Set<string>(ATIVIDADES.map((a) => a.nome));

export function atividadePorNome(nome: string | null | undefined) {
  if (!nome || !NOMES.has(nome)) return null;
  return ATIVIDADES.find((a) => a.nome === nome) ?? null;
}

export const LUGARES_KIT = [
  { id: "consultorio", nome: "Consultório" },
  { id: "restaurante", nome: "Restaurante" },
  { id: "fila", nome: "Fila" },
  { id: "carro", nome: "Viagem de carro" },
] as const;

export type LugarKit = (typeof LUGARES_KIT)[number]["id"];

export function lugarDoKit(id: string | null | undefined): LugarKit {
  return LUGARES_KIT.some((l) => l.id === id) ? (id as LugarKit) : "consultorio";
}

/** O atalho do Kit anuncia a lagarta. Abrir outro bichinho é o defeito do protótipo. */
export const CRONOMETRO_DO_KIT = { tema: "lagarta", minutos: 5 } as const;

const MINUTOS_DA_ESPERA = [3, 5, 10, 15] as const;

export function minutosAnunciados(minutos: number | null | undefined): number {
  if (minutos != null && (MINUTOS_DA_ESPERA as readonly number[]).includes(minutos)) return minutos;
  return CRONOMETRO_DO_KIT.minutos;
}

export function hrefDoCronometroDoKit(minutos?: number | null): string {
  const m = minutosAnunciados(minutos);
  return `/ludico/timer?tema=${CRONOMETRO_DO_KIT.tema}&minutos=${m}&origem=kit`;
}

export const CARTOES_DO_KIT = [
  { nome: "Pausa", emoji: "✋" },
  { nome: "Água", emoji: "💧" },
  { nome: "Banheiro", emoji: "🚽" },
  { nome: "Barulho demais", emoji: "🔇" },
] as const;

export const AVISO_CAA =
  "Estes cartões são um apoio para casa. Não substituem a fonoaudióloga nem a comunicação alternativa indicada por profissionais.";

export function textoDaBrincadeiraDeEspera(nomeCrianca: string) {
  const nome = nomeCrianca.trim() || "a criança";
  return {
    titulo: "Eu vejo com meus olhinhos",
    como: "Escolha algo à vista e diga só a cor: “Eu vejo algo amarelo!”",
    durante: `${nome} aponta ou fala o que acha. Apontar vale como resposta.`,
    fim: "Troquem de papel: agora ela escolhe e você adivinha.",
  };
}
