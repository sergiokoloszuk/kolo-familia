/** Guardas e lote reais com relógio fixo; não executa cron nem emissor. */
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { montarMundo } from "@/lib/ayla/__harness/cenario";
import { podeEnviarProativa } from "@/lib/ayla/rules";
import { aguardarTurnoDaMae } from "@/lib/ayla/lote-inbound";
const agora = new Date("2026-10-09T15:00:00-03:00");
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(agora); vi.stubGlobal("fetch", vi.fn(() => { throw Error("Rede proibida"); })); });
afterEach(() => { expect(fetch).not.toHaveBeenCalled(); vi.unstubAllGlobals(); vi.useRealTimers(); });

for (const caso of ["sem-preferencias", "sem-consentimento", "desativada", "pausada", "fora-horario", "silencio-11-dias", "silencio-3-dias"]) test(`ANTES guarda proativa: ${caso}`, async () => {
  const world = montarMundo({ criancas: [{ nome: "Lia", nascimento: "2021-05-01" }] });
  if (caso !== "sem-preferencias") world.db.semear("ayla_preferences", [{
    family_account_id: world.familyId, consentimento_em: caso === "sem-consentimento" ? null : "2026-09-01T12:00:00Z",
    desativada: caso === "desativada", pausada_ate: caso === "pausada" ? "2026-10-10T18:00:00Z" : null,
    horario_preferido_inicio: "09:00", horario_preferido_fim: caso === "fora-horario" ? "10:00" : "18:00",
  }]);
  const dias = caso === "silencio-11-dias" ? 11 : 3;
  world.db.semear("ayla_messages", [{ family_account_id: world.familyId, direcao: "outbound", texto: "Mensagem sintética anterior", created_at: new Date(agora.getTime() - dias * 86400000).toISOString() }]);
  const result = await podeEnviarProativa(world.db.cliente(), { family_account_id: world.familyId, agora }, "engajamento_2dias");
  expect(result.permitido).toBe(caso === "silencio-3-dias");
  const motivos: Record<string, string> = { "sem-preferencias": "Sem ayla_preferences", "sem-consentimento": "Sem consentimento", desativada: "desativou", pausada: "Pausa", "fora-horario": "Fora da janela", "silencio-11-dias": "10 dias sem resposta" };
  if (!result.permitido) expect(result.motivo).toContain(motivos[caso]);
  expect(world.db.escritas).toHaveLength(0);
  console.log(JSON.stringify({ caso, result, permissaoDePassoEspecifico: "não exercitada por esta guarda geral", envio: false }));
});

test("ANTES lote: claim marca processada antes de resposta e segunda leitura não retoma", async () => {
  const world = montarMundo({ criancas: [{ nome: "Lia", nascimento: "2021-05-01" }] });
  world.db.semear("ayla_messages", [{ family_account_id: world.familyId, direcao: "inbound", texto: "1", processada_em: null, created_at: new Date(agora.getTime() - 1000).toISOString() }]);
  const params = { familyId: world.familyId, textoAtual: "1", respostaEstruturada: true };
  const primeiro = await aguardarTurnoDaMae(world.db.cliente(), params);
  expect(primeiro?.texto).toBe("1");
  expect(world.db.linhas("ayla_messages")[0].processada_em).toBe(agora.toISOString());
  const segundo = await aguardarTurnoDaMae(world.db.cliente(), params);
  expect(segundo).toBeNull();
  expect(world.db.linhas("ayla_messages").filter((r) => r.direcao === "outbound")).toHaveLength(0);
  console.log(JSON.stringify({ caso: "claim-nao-e-resposta", primeiroTexto: primeiro?.texto, processadaEm: agora.toISOString(), segundaLeitura: segundo, alcance: "lote-real-em-memoria-sem-cron-ou-concorrencia" }));
});
