import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

// Somente duas rotas públicas já autorizadas. Sem credenciais, POST ou modelo.
const respostas = await Promise.all([
  "https://app.kolofamilia.com.br/api/health",
  "https://kolo-familia-web.vercel.app/api/health",
].map(async url => {
  const inicio = new Date().toISOString();
  try {
    const r = await fetch(url, { method: "GET", redirect: "error", signal: AbortSignal.timeout(15000) });
    const texto = await r.text();
    return { url, inicio, fim: new Date().toISOString(), status: r.status,
      sha256: createHash("sha256").update(texto).digest("hex"), publico: JSON.parse(texto) };
  } catch (e) {
    return { url, inicio, fim: new Date().toISOString(), status: null,
      erro: e.cause?.code ?? e.code ?? e.name, semProvaRuntime: true };
  }
}));
const arquivo = process.argv.find(a => a.startsWith("--saida="))?.slice(8);
if (!arquivo?.startsWith("outputs/ayla-integrada-v4-20261123/root/")) throw Error("Saída exclusiva da rodada obrigatória");
writeFileSync(arquivo, JSON.stringify({ limite: "Health público não prova execução de conversa, banco por função, instruções, memória, fontes ou latência útil/completa", respostas }, null, 2), { flag: "wx" });
console.log(JSON.stringify(respostas));
if (respostas.some(r => r.status !== 200)) process.exitCode = 1;
