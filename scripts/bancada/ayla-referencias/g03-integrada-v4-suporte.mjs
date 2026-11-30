import assert from 'node:assert/strict';
import {readFileSync,readdirSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {prepararHookFormato} from './g03-agrupada-formato.mjs';
import {prepararHookLacuna} from './g03-agrupada-lacuna.mjs';
import {VERDADES_V4} from './g03-integrada-v4-fixtures.mjs';
export const raiz=resolve(dirname(fileURLToPath(import.meta.url)),'../../..');
export const src=resolve(raiz,'apps/web/src');
export const pasta=resolve(raiz,'outputs/ayla-integrada-v4-20261123/bancada');
export const sha=x=>createHash('sha256').update(x).digest('hex');
export const ler=p=>JSON.parse(readFileSync(resolve(raiz,p),'utf8'));
export function limiteAtingido(chamadas,turno,tipo){return chamadas.length>=75||chamadas.filter(c=>c.turno===turno&&c.tipo===tipo).length>=(tipo==='decisor'?1:4);}
export function gravarNovo(p,d){assert.ok(!existsSync(p),`Não sobrescrever ${p}`);mkdirSync(dirname(p),{recursive:true});writeFileSync(p,JSON.stringify(d,null,2));}
const listar=p=>readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?listar(resolve(p,e.name)):e.isFile()&&/\.(?:[cm]?[jt]sx?|json)$/.test(e.name)&&!/[.](?:test|spec)[.]/.test(e.name)?[resolve(p,e.name)]:[]);
export function preparar(braco){
 assert.ok(['v3','v4'].includes(braco));
 const corpus=ler('outputs/ayla-integrada-v4-20261123/bancada/corpus.json');
 assert.equal(sha(JSON.stringify(corpus.conversas)),corpus.corpusSha256);
 assert.equal(corpus.conversas.reduce((n,c)=>n+c.turnos.length,0),15);
 const antigo=ler(corpus.origemDezCasos.arquivo);
 assert.equal(sha(readFileSync(resolve(raiz,corpus.origemDezCasos.arquivo))),corpus.origemDezCasos.sha256);
 assert.deepEqual(corpus.conversas.slice(0,5),antigo.conversas);
 const editorial=ler('outputs/ayla-integrada-v4-20261123/root/core-v4.json');
 const cores={v3:editorial.origemSha256,v4:editorial.coreSha256};
 const corePath=braco==='v3'?editorial.origem:editorial.destino,core=readFileSync(resolve(raiz,corePath),'utf8').trim();
 assert.equal(sha(core),cores[braco]);
 // Ambos usam as duas candidatas. O argumento v3 é o contrato dos hooks
 // antigos, não uma troca de braço ou uma alteração de arquivo funcional.
 const formato=prepararHookFormato(raiz,'v3'),lacuna=prepararHookLacuna(raiz,'v3');
 const fontes=[...listar(src),...listar(resolve(raiz,'packages/shared/src'))].sort().map(p=>({path:p.slice(raiz.length+1).replaceAll('\\','/'),sha256:sha(readFileSync(p))}));
 const dependencias=['package.json','apps/web/package.json','package-lock.json','packages/shared/package.json'].map(path=>({path,sha256:sha(readFileSync(resolve(raiz,path)))}));
 const snapshotPath='tmp/ayla-referencias-snapshot.json',pilotoPath='docs/documentos-ayla/referencias-piloto-2026-11-23.json';
 const snapshotRaw=readFileSync(resolve(raiz,snapshotPath),'utf8'),pilotoRaw=readFileSync(resolve(raiz,pilotoPath),'utf8');
 const snapshot=JSON.parse(snapshotRaw),unidades=JSON.parse(pilotoRaw).filter(u=>u.curadoria?.estado==='aprovado_para_teste').map(u=>({...u,status:'ativo'}));
 const arquivosBancada=['g03-integrada-v4-corpus.mjs','g03-integrada-v4-fixtures.mjs','g03-integrada-v4-suporte.mjs','g03-integrada-v4-preparar.mjs','g03-integrada-v4-simular.mjs','g03-integrada-v4-provar-offline.mjs','g03-agrupada-formato.mjs','g03-agrupada-lacuna.mjs','g03-c2-fixtures.mjs','casos.mjs','bp-memory.mjs'].map(n=>`scripts/bancada/ayla-referencias/${n}`).concat(['scripts/bancada/core-v9-vs-v2/stub-next.mjs']).map(path=>({path,sha256:sha(readFileSync(resolve(raiz,path)))}));
 const meta={braco,corePath,coreSha256:sha(core),cores,corpusSha256:corpus.corpusSha256,turnos:15,continuacoes:corpus.continuacoesGeradasPorBraco,metaRequests:30,limiteRequests:75,limiteAgregado:150,codigoSha256:sha(JSON.stringify(fontes)),fontes:fontes.length,recuperadorSha256:sha(readFileSync(resolve(src,'lib/conhecimento/recuperar.ts'))),dependenciasSha256:sha(JSON.stringify(dependencias)),bancadaSha256:sha(JSON.stringify(arquivosBancada)),snapshotEditorial:{path:snapshotPath,sha256:sha(snapshotRaw)},pilotoEditorial:{path:pilotoPath,sha256:sha(pilotoRaw),ativacaoSomenteFixture:true},verdadesSha256:sha(JSON.stringify(VERDADES_V4)),formatoCandidatoSha256:formato.meta.formatoCandidatoSha256,lacunaCandidataSha256:lacuna.meta.trechoCandidatoSha256,pacote:'Mesmo código funcional V4 + mesmo formato candidato + mesma lacuna candidata; Core v3 versus Core v4.',canal:'Motor experimental WhatsApp/simulador; não prova o system separado da Web.',semantica:'Pendente de revisão contextual, sem aprovação automática por palavras.',publicacaoAutorizada:false};
 return {corpus,core,snapshot,unidades,formato,lacuna,fontes,dependencias,arquivosBancada,meta};
}
export function validarRelease(p,release){
 const m=p.meta;
 assert.equal(release.execucaoAutorizada,true);assert.equal(release.publicacaoAutorizada,false);
 assert.equal(release.escritoresAutorizados,false);assert.equal(release.tipo,'ayla-integrada-v4-sintetica');
 for(const k of ['codigoSha256','recuperadorSha256','corpusSha256','dependenciasSha256','bancadaSha256','verdadesSha256','formatoCandidatoSha256','lacunaCandidataSha256'])assert.equal(release[k],m[k],`Release diverge em ${k}`);
 assert.deepEqual(release.cores,m.cores);assert.deepEqual(release.snapshotEditorial,m.snapshotEditorial);assert.deepEqual(release.pilotoEditorial,m.pilotoEditorial);
 assert.equal(release.limitePorBraco,75);assert.equal(release.limiteTotal,150);
 for(const k of ['regressao','types','lint','build','memoriaWaTurnoSeguinte','guardasClinicaVsNormal','fontesAntigasReprovadas'])assert.equal(release.checks[k].exit,0,`Check central não liberado: ${k}`);
 assert.ok(release.freezePath);const freeze=ler(release.freezePath);
 assert.equal(freeze.codigoSha256,m.codigoSha256);assert.deepEqual(freeze.fontes,p.fontes);
}
