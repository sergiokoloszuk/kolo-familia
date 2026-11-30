// Troca única e explícita de blocoDaLacuna em memória; seleção/exportações preservadas.
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
export function prepararHookLacuna(raiz,braco){
 assert.ok(["r2","v3"].includes(braco));const h=s=>createHash("sha256").update(s).digest("hex");
 const meta=JSON.parse(readFileSync(resolve(raiz,"outputs/ayla-g03-agrupada-20261123/lacuna-candidata.json"),"utf8"));
 const fonte=readFileSync(resolve(raiz,meta.origem),"utf8"),candidato=readFileSync(resolve(raiz,meta.destino),"utf8").trimEnd();
 assert.equal(h(fonte),meta.fonteSha256);assert.equal(h(meta.conteudoBase),meta.trechoBaseSha256);assert.equal(h(candidato),meta.trechoCandidatoSha256);assert.equal(candidato,meta.conteudoCandidato);
 const base=fonte.includes(meta.conteudoBase)?meta.conteudoBase:meta.conteudoBase.replaceAll("\n","\r\n");
 assert.equal(fonte.split(base).length-1,1,"Função-base não é única");
 const inicio=fonte.indexOf(base),novo=base.includes("\r\n")?candidato.replaceAll("\n","\r\n"):candidato;
 const transformado=fonte.slice(0,inicio)+novo+fonte.slice(inicio+base.length);
 assert.equal(h(transformado),meta.fonteVirtualSha256);
 assert.equal(transformado.slice(0,inicio),fonte.slice(0,inicio));assert.equal(transformado.slice(inicio+novo.length),fonte.slice(inicio+base.length));
 const urlAlvo=pathToFileURL(resolve(raiz,meta.origem)).href;
 const estado={braco,fontePath:meta.origem,fonteSha256:meta.fonteSha256,trechoOriginalSha256:meta.trechoBaseSha256,trechoAplicadoSha256:braco==="v3"?meta.trechoCandidatoSha256:meta.trechoBaseSha256,fonteEmMemoriaSha256:braco==="v3"?h(transformado):h(fonte),leituras:0,substituicoes:0,loaderFormato:null,arquivoAppAlterado:false};
 const load=(url,context,next)=>{
  if(url!==urlAlvo)return next(url,context);
  const original=next(url,context),texto=typeof original.source==="string"?original.source:Buffer.from(original.source).toString("utf8");assert.equal(h(texto),meta.fonteSha256);
  estado.leituras++;estado.loaderFormato=original.format;assert.equal(estado.leituras,1);
  if(braco==="r2")return original;estado.substituicoes++;return {...original,source:transformado};
 };
 return {estado,load,meta};
}
