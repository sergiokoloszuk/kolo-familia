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
});
