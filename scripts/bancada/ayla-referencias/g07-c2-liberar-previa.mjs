// Auditoria local do pacote. Esta liberação é só para bancada sintética, nunca produção.
import assert from "node:assert/strict";
import { readFileSync, existsSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, relative } from "node:path";
const raiz=process.cwd(),out="outputs/ayla-g07-c2-v3-20261123",destino=`${out}/liberacao-previa.json`;
assert.ok(!existsSync(destino),"Preservar liberação anterior");
const ler=p=>JSON.parse(readFileSync(p,"utf8")),h=v=>createHash("sha256").update(v).digest("hex");
const m=ler(`${out}/fontes-congeladas.json`),v=ler(`${out}/verificacao-congelada.json`);
const listar=p=>readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?listar(resolve(p,e.name)):/\.[cm]?[jt]sx?$|\.json$/.test(e.name)&&!/[.](?:test|spec)[.]/.test(e.name)?[resolve(p,e.name)]:[]);
const fontes=[...listar(resolve("apps/web/src")),...listar(resolve("packages/shared/src"))].sort().map(p=>({path:relative(raiz,p).replaceAll("\\","/"),sha256:h(readFileSync(p))}));
assert.deepEqual(fontes,m.fontes);assert.equal(h(JSON.stringify(fontes)),m.codigoSha256);
for(const f of v.arquivos)assert.equal(h(readFileSync(f.path)),f.sha256,`Verificação alterada: ${f.path}`);
assert.equal(h(JSON.stringify(v.arquivos)),v.sha256);
const etapas=["regressao","tipos","lint","build"].map(etapa=>{
  const p=`${out}/${etapa}-execucao.json`,r=ler(p);assert.equal(r.code,0,`Etapa reprovada: ${etapa}`);
  assert.equal(r.codigoSha256,m.codigoSha256);assert.equal(r.codigoDepoisSha256,m.codigoSha256);
  assert.equal(r.verificacaoSha256,v.sha256);assert.equal(r.verificacaoDepoisSha256,v.sha256);
  return {etapa,code:r.code,inicio:r.inicio,fim:r.fim,artefato:p,sha256:h(readFileSync(p))};
});
const ampla=ler(`${out}/regressao.json`),antes=ler("outputs/ayla-g07-c2-v2-20261123/regressao.json");
assert.equal(ampla.numFailedTests,0);assert.ok(ampla.numTotalTests>=antes.numTotalTests);
const pulados=r=>r.testResults.flatMap(f=>f.assertionResults.filter(t=>["pending","skipped","todo"].includes(t.status)).map(t=>t.fullName)).sort();
assert.deepEqual(pulados(ampla),pulados(antes),"Mudou o conjunto de testes pulados");
const caminhos=["web-caminho-real","confirmadores-caminho-real","wa-escritor-caminho-real"].map(nome=>{
  const p=`${out}/${nome}.json`,r=ler(p);assert.equal(r.numFailedTests,0);assert.ok(r.numPassedTests>0);
  return {nome,total:r.numTotalTests,passaram:r.numPassedTests,falhas:r.numFailedTests,artefato:p,sha256:h(readFileSync(p))};
});
const resultado={criadoEm:new Date().toISOString(),veredito:"PASSOU COM RESSALVAS",escopo:"Liberada somente comparação sintética v1/v2-r2 para prévia G08",codigoSha256:m.codigoSha256,fontes:m.fontes.length,verificacaoSha256:v.sha256,arquivosVerificacao:v.arquivos.length,etapas,
 ampla:{total:ampla.numTotalTests,passaram:ampla.numPassedTests,falharam:ampla.numFailedTests,pulados:ampla.numPendingTests},caminhos,
 excecao:"provider.test.ts externo excluído conforme PEND-214; arquivo não alterado",portasLegadas:"docs/analises/AYLA-G02-INVENTARIO-UNIFICADO-FINAL-2026-11-23.md",
 limites:["G02/G07 não encerrados: portas legadas e prova operacional continuam pendentes", "A prévia usa fixture fictícia e não executa seus writers, combinados ou avaliação persistidos", "Não valida system Web, transporte WhatsApp, PostgREST/RLS ou latência de primeira útil/completa", "Não aprova acervo/originais ou substitui revisão da Karina", "No máximo32 chamadas de modelo em duas conversas/quatro turnos por braço, sem banco/WhatsApp/cobrança/e-mail reais"],publicacaoAutorizada:false,migracaoAutorizada:false,producaoAlterada:false};
writeFileSync(destino,JSON.stringify(resultado,null,2));console.log(JSON.stringify(resultado));
