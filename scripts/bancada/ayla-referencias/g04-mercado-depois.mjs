// Depois do código, SEM aplicar proposta editorial/status. Preserva baseline.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { registerHooks } from "node:module";
import { consultaBp } from "./bp-memory.mjs";
registerHooks({resolve(s,c,n){if(s.startsWith(".")&&!/\.[a-z]+$/.test(s))return n(`${s}.ts`,c);return n(s,c);}});
globalThis.fetch=async()=>{throw new Error("Rede proibida na regressão G04 mercado");};
const hash=x=>createHash("sha256").update(x).digest("hex");
const out="outputs/g04-mercado-20261123",baselineTexto=readFileSync(`${out}/baseline.json`,"utf8"),baseline=JSON.parse(baselineTexto);
for(const f of baseline.inputs)assert.equal(hash(readFileSync(f.path)),f.sha256,`Insumo mudou: ${f.path}`);
const snapshot=JSON.parse(readFileSync("tmp/ayla-referencias-snapshot.json","utf8"));
const pacote=JSON.parse(readFileSync("docs/documentos-ayla/referencias-piloto-2026-11-23.json","utf8"));
const acervo=[...snapshot.bps,...pacote.filter(u=>u.curadoria?.estado==="aprovado_para_teste").map(u=>({...u,status:"ativo"}))];
const {recuperarBoasPraticas,idadeElegivel}=await import(pathToFileURL(resolve("apps/web/src/lib/conhecimento/recuperar.ts")).href);
const {termosDoRelato,pontuarItem,ordenarPorAderencia,aderenciaSuficiente}=await import(pathToFileURL(resolve("apps/web/src/lib/conhecimento/aderencia.ts")).href);
const resultados=[];
for(const c of baseline.resultados){
  const consultas=[],falhas=[],abstencoes=[];
  const supabase={from(t){assert.equal(t,"boas_praticas");return consultaBp(acervo,q=>consultas.push(q));}};
  const selecionadas=await recuperarBoasPraticas({supabase,skills:c.skills,idade:c.idade,relato:c.relato,limite:2,aoFalhar:m=>falhas.push(m),aoAbster:m=>abstencoes.push(m)});
  assert.deepEqual(falhas,[]);assert.deepEqual(consultas[0].ids,c.consultas[0].ids,`Candidaturas SQL mudaram: ${c.id}`);
  const elegiveis=consultas[0].ids.map(id=>acervo.find(b=>b.id===id)).filter(b=>idadeElegivel(c.idade,b.faixa_etaria_min,b.faixa_etaria_max));
  const ordenadas=[...elegiveis.filter(b=>b.skills_relacionadas?.includes(c.skills[0])),...elegiveis.filter(b=>!b.skills_relacionadas?.includes(c.skills[0]))];
  const ranking=ordenarPorAderencia(ordenadas,c.relato),termos=termosDoRelato(c.relato),ids=new Set(selecionadas.map(b=>b.id));
  resultados.push({id:c.id,tipo:c.tipo,relato:c.relato,skills:c.skills,idade:c.idade,contexto:c.contexto,parametrosEfetivos:c.parametrosEfetivos,
    consultas,abstencoes,termos,candidatasElegiveis:elegiveis.length,
    selecionadas:selecionadas.map(b=>({...b,fonteOriginalCapturada:acervo.find(a=>a.id===b.id)})),
    ranking:ranking.itens.map((b,i)=>{const a=pontuarItem(b,termos);return{posicao:i+1,id:b.id,titulo:b.titulo,quando_usar:b.quando_usar,aderencia:a,suficiente:aderenciaSuficiente(a),selecionada:ids.has(b.id)};}),
  });
}
const prova={estado:"CORREÇÃO DE CÓDIGO LOCAL; revisão semântica ainda exigida",data:"2026-11-23",baselineSha256:hash(baselineTexto),overrideEditorial:"NENHUM: corpus/status/textos iguais ao baseline; rascunhos de teste somente na fixture como antes",
  codigo:{recuperar:hash(readFileSync("apps/web/src/lib/conhecimento/recuperar.ts")),aderencia:hash(readFileSync("apps/web/src/lib/conhecimento/aderencia.ts")),script:hash(readFileSync(new URL(import.meta.url)))},resultados};
const nomeSaida=process.argv.find(a=>a.startsWith("--saida="))?.slice(8)??"depois-codigo.json";
assert.match(nomeSaida,/^depois-codigo(?:-v\d+)?\.json$/,"Nome de evidência fora do escopo");
const file=`${out}/${nomeSaida}`;
if(existsSync(file))assert.equal(JSON.stringify(JSON.parse(readFileSync(file,"utf8"))),JSON.stringify(prova),"Depois congelado; registrar outro artefato se código mudou");
else writeFileSync(file,JSON.stringify(prova,null,2)+"\n");
console.log(JSON.stringify(resultados.map(r=>({id:r.id,termos:r.termos,selecionadas:r.selecionadas.map(b=>({id:b.id,titulo:b.titulo,pontos:r.ranking.find(x=>x.id===b.id)?.aderencia.pontos})),abstencoes:r.abstencoes})),null,2));
