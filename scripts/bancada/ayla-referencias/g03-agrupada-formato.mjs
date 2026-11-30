// Override em memória, restrito ao único literal aprovado para a bancada v3.
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
export function prepararHookFormato(raiz,braco){
 assert.ok(["r2","v3"].includes(braco));
 const h=s=>createHash("sha256").update(s).digest("hex"),metaPath=resolve(raiz,"outputs/ayla-g03-agrupada-20261123/formato-canal-candidato.json"),meta=JSON.parse(readFileSync(metaPath,"utf8"));
 const fonte=readFileSync(resolve(raiz,meta.origem),"utf8"),candidato=readFileSync(resolve(raiz,meta.destino),"utf8").trimEnd();
 assert.equal(h(fonte),meta.fonteSha256);assert.equal(h(candidato),meta.formatoCandidatoSha256);
 assert.equal(candidato,meta.conteudoCandidato);assert.equal(meta.remocoes.length,2);
 const marca="export const FORMATO_WHATSAPP = `",inicio=fonte.indexOf(marca);
 assert.ok(inicio>=0);assert.equal(fonte.indexOf(marca,inicio+marca.length),-1);
 const a=inicio+marca.length,b=fonte.indexOf("`;",a);assert.ok(b>a);
 const literal=fonte.slice(a,b),base=literal.replaceAll("\r\n","\n"),quebra=literal.includes("\r\n")?"\r\n":"\n";
 assert.ok(!literal.includes("${"),"Literal interpolado não suportado; falhar sem override");
 assert.equal(base,meta.conteudoBase);assert.equal(h(base),meta.formatoBaseSha256);
 let novoLiteral=literal;
 for(const [i,remocao]of meta.remocoes.entries()){
  const trecho=i===0?remocao+quebra:remocao;
  assert.equal(novoLiteral.split(trecho).length-1,1,`Remoção ${i+1} não é única`);
  novoLiteral=novoLiteral.replace(trecho,"");
 }
 assert.equal(novoLiteral.replaceAll("\r\n","\n"),candidato);
 const transformado=fonte.slice(0,a)+novoLiteral+fonte.slice(b),urlAlvo=pathToFileURL(resolve(raiz,meta.origem)).href;
 assert.equal(transformado.slice(0,a),fonte.slice(0,a));assert.equal(transformado.slice(a+novoLiteral.length),fonte.slice(b));
 const estado={braco,fontePath:meta.origem,fonteSha256:meta.fonteSha256,formatoOriginalSha256:meta.formatoBaseSha256,formatoAplicadoSha256:braco==="v3"?meta.formatoCandidatoSha256:meta.formatoBaseSha256,fonteEmMemoriaSha256:braco==="v3"?h(transformado):h(fonte),remocoes:braco==="v3"?meta.remocoes:[],leituras:0,substituicoes:0,loaderFormato:null,arquivoAppAlterado:false};
 const load=(url,context,next)=>{
  if(url!==urlAlvo)return next(url,context);
  const original=next(url,context),texto=typeof original.source==="string"?original.source:Buffer.from(original.source).toString("utf8");
  assert.equal(h(texto),meta.fonteSha256,"Loader retornou fonte diferente da congelada");
  estado.leituras++;estado.loaderFormato=original.format;
  assert.equal(estado.leituras,1,"Módulo de formato carregado mais de uma vez");
  if(braco==="r2")return original;
  estado.substituicoes++;return {...original,source:transformado};
 };
 return {estado,load,meta,candidato,base};
}
