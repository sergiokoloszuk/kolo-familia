import { describe, expect, it, vi } from "vitest";
import {
  MARKETING_PENDENTE_KEY,
  TERMOS_PENDENTES_KEY,
  persistirAceitesDoCadastro,
} from "./aceites-cadastro";

describe("persistirAceitesDoCadastro", () => {
  it("limpa o retry somente depois de uma resposta bem-sucedida", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true });
    const removeItem = vi.fn();

    await expect(
      persistirAceitesDoCadastro("2026-11-02T12:00:00.000Z", false, {
        fetcher,
        storage: { removeItem },
      }),
    ).resolves.toBe(true);

    expect(fetcher).toHaveBeenCalledWith(
      "/api/me/aceitar-termos",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          aceitos_em: "2026-11-02T12:00:00.000Z",
          marketing: false,
        }),
      }),
    );
    expect(removeItem).toHaveBeenNthCalledWith(1, TERMOS_PENDENTES_KEY);
    expect(removeItem).toHaveBeenNthCalledWith(2, MARKETING_PENDENTE_KEY);
  });

  it("preserva o retry quando o servidor responde com erro", async () => {
    const removeItem = vi.fn();

    await expect(
      persistirAceitesDoCadastro("2026-11-02T12:00:00.000Z", true, {
        fetcher: vi.fn().mockResolvedValue({ ok: false }),
        storage: { removeItem },
      }),
    ).resolves.toBe(false);

    expect(removeItem).not.toHaveBeenCalled();
  });

  it("preserva o retry quando a rede falha", async () => {
    const removeItem = vi.fn();

    await expect(
      persistirAceitesDoCadastro("2026-11-02T12:00:00.000Z", false, {
        fetcher: vi.fn().mockRejectedValue(new Error("rede")),
        storage: { removeItem },
      }),
    ).resolves.toBe(false);

    expect(removeItem).not.toHaveBeenCalled();
  });
});
