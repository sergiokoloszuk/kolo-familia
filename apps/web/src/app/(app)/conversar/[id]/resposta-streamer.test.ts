import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const STREAMER = readFileSync(
  resolve(process.cwd(), "src/app/(app)/conversar/[id]/resposta-streamer.tsx"),
  "utf8",
);

describe("chat web da conversa", () => {
  it("Enter envia e Shift+Enter quebra a linha", () => {
    expect(STREAMER).toContain('e.key === "Enter" && !e.shiftKey');
    expect(STREAMER).toContain("e.preventDefault()");
    expect(STREAMER).toContain("void enviar()");
  });

  it("não mostra de novo a mensagem otimista depois que ela já está na lista", () => {
    expect(STREAMER).toContain("pendingJaNaLista");
    expect(STREAMER).toContain("pendingUser && !respostaChegou && !pendingJaNaLista");
    expect(STREAMER).toContain("ultimaMensagemUsuario");
  });
});
