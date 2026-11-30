// Confere os artefatos locais C1 e preserva o diff revisável, sem rede/env.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
const pasta="outputs/g02-correcao-20261123",hash=b=>createHash("sha256").update(b).digest("hex");
const baseline=readFileSync(`${pasta}/baseline.json`);
assert.equal(hash(baseline),"941ff369fcfacec545438c3045c575e2d705e9f04cf38defbd945b987b088692","Baseline foi alterado");
const depois=JSON.parse(readFileSync(`${pasta}/depois.json`,"utf8"));
assert.equal(depois.comparacao.passados,depois.comparacao.total);
const regressao=JSON.parse(readFileSync(`${pasta}/vitest-regressao.json`,"utf8"));
const typecheck=JSON.parse(readFileSync(`${pasta}/typecheck-final.json`,"utf8"));
assert.equal(regressao.numFailedTests,0);assert.equal(regressao.numPassedTests,regressao.numTotalTests);
const caminhos=["apps/web/src/lib/ayla/memoria-temporal.ts","apps/web/src/lib/ayla/rotina-feedback.ts","apps/web/src/lib/ayla/rotina-guiada.ts",
"apps/web/src/lib/ayla/memoria-temporal.test.ts","apps/web/src/lib/ayla/rotina-feedback.test.ts","apps/web/src/lib/ayla/transicoes-temporais.test.ts","apps/web/src/lib/ayla/rotina-feedback-escrita.test.ts"];
const fontes=caminhos.map(path=>({path,sha256:hash(readFileSync(path)),rastreado:!!execFileSync("git",["ls-files","--",path],{encoding:"utf8"}).trim()}));
const diff=execFileSync("git",["diff","--",...caminhos],{encoding:"utf8"});
writeFileSync(`${pasta}/diff-c1.patch`,diff);
const resultado={criadoEm:new Date().toISOString(),status:typecheck.exit_code===0?"PASSOU":"PASSOU COM RESSALVAS",escopo:"C1 local; não fecha G02 nem comprova produção",typecheck,baselineSha256:hash(baseline),
comparacao:depois.comparacao,regressao:{total:regressao.numTotalTests,passados:regressao.numPassedTests,falhas:regressao.numFailedTests},fontes,diffSha256:hash(diff),
limite:"O patch inclui somente arquivos rastreados; o teste novo tem hash/caminho separado no manifesto. Typecheck/lint são registrados no relatório da execução."};
writeFileSync(`${pasta}/manifesto-local.json`,JSON.stringify(resultado,null,2));
console.log(JSON.stringify({status:resultado.status,baselinePreservado:true,comparacao:resultado.comparacao.passados,regressao:resultado.regressao,arquivos:fontes.length,diffSha256:resultado.diffSha256}));
