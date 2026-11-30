// Prova offline do loader real; nenhum provider ou env-file.
import {readFileSync,writeFileSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {registerHooks} from "node:module";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {prepararHookFormato} from "./g03-agrupada-formato.mjs";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."),braco=process.argv.find(x=>x.startsWith("--braco="))?.slice(8),hook=prepararHookFormato(raiz,braco),h=s=>createHash("sha256").update(s).digest("hex");
globalThis.fetch=async()=>{throw Error("Rede proibida na prova offline");};
registerHooks({resolve(s,c,n){if(s.startsWith(".")&&!/\.[a-z]+$/.test(s)){try{return n(`${s}.ts`,c);}catch{}}return n(s,c);},load:hook.load});
const mod=await import(pathToFileURL(resolve(raiz,hook.estado.fontePath)).href);
assert.equal(mod.FORMATO_WHATSAPP,braco==="v3"?hook.candidato:hook.base);
assert.equal(hook.estado.leituras,1);assert.equal(hook.estado.substituicoes,braco==="v3"?1:0);
assert.equal(h(readFileSync(resolve(raiz,hook.estado.fontePath))),hook.estado.fonteSha256);
const exports=Object.fromEntries(Object.entries(mod).map(([k,v])=>[k,{tipo:typeof v,sha256:h(typeof v==="function"?v.toString():JSON.stringify(v))}]));
const resultado={estado:"PASSOU OFFLINE; SEM MODELO",hook:hook.estado,exports,chamadasReais:0,producaoAlterada:false};
writeFileSync(resolve(raiz,`outputs/ayla-g03-agrupada-20261123/formato-prova-${braco}.json`),JSON.stringify(resultado,null,2));console.log(JSON.stringify(resultado));
