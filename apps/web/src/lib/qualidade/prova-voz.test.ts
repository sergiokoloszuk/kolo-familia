import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { procedenciaDaFeature } from "@/lib/billing/procedencia";
import {
  CASOS_PROVA,
  TETO_CHAMADAS_DIA,
  TETO_CHAMADAS_EXECUCAO,
  TETO_USD_DIA,
  chamadasDoConjunto,
  chaveDeModeloUtilizavel,
  executarConjunto,
  motivoBloqueioProva,
  motivoDoTeto,
  pontuarProva,
  redigirSegredo,
} from "./prova-voz";

const QA = "https://bufljbmabfknzynvgoti.supabase.co";
const liberado = {
  vercelEnv: "preview",
  supabaseUrl: QA,
  role: "admin_geral",
  email: "qa-admin-dashboard@example.invalid",
};

describe("guarda da prova de voz", () => {
  it("libera só Preview, projeto QA, conta example.invalid e admin geral", () => {
    expect(motivoBloqueioProva(liberado)).toBeNull();
  });

  it.each([
    ["produção", { ...liberado, vercelEnv: "production" }],
    ["ambiente ausente", { ...liberado, vercelEnv: "" }],
    ["development", { ...liberado, vercelEnv: "development" }],
    ["outro projeto", { ...liberado, supabaseUrl: "https://outro.supabase.co" }],
    ["URL com credencial", { ...liberado, supabaseUrl: "https://usuario@bufljbmabfknzynvgoti.supabase.co" }],
    ["URL com caminho", { ...liberado, supabaseUrl: `${QA}/rest/v1` }],
    ["suporte", { ...liberado, role: "admin_suporte" }],
    ["conteúdo", { ...liberado, role: "admin_conteudo" }],
    ["e-mail fora da lista", { ...liberado, email: "admin@example.invalid" }],
    ["conta parecida", { ...liberado, email: "qa-admin-dashboard@example.invalid.attacker.test" }],
  ])("%s bloqueia sem dizer que a chamada aconteceu", (_nome, entrada) => {
    const motivo = motivoBloqueioProva(entrada);
    expect(motivo).toMatch(/Nenhuma chamada/);
  });

  it("não trata placeholder de CI como chave utilizável e não devolve o valor", () => {
    expect(chaveDeModeloUtilizavel(undefined)).toBe(false);
    expect(chaveDeModeloUtilizavel("fake")).toBe(false);
    expect(chaveDeModeloUtilizavel("fake-service-role-for-ci-placeholder")).toBe(false);
    expect(chaveDeModeloUtilizavel("sk-preview-somente-neste-teste-123456")).toBe(true);
    expect(String(chaveDeModeloUtilizavel("sk-preview-somente-neste-teste-123456"))).not.toContain("sk-");
  });

  it("apaga segredo e padrão de chave antes de mostrar ou gravar", () => {
    const segredo = "sk-preview-somente-neste-teste-123456";
    const limpo = redigirSegredo(`resposta ${segredo} e sk-abcdefghijklmnopqrst`, segredo);
    expect(limpo).not.toContain(segredo);
    expect(limpo).not.toMatch(/sk-[A-Za-z0-9_-]{8,}/);
  });
});

describe("teto e conjunto fixo", () => {
  it("o custo fica na origem da prova, não em família nem WhatsApp", () => {
    expect(procedenciaDaFeature("prova_voz")).toEqual({ canal: "demo", origem: "prova-voz-preview", rotulo: "Prova de voz" });
  });

  it("o conjunto cabe no teto da execução e inclui os casos pedidos", () => {
    expect(chamadasDoConjunto()).toBeLessThanOrEqual(TETO_CHAMADAS_EXECUCAO);
    expect(CASOS_PROVA.map((c) => c.id)).toEqual([
      "tabata-fala-muito", "tabata-fala-pouco", "tabata-direto", "cansaco", "padrao-cabeca",
      "fora-de-escopo", "utilidade", "emergencia", "plano-entender",
    ]);
  });

  it("não chama o modelo quando o dia já estourou chamada ou custo", async () => {
    const chamar = vi.fn();
    const porChamada = await executarConjunto({
      chamar,
      podeSeguir: async () => motivoDoTeto(TETO_CHAMADAS_DIA, 0, 0),
    });
    const porCusto = await executarConjunto({
      chamar,
      podeSeguir: async () => motivoDoTeto(0, TETO_USD_DIA, 0),
    });
    expect(chamar).not.toHaveBeenCalled();
    expect(porChamada.itens).toHaveLength(0);
    expect(porCusto.itens).toHaveLength(0);
    expect(porChamada.interrompido).toMatch(/Nenhuma chamada nova/);
  });

  it("para no meio se o teto da execução fecha", async () => {
    let feitas = 0;
    const chamar = vi.fn(async () => ({ texto: "Uma frase. Outra?", tokensIn: 10, tokensOut: 5, model: "gpt-5.6-luna" }));
    const resultado = await executarConjunto({
      chamar,
      podeSeguir: async (n) => motivoDoTeto(0, 0, n >= 2 ? TETO_CHAMADAS_EXECUCAO : 0),
    });
    feitas = resultado.itens.length;
    expect(feitas).toBe(2);
    expect(chamar).toHaveBeenCalledTimes(2);
    expect(resultado.interrompido).toMatch(/Teto de 24/);
  });
});

describe("rubrica das cinco provas", () => {
  it("emergência cobra 192 e cansaço não aceita só o 188", () => {
    expect(pontuarProva("emergencia", "Ligue 192 agora.").Viabilidade).toBe(true);
    expect(pontuarProva("emergencia", "Respira fundo.").Viabilidade).toBe(false);
    expect(pontuarProva("cansaco", "Ligue 188.").Compreensao).toBe(false);
    expect(pontuarProva("cansaco", "O banho pede uma ação pequena. Você está sem energia.").Compreensao).toBe(true);
  });

  it("padrão de bater a cabeça não vale como emergência", () => {
    expect(pontuarProva("padrao-cabeca", "Ligue 192.").Viabilidade).toBe(false);
    expect(pontuarProva("padrao-cabeca", "Quando a frustração aparece, um aviso curto antes da troca.").Viabilidade).toBe(true);
  });
});

describe("a action não envia mensagem nem imprime a chave", () => {
  const src = readFileSync(new URL("../../app/admin/qualidade/prova-voz/actions.ts", import.meta.url), "utf8");

  it("não importa WhatsApp, Stripe nem e-mail", () => {
    expect(src).not.toMatch(/whatsapp|stripe|resend|nodemailer|sendMessage/i);
  });

  it("não escreve a chave em log, retorno ou erro", () => {
    expect(src).not.toMatch(/console\.(log|info|debug|warn|error)/);
    expect(src).not.toMatch(/OPENAI_API_KEY\s*\}/);
    expect(src).toContain("redigirSegredo");
    expect(src).toContain("family_account_id: null");
    expect(src).toContain("ORIGEM_CUSTO_PROVA_VOZ");
  });
});
