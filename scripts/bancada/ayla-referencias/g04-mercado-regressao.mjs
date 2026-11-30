// Regressão do corpus anterior sem regravar artefatos da primeira correção.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { registerHooks } from "node:module";
import { consultaBp } from "./bp-memory.mjs";
registerHooks({resolve(s,c,n){if(s.startsWith(".")&&!/\.[a-z]+$/.test(s))return n(`${s}.ts`,c);return n(s,c);}});
globalThis.fetch=async()=>{throw new Error("Rede proibida");};
const hash=x=>createHash("sha256").update(x).digest("hex");
const anteriorTexto=readFileSync("outputs/g04-correcao-20261123/depois.json","utf8"),anterior=JSON.parse(anteriorTexto);
const snapshotTexto=readFileSync("tmp/ayla-referencias-snapshot.json","utf8"),pacoteTexto=readFileSync("docs/documentos-ayla/referencias-piloto-2026-11-23.json","utf8");
assert.equal(hash(snapshotTexto),anterior.snapshotSha256);assert.equal(hash(pacoteTexto),anterior.pacoteSha256);
const acervo=[...JSON.parse(snapshotTexto).bps,...JSON.parse(pacoteTexto).map(u=>({...u,status:"ativo"}))];
const {recuperarBoasPraticas}=await import(pathToFileURL(resolve("apps/web/src/lib/conhecimento/recuperar.ts")).href);
const resultados=[];
for(const c of anterior.resultados){
 const motivos=[],consultas=[];
 const supabase={from(t){assert.equal(t,"boas_praticas");return consultaBp(acervo,q=>consultas.push(q));}};
 const r=await recuperarBoasPraticas({supabase,skills:c.skills,idade:c.idade,relato:c.relato,limite:2,aoAbster:m=>motivos.push(m),aoFalhar:m=>{throw Error(m);}});
 const ids=r.map(b=>b.id),esperados=c.selecionadas.map(b=>b.id);
 resultados.push({id:c.id,esperados,ids,motivos,consultas:consultas.length,passou:JSON.stringify(ids)===JSON.stringify(esperados)});
}
const prova={estado:"REGRESSÃO LOCAL; não aprova editorial ou produção",referenciaSha256:hash(anteriorTexto),aderenciaSha256:hash(readFileSync("apps/web/src/lib/conhecimento/aderencia.ts")),resultados};
writeFileSync("outputs/g04-mercado-20261123/regressao-anterior.json",JSON.stringify(prova,null,2)+"\n");
console.log(JSON.stringify(prova,null,2));assert.ok(resultados.every(r=>r.passou),"A seleção anterior mudou: avaliar antes de integrar");
