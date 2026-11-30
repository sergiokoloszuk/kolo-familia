import { getStripeClient } from "@/lib/stripe/client";

/**
 * Contrato da oferta de Black Friday 2026.
 *
 * Este módulo é deliberadamente inerte: ele apenas reconhece e confere o
 * preço promocional. Nenhum checkout importa esta oferta ainda. A ativação
 * depende das regras de prazo/elegibilidade, da prévia e do teste controlado.
 */
export const OFERTA_BLACK_FRIDAY_2026 = {
  chave: "black_friday_2026",
  valorCentavos: 3_990,
  moeda: "brl",
  intervalo: "month",
  intervaloCount: 1,
} as const;

export type PriceDaOferta = {
  id: string;
  active: boolean;
  currency: string;
  unit_amount: number | null;
  recurring: null | {
    interval: string;
    interval_count: number;
  };
};

export type ConferenciaOfertaBlackFriday = {
  ok: boolean;
  priceId: string | null;
  problema: string | null;
};

export function priceIdBlackFriday(): string {
  return process.env.STRIPE_PRICE_ID_BLACK_FRIDAY?.trim() ?? "";
}

export function conferirOfertaBlackFriday(
  price: PriceDaOferta,
  priceIdConfigurado = priceIdBlackFriday(),
): ConferenciaOfertaBlackFriday {
  if (!priceIdConfigurado) {
    return {
      ok: false,
      priceId: null,
      problema: "STRIPE_PRICE_ID_BLACK_FRIDAY não está configurada.",
    };
  }
  if (price.id !== priceIdConfigurado) {
    return {
      ok: false,
      priceId: priceIdConfigurado,
      problema: "O preço consultado não é o preço promocional configurado.",
    };
  }
  if (!price.active) {
    return {
      ok: false,
      priceId: price.id,
      problema: "O preço promocional está arquivado no Stripe.",
    };
  }
  if (price.currency !== OFERTA_BLACK_FRIDAY_2026.moeda) {
    return {
      ok: false,
      priceId: price.id,
      problema: "O preço promocional não está em reais.",
    };
  }
  if (price.unit_amount !== OFERTA_BLACK_FRIDAY_2026.valorCentavos) {
    return {
      ok: false,
      priceId: price.id,
      problema: "O preço promocional não é R$ 39,90.",
    };
  }
  const recorrencia = price.recurring;
  if (
    !recorrencia ||
    recorrencia.interval !== OFERTA_BLACK_FRIDAY_2026.intervalo ||
    (recorrencia.interval_count ?? 1) !== OFERTA_BLACK_FRIDAY_2026.intervaloCount
  ) {
    return {
      ok: false,
      priceId: price.id,
      problema: "O preço promocional não cobra uma vez por mês.",
    };
  }

  return { ok: true, priceId: price.id, problema: null };
}

/** Consulta somente de leitura. Não cria checkout, assinatura ou cobrança. */
export async function lerOfertaBlackFridayNoStripe(): Promise<ConferenciaOfertaBlackFriday> {
  const priceId = priceIdBlackFriday();
  if (!priceId) {
    return {
      ok: false,
      priceId: null,
      problema: "STRIPE_PRICE_ID_BLACK_FRIDAY não está configurada.",
    };
  }

  try {
    const price = await getStripeClient().prices.retrieve(priceId);
    return conferirOfertaBlackFriday(price, priceId);
  } catch {
    return {
      ok: false,
      priceId,
      problema: "Não consegui consultar o preço promocional no Stripe.",
    };
  }
}
