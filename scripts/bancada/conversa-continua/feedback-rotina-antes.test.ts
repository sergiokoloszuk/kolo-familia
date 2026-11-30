/**
 * M1.4.2: contraste do feedback de Rotina no SHA servido, sem modelo/rede.
 * O banco em memória devolve {error} na escrita, como o cliente Supabase.
 * Não mede satisfação da conversa, WhatsApp ou incidência em produção.
 */
import { expect, test, vi } from "vitest";
import { montarMundo } from "@/lib/ayla/__harness/cenario";
import { editarRotina } from "@/lib/ayla/rotina-guiada";

vi.mock("@/lib/ayla/whatsappSender", () => ({ enviarTexto: async () => { throw Error("Envio proibido"); } }));

for (const falhar of [false, true]) test(`ANTES: resultado da rotina ${falhar ? "falha na escrita" : "é gravado"}`, async () => {
  const world = montarMundo({ nomeMae: "Ana", criancas: [{ nome: "Lia", nascimento: "2021-05-01" }] });
  const rotinaId = "00000000-0000-4000-8000-000000000101";
  world.db.semear("rotinas", [{ id: rotinaId, family_account_id: world.familyId,
    membro_atipico_id: world.membros.Lia, nome: "Rotina da manhã", tema: "saída", cards_status: "pronto" }]);
  if (falhar) world.db.falhamAoEscrever.add("rotinas");
  const retorno = await editarRotina(world.db.cliente(), {
    familyId: world.familyId, membroAtipicoId: world.membros.Lia,
    texto: "A rotina funcionou.", feedback: { resultado: "funcionou", acao: "nenhum" },
  });
  const linha = world.db.linhas("rotinas").find((r) => r.id === rotinaId);
  expect(retorno).toBeNull();
  expect(linha?.resultado ?? null).toBe(falhar ? null : "funcionou");
  expect(world.db.escritas.filter((e) => e.tabela === "rotinas" && e.op === "update")).toHaveLength(falhar ? 0 : 1);
  console.log(JSON.stringify({ caso: falhar ? "feedback-erro-devolvido" : "feedback-gravado",
    sha: process.env.AYLA_BASELINE_SHA, retorno, resultadoPersistido: linha?.resultado ?? null,
    rede: false, whatsapp: false }));
});
