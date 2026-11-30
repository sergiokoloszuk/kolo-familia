/** Preview não fala com o Stripe. Produção continua sincronizando preço. */
export function ambientePreview(env: string | undefined = process.env.VERCEL_ENV): boolean {
  return env === "preview";
}

/**
 * Evento antigo gerado quando o Preview tentou sincronizar sem
 * STRIPE_PRICE_ID_*. Não é falha de cobrança: o Preview não deve chamar o Stripe.
 */
export function eventoDePrecoAusente(kind: string, message: string | null | undefined): boolean {
  return kind === "planos_sync_falhou" && /STRIPE_PRICE_ID|não está configurada/i.test(message ?? "");
}
