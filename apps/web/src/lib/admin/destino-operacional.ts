export class DestinoOperacionalInvalido extends Error {
  constructor() {
    super("ADMIN_MONITOR_WHATSAPP precisa conter DDI, DDD e número.");
    this.name = "DestinoOperacionalInvalido";
  }
}

/**
 * O destino operacional atual é brasileiro. Aceitamos o formato que uma
 * pessoa normalmente digita (DDD + número) e o transformamos no E.164 que a
 * Z-API exige. O número nunca é devolvido para logs ou para a interface.
 */
export function normalizarDestinoOperacional(valor: string | null | undefined): string {
  const digitos = (valor ?? "").replace(/\D/g, "");
  if (!digitos) throw new DestinoOperacionalInvalido();

  const comPais = digitos.length === 10 || digitos.length === 11 ? `55${digitos}` : digitos;
  if (!/^55\d{10,11}$/.test(comPais)) throw new DestinoOperacionalInvalido();
  return `+${comPais}`;
}

export function destinoOperacionalValido(valor: string | null | undefined): boolean {
  try {
    normalizarDestinoOperacional(valor);
    return true;
  } catch {
    return false;
  }
}
