// Confere preparação, preservação e corpus; não mede a qualidade da resposta.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."), pasta=resolve(raiz,"outputs/ayla-g03-carga-20261123");
const p=JSON.parse(readFileSync(resolve(pasta,"preparacao.json"),"utf8"));
const hash=s=>createHash("sha256").update(s).digest("hex");
const v1=readFileSync(resolve(raiz,p.basePath),"utf8").trim(), v2=readFileSync(resolve(raiz,p.alvoPath),"utf8").trim();
assert.equal(hash(v1),p.coreV1Sha256);assert.equal(hash(v2),p.coreV2Sha256);
const secao=(texto,n)=>new RegExp(`^## ${n}\\. [\\s\\S]*?(?=^## \\d+\\. |$(?![\\s\\S]))`,"m").exec(texto)?.[0];
const alteradas=[];
for(let n=1;n<=21;n++){assert.ok(secao(v1,n)&&secao(v2,n));if(secao(v1,n)!==secao(v2,n))alteradas.push(n);}
assert.deepEqual(alteradas,[4,11]);
for(const s of p.secoesProtegidas){assert.equal(secao(v2,s.secao),secao(v1,s.secao));assert.equal(hash(secao(v2,s.secao)),s.sha256);}
assert.equal(p.caracteresV2-p.caracteresV1,1504);
assert.equal(p.conversas.length,2);assert.equal(p.conversas.flatMap(c=>c.turnos).length,8);
assert.equal(p.limiteChamadasPorBraco,16);
for(const c of p.conversas)for(const t of c.turnos)assert.ok(t.fala&&t.criterios.length>=3);
const textoCorpus=JSON.stringify(p.conversas);
for(const marcador of ["quarenta minutos","sozinha","Não quero usar cartões","Ainda não experimentei","Avisar que íamos esperar não ajudou","dinossauros","trens"])assert.ok(textoCorpus.includes(marcador));
const resultado={veredito:"PASSOU",escopo:"somente integridade da preparação; não prova conversa melhor, latência ou publicação",
  secoesAlteradas:alteradas,protegidasPreservadas:p.secoesProtegidas.map(s=>s.secao),coreV1Preservado:true,deltaCaracteres:1504,
  casosPreparados:8,modeloExecutadoNestaPreparacao:false,
  existemResultadosNestaPasta:["v1","v2"].filter(b=>existsSync(resolve(pasta,b,"simulacoes.json"))),
  dependencia:"Aguardar confirmação do coordenador sobre integração G04 antes de executar os modelos"};
writeFileSync(resolve(pasta,"verificacao-preparacao.json"),JSON.stringify(resultado,null,2));console.log(JSON.stringify(resultado));
