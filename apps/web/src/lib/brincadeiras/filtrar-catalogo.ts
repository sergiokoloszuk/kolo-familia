import { CHAVES_TEMA } from "@/lib/conducao/temas";
import {
  STATUS_BRINCADEIRA_DEMO,
  type BrincadeiraDemo,
  type StatusBrincadeiraDemo,
} from "./catalogo-demo";

export type FiltrosCatalogo = {
  tema: string | null;
  idade: number | null;
  status: StatusBrincadeiraDemo | null;
};

function primeiro(valor: string | string[] | undefined): string | undefined {
  return Array.isArray(valor) ? valor[0] : valor;
}

export function normalizarFiltrosCatalogo(entrada: {
  tema?: string | string[];
  idade?: string | string[];
  status?: string | string[];
}): FiltrosCatalogo {
  const temaBruto = primeiro(entrada.tema);
  const statusBruto = primeiro(entrada.status);
  const idadeBruta = primeiro(entrada.idade);
  const idadeNumero = idadeBruta == null ? Number.NaN : Number(idadeBruta);

  return {
    tema: temaBruto && CHAVES_TEMA.includes(temaBruto) ? temaBruto : null,
    idade:
      Number.isInteger(idadeNumero) && idadeNumero >= 0 && idadeNumero <= 120
        ? idadeNumero
        : null,
    status:
      statusBruto &&
      STATUS_BRINCADEIRA_DEMO.includes(
        statusBruto as StatusBrincadeiraDemo,
      )
        ? (statusBruto as StatusBrincadeiraDemo)
        : null,
  };
}

export function filtrarCatalogo(
  catalogo: readonly BrincadeiraDemo[],
  filtros: FiltrosCatalogo,
): BrincadeiraDemo[] {
  return catalogo.filter((atividade) => {
    if (filtros.tema && atividade.tema !== filtros.tema) return false;
    if (filtros.status && atividade.status !== filtros.status) return false;
    if (
      filtros.idade != null &&
      (filtros.idade < atividade.idadeMin ||
        filtros.idade > atividade.idadeMax)
    ) {
      return false;
    }
    return true;
  });
}
