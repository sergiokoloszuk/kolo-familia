import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const base = "outputs/ayla-integrada-v4-20261123/";
const a = JSON.parse(readFileSync(base + "pacote-02/freeze.json", "utf8"));
const b = JSON.parse(readFileSync(base + "pacote-03/freeze.json", "utf8"));
const sha = s => createHash("sha256").update(s).digest("hex");
const diferencas = campo => b[campo].filter(x => a[campo].find(y => x.path === y.path)?.sha256 !== x.sha256).map(x => x.path);
const fontesDiferentes = diferencas("fontes"), verificacaoDiferente = diferencas("verificacao");
assert.deepEqual(fontesDiferentes, ["apps/web/src/lib/ayla/experimental.ts"]);
const novoComentario = "     * envelope foi válido em 50. Esse teto de 4 é da recuperação do envelope;\n     * a rede de fronteiras abaixo pode acrescentar uma quinta geração.\n     * Retentativas internas do SDK não são contadas por esse limite.\n";
const antigoComentario = "     * envelope foi válido em 50 — mas o teto absoluto é 4, e vale dizer o\n     * número certo.\n";
const atual = readFileSync(fontesDiferentes[0], "utf8");
assert.ok(atual.includes(novoComentario));
assert.equal(sha(atual.replace(novoComentario, antigoComentario)), a.fontes.find(x => x.path === fontesDiferentes[0]).sha256);
for (const x of b.fontes) assert.equal(sha(readFileSync(x.path)), x.sha256);
for (const x of b.verificacao) assert.equal(sha(readFileSync(x.path)), x.sha256);
assert.equal(verificacaoDiferente.length, 13);
assert.ok(verificacaoDiferente.every(p => p.endsWith(".test.ts")));
const r = { escopo: "Linhagem técnica; sem conteúdo de família ou cópia de fonte",
  codigo02: a.codigoSha256, codigo03: b.codigoSha256, verificacao03: b.verificacaoSha256,
  fontesDiferentes, alteracaoFonteSomenteComentario: true, verificacaoDiferente,
  todosHashes03Conferidos: true,
  limite: "Treze testes incluem dez mocks contratuais e três contratos estáticos revistos; não é prova de produção nem execução da regressão" };
writeFileSync(base + "root/linhagem-pacote03.json", JSON.stringify(r, null, 2), { flag: "wx" });
console.log(JSON.stringify(r));
