// V3 offline: somente após manifesto existente + SHA explícito. Não libera modelo.
import {execFileSync} from "node:child_process";
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const h=x=>createHash("sha256").update(x).digest("hex"),pasta="outputs/ayla-g03-c2-20261123";
const centralPath="outputs/ayla-g07-c2-v3-20261123/fontes-congeladas.json",checksPath="outputs/ayla-g07-c2-v3-20261123/verificacao-congelada.json";
assert.ok(existsSync(centralPath)&&existsSync(checksPath),"Manifestos V3 ainda não existem: não executar preparação");
const codigoEsperado=process.argv.find(x=>x.startsWith("--codigo-esperado="))?.slice(18);
assert.match(codigoEsperado??"",/^[a-f0-9]{64}$/, "Informar SHA V3 comunicado pelo integrador");
assert.ok(!existsSync(`${pasta}/preparacao-v3.json`),"Preservar preparação V3 anterior");
const preservar=["preparacao.json","fixtures-verificadas.json","preparacao-v2.json","fixtures-verificadas-v2.json","ressalvas-v2.json"].map(path=>({path,sha256:h(readFileSync(`${pasta}/${path}`))}));
const central=JSON.parse(readFileSync(centralPath,"utf8")),checks=JSON.parse(readFileSync(checksPath,"utf8"));
assert.equal(central.codigoSha256,codigoEsperado);
for(const f of [...central.fontes,...checks.arquivos])assert.equal(h(readFileSync(f.path)),f.sha256,`Freeze divergiu: ${f.path}`);
assert.equal(h(JSON.stringify(checks.arquivos)),checks.sha256);
execFileSync(process.execPath,["--experimental-transform-types","scripts/bancada/ayla-referencias/g03-c2-validar-fixtures-v3.mjs"],{stdio:["ignore","pipe","pipe"]});
const bracos=["v1","v2-r2"].map(braco=>JSON.parse(execFileSync(process.execPath,["scripts/bancada/ayla-referencias/g03-c2-simular.mjs",`--braco=${braco}`],{encoding:"utf8"})));
for(const k of ["codigoAtualSha256","recuperadorAtualSha256","corpusSha256","verdadesFixtureSha256","dependenciasSha256"])assert.equal(bracos[0][k],bracos[1][k]);
assert.equal(bracos[0].codigoAtualSha256,central.codigoSha256);assert.equal(bracos[0].fontes,central.fontes.length);
const fixture=JSON.parse(readFileSync(`${pasta}/fixtures-verificadas-v3.json`,"utf8"));assert.equal(fixture.chamadasExecutadas,0);
for(const p of preservar)assert.equal(h(readFileSync(`${pasta}/${p.path}`)),p.sha256,`Evidência V1/V2 mudou: ${p.path}`);
const scripts=["g03-c2-simular.mjs","g03-c2-fixtures.mjs","g03-c2-validar-fixtures-v3.mjs","g03-c2-preparar-v3.mjs","g03-c2-comparar.mjs","g03-c2-relatorio.mjs"];
const envFile="C:\\Códigos SAAS\\KOLO Família\\Kolo Família\\apps\\web\\.env.local";
const comandos=bracos.map(b=>["node","--use-system-ca","--experimental-transform-types",`--env-file=${envFile}`,"scripts/bancada/ayla-referencias/g03-c2-simular.mjs",`--braco=${b.braco}`,"--executar",`--codigo-validado=${central.codigoSha256}`,`--recuperador-validado=${b.recuperadorAtualSha256}`]);
const progressoV2={manifesto:"outputs/ayla-g07-c2-v2-20261123/fontes-congeladas.json",buildCodigo:0,tiposCodigo:0,ampla:{total:4655,passaram:4642,falharam:6,skip:7},lintCodigo:1,estado:"Histórico preservado; V2 não aprovada. Progresso informado pelo integrador; não substitui checks V3."};
const resultado={estado:"PREPARADO V3; ZERO CHAMADAS; AGUARDA RELEASE CENTRAL EXPLÍCITO DOS QUATRO CHECKS E PORTAS LEGADAS",criadoEm:new Date().toISOString(),centralPath,centralManifestoSha256:h(readFileSync(centralPath)),checksPath,verificacaoCongeladaSha256:checks.sha256,arquivosVerificacao:checks.arquivos.length,bracos,
 totalMaximoPlanejado:32,turnosPorBraco:8,chamadasExecutadas:0,ordemObrigatoria:["v1","v2-r2"],comandosPrevistosNaoExecutados:comandos,envFileFonteAutorizada:envFile,originaisV1V2Preservados:preservar,progressoV2,
 scripts:scripts.map(nome=>({path:`scripts/bancada/ayla-referencias/${nome}`,sha256:h(readFileSync(`scripts/bancada/ayla-referencias/${nome}`))})),destino:pasta,
 representa:"experimental WhatsApp/simulador; não homologa system Web",seguranca:"Preparação sem modelo/env-file; futura execução somente após liberação, com POST OpenAI exclusivo e remoção de outras credenciais antes dos imports",limites:["Preparação não aprova checks nem portas legadas","Sem publicação ou aprovação G08","n8 não mede P95 operacional","Proveniência da pós não se presume por ID","Sem quarentena/override editorial"]};
writeFileSync(`${pasta}/preparacao-v3.json`,JSON.stringify(resultado,null,2));console.log(JSON.stringify(resultado));
