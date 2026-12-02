import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";

const {
  extrairDoTurno,
  aplicarItensNoMembro,
  montarKoloVivoResumo,
  logEvent,
} = vi.hoisted(() => ({
  extrairDoTurno: vi.fn(),
  aplicarItensNoMembro: vi.fn(),
  montarKoloVivoResumo: vi.fn(),
  logEvent: vi.fn(),
}));

vi.mock("./extrator-sombra", () => ({ extrairDoTurno }));
vi.mock("@/lib/kolo-vivo/incorporar", () => ({
  aplicarItensNoMembro,
  montarKoloVivoResumo,
}));
vi.mock("@/lib/log", () => ({ logEvent }));
vi.mock("@/lib/idade", () => ({ idadeAnos: () => 7 }));

import { aprenderComTurnoEspecialista } from "./aprender-especialista";

function banco(): SupabaseClient {
  return {
    from(tabela: string) {
      if (tabela === "membros_atipicos") {
        const chain = {
          select: () => chain,
          eq: () => chain,
          maybeSingle: async () => ({
            data: { nome: "Manu", data_nascimento: "2019-01-01", perfil: "TEA" },
          }),
        };
        return chain;
      }
      if (tabela === "mensagens_skill") {
        const chain = {
          select: () => chain,
          eq: () => chain,
          neq: () => chain,
          order: () => chain,
          limit: async () => ({
            data: [
              { id: "a1", papel: "assistant", conteudo: "Ela gosta de Lego?", created_at: "1" },
            ],
          }),
        };
        return chain;
      }
      throw new Error(`tabela inesperada: ${tabela}`);
    },
  } as unknown as SupabaseClient;
}

describe("aprendizado proativo dos Especialistas", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    montarKoloVivoResumo.mockResolvedValue("[criança/como_e] Gosta de desenhar");
    aplicarItensNoMembro.mockResolvedValue(1);
    logEvent.mockResolvedValue(undefined);
  });

  it("incorpora somente fato explícito da família e preserva o membro da conversa", async () => {
    extrairDoTurno.mockResolvedValue({
      fatos: [
        {
          camada: "camada1",
          campo: "como_e",
          subcampo: null,
          valor: "Adora Lego.",
          operacao: "adicionar",
          inferido: false,
        },
        {
          camada: "camada1",
          campo: "aprendizado",
          subcampo: "outras",
          valor: "Aprende melhor com peças.",
          operacao: "adicionar",
          inferido: true,
        },
        {
          camada: "camada2",
          campo: "rotina",
          subcampo: null,
          valor: "A família brinca à noite.",
          operacao: "adicionar",
          inferido: false,
        },
      ],
    });

    const supabase = banco();
    await aprenderComTurnoEspecialista({
      supabase,
      familyId: "fam-1",
      conversaId: "conv-1",
      mensagemId: "msg-1",
      membroId: "manu-1",
      entrada: "Sim, a Manu adora Lego.",
    });

    expect(extrairDoTurno).toHaveBeenCalledWith(
      expect.objectContaining({
        familyId: "fam-1",
        membroId: "manu-1",
        entrada: "Sim, a Manu adora Lego.",
        via: "web_conversa",
      }),
      { escrita: true },
    );
    expect(aplicarItensNoMembro).toHaveBeenCalledWith(supabase, "fam-1", "manu-1", [
      {
        camada: "camada1",
        campo: "como_e",
        subcampo: null,
        texto: "Adora Lego.",
        operacao: "adicionar",
      },
    ]);
  });

  it("não chama o extrator sem membro em foco", async () => {
    await aprenderComTurnoEspecialista({
      supabase: banco(),
      familyId: "fam-1",
      conversaId: "conv-1",
      mensagemId: "msg-1",
      membroId: null,
      entrada: "Ela gosta de Lego.",
    });
    expect(extrairDoTurno).not.toHaveBeenCalled();
  });

  it("guarda os chips confirmados diretamente no tema, sem depender do modelo", async () => {
    const supabase = banco();
    await aprenderComTurnoEspecialista({
      supabase,
      familyId: "fam-1",
      conversaId: "conv-1",
      mensagemId: "msg-1",
      membroId: "manu-1",
      entrada: "Estas situações fazem sentido por aqui.",
      tema: "socializacao",
      situacoesConfirmadas: [
        "Prefere brincar ou ficar sozinho",
        "Conflitos aparecem ao dividir ou esperar",
      ],
    });

    expect(extrairDoTurno).not.toHaveBeenCalled();
    expect(aplicarItensNoMembro).toHaveBeenCalledWith(supabase, "fam-1", "manu-1", [
      expect.objectContaining({
        campo: "socializacao",
        texto: "Prefere brincar ou ficar sozinho",
      }),
      expect.objectContaining({
        campo: "socializacao",
        texto: "Conflitos aparecem ao dividir ou esperar",
      }),
    ]);
  });
});
