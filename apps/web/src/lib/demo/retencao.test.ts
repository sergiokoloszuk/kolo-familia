import { describe, expect, it } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { limparMidiasDemoExpiradas, protegerTelefonesLegados } from "./retencao";

describe("retenção segura da Demo", () => {
  it("protege telefone legado e confirma a escrita antes de contar sucesso", async () => {
    const db = new BancoMemoria();
    db.semear("demonstracoes_ayla", [{
      id: "d1",
      telefone_e164: "+5511988887777",
      telefone_cifrado: null,
      telefone_hash: null,
      telefone_chave: "1188887777",
      verificado_em: "2026-11-30T10:00:00.000Z",
    }]);
    const r = await protegerTelefonesLegados(db.cliente(), () => ({ hash: "h:seguro", cifrado: "v1:cifrado" }));
    expect(r).toEqual({ encontrados: 1, protegidos: 1, ignorados: 0 });
    expect(db.linhas("demonstracoes_ayla")[0]).toMatchObject({
      telefone_e164: "v1:cifrado",
      telefone_cifrado: "v1:cifrado",
      telefone_hash: "h:seguro",
      telefone_chave: "h:seguro",
      whatsapp_verificado_em: "2026-11-30T10:00:00.000Z",
    });
  });

  it("apaga arquivo e transcrição vencidos, sem apagar a mensagem", async () => {
    const db = new BancoMemoria();
    db.semear("demonstracao_mensagens", [{
      id: 7,
      texto: "mensagem preservada",
      transcricao: "conteúdo temporário",
      audio_storage_path: "d1/7.webm",
      midia_expira_em: "2026-11-01T00:00:00.000Z",
      audio_apagado_em: null,
    }]);
    const removidos: string[] = [];
    const admin = Object.assign(db.cliente(), {
      storage: {
      from: () => ({
        remove: async (caminhos: string[]) => {
          removidos.push(...caminhos);
          return { error: null };
        },
      }),
      },
    });
    const agora = new Date("2026-12-05T12:00:00.000Z");
    const r = await limparMidiasDemoExpiradas(admin, agora);
    expect(r).toEqual({ encontradas: 1, apagadas: 1 });
    expect(removidos).toEqual(["d1/7.webm"]);
    expect(db.linhas("demonstracao_mensagens")[0]).toMatchObject({
      texto: "mensagem preservada",
      transcricao: null,
      audio_storage_path: null,
      audio_apagado_em: agora.toISOString(),
    });
  });
});
