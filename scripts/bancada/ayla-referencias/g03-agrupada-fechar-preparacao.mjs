// Fecha apenas o manifesto offline do pacote trio; nunca usa provider/env-file.
import {readFileSync,writeFileSync,readdirSync,existsSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const pasta="outputs/ayla-g03-agrupada-20261123",h=x=>createHash("sha256").update(x).digest("hex"),ler=p=>JSON.parse(readFileSync(p,"utf8"));
assert.ok(!existsSync(`${pasta}/preparacao-final.json`),"Não sobrescrever manifesto final");
const inicial=ler(`${pasta}/preparacao.json`),corpus=ler(`${pasta}/corpus-congelado.json`),prova=ler(`${pasta}/validacao-pacote-offline.json`),formato=ler(`${pasta}/formato-canal-candidato.json`),lacuna=ler(`${pasta}/lacuna-candidata.json`);
assert.equal(prova.veredito,"PASSOU");assert.equal(prova.modelosReais,0);assert.equal(prova.redesReais,0);
assert.equal(inicial.corpusArquivoSha256,h(readFileSync(`${pasta}/corpus-congelado.json`)));assert.equal(prova.corpusSha256,corpus.corpusSha256);
const central=ler(inicial.centralPath),checks=ler(inicial.checksPath);for(const f of [...central.fontes,...checks.arquivos])assert.equal(h(readFileSync(f.path)),f.sha256);
const bracos=["r2","v3"].map(braco=>JSON.parse(execFileSync(process.execPath,["scripts/bancada/ayla-referencias/g03-agrupada-simular.mjs",`--braco=${braco}`],{encoding:"utf8"})));
for(const k of ["codigoAtualSha256","recuperadorAtualSha256","corpusSha256","verdadesFixtureSha256","dependenciasSha256"])assert.equal(bracos[0][k],bracos[1][k]);
assert.equal(bracos[0].codigoAtualSha256,central.codigoSha256);
const scripts=readdirSync("scripts/bancada/ayla-referencias").filter(n=>n.startsWith("g03-agrupada-")&&n.endsWith(".mjs")).sort().map(n=>({path:`scripts/bancada/ayla-referencias/${n}`,sha256:h(readFileSync(`scripts/bancada/ayla-referencias/${n}`))}));
const releaseEsperado={...inicial.releaseEsperado,formatoCandidatoSha256:formato.formatoCandidatoSha256,lacunaCandidataSha256:lacuna.trechoCandidatoSha256};
const envFile="C:\\Códigos SAAS\\KOLO Família\\Kolo Família\\apps\\web\\.env.local",comandos=bracos.map(b=>["node","--use-system-ca","--experimental-transform-types",`--env-file=${envFile}`,"scripts/bancada/ayla-referencias/g03-agrupada-simular.mjs",`--braco=${b.braco}`,"--executar",`--codigo-validado=${central.codigoSha256}`,`--recuperador-validado=${b.recuperadorAtualSha256}`,`--liberacao=${pasta}/liberacao.json`]);
const resultado={estado:"PREPARAÇÃO OFFLINE CONCLUÍDA; ZERO MODELO; AGUARDA RELEASE ROOT",criadoEm:new Date().toISOString(),comparacao:"Pacotes de instruções; não Core-only",bracos,corpusPath:inicial.corpusPath,corpusSha256:corpus.corpusSha256,corpusArquivoSha256:inicial.corpusArquivoSha256,preparacaoInicialPreservada:{path:`${pasta}/preparacao.json`,sha256:h(readFileSync(`${pasta}/preparacao.json`))},scripts,
 candidatos:["candidato.json","formato-canal-candidato.json","lacuna-candidata.json"].map(n=>({path:`${pasta}/${n}`,sha256:h(readFileSync(`${pasta}/${n}`))})),validacaoOffline:{path:`${pasta}/validacao-pacote-offline.json`,sha256:h(readFileSync(`${pasta}/validacao-pacote-offline.json`)),resumo:prova},releaseEsperado,comandosPrevistosSomenteRoot:comandos,envFileFonteAutorizada:envFile,ordem:["r2","v3"],turnosPorBraco:10,requestsMaximos:40,chamadasReaisExecutadas:0,envFileCarregado:false,publicacaoAutorizada:false,producaoAlterada:false,limites:inicial.limites};
writeFileSync(`${pasta}/preparacao-final.json`,JSON.stringify(resultado,null,2));console.log(JSON.stringify({manifesto:`${pasta}/preparacao-final.json`,corpus:corpus.corpusSha256,runner:scripts.find(s=>s.path.endsWith("g03-agrupada-simular.mjs")),pacotes:bracos.map(b=>({braco:b.braco,pacote:b.pacoteComparado})),requestsMaximos:40,chamadasReais:0}));
