// Confere a entrega local; não consulta nem altera produção ou fontes.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, dirname } from "node:path";
const hash=x=>createHash("sha256").update(x).digest("hex");
const raiz="outputs/g04-mercado-20261123";
const ler=p=>JSON.parse(readFileSync(p,"utf8"));
const antes=ler(`${raiz}/baseline.json`),depois=ler(`${raiz}/depois-codigo-v3.json`),regressao=ler(`${raiz}/regressao-anterior.json`);
const diretos=ler(`${raiz}/vitest-diretos.json`),todos=ler(`${raiz}/vitest-conhecimento-final.json`);
assert.equal(depois.baselineSha256,hash(readFileSync(`${raiz}/baseline.json`)));
assert.equal(depois.codigo.aderencia,hash(readFileSync("apps/web/src/lib/conhecimento/aderencia.ts")));
assert.equal(depois.codigo.recuperar,hash(readFileSync("apps/web/src/lib/conhecimento/recuperar.ts")));
assert.equal(regressao.aderenciaSha256,depois.codigo.aderencia);
for(const r of depois.resultados){
 const a=antes.resultados.find(x=>x.id===r.id);assert.ok(a);
 assert.deepEqual(r.consultas[0].ids,a.consultas[0].ids);assert.ok(r.consultas.length<=2);
 if(r.tipo==="reproducao"||["contraste-fila-objetivo","contraste-generico"].includes(r.id)){
   assert.deepEqual(r.selecionadas,[]);assert.deepEqual(r.abstencoes,["sem_pertinencia"]);
 }else assert.deepEqual(r.selecionadas.map(x=>x.id),a.selecionadas.map(x=>x.id));
}
assert.ok(regressao.resultados.every(r=>r.passou));
assert.equal(diretos.numTotalTests,77);assert.equal(diretos.numPassedTests,77);assert.equal(diretos.numFailedTests,0);
assert.equal(todos.numTotalTests,206);assert.equal(todos.numPassedTests,205);assert.equal(todos.numFailedTests,1);
const falhos=todos.testResults.flatMap(f=>f.assertionResults.filter(t=>t.status==="failed").map(t=>({arquivo:f.name,titulo:t.fullName})));
assert.ok(falhos[0].arquivo.endsWith("/conhecimento/extrair.test.ts"));assert.match(falhos[0].titulo,/o merge do Kolo Vivo/);
const lotePath="docs/documentos-ayla/g04-mercado-quarentena-PROPOSTA-2026-11-23.json",lote=ler(lotePath);
assert.equal(lote.aprovacao_humana,"pendente");assert.equal(lote.aplicacao_automatica,false);assert.equal(lote.alteracoes_propostas.length,2);
for(const p of lote.alteracoes_propostas){
 const u=antes.resultados.flatMap(r=>r.selecionadas).find(u=>u.id===p.unidade_id);assert.ok(u);
 assert.equal(p.precondicao.versao,u.versao);assert.equal(p.precondicao.status,u.status);assert.equal(p.precondicao.hash_conteudo_recuperado,u.hash_conteudo);
 assert.equal(p.precondicao.hash_registro_snapshot,hash(JSON.stringify(u.fonteOriginalCapturada)));
 assert.deepEqual(Object.keys(p.patch_proposto),["status"]);assert.equal(p.patch_proposto.status,"arquivado");
 assert.equal(p.hash_pdf_original,null);assert.ok(!("versao_conversa" in p));
}
const arquivos=["apps/web/src/lib/conhecimento/aderencia.ts","apps/web/src/lib/conhecimento/aderencia.test.ts","apps/web/src/lib/conhecimento/recuperar.test.ts",lotePath,
 "docs/analises/AYLA-G04-MERCADO-CORRECAO-LOCAL-2026-11-23.md",
 "scripts/bancada/ayla-referencias/g04-mercado-depois.mjs","scripts/bancada/ayla-referencias/g04-mercado-regressao.mjs","scripts/bancada/ayla-referencias/g04-mercado-verificar.mjs",
 `${raiz}/baseline.json`,`${raiz}/depois-codigo-v3.json`,`${raiz}/regressao-anterior.json`,`${raiz}/vitest-diretos.json`,`${raiz}/vitest-conhecimento-final.json`];
for(const f of arquivos.filter(f=>f.endsWith(".md")))for(const m of readFileSync(f,"utf8").matchAll(/\]\(([^)]+)\)/g))assert.ok(existsSync(resolve(dirname(f),m[1])),`Link ausente ${m[1]}`);
const prova={estado:"VERIFICAÇÃO LOCAL PASSOU COM RESSALVAS: suíte completa contém falha de integração C2 documentada",data:"2026-11-23",replays:4,contrastes:7,regressaoAnterior:7,testesDiretos:77,suiteConhecimento:{total:206,passados:205,falhos},overrideEditorialAplicado:false,arquivos:arquivos.map(path=>({path,sha256:hash(readFileSync(path))}))};
writeFileSync(`${raiz}/verificacao-final.json`,JSON.stringify(prova,null,2)+"\n");
console.log(JSON.stringify(prova,null,2));
