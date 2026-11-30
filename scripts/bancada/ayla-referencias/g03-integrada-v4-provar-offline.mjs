// Executa apenas duplos locais do provider, com o app real e DB em memória.
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {preparar,validarRelease,limiteAtingido,gravarNovo,raiz,pasta,sha} from './g03-integrada-v4-suporte.mjs';
const sufixo=process.argv.find(x=>x.startsWith('--sufixo='))?.slice(9)??'r0';assert.match(sufixo,/^[\w-]+$/);
// Guardas do mesmo código usado no runner: não importar app nem abrir rede.
assert.equal(limiteAtingido(Array.from({length:75},()=>({turno:'outro',tipo:'produtor'})),'atual','produtor'),true);
assert.equal(limiteAtingido(Array.from({length:4},()=>({turno:'atual',tipo:'produtor'})),'atual','produtor'),true);
assert.equal(limiteAtingido([{turno:'atual',tipo:'decisor'}],'atual','decisor'),true);
assert.equal(limiteAtingido(Array.from({length:3},()=>({turno:'atual',tipo:'produtor'})),'atual','produtor'),false);
assert.throws(()=>validarRelease(preparar('v3'),{execucaoAutorizada:false}),/Expected values/);
const guarda=spawnSync(process.execPath,['scripts/bancada/ayla-referencias/g03-integrada-v4-simular.mjs','--offline','--provar-guardas','--braco=v3',`--saida=offline-guardas-${sufixo}`],{cwd:raiz,encoding:'utf8',windowsHide:true,timeout:30000});
gravarNovo(resolve(pasta,`processo-guardas-${sufixo}.json`),{exit:guarda.status,stdout:guarda.stdout,stderr:guarda.stderr});assert.equal(guarda.status,0);
const runs=[];
for(const braco of ['v3','v4']){
 const saida=`offline-${braco}-${sufixo}`;
 const r=spawnSync(process.execPath,['--experimental-transform-types','scripts/bancada/ayla-referencias/g03-integrada-v4-simular.mjs','--offline',`--braco=${braco}`,`--saida=${saida}`],{cwd:raiz,encoding:'utf8',windowsHide:true,timeout:180000});
 const estado={braco,exit:r.status,erroClasse:r.error?.code??null,stdout:r.stdout,stderr:r.stderr};
 gravarNovo(resolve(pasta,`processo-offline-${braco}-${sufixo}.json`),estado);
 assert.equal(r.status,0,`Prova offline ${braco} falhou; preservar tentativa`);
 const caminho=resolve(pasta,saida,'simulacoes.json'),d=JSON.parse(readFileSync(caminho,'utf8'));
 assert.equal(d.modeloReal,false);assert.equal(d.redeReal,'ZERO');assert.equal(d.chamadas.length,30);assert.equal(d.resultados.length,15);assert.equal(d.bloqueios.length,0);
 assert.ok(d.chamadas.every(c=>c.controleLocal&&c.http===200&&!c.falha&&sha(c.bodyPedidoIntegral)===c.pedidoSha256));
 const preparado=preparar(braco);let continuacoes=0;
 for(const c of preparado.corpus.conversas){
  const historico=structuredClone(c.prefixo);
  for(let i=0;i<c.turnos.length;i++){
   const id=`${c.id}-${i+1}`,r=d.resultados.find(r=>r.id===id);assert.ok(r&&!r.erro);assert.deepEqual(r.historicoRecebido,historico);assert.equal(r.mensagem,c.turnos[i].fala);
   if(i>0)continuacoes++;
   const ps=d.chamadas.filter(x=>x.turno===id&&x.tipo==='produtor');assert.equal(ps.length,1);
   const system=ps[0].pedido.messages.filter(m=>m.role==='system').map(m=>m.content).join('\n');
   assert.equal(system.split(preparado.core).length-1,1);assert.equal(system.split(preparado.formato.candidato).length-1,1);
   assert.ok((system.match(/<lacuna_decisiva>/g)??[]).length<=1);
   historico.push({quem:'mae',texto:r.mensagem},{quem:'ayla',texto:r.texto});
  }
 }
 assert.equal(continuacoes,9);
 const lili=d.fixtures.find(f=>f.conversa==='lili').conteudo;
 assert.equal(lili.membro.data_nascimento,null);assert.equal(lili.idade.anosExatos,null);assert.match(lili.idade.descricaoDeclarada,/cinco anos.*aproximada/);assert.equal(lili.interesses.atuaisConfirmados.length,0);
 assert.ok(!JSON.stringify(lili.perfil).includes('Lili'));
 runs.push({braco,arquivo:caminho.slice(raiz.length+1).replaceAll('\\','/'),sha256:sha(readFileSync(caminho)),turnos:15,requestsControlados:30,continuacoes,coreSha256:d.coreSha256,codigoObservadoNaoCongelado:d.codigoSha256,corpusSha256:d.corpusSha256,modeloReal:false,semanticaAprovada:false});
}
assert.equal(runs[0].codigoObservadoNaoCongelado,runs[1].codigoObservadoNaoCongelado,'Fontes mudaram entre provas; não fingir equivalência');
const prova={estado:'PASSOU ESTRUTURAL OFFLINE; FONTE OBSERVADA, NÃO RELEASE',criadoEm:new Date().toISOString(),runs,requestsReais:0,requestsControlados:60,envFileCarregado:false,guardas:'Mesmo wrapper recusou host/método indevidos antes do provider; função de teto comprovou75global/4produtores/1decisor; releasefalse rejeitado. Nenhuma credencial/modelo real foi exercido.',comparacao:'Mesmo código observado e hooks candidatos nos dois; cores diferentes. Pedidos integrais mantêm nonces sintéticos de acesso sem normalização.',semantica:'Não avaliada: resposta controlada é só marcador de continuidade.',producao:false};
gravarNovo(resolve(pasta,`prova-offline-${sufixo}.json`),prova);console.log(JSON.stringify(prova));
