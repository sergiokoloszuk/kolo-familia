import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."),pasta=resolve(raiz,"outputs/ayla-g03-hipoteses-20261123");
const hash=s=>createHash("sha256").update(s).digest("hex");
const p=JSON.parse(readFileSync(resolve(pasta,"preparacao.json"),"utf8")),c=JSON.parse(readFileSync(resolve(pasta,"corpus-congelado.json"),"utf8"));
const base=readFileSync(resolve(raiz,p.candidatoAnteriorPreservado.path),"utf8").trim(),nova=readFileSync(resolve(raiz,p.bracosPlanejados.v2.path),"utf8").trim();
assert.equal(hash(base),p.candidatoAnteriorPreservado.sha256);assert.equal(hash(nova),p.bracosPlanejados.v2.sha256);
const secao=(t,n)=>new RegExp(`^## ${n}\\. [\\s\\S]*?(?=^## \\d+\\. |$(?![\\s\\S]))`,"m").exec(t)?.[0];
const alteradas=[];for(let n=1;n<=21;n++){assert.ok(secao(base,n)&&secao(nova,n));if(secao(base,n)!==secao(nova,n))alteradas.push(n);}
assert.deepEqual(alteradas,[4,8]);for(const x of p.protegidas){assert.equal(secao(base,x.secao),secao(nova,x.secao));assert.equal(hash(secao(nova,x.secao)),x.sha256);}
assert.equal(hash(JSON.stringify(c.conversas)),p.corpusSha256);assert.equal(c.conversas.flatMap(x=>x.turnos).length,8);
const antigo=JSON.parse(readFileSync(resolve(raiz,c.origem),"utf8"));assert.deepEqual(c.conversas,antigo.conversas);
assert.equal(Object.keys(p.criteriosAdicionaisDeRevisao).length,8);assert.equal(p.chamadasExecutadas,0);assert.equal(p.limiteTotalPlanejado,32);
const r={veredito:"PASSOU",escopo:"somente integridade da nova preparação, não qualidade da resposta ou integração C2/G04",revisao:p.revisao,
  coreSha256:p.bracosPlanejados.v2.sha256,secoesAlteradas:alteradas,protegidasPreservadas:p.protegidas.map(x=>x.secao),v1V2AnterioresPreservados:true,
  caracteres: nova.length,deltaEmRelacaoV2:nova.length-base.length,mesmoCorpusOitoTurnos:true,chamadasExecutadas:0,limiteProximaRodada:32,aprovacaoKarina:"pendente"};
writeFileSync(resolve(pasta,"verificacao-preparacao.json"),JSON.stringify(r,null,2));console.log(JSON.stringify(r));
