// Confere a entrega local G04 sem rede/env/produção e sem reescrever o antes.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const pasta="outputs/g04-correcao-20261123";
const ler=p=>JSON.parse(readFileSync(p,"utf8"));
const hash=v=>createHash("sha256").update(v).digest("hex");
const antes=ler(`${pasta}/baseline.json`),depois=ler(`${pasta}/depois.json`),testes=ler(`${pasta}/vitest-conhecimento.json`),diretos=ler(`${pasta}/vitest-diretos.json`);
for(const campo of ["snapshotSha256","pacoteSha256","simulacoesSha256"]) assert.equal(antes[campo],depois[campo]);
assert.equal(depois.pacoteSha256,hash(readFileSync("docs/documentos-ayla/referencias-piloto-2026-11-23.json")));
assert.equal(depois.fonteCodigo.recuperarSha256,hash(readFileSync("apps/web/src/lib/conhecimento/recuperar.ts")));
assert.equal(depois.fonteCodigo.aderenciaSha256,hash(readFileSync("apps/web/src/lib/conhecimento/aderencia.ts")));
const ids=caso=>depois.resultados.find(r=>r.id===caso).selecionadas.map(u=>u.id);
const fala="ecdd1438-6c81-4b0f-84c6-e87f8ac00101",brincar="ecdd1438-6c81-4b0f-84c6-e87f8ac00301";
assert.deepEqual(ids("comunicacao-2"),[fala,brincar]);
assert.deepEqual(ids("comunicacao-3"),[brincar]);
assert.deepEqual(ids("comunicacao-4"),[]);
assert.deepEqual(ids("contraste_pedido_generico"),[]);
assert.ok(ids("contraste_hostilidade_verbal").includes("2d2bc1f3-9fa1-4132-9eb1-caa2c46ff35c"));
assert.ok(ids("contraste_transicao").includes("9ff42d78-b964-41a0-b1a7-6d6dc4b88e46"));
assert.ok(ids("contraste_poucas_palavras").includes(fala));
assert.equal(testes.numFailedTests,0); assert.equal(testes.success,true);
assert.equal(diretos.numFailedTests,0); assert.equal(diretos.success,true);
const arquivos=["apps/web/src/lib/conhecimento/aderencia.ts","apps/web/src/lib/conhecimento/recuperar.ts","apps/web/src/lib/conhecimento/aderencia.test.ts","apps/web/src/lib/conhecimento/recuperar.test.ts",
  "docs/analises/AYLA-G04-CORRECAO-2026-11-23.md","scripts/bancada/ayla-referencias/g04-correcao-baseline.mjs","scripts/bancada/ayla-referencias/g04-correcao-verificar.mjs"];
const resultado={veredito:"PASSOU",escopo:"entrega local G04; não fecha gate nem comprova produção",testesConhecimento:testes.numPassedTests,testesDiretos:diretos.numPassedTests,
  sobreposicao:"testes diretos são subconjunto de conhecimento; não somar",insumosAntesDepoisIguais:true,pacotePilotoPreservado:true,
  hashes:arquivos.map(arquivo=>({arquivo,sha256:hash(readFileSync(arquivo))}))};
writeFileSync(`${pasta}/verificacao-final.json`,JSON.stringify(resultado,null,2)+"\n");
console.log(JSON.stringify(resultado));
