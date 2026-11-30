// Contraprovas pequenas do comportamento ATUAL; não são implementação de correção.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { registerHooks } from "node:module";
registerHooks({resolve(s,c,n){if(s.startsWith(".")&&!/\.[a-z]+$/.test(s))return n(`${s}.ts`,c);return n(s,c);}});
globalThis.fetch=async()=>{throw new Error("Rede proibida");};
const hash=x=>createHash("sha256").update(x).digest("hex");
const {pontuarItem,termosDoRelato}=await import(pathToFileURL(resolve("apps/web/src/lib/conhecimento/aderencia.ts")).href);
const tarefa={id:"exemplo-tarefa",titulo:"Compreender e começar a tarefa",quando_usar:"Recusa de tarefa ou aprendizagem"};
const sensorial={id:"exemplo-sensorial",titulo:"Texturas e sons durante brincadeiras",quando_usar:"Exploração de materiais"};
const fonte=JSON.parse(readFileSync("tmp/ayla-referencias-snapshot.json","utf8")).bps.find(b=>b.codigo_externo==="BP-TRA-11");
assert.ok(fonte);
const casos=[
 {id:"compra-nao-e-compreender",item:tarefa,relato:"Fazer compra no mercado"},
 {id:"compreender-e-objetivo-real",item:tarefa,relato:"Compreender como começar a tarefa"},
 {id:"cheio-nao-e-cheiro",item:sensorial,relato:"O mercado estava menos cheio durante a compra"},
 {id:"cheiro-e-sensorial-real",item:sensorial,relato:"Ela reage a sons e cheiro durante a brincadeira"},
 {id:"comecou-choro-nao-tarefa",item:tarefa,relato:"Ela começou a chorar na fila"},
 {id:"recusa-afirmada",item:fonte,relato:"Ela está recusando a tarefa"},
 {id:"recusa-negada",item:fonte,relato:"Ela não está recusando a tarefa"},
];
const resultados=casos.map(c=>({...c,termos:termosDoRelato(c.relato),aderencia:pontuarItem(c.item,termosDoRelato(c.relato))}));
const por=id=>resultados.find(x=>x.id===id);
assert.ok(por("compra-nao-e-compreender").aderencia.ancoras.includes("compr"),"Colisão não se reproduziu");
assert.ok(por("cheio-nao-e-cheiro").aderencia.ancoras.includes("#barulh"),"Expansão indevida não se reproduziu");
assert.ok(por("comecou-choro-nao-tarefa").aderencia.ancoras.includes("#comec"),"Homônimo de início não se reproduziu");
assert.deepEqual(por("recusa-afirmada").termos,por("recusa-negada").termos,"Escopo da negação agora foi distinguido; revisar diagnóstico");
const out="outputs/g04-mercado-20261123";mkdirSync(out,{recursive:true});
const prova={estado:"FALHAS DIAGNÓSTICAS REPRODUZIDAS; assertions verdes comprovam defeito atual, não correção",data:"2026-11-23",aderenciaSha256:hash(readFileSync("apps/web/src/lib/conhecimento/aderencia.ts")),scriptSha256:hash(readFileSync(new URL(import.meta.url))),resultados};
const file=`${out}/termos.json`;
if(existsSync(file))assert.equal(JSON.stringify(JSON.parse(readFileSync(file,"utf8"))),JSON.stringify(prova),"Artefato congelado; preservar e registrar nova versão");
else writeFileSync(file,JSON.stringify(prova,null,2)+"\n");
console.log(JSON.stringify(resultados.map(r=>({id:r.id,termos:r.termos,aderencia:r.aderencia})),null,2));
