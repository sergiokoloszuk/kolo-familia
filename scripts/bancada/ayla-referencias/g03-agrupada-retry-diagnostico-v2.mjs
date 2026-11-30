// Diagnóstico por função real e artefatos preservados. Zero modelo/rede.
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {registerHooks} from "node:module";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."),pasta=resolve(raiz,"outputs/ayla-g03-agrupada-20261123"),h=s=>createHash("sha256").update(s).digest("hex");
const origem=resolve(pasta,"r2/simulacoes.json"),raw=readFileSync(origem),d=JSON.parse(raw),cs=d.chamadas.filter(c=>c.turno==="relato-suficiente-1"&&c.pedido.response_format?.json_schema?.name!=="decisao_do_turno");assert.equal(cs.length,2);assert.ok(cs.every(c=>c.http===200&&!c.falha));
globalThis.fetch=async()=>{throw Error("Rede proibida na investigação");};
registerHooks({resolve(s,c,n){if(s.startsWith("@/"))return n(pathToFileURL(resolve(raiz,"apps/web/src",`${s.slice(2)}.ts`)).href,c);if(s.startsWith(".")&&!/\.[a-z]+$/.test(s)){try{return n(`${s}.ts`,c);}catch{}}return n(s,c);}});
const {fronteiraAtravessada}=await import(pathToFileURL(resolve(raiz,"apps/web/src/lib/conducao/fronteiras.ts")).href);
const respostas=cs.map(c=>{const r=JSON.parse(c.respostaHttpRaw),envelope=JSON.parse(r.choices[0].message.content);return{c,r,envelope};});
const primeira=fronteiraAtravessada(respostas[0].envelope.fala,null),segunda=fronteiraAtravessada(respostas[1].envelope.fala,null);assert.ok(primeira);assert.equal(segunda,null);
const system1=cs[0].pedido.messages[0].content,system2=cs[1].pedido.messages[0].content;assert.ok(system2.startsWith(system1));
const resultado={veredito:"PASSOU COM RESSALVAS",escopo:"Diagnóstico local do estouro de orçamento da bancada; não avalia qualidade clínica/semântica",origem:{path:"outputs/ayla-g03-agrupada-20261123/r2/simulacoes.json",sha256:h(raw)},http200:20,respostasValidas:9,pendente:"comunicacao-4",causa:{tipo:"Regeneração nativa por fronteira, não erro HTTP/envelope/vazio",fronteira:primeira.fronteira.nome,achados:primeira.achados,instrucaoExtra:system2.slice(system1.length),primeiroTextoDescartado:respostas[0].envelope.fala,segundoTextoRetornado:respostas[1].envelope.fala},chamadas:respostas.map(({c,r})=>({ordem:c.ordem,http:c.http,finishReason:r.choices[0].finish_reason,ms:c.ms,pedidoSha256:c.pedidoSha256,respostaHttpSha256:c.respostaHttpSha256,tokensEntrada:r.usage.prompt_tokens,tokensSaida:r.usage.completion_tokens})),metricaProdutorDeclarada:d.resultados.find(r=>r.id==="relato-suficiente-1").metrica,limites:["O metadado do produtor conta a primeira chamada; custos/tempos devem usar também as duas capturas HTTP reais","A decisão de classificar a expressão como fronteira permanece intocada; não foi corrigida nesta missão","Teto fixo de duas chamadas por turno era premissa incorreta da bancada"],originaisPreservados:true,redeReal:0,modeloReal:false};
const destino=resolve(pasta,"diagnostico-retry-v2.json");assert.ok(!existsSync(destino));writeFileSync(destino,JSON.stringify(resultado,null,2));console.log(JSON.stringify({arquivo:destino,fronteira:primeira.fronteira.nome,achados:primeira.achados,http200:20,respostas:9,pendente:"comunicacao-4",modeloReal:false}));
