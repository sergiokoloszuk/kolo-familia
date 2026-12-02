import { describe, expect, it } from "vitest";
import {
  lerPerfilEssencialEspecialistas,
  perfilEssencialCompleto,
  primeiraEtapaPendente,
  retratoDoTema,
  textoDoPerfilEssencial,
} from "./perfil-essencial-especialistas";

describe("Perfil Essencial dos Especialistas", () => {
  it("retoma da primeira dimensão ainda ausente", () => {
    const perfil = lerPerfilEssencialEspecialistas({
      especialistas_essencial: {
        comunicacao: ["Usa palavras ou frases curtas"],
        compreensao: ["Quando alguém demonstra junto"],
      },
    });
    expect(perfilEssencialCompleto(perfil)).toBe(false);
    expect(primeiraEtapaPendente(perfil)).toBe(2);
  });

  it("considera o checklist completo e monta texto consumível pela Ayla", () => {
    const perfil = lerPerfilEssencialEspecialistas({
      especialistas_essencial: {
        comunicacao: ["Conversa usando frases"],
        compreensao: ["Com frases curtas e concretas"],
        interacao: ["Responde melhor quando recebe tempo"],
        interesses: ["Animais"],
        interesse_principal: "cachorros",
        como_interesse_ajuda: ["Ajuda a começar"],
      },
    });
    expect(perfilEssencialCompleto(perfil)).toBe(true);
    expect(textoDoPerfilEssencial(perfil)).toContain("Interesse que mais ajuda hoje: cachorros");
    expect(textoDoPerfilEssencial(perfil)).toContain("Como esse interesse ajuda: Ajuda a começar");
  });

  it("lê o retrato somente do campo correspondente ao tema", () => {
    const row = {
      sensorial: { texto: "Evita etiquetas", atualizado_em: "2026-12-02T10:00:00Z" },
      categorias_extras: {
        socializacao: { texto: "Prefere brincar só", atualizado_em: "2026-12-01T10:00:00Z" },
        comunicacao: { texto: "Usa frases", atualizado_em: "2026-11-30T10:00:00Z" },
      },
    };
    expect(retratoDoTema("socializacao", row).texto).toBe("Prefere brincar só");
    expect(retratoDoTema("sensorial", row).texto).toBe("Evita etiquetas");
  });
});
