// Preflight documental: nenhum import de app, envfile ou modelo.
import {preparar,gravarNovo,pasta} from './g03-integrada-v4-suporte.mjs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const v3=preparar('v3'),v4=preparar('v4');
for(const k of Object.keys(v3.meta).filter(k=>!['braco','corePath','coreSha256'].includes(k)))assert.deepEqual(v3.meta[k],v4.meta[k]);
const nome=process.argv.find(a=>a.startsWith('--saida='))?.slice(8)??'preparacao-offline-r0.json';
assert.match(nome,/^[\w.-]+\.json$/);
const d={estado:'PREPARADO OFFLINE; FONTE ATUAL OBSERVADA, NÃO FREEZE NEM RELEASE',criadoEm:new Date().toISOString(),modeloReal:false,envFileCarregado:false,redeReal:0,v3:v3.meta,v4:v4.meta,arquivosBancada:v3.arquivosBancada,verdades:'Lili e Sofia são fictícias; interesse não antecipado, idade aproximada sem DOB.',proximosPassos:'Root congela após checks; release assinado pelos hashes atuais; executar v3 e só depois v4. Nenhuma API foi autorizada por este arquivo.'};
gravarNovo(resolve(pasta,nome),d);
gravarNovo(resolve(pasta,`release-MODELO-${nome}`),{tipo:'ayla-integrada-v4-sintetica',execucaoAutorizada:false,publicacaoAutorizada:false,escritoresAutorizados:false,freezePath:'PREENCHER_ROOT_APOS_CHECKS',...Object.fromEntries(['codigoSha256','recuperadorSha256','corpusSha256','dependenciasSha256','bancadaSha256','verdadesSha256','formatoCandidatoSha256','lacunaCandidataSha256','cores','snapshotEditorial','pilotoEditorial'].map(k=>[k,v3.meta[k]])),limitePorBraco:75,limiteTotal:150,modelo:'gpt-5.6-luna',checks:Object.fromEntries(['regressao','types','lint','build','memoriaWaTurnoSeguinte','guardasClinicaVsNormal','fontesAntigasReprovadas'].map(k=>[k,{exit:null,evidencia:'PENDENTE_ROOT'}]))});
console.log(JSON.stringify({saida:nome,corpusSha256:v3.meta.corpusSha256,cores:v3.meta.cores,fonteAtualNaoCongelada:v3.meta.codigoSha256,requestsReais:0,nota:'Modelo de release NÃO autoriza execução.'}));
