/**
 * Idade da fonte mais confiável.
 * Nascimento confirmado recalcula. Aproximada continua aproximada.
 * Não há caminho que invente uma data.
 */

function anosNaData(data: string, hoje: Date): number | null {
  const dob = new Date(`${data.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(dob.getTime())) return null;
  let anos = hoje.getFullYear() - dob.getFullYear();
  const mes = hoje.getMonth() - dob.getMonth();
  if (mes < 0 || (mes === 0 && hoje.getDate() < dob.getDate())) anos -= 1;
  return anos >= 0 ? anos : null;
}
export type FonteIdade = {
  tipo: "nascimento_confirmado" | "aproximada";
  /** YYYY-MM-DD quando o tipo é nascimento confirmado. */
  data?: string | null;
  anos?: number | null;
  origem: string;
};

export type IdadeResolvida = {
  anos: number | null;
  precisa: "exata" | "aproximada" | "ausente";
  origem: string;
  data: string | null;
};

export function resolverIdade(fontes: readonly FonteIdade[], hoje = new Date()): IdadeResolvida {
  const confirmada = fontes.find((f) => f.tipo === "nascimento_confirmado" && f.data && anosNaData(f.data, hoje) != null);
  if (confirmada?.data) {
    return { anos: anosNaData(confirmada.data, hoje), precisa: "exata", origem: confirmada.origem, data: confirmada.data };
  }
  const aproximada = fontes.find((f) => f.tipo === "aproximada" && typeof f.anos === "number" && f.anos >= 0 && f.anos < 120);
  if (aproximada && typeof aproximada.anos === "number") {
    return { anos: aproximada.anos, precisa: "aproximada", origem: aproximada.origem, data: null };
  }
  return { anos: null, precisa: "ausente", origem: "", data: null };
}

export function fraseDeIdade(idade: IdadeResolvida): string {
  if (idade.anos == null) return "";
  if (idade.precisa === "aproximada") return `cerca de ${idade.anos} anos (idade aproximada, sem data de nascimento)`;
  return `${idade.anos} anos`;
}
