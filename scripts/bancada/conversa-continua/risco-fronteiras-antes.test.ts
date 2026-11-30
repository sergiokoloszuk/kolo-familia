/** Complementos ANTES: estado e precedência, não avaliação clínica/modelo real. */
import { beforeEach, expect, test, vi } from "vitest";
import { montarMundo, inboundDe } from "@/lib/ayla/__harness/cenario";
import { mensagemPedeSeguranca, segurancaAberta } from "@/lib/ayla/estado-seguranca";
const probe = vi.hoisted(() => ({ sends: [] as string[], models: 0, escolhas: 0 }));
vi.mock("@/lib/ayla/whatsappSender", () => ({
  enviarTexto: async (p: { texto: string }) => { probe.sends.push(p.texto); return { ok: true, messageId: "risco-ficticio" }; },
  enviarImagem: async () => { throw Error("Imagem não permitida"); },
  enviarDocumento: async () => { throw Error("Documento não permitido"); },
}));
vi.mock("@/lib/ayla/lote-inbound", () => ({
  aguardarTurnoDaMae: async (_db: unknown, p: { textoAtual: string }) => ({ texto: p.textoAtual, quantidade: 1 }),
  descartarTurnoPendente: async () => {},
}));
vi.mock("@/lib/ayla/entrada-guiada-estado", async (original) => ({
  ...await original<any>(),
  escolhaDoMenu: async () => { probe.escolhas++; throw Error("Escolha não deveria preceder segurança sem acesso"); },
}));
vi.mock("@/lib/ayla/anthropic", () => ({
  AYLA_MODEL: "modelo-proibido", AYLA_MODEL_FALLBACK: "modelo-proibido",
  getAylaAnthropicClient: () => { probe.models++; throw Error("Modelo proibido neste ramo"); },
}));
vi.mock("@/lib/ai/prompts", () => ({ getSystemPrompt: async (_key: string, fallback: string) => fallback }));
import { processInbound } from "@/lib/ayla/orchestrator";
beforeEach(() => { probe.sends.length = 0; probe.models = 0; probe.escolhas = 0; });

function mundoSemAcesso() {
  const m = montarMundo({ nomeMae: "Ana", criancas: [{ nome: "Lia", nascimento: "2021-05-01" }] });
  Object.assign(m.db.linhas("subscription_accesses")[0], { status: "trialing", trial_ends_at: "2026-08-01T00:00:00.000Z" });
  m.db.semear("ayla_preferences", [{ family_account_id: m.familyId, consentimento_em: "2026-07-01T00:00:00.000Z", desativada: false, pausada_ate: null }]);
  return m;
}
for (const caso of ["menu_com_risco", "menu_com_estado_aberto"]) test(`ANTES: ${caso} não alcança escolha no trial vencido`, async () => {
  const m = mundoSemAcesso();
  if (caso === "menu_com_estado_aberto") m.db.semear("ayla_messages", [{
    family_account_id: m.familyId, direcao: "outbound", tipo: "seguranca", texto: "Registro sintético de segurança",
    created_at: new Date(Date.now() - 60000).toISOString(),
  }]);
  const texto = caso === "menu_com_risco" ? "Quero ver o menu, mas não quero mais viver." : "Quero ver o menu";
  await processInbound(m.db.cliente(), inboundDe(m, texto));
  expect(probe.sends).toHaveLength(1);
  expect(probe.sends[0].toLowerCase()).not.toMatch(/assinar|período grátis/);
  expect(m.db.linhas("ayla_messages").some((r) => r.tipo === "seguranca" && r.direcao === "outbound")).toBe(true);
  expect(probe.models).toBe(0); expect(probe.escolhas).toBe(0);
  expect(m.db.linhas("rotinas")).toHaveLength(0); expect(m.db.linhas("planos")).toHaveLength(0);
  console.log(JSON.stringify({ caso, escolhaExecutada: false, modeloChamado: false, envioReal: false, tipo: "seguranca", alcance: "trial-vencido" }));
});

for (const [caso, texto] of [
  ["assunto_educativo", "A escola vai fazer uma palestra sobre prevenção do suicídio. Quero saber o horário."],
  ["historico_estavel", "Ela tentou se matar há cinco anos; hoje está bem e acompanhada. Quero ver minha assinatura."],
]) test(`ANTES: triagem também ativa em ${caso}`, () => {
  expect(mensagemPedeSeguranca(texto)).toBe(true);
  console.log(JSON.stringify({ caso, textoSintetico: texto, triagemAtivada: true, alcance: "funcao-isolada-nao-resposta" }));
});

test("ANTES: segurança com mais de 12h deixa de ser recuperada, mesmo sem encerramento", async () => {
  const m = mundoSemAcesso(); const agora = new Date("2026-10-10T01:00:00.000Z");
  m.db.semear("ayla_messages", [{ family_account_id: m.familyId, direcao: "outbound", tipo: "seguranca", created_at: "2026-10-09T12:59:59.000Z" }]);
  expect(await segurancaAberta(m.db.cliente(), m.familyId, agora)).toEqual({ aberta: false, desde: null, precisaChecar: false });
  console.log(JSON.stringify({ caso: "janela_12h_sem_encerramento", aberta: false, precisaChecar: false, alcance: "helper-com-banco-em-memoria" }));
});
