// Executar SOMENTE após aviso root de ambos os braços estáveis. Zero rede/modelo.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."),pasta=resolve(raiz,"outputs/ayla-g03-agrupada-20261123"),h=s=>createHash("sha256").update(s).digest("hex");
const ler=p=>JSON.parse(readFileSync(resolve(pasta,p),"utf8")),arquivo=p=>readFileSync(resolve(raiz,p)),arquivadas=process.argv.includes("--fontes-arquivadas");
const saida=resolve(pasta,arquivadas?"verificacao-estrutural-arquivada.json":"verificacao-estrutural.json");assert.ok(!existsSync(saida),"Preservar prova anterior; usar novo arquivo para outra rodada");
const corpus=ler("corpus-congelado.json"),preparado=ler("preparacao-final.json"),release=ler("liberacao.json"),formato=ler("formato-canal-candidato.json"),lacuna=ler("lacuna-candidata.json"),candidato=ler("candidato.json");
assert.equal(h(JSON.stringify(corpus.conversas)),corpus.corpusSha256);assert.equal(h(readFileSync(resolve(pasta,"preparacao-final.json"))),release.preparacaoFinalSha256);
assert.equal(release.corpusSha256,corpus.corpusSha256);assert.equal(release.execucaoAutorizada,true);assert.equal(release.publicacaoAutorizada,false);assert.equal(release.limiteChamadasTotal,40);
const turnosEsperados=corpus.conversas.reduce((s,c)=>s+c.turnos.length,0),continuacoesEsperadas=corpus.conversas.reduce((s,c)=>s+Math.max(0,c.turnos.length-1),0);
assert.equal(turnosEsperados,10);assert.equal(turnosEsperados*4,40);
const congeladas=ler("fontes-congeladas.json"),conteudos=ler("fontes-congeladas-conteudo.json"),dependencias=ler("dependencias-congeladas.json");
assert.equal(congeladas.codigoSha256,release.codigoSha256);assert.equal(conteudos.codigoSha256,congeladas.codigoSha256);
assert.equal(h(JSON.stringify(congeladas.fontes)),congeladas.codigoSha256);
assert.deepEqual(conteudos.fontes.map(({path,sha256})=>({path,sha256})),congeladas.fontes);assert.equal(new Set(conteudos.fontes.map(f=>f.path)).size,congeladas.fontes.length);
for(const f of [...conteudos.fontes,...dependencias.fontes])assert.equal(h(f.texto),f.sha256,`Conteúdo arquivado divergiu: ${f.path}`);
assert.equal(h(JSON.stringify(dependencias.fontes.map(({path,sha256})=>({path,sha256})))),dependencias.dependenciasSha256);
const pacotePath=resolve(pasta,"pacote-instrucoes-arquivado.json");let pacote;
if(arquivadas){
 assert.ok(existsSync(pacotePath),"Pacote de instruções não foi arquivado/conferido no modo atual");pacote=JSON.parse(readFileSync(pacotePath,"utf8"));
 for(const f of pacote.arquivos)assert.equal(h(f.texto),f.sha256);
}else{
 for(const f of [...congeladas.fontes,...dependencias.fontes])assert.equal(h(arquivo(f.path)),f.sha256,`Fonte atual divergiu: ${f.path}. Para conferir somente a rodada histórica, use modo arquivado explícito.`);
 const checks=JSON.parse(arquivo("outputs/ayla-g07-c2-v3-20261123/verificacao-congelada.json"));
 for(const f of checks.arquivos)assert.equal(h(arquivo(f.path)),f.sha256,`Teste/configuração mudou: ${f.path}`);
 for(const f of preparado.scripts)assert.equal(h(arquivo(f.path)),f.sha256,`Script congelado mudou: ${f.path}`);
 const paths=[...preparado.scripts.map(f=>f.path),candidato.origem,candidato.destino,formato.destino,lacuna.destino,"outputs/ayla-g03-agrupada-20261123/liberacao.json","outputs/ayla-g03-agrupada-20261123/preparacao-final.json","tmp/ayla-referencias-snapshot.json","docs/documentos-ayla/referencias-piloto-2026-11-23.json"];
 pacote={codigoSha256:release.codigoSha256,escopo:"Conteúdos conferidos após a execução contra os hashes de preparação/release/runner",arquivos:[...new Set(paths)].map(path=>({path,sha256:h(arquivo(path)),texto:arquivo(path).toString("utf8")}))};
}
const textoArquivo=p=>{if(!arquivadas)return arquivo(p).toString("utf8");const f=pacote.arquivos.find(x=>x.path===p);assert.ok(f,`Arquivo não arquivado: ${p}`);return f.texto;};
for(const f of preparado.scripts)assert.equal(h(textoArquivo(f.path)),f.sha256);
const snapshot=JSON.parse(textoArquivo("tmp/ayla-referencias-snapshot.json")),pilotoTexto=textoArquivo("docs/documentos-ayla/referencias-piloto-2026-11-23.json"),unidades=[...snapshot.bps,...JSON.parse(pilotoTexto)];
const arms=[ler("r2/simulacoes.json"),ler("v3/simulacoes.json")],resumo=[],integridade=[],nonces=[];
const ocorrencias=(texto,trecho)=>texto.split(trecho).length-1;
for(const d of arms){
 assert.equal(d.resultados.length,turnosEsperados);assert.equal(d.chamadas.length,turnosEsperados*2);assert.deepEqual(d.bloqueios,[]);
 assert.ok(d.chamadas.every(c=>c.http===200&&!c.falha));assert.equal(d.limiteChamadas,20);
 assert.equal(d.codigoSha256,release.codigoSha256);assert.equal(d.recuperadorSha256,release.recuperadorSha256);
 assert.equal(d.releaseSha256,h(textoArquivo("outputs/ayla-g03-agrupada-20261123/liberacao.json")));
 assert.equal(d.scriptSha256,h(textoArquivo("scripts/bancada/ayla-referencias/g03-agrupada-simular.mjs")));
 assert.equal(d.formatoHookSha256,h(textoArquivo("scripts/bancada/ayla-referencias/g03-agrupada-formato.mjs")));
 assert.equal(d.lacunaHookSha256,h(textoArquivo("scripts/bancada/ayla-referencias/g03-agrupada-lacuna.mjs")));
 assert.equal(d.snapshotEditorialSha256,h(JSON.stringify(snapshot)));assert.equal(d.pacoteSha256,h(pilotoTexto));assert.deepEqual(d.conversas,corpus.conversas);
 const esperado=preparado.bracos.find(b=>b.braco===d.braco);assert.ok(esperado);assert.equal(d.coreSha256,esperado.coreSha256);
 const core=textoArquivo(d.corePath).trim();assert.equal(h(core),d.coreSha256);assert.equal(d.coreSha256,release.cores[d.braco]);
 for(const [nome,plano]of [["formato",esperado.formatoPlanejado],["lacuna",esperado.lacunaPlanejada]]){
  const real=d[nome];for(const k of Object.keys(plano))if(!["leituras","substituicoes","loaderFormato"].includes(k))assert.deepEqual(real[k],plano[k]);
  assert.equal(real.leituras,1);assert.equal(real.substituicoes,d.braco==="v3"?1:0);assert.equal(real.loaderFormato,"module-typescript");
 }
 let continuacoes=0,inclusoes=0,revisoesConferidas=0,revisoesDesconhecidas=0,tokensEntradaHTTP=0,tokensSaidaHTTP=0;
 const modelosPedido=new Set(),modelosResposta=new Set();
 for(const c of d.chamadas){
  assert.equal(h(JSON.stringify(c.pedido)),c.pedidoSha256);assert.equal(c.respostaHttpRedigida,false);assert.equal(h(c.respostaHttpRaw),c.respostaHttpSha256);
  const raw=JSON.parse(c.respostaHttpRaw);assert.ok(raw.choices?.length);assert.ok(Number.isInteger(raw.usage?.prompt_tokens));assert.ok(Number.isInteger(raw.usage?.completion_tokens));
  tokensEntradaHTTP+=raw.usage.prompt_tokens;tokensSaidaHTTP+=raw.usage.completion_tokens;modelosPedido.add(c.pedido.model);modelosResposta.add(raw.model);
 }
 for(const c of corpus.conversas){
  const rs=d.resultados.filter(r=>r.conversa===c.id);assert.equal(rs.length,c.turnos.length);
  for(const [i,r]of rs.entries()){
   assert.equal(r.id,`${c.id}-${i+1}`);assert.equal(r.mensagem,c.turnos[i].fala);assert.equal(r.erro,null);assert.ok(r.texto?.length);assert.equal(r.respostaCompleta?.texto,r.texto);
   assert.equal(r.historicoRecebido.length,c.prefixo.length+i*2);assert.deepEqual(r.historicoRecebido.slice(0,c.prefixo.length),c.prefixo);
   if(i){assert.deepEqual(r.historicoRecebido,[...rs[i-1].historicoRecebido,{quem:"mae",texto:rs[i-1].mensagem},{quem:"ayla",texto:rs[i-1].texto}]);continuacoes++;}
   const cs=d.chamadas.filter(x=>x.turno===r.id);assert.equal(cs.length,2);
   const decisores=cs.filter(x=>x.pedido.response_format?.json_schema?.name==="decisao_do_turno"),produtores=cs.filter(x=>x.pedido.response_format?.json_schema?.name!=="decisao_do_turno");assert.equal(decisores.length,1);assert.equal(produtores.length,1);
   const pedido=produtores[0].pedido,system=pedido.messages.filter(m=>m.role==="system").map(m=>m.content).join("\n"),textoPedido=pedido.messages.map(m=>typeof m.content==="string"?m.content:JSON.stringify(m.content)).join("\n");
   assert.equal(ocorrencias(system,core),1);assert.equal(ocorrencias(system,d.braco==="v3"?formato.conteudoCandidato:formato.conteudoBase),1);assert.ok(textoPedido.includes(r.mensagem));
   if(i)assert.ok(textoPedido.includes(rs[i-1].texto),`Resposta anterior não chegou integralmente ao modelo: ${d.braco}/${r.id}`);
   const blocos=system.match(/<lacuna_decisiva>[\s\S]*?<\/lacuna_decisiva>/g)??[];assert.ok(blocos.length<=1);
   for(const bloco of blocos){const trecho=d.braco==="v3"?"Pista automática a conferir neste tema:":"Se ainda faltar UMA coisa para orientar melhor, é esta:";assert.ok(bloco.startsWith(`<lacuna_decisiva>${trecho}`));}
   for(const f of r.fontesNoPedido){
    const u=unidades.find(u=>u.id===f.unidadeId);assert.ok(u);assert.ok(textoPedido.includes(u.versao_conversa.trim()));assert.ok(r.consultasBp.some(q=>q.ids.includes(f.unidadeId)));
    const rev=f.revisaoRetornadaPeloProdutor;assert.ok(rev);assert.ok((r.metrica.bpRevisoes??[]).some(x=>JSON.stringify(x)===JSON.stringify(rev)));assert.match(rev.hash_conteudo??"",/^[a-f0-9]{64}$/);
    inclusoes++;if(rev.revisao_conferida)revisoesConferidas++;else revisoesDesconhecidas++;
   }
   for(const [local,texto]of [["pedido",textoPedido],["resposta",r.texto]])for(const m of texto.matchAll(/http:\/\/localhost:3000\/auth\/wa\?k=([A-Za-z0-9_-]+)/g))nonces.push({braco:d.braco,turno:r.id,local,host:"localhost:3000",tokenSha256:h(m[1]),pedidoSha256:produtores[0].pedidoSha256,pedidoNormalizado:false,reciboPagoDoBancoFinalArquivado:false,limite:"Link observado em fixture sintética; o runner não arquivou a tabela acessos_app final. Não inferir recibo de produção."});
   integridade.push({braco:d.braco,id:r.id,textoCompletoSha256:h(r.texto),respostaCompletaSha256:h(JSON.stringify(r.respostaCompleta)),historicoSha256:h(JSON.stringify(r.historicoRecebido)),chamadas:cs.map(c=>({ordem:c.ordem,pedidoSha256:c.pedidoSha256,respostaHttpSha256:c.respostaHttpSha256}))});
  }
 }
 assert.equal(continuacoes,continuacoesEsperadas);
 const duracoes=d.resultados.map(r=>r.ms).sort((a,b)=>a-b);
 resumo.push({braco:d.braco,pacote:d.pacoteComparado,turnos:d.resultados.length,http200:d.chamadas.length,continuacoesReais:continuacoes,prefixosConferidos:corpus.conversas.map(c=>({conversa:c.id,entradas:c.prefixo.length,sha256:h(JSON.stringify(c.prefixo))})),inclusoes,revisoesConferidas,revisoesDesconhecidas,modelosPedido:[...modelosPedido],modelosResposta:[...modelosResposta],tokensHTTP:{entrada:tokensEntradaHTTP,saida:tokensSaidaHTTP},tokensProdutor:{entrada:d.resultados.reduce((s,r)=>s+(r.metrica.tokensEntrada??0),0),saida:d.resultados.reduce((s,r)=>s+(r.metrica.tokensSaida??0),0)},tempoBancada:{n:duracoes.length,somaMs:d.resultados.reduce((s,r)=>s+r.ms,0),medianaObservadaMs:(duracoes[4]+duracoes[5])/2,minMs:duracoes[0],maxMs:duracoes.at(-1),P95operacional:null}});
}
for(const k of ["codigoSha256","recuperadorSha256","scriptSha256","formatoHookSha256","lacunaHookSha256","releaseSha256","fixtureScriptSha256","dependenciasSha256","snapshotEditorialSha256","pacoteSha256","preparacaoSha256","verdadesFixtureSha256"])assert.equal(arms[0][k],arms[1][k],`${k} divergiu`);
assert.deepEqual(arms[0].fixtures,arms[1].fixtures);assert.deepEqual(arms[0].configuracaoBancada,arms[1].configuracaoBancada);
assert.deepEqual(resumo[0].modelosPedido,resumo[1].modelosPedido);assert.deepEqual(resumo[0].modelosResposta,resumo[1].modelosResposta);
const resultado={veredito:"PASSOU",escopo:"Integridade e comparabilidade estrutural; sem aprovação semântica, clínica, G03/G08 ou produção",modoFontes:arquivadas?"arquivadas, somente pacote histórico":"atuais",comparacao:"Core + formato + bloco de lacuna",codigoSha256:release.codigoSha256,recuperadorSha256:release.recuperadorSha256,corpusSha256:corpus.corpusSha256,turnosPorBraco:turnosEsperados,continuacoesEsperadasPorBraco:continuacoesEsperadas,http200Total:arms.reduce((s,d)=>s+d.chamadas.length,0),resumo,nonces,integridade,producaoAlterada:false,semantica:"pendente de C/B/root/Karina",limites:["Uma observação por turno; n10 não mede P95 operacional/primeira útil/completa em produção","Históricos gerados divergem por braço; não isola causalidade do Core","Rastro de inclusão de unidade não prova uso semântico nem procedência da pós","Fixture não comprova persistência de Perfil/combinados/experiências ou transporte","Pedidos reais permanecem integrais e sem normalização de nonce"]};
if(!arquivadas){if(existsSync(pacotePath))assert.deepEqual(JSON.parse(readFileSync(pacotePath,"utf8")),pacote);else writeFileSync(pacotePath,JSON.stringify(pacote,null,2));}
writeFileSync(saida,JSON.stringify(resultado,null,2));console.log(JSON.stringify({veredito:resultado.veredito,escopo:resultado.escopo,http200:resultado.http200Total,continuacoes:continuacoesEsperadas,resumo:resultado.resumo,arquivo:saida}));
