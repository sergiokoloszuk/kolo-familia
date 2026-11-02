export const TERMOS_PENDENTES_KEY = "termos_aceitos_em_pendente";
export const MARKETING_PENDENTE_KEY = "marketing_aceito_pendente";

type RespostaFetch = { ok: boolean };
type FetchAceites = (
  input: string,
  init: RequestInit,
) => Promise<RespostaFetch>;
type StorageAceites = Pick<Storage, "removeItem">;

/**
 * Persiste os aceites e limpa o retry local somente depois de um 2xx real.
 * Se rede ou servidor falharem, mantém as chaves para o consumer tentar de
 * novo na próxima navegação autenticada.
 */
export async function persistirAceitesDoCadastro(
  aceitosEm: string,
  marketing: boolean,
  deps: {
    fetcher?: FetchAceites;
    storage?: StorageAceites;
  } = {},
): Promise<boolean> {
  const fetcher = deps.fetcher ?? fetch;
  const storage = deps.storage ?? localStorage;

  try {
    const resposta = await fetcher("/api/me/aceitar-termos", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ aceitos_em: aceitosEm, marketing }),
      keepalive: true,
    });
    if (!resposta.ok) return false;

    try {
      storage.removeItem(TERMOS_PENDENTES_KEY);
      storage.removeItem(MARKETING_PENDENTE_KEY);
    } catch {
      // A escrita no servidor já foi confirmada; falhar ao limpar o navegador
      // não pode transformar um aceite válido em erro para a família.
    }
    return true;
  } catch {
    return false;
  }
}
