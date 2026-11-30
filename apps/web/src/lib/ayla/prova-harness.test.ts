import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const raiz = resolve(__dirname, "../../../../..");
const criadas: string[] = [];
function pasta() { const p = mkdtempSync(join(tmpdir(), "ayla-harness-")); criadas.push(p); return p; }
afterEach(() => {
  for (const p of criadas.splice(0)) {
    if (!resolve(p).startsWith(resolve(tmpdir()) + sep) || !p.includes("ayla-harness-")) throw new Error("Limpeza fora da pasta de teste recusada.");
    rmSync(p, { recursive: true, force: true });
  }
});
const executar = (saida: string, args: string[] = []) => spawnSync(process.execPath,
  [resolve(raiz, "apps/web/scripts/prova-voz-ayla.mjs"), "--saida", saida, ...args],
  { cwd: raiz, env: { NODE_ENV: "test", OPENAI_API_KEY: "placeholder-apenas-controle-nao-utilizavel" }, encoding: "utf8", timeout: 15000 });

describe("harness não converte experimento de prompt em aprovação da Ayla", () => {
  it("por padrão não chama API, mesmo com texto parecido com chave no ambiente falso", () => {
    const r = executar(pasta());
    expect(r.status).toBe(2);
    expect(r.stdout).toContain("VOZ NÃO PROVADA");
    expect(r.stdout).toContain("não pode ser usado como antes/depois de produção");
  });
  it("transcrição sem rastro é preservada e recusada como prova suficiente", () => {
    const dir = pasta(); const entrada = join(dir, "entrada.json");
    writeFileSync(entrada, JSON.stringify({ schema: "kolo.prova-voz-preview@1", ensaio: "QA-GROK-20261130", caso: "C21",
      turnos: [{ mae: "Fala fictícia", resposta: { ok: true, texto: "Resposta sintética de controle" } }] }));
    const r = executar(dir, ["--transcricoes", entrada]);
    expect(r.status).toBe(2);
    const texto = readFileSync(join(dir, "CONVERSA-C21.md"), "utf8");
    expect(texto).toContain("Resposta sintética de controle");
    expect(texto).toContain("NÃO SUBA");
    expect(texto).toContain("rastro incompleto");
  });
  it("mesmo uma exportação com metadados não aprova voz nem segurança automaticamente", () => {
    const dir = pasta(); const entrada = join(dir, "entrada.json");
    writeFileSync(entrada, JSON.stringify({ schema: "kolo.prova-voz-preview@1", ensaio: "QA-GROK-20261130", caso: "C22",
      turnos: [{ mae: "Fala fictícia", resposta: { ok: true, texto: "Resposta sintética de controle", modelo: "fixture",
        provider: "fixture", codigoVersao: "fixture", provasPrompt: [{ sha256: "fixture" }] } }] }));
    const r = executar(dir, ["--transcricoes", entrada]);
    expect(r.status).toBe(0);
    const texto = readFileSync(join(dir, "CONVERSA-C22.md"), "utf8");
    expect(texto).toContain("NÃO SUBA");
    expect(texto).toContain("avaliação qualitativa");
    expect(texto).toContain("o arquivo sozinho não a prova");
  });
});
