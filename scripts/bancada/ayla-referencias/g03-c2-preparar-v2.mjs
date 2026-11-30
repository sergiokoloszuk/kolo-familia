// Preparação V2 offline: preserva preparação/scripts V1 e não libera execução.
import {execFileSync} from "node:child_process";
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const h=x=>createHash("sha256").update(x).digest("hex"),pasta="outputs/ayla-g03-c2-20261123";
const preservar=["preparacao.json","fixtures-verificadas.json"].map(path=>({path,sha256:h(readFileSync(`${pasta}/${path}`))}));
assert.ok(!existsSync(`${pasta}/preparacao-v2.json`),"Não sobrescrever preparação V2 anterior");
const centralPath="outputs/ayla-g07-c2-v2-20261123/fontes-congeladas.json",checksPath="outputs/ayla-g07-c2-v2-20261123/verificacao-congelada.json";
const central=JSON.parse(readFileSync(centralPath,"utf8")),checks=JSON.parse(readFileSync(checksPath,"utf8"));
assert.equal(central.codigoSha256,"0cc9ab89dc867141fe5e26b404ec8a6500fe0fc17450f0724efe01a3daa85a08");
for(const f of [...central.fontes,...checks.arquivos])assert.equal(h(readFileSync(f.path)),f.sha256,`Freeze divergiu: ${f.path}`);
assert.equal(h(JSON.stringify(checks.arquivos)),checks.sha256);
execFileSync(process.execPath,["--experimental-transform-types","scripts/bancada/ayla-referencias/g03-c2-validar-fixtures-v2.mjs"],{stdio:["ignore","pipe","pipe"]});
const bracos=["v1","v2-r2"].map(braco=>JSON.parse(execFileSync(process.execPath,["scripts/bancada/ayla-referencias/g03-c2-simular.mjs",`--braco=${braco}`],{encoding:"utf8"})));
for(const k of ["codigoAtualSha256","recuperadorAtualSha256","corpusSha256","verdadesFixtureSha256","dependenciasSha256"])assert.equal(bracos[0][k],bracos[1][k]);
assert.equal(bracos[0].codigoAtualSha256,central.codigoSha256);assert.equal(bracos[0].fontes,668);
const fixture=JSON.parse(readFileSync(`${pasta}/fixtures-verificadas-v2.json`,"utf8"));assert.equal(fixture.chamadasExecutadas,0);
for(const p of preservar)assert.equal(h(readFileSync(`${pasta}/${p.path}`)),p.sha256,`Evidência V1 mudou: ${p.path}`);
const scripts=["g03-c2-simular.mjs","g03-c2-fixtures.mjs","g03-c2-validar-fixtures.mjs","g03-c2-preparar.mjs","g03-c2-validar-fixtures-v2.mjs","g03-c2-preparar-v2.mjs","g03-c2-comparar.mjs","g03-c2-relatorio.mjs"];
const envFile="C:\\Códigos SAAS\\KOLO Família\\Kolo Família\\apps\\web\\.env.local";
const comandos=bracos.map(b=>["node","--use-system-ca","--experimental-transform-types",`--env-file=${envFile}`,"scripts/bancada/ayla-referencias/g03-c2-simular.mjs",`--braco=${b.braco}`,"--executar",`--codigo-validado=${central.codigoSha256}`,`--recuperador-validado=${b.recuperadorAtualSha256}`]);
const resultado={estado:"PREPARADO V2; ZERO CHAMADAS; AGUARDA RELEASE CENTRAL EXPLÍCITO DOS QUATRO CHECKS E PORTAS LEGADAS",criadoEm:new Date().toISOString(),centralPath,centralManifestoSha256:h(readFileSync(centralPath)),checksPath,verificacaoCongeladaSha256:checks.sha256,arquivosVerificacao:checks.arquivos.length,bracos,
 totalMaximoPlanejado:32,turnosPorBraco:8,chamadasExecutadas:0,ordemObrigatoria:["v1","v2-r2"],comandosPrevistosNaoExecutados:comandos,envFileFonteAutorizada:envFile,originaisV1Preservados:preservar,
 scripts:scripts.map(nome=>({path:`scripts/bancada/ayla-referencias/${nome}`,sha256:h(readFileSync(`scripts/bancada/ayla-referencias/${nome}`))})),
 destino:pasta,representa:"experimental WhatsApp/simulador; não homologa system Web",seguranca:"Na futura execução liberada: somente POST api.openai.com/v1/chat/completions; outras credenciais removidas antes dos imports; não usar transportes/produção; nesta preparação nenhum env-file foi carregado",limites:["Preparação não comprova aprovação dos quatro checks","Sem publicação ou aprovação G08","n8 não mede P95 operacional","Proveniência da pós não se presume por ID","Não aplica quarentena/override editorial"]};
writeFileSync(`${pasta}/preparacao-v2.json`,JSON.stringify(resultado,null,2));console.log(JSON.stringify(resultado));
