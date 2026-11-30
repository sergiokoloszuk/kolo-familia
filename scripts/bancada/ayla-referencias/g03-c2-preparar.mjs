// Materializa a revisão do runner, sem --executar, sem env-file e sem modelo.
import {execFileSync} from "node:child_process";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const h=x=>createHash("sha256").update(x).digest("hex"),pasta="outputs/ayla-g03-c2-20261123";
mkdirSync(pasta,{recursive:true});
execFileSync(process.execPath,["--experimental-transform-types","scripts/bancada/ayla-referencias/g03-c2-validar-fixtures.mjs"],{stdio:["ignore","pipe","pipe"]});
const bracos=["v1","v2-r2"].map(braco=>JSON.parse(execFileSync(process.execPath,["scripts/bancada/ayla-referencias/g03-c2-simular.mjs",`--braco=${braco}`],{encoding:"utf8"})));
for(const k of["codigoAtualSha256","recuperadorAtualSha256","corpusSha256","verdadesFixtureSha256","dependenciasSha256"])assert.equal(bracos[0][k],bracos[1][k]);
const central=JSON.parse(readFileSync("outputs/ayla-g07-c2-20261123/fontes-congeladas.json","utf8"));
assert.equal(bracos[0].codigoAtualSha256,central.codigoSha256);
const scripts=["g03-c2-simular.mjs","g03-c2-fixtures.mjs","g03-c2-validar-fixtures.mjs","g03-c2-preparar.mjs"];
const resultado={estado:"PREPARADO; ZERO CHAMADAS; AGUARDA RELEASE CENTRAL APÓS CHECKS",criadoEm:new Date().toISOString(),bracos,
  totalMaximoPlanejado:32,turnosPorBraco:8,chamadasExecutadas:0,ordemObrigatoria:["v1","v2-r2"],
  scripts:scripts.map(nome=>({path:`scripts/bancada/ayla-referencias/${nome}`,sha256:h(readFileSync(`scripts/bancada/ayla-referencias/${nome}`))})),
  destino:pasta,originaisAnterioresPreservados:true,representa:"experimental WhatsApp/simulador; não homologa system Web",
  seguranca:"Somente POST api.openai.com/v1/chat/completions; outras credenciais removidas antes de importar app; raw HTTP/pedidos/hashes e fontes integrais arquivados apenas na execução liberada",
  limites:["Sem publicação ou aprovação G08","n8 não mede P95 operacional","Proveniência da pós não se presume por ID; origem bibliográfica capturada sem etiqueta forçada","Não aplica quarentena/override editorial"]};
writeFileSync(`${pasta}/preparacao.json`,JSON.stringify(resultado,null,2));console.log(JSON.stringify(resultado));
