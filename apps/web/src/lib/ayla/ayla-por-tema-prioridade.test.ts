import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const STREAMER = readFileSync(
  new URL("../../app/(app)/conversar/[id]/resposta-streamer.tsx", import.meta.url),
  "utf8",
);
const PAGE = readFileSync(
  new URL("../../app/(app)/conversar/[id]/page.tsx", import.meta.url),
  "utf8",
);
const ACTIONS = readFileSync(
  new URL("../../app/(app)/conversar/actions.ts", import.meta.url),
  "utf8",
);
const ROUTE = readFileSync(
  new URL("../../app/api/conversar/stream/route.ts", import.meta.url),
  "utf8",
);
const APRENDER = readFileSync(new URL("./aprender-especialista.ts", import.meta.url), "utf8");
const HUB = readFileSync(
  new URL("../../app/(app)/ayla-por-tema/ayla-por-tema-client.tsx", import.meta.url),
  "utf8",
);
const HUB_ACTIONS = readFileSync(
  new URL("../../app/(app)/ayla-por-tema/actions.ts", import.meta.url),
  "utf8",
);
const CONTEXT = readFileSync(new URL("../ia/context.ts", import.meta.url), "utf8");

describe("frente prioritária dos Especialistas", () => {
  it("feedback positivo avança sem ser enviado como pergunta comum para a IA", () => {
    expect(STREAMER).toContain("registrarFeedbackEspecialista");
    expect(STREAMER).toContain("if (r.requerResposta)");
    expect(STREAMER).toContain("router.refresh()");
    expect(ACTIONS).toContain("especialista_feedback");
    expect(ACTIONS).toContain("feedbackEspecialistaRequerResposta");
  });

  it("o handoff espera uma resposta da Ayla, não apenas outra mensagem", () => {
    expect(PAGE).toContain('msgs.filter((m) => m.papel === "assistant").length');
    expect(STREAMER).toContain("assistantCount > baselineAssistantRef.current");
    expect(STREAMER).not.toContain("msgCount > baselineRef.current");
  });

  it("as próximas portas têm bloco próprio e não competem com a checagem", () => {
    expect(STREAMER).toContain("Sua próxima escolha");
    expect(STREAMER).toContain("O que você quer aprofundar agora?");
    expect(STREAMER).toMatch(/opcoesDisponiveis\.length > 0 &&\s*!checagem/);
  });

  it("o botão manual desaparece só nos Especialistas", () => {
    expect(STREAMER).toContain("temResposta && !streaming && !especialistaVisual");
  });

  it("aprende depois do turno, em modo estrito, sem incorporar leitura da Ayla", () => {
    expect(ROUTE).toContain("after(() =>");
    expect(ROUTE).toContain("aprenderComTurnoEspecialista");
    expect(APRENDER).toContain("extrairDoTurno");
    expect(APRENDER).toContain('{ escrita: true }');
    expect(APRENDER).toContain("!fato.inferido");
    expect(APRENDER).toContain("aplicarItensNoMembro");
    expect(APRENDER).toContain('kind: "especialista_perfil_falhou"');
  });

  it("trata chips marcados como confirmação estruturada, sem gastar modelo", () => {
    expect(ACTIONS).toContain("especialista_situacoes");
    expect(STREAMER).toContain("especialistaSituacoes");
    expect(ROUTE).toContain("situacoesConfirmadas");
    expect(APRENDER).toContain("selecao_estruturada");
    expect(APRENDER.indexOf("situacoesUnicas.length > 0")).toBeLessThan(
      APRENDER.indexOf("const proposta = await extrairDoTurno"),
    );
  });

  it("mostra seis situações, um mostrar mais e o aprofundamento amarelo", () => {
    expect(STREAMER).toContain("situacoesIniciais.slice(0, 6)");
    expect(STREAMER).toContain("Mostrar mais");
    expect(STREAMER).toContain("border-brand-yellow/55");
    expect(STREAMER).toContain("bg-brand-yellow/[0.16]");
  });

  it("persiste o Perfil Essencial por criança, confere erro e o injeta em toda skill", () => {
    expect(HUB_ACTIONS).toContain("salvarPerfilEssencialEspecialistas");
    expect(HUB_ACTIONS).toContain('.eq("family_account_id", family.id)');
    expect(HUB_ACTIONS).toContain("if (error) return { ok: false");
    expect(CONTEXT).toContain('camposMembroAcionados.add("especialistas_essencial")');
  });

  it("aceita todas as categorias de interesse exibidas e nunca mostra erro técnico", () => {
    expect(HUB_ACTIONS).toContain("listaInteressesSchema");
    expect(HUB_ACTIONS).toMatch(/listaInteressesSchema[\s\S]*?\.max\(12\)/);
    expect(HUB_ACTIONS).toContain("error instanceof z.ZodError");
    expect(HUB_ACTIONS).toContain("Revise as opções marcadas e tente novamente.");
  });

  it("cada entrada cria conversa nova e move histórico e memória para dentro dela", () => {
    expect(HUB).toContain("Iniciar nova conversa");
    expect(HUB).not.toContain("Continuar conversa");
    expect(HUB).not.toContain("card.conversaId");
    expect(HUB).toContain("Ver e atualizar");
    expect(HUB).toContain("Atualizar este tema");
    expect(HUB).toContain("perfilEssencialCompleto");
    expect(HUB_ACTIONS).toContain('.from("conversas")');
    expect(HUB_ACTIONS).toContain(".insert({");
    expect(PAGE).toContain("Conversas anteriores");
    expect(PAGE).toContain("O que a Ayla sabe sobre");
    expect(PAGE).toContain('eq("papel", "user")');
    expect(PAGE).toContain("resumoConversaAnterior");
    expect(PAGE).toContain('.eq("family_account_id", familyId)');
    expect(PAGE).toContain('.eq("membro_atipico_id", conversa.membro_atipico_id)');
    expect(PAGE).toContain("contextoCandidata.tema === especialista.key");
  });

  it("não pede avaliação antes da primeira fala da família", () => {
    expect(PAGE).toMatch(
      /especialista && temMensagemUsuario && ultimaResposta && !precisaResposta/,
    );
  });

  it("marca cliques estruturados para evitar o classificador sem afetar texto livre", () => {
    expect(ACTIONS).toContain('especialistaAcao: z.enum(["situacoes", "atalho"])');
    expect(ROUTE).toContain("turnoEstruturado");
    expect(ROUTE).toContain("performance");
  });
});
