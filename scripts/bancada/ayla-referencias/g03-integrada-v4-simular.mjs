// Novo runner V4. Default = metadados offline. --offline nunca acessa rede;
// --executar exige release central/freeze e só permite POST OpenAI. Não publica.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {preparar,validarRelease,limiteAtingido,raiz,src,pasta,sha,ler} from './g03-integrada-v4-suporte.mjs';
import {montarFixtureV4,VERDADES_V4} from './g03-integrada-v4-fixtures.mjs';
import {consultaBp} from './bp-memory.mjs';
const args=process.argv.slice(2),arg=n=>args.find(s=>s.startsWith(`${n}=`))?.slice(n.length+1);
const braco=arg('--braco')??'v3',offline=args.includes('--offline'),executar=args.includes('--executar');
assert.ok(!(offline&&executar));
const p=preparar(braco);
if(!offline&&!executar){console.log(JSON.stringify({estado:'DRY; NENHUM APP/MODELO EXECUTADO',...p.meta}));process.exit(0);}
let release=null,releasePath=null;
if(executar){
  assert.ok(arg('--liberacao'),'Release central obrigatório');releasePath=resolve(raiz,arg('--liberacao'));release=ler(releasePath);validarRelease(p,release);
  assert.ok(process.env.OPENAI_API_KEY,'Credencial não configurada; nenhuma chamada realizada');
  assert.equal(process.env.OPENAI_MODEL_PRINCIPAL??release.modelo,release.modelo,'Modelo diverge do release');
  if(braco==='v4'){
    const anterior=ler('outputs/ayla-integrada-v4-20261123/bancada/v3/simulacoes.json');
    assert.equal(anterior.resultados.length,15);assert.ok(anterior.resultados.every(r=>r.texto&&!r.erro));
    for(const k of Object.keys(p.meta).filter(k=>!['braco','corePath','coreSha256'].includes(k)))assert.deepEqual(anterior[k],p.meta[k],`Braços divergem em ${k}`);
  }
}
const nomeSaida=offline?(arg('--saida')??`offline-${braco}-r0`):braco;
assert.match(nomeSaida,/^[\w-]+$/);const out=resolve(pasta,nomeSaida);
assert.ok(!existsSync(out),'Pasta já existe: preservar qualquer tentativa anterior');mkdirSync(out,{recursive:true});
// A chave é retirada de todos os registros. Só é usada pelo cliente original.
const allow=new Set(['OPENAI_API_KEY','OPENAI_MODEL_PRINCIPAL','PATH','PATHEXT','SYSTEMROOT','WINDIR','COMSPEC','TEMP','TMP','USERPROFILE','HOMEDRIVE','HOMEPATH','HOME','NODE_ENV','NODE_EXTRA_CA_CERTS','NODE_USE_SYSTEM_CA','SSL_CERT_FILE','SSL_CERT_DIR']);
for(const k of Object.keys(process.env))if(!allow.has(k.toUpperCase()))delete process.env[k];
if(offline){process.env.OPENAI_API_KEY='fixture-offline-sem-credencial';process.env.OPENAI_MODEL_PRINCIPAL='gpt-5.6-luna';}
else process.env.OPENAI_MODEL_PRINCIPAL=release.modelo;
process.env.AYLA_EXPERIMENTAL_TODAS='true';
const modelo=process.env.OPENAI_MODEL_PRINCIPAL,fetchOriginal=executar?globalThis.fetch:null;
const chamadas=[],bloqueios=[],resultados=[],fixtures=[];let corrente=null,temaCorrente=null;
const base={...p.meta,criadoEm:new Date().toISOString(),modo:offline?'offline-controlado':'modelo-real-sintetico',modelo,releasePath:arg('--liberacao')??null,releaseSha256:releasePath?sha(readFileSync(releasePath)):null,verdadesFicticias:VERDADES_V4,modeloReal:executar,redeReal:executar?'Somente requests listados':'ZERO',avaliacaoSemantica:false,escritores:false,publicacao:false,formato:p.formato.estado,lacuna:p.lacuna.estado};
const salvar=()=>writeFileSync(resolve(out,'simulacoes.json'),JSON.stringify({...base,fixtures,resultados,chamadas,bloqueios},null,2));
function preencher(schema){
 if(schema.enum)return schema.enum[0];
 const t=Array.isArray(schema.type)?(schema.type.includes('null')?'null':schema.type[0]):schema.type;
 if(t==='object')return Object.fromEntries((schema.required??Object.keys(schema.properties??{})).map(k=>[k,preencher(schema.properties[k])]));
 if(t==='array')return[];if(t==='boolean')return false;if(t==='integer'||t==='number')return 0;if(t==='null')return null;return'';
}
globalThis.fetch=async(input,init={})=>{
 const url=new URL(typeof input==='string'||input instanceof URL?input:input.url),method=(init.method??input?.method??'GET').toUpperCase();
 if(url.href!=='https://api.openai.com/v1/chat/completions'||method!=='POST'){bloqueios.push({host:url.hostname,path:url.pathname,method});salvar();throw Error('Destino externo bloqueado');}
 assert.equal(typeof init.body,'string');const pedido=JSON.parse(init.body),decisor=pedido.response_format?.json_schema?.name==='decisao_do_turno';
 const tipo=decisor?'decisor':'produtor';
 if(limiteAtingido(chamadas,corrente,tipo)){bloqueios.push({tipo:'orcamento',turno:corrente,componente:tipo});salvar();throw Error('Teto local atingido; preservar parcial');}
 assert.equal(pedido.model,modelo,'Modelo do pedido diverge das condições da rodada');
 assert.ok(!init.body.includes(process.env.OPENAI_API_KEY),'Credencial apareceu no corpo; recusar gravação');
 const rastro={turno:corrente,tipo,ordem:chamadas.length+1,pedido,bodyPedidoIntegral:init.body,pedidoSha256:sha(init.body),inicio:new Date().toISOString(),controleLocal:offline};
 chamadas.push(rastro);salvar();const t=performance.now();
 try{
   let r;
   if(offline){
     let valor=preencher(pedido.response_format?.json_schema?.schema??{type:'object',required:['fala'],properties:{fala:{type:'string'}}});
     if(decisor)Object.assign(valor,{intencao:'outro',pedido_explicito:false,tema:temaCorrente,aceite:null,continuacao:true,natureza_emocional:'neutra',pediu_para_contar:false,skills:[],necessidade_conhecimento:'boas_praticas',tema_conhecimento:temaCorrente});
     else valor.fala=`CONTROLE SINTÉTICO ${corrente}. Esta resposta serve apenas para provar a montagem e a continuidade dos pedidos.`;
     r=new Response(JSON.stringify({id:`controle-${corrente}-${tipo}`,object:'chat.completion',model:modelo,choices:[{index:0,message:{role:'assistant',content:JSON.stringify(valor)},finish_reason:'stop'}],usage:{prompt_tokens:0,completion_tokens:0,total_tokens:0}}),{status:200,headers:{'content-type':'application/json'}});
   }else r=await fetchOriginal(input,{...init,redirect:'manual',signal:init.signal?AbortSignal.any([init.signal,AbortSignal.timeout(45000)]):AbortSignal.timeout(45000)});
   rastro.http=r.status;const raw=await r.clone().text();rastro.respostaHttpSha256=sha(raw);rastro.respostaHttpRaw=raw.replaceAll(process.env.OPENAI_API_KEY,'[CREDENCIAL_REMOVIDA]');rastro.respostaHttpRedigida=rastro.respostaHttpRaw!==raw;return r;
 }catch(e){rastro.falha={classe:e.name,codigo:e.cause?.code??null};throw Error(`Provider indisponível (${e.name}/${e.cause?.code??'sem código'})`);}
 finally{rastro.ms=Math.round(performance.now()-t);salvar();}
};
if(offline&&args.includes('--provar-guardas')){
 await assert.rejects(()=>globalThis.fetch('https://example.invalid/bloqueado',{method:'POST',body:'{}'}),/Destino externo bloqueado/);
 await assert.rejects(()=>globalThis.fetch('https://api.openai.com/v1/chat/completions',{method:'GET'}),/Destino externo bloqueado/);
 assert.equal(chamadas.length,0);assert.equal(bloqueios.length,2);salvar();
 console.log(JSON.stringify({guardas:'Destinos/métodos recusados antes de qualquer provider',redeReal:0,chamadas:0}));process.exit(0);
}
registerHooks({resolve(s,c,n){
 if(s.startsWith('@/'))return n(pathToFileURL(resolve(src,`${s.slice(2)}.ts`)).href,c);
 if(s.startsWith('.')&&!/\.[a-z]+$/.test(s)){try{return n(`${s}.ts`,c);}catch{}}
 if(['next/headers','next/cache','server-only'].includes(s))return{url:pathToFileURL(resolve(raiz,'scripts/bancada/core-v9-vs-v2/stub-next.mjs')).href,shortCircuit:true};
 return n(s,c);
},load:(u,c,n)=>p.formato.load(u,c,(url,ctx)=>p.lacuna.load(url,ctx,n))});
const mod=path=>import(pathToFileURL(resolve(src,path)).href);
const [{responderExperimental},{decidirTurno},{montarMundo},{reduzirContribuicoes},{lerIdadeIdentidade},{lerInteressesPerfil}]=await Promise.all([mod('lib/ayla/experimental.ts'),mod('lib/conducao/decisao-do-turno.ts'),mod('lib/ayla/__harness/cenario.ts'),mod('lib/kolo-vivo/conhecimento.ts'),mod('lib/identidade/proveniencia.ts'),mod('lib/kolo-vivo/interesses.ts')]);
const apis={montarMundo,reduzirContribuicoes,lerIdadeIdentidade,lerInteressesPerfil};
for(const c of p.corpus.conversas){
 const {mundo,fixture,membroId}=montarFixtureV4(c.perfil,apis);fixtures.push({conversa:c.id,sha256:sha(JSON.stringify(fixture)),conteudo:fixture});
 const estadoFamilia=()=>sha(JSON.stringify(['membros_atipicos','family_profiles','perfil_vivo_membro'].map(t=>mundo.db.linhas(t))));
 const antesFamilia=estadoFamilia();mundo.db.semear('boas_praticas',structuredClone([...p.snapshot.bps,...p.unidades]));
 const from=mundo.db.from.bind(mundo.db),consultas=[];mundo.db.from=t=>t==='boas_praticas'?consultaBp(mundo.db.linhas(t),q=>consultas.push(q)):from(t);
 const historico=structuredClone(c.prefixo);let tema=c.tema;
 for(const [indice,turno]of c.turnos.entries()){
  corrente=`${c.id}-${indice+1}`;temaCorrente=tema;const callsAntes=chamadas.length,qAntes=consultas.length,t=performance.now();let decisao,resposta,erro=null;
  try{
   decisao=await decidirTurno({texto:turno.fala,blocoEstado:'<estado>Simulação sem ferramenta de criação, avaliação, registro de combinado ou lembrete disponível. Nenhuma ação foi executada.</estado>',ultimaAyla:historico.filter(h=>h.quem==='ayla').at(-1)?.texto,ultimaMae:historico.filter(h=>h.quem==='mae').at(-1)?.texto,temaAnterior:historico.length?tema:null,catalogoSkills:p.snapshot.catalogo,catalogoDisponivel:true});
   assert.equal(decisao.origem,'gpt','Decisor não respondeu pelo componente esperado');
   resposta=await responderExperimental(mundo.db,{familyId:mundo.familyId,membroPreferidoId:membroId,mensagem:turno.fala,rascunhoCore:{versao:p.snapshot.core.versao,conteudo:p.core},origem:'simulador',turnosSimulados:historico,turnoClassificado:decisao});
   assert.ok(resposta?.texto,'Produtor sem resposta');assert.equal(estadoFamilia(),antesFamilia,'Writer de fatos/identidade acionado inesperadamente');assert.equal(mundo.enviadas.length,0,'Envio inesperado');
  }catch(e){erro={classe:e.name,motivo:e.message};}
  const calls=chamadas.slice(callsAntes),produtores=calls.filter(x=>x.tipo==='produtor'),pedidosTexto=produtores.map(x=>JSON.stringify(x.pedido.messages)).join('\n');
  const fontes=[...p.snapshot.bps,...p.unidades].filter(b=>pedidosTexto.includes(b.titulo)&&b.versao_conversa&&pedidosTexto.includes(JSON.stringify(b.versao_conversa.trim()).slice(1,-1))).map(b=>({unidadeId:b.id,titulo:b.titulo,fonte:b.curadoria?.fonte??b.referencia_bibliografica??'Origem original não conferida',hashConversa:sha(b.versao_conversa),revisaoRetornadaPeloProdutor:resposta?.metrica?.bpRevisoes?.find(r=>r.id===b.id)??null,conteudoIntegralNoPedido:true,usoSemantico:'Pendente de revisão; inclusão não comprova uso.',originalPosVerificado:false}));
  resultados.push({id:corrente,conversa:c.id,turno:indice+1,mensagem:turno.fala,criterios:turno.criterios,historicoRecebido:structuredClone(historico),prefixoSha256:sha(JSON.stringify(c.prefixo)),ms:Math.round(performance.now()-t),decisao,respostaCompleta:resposta??null,metrica:resposta?.metrica??null,consultasBp:consultas.slice(qAntes),fontesNoPedido:fontes,texto:resposta?.texto??null,erro,requisicoesReaisOuControladas:calls.length,tiposRequests:calls.map(x=>x.tipo),tokensHTTP:calls.reduce((n,x)=>{try{return n+(JSON.parse(x.respostaHttpRaw).usage?.total_tokens??0);}catch{return n;}},0),acoesPersistidas:false});
  salvar();console.log(JSON.stringify({braco,turno:corrente,concluido:!erro,chars:resposta?.texto?.length??0,requisicoes:calls.length,offline}));
  if(erro){process.exitCode=1;break;}historico.push({quem:'mae',texto:turno.fala},{quem:'ayla',texto:resposta.texto});tema=decisao.tema??tema;
 }
 if(process.exitCode)break;
}
assert.equal(p.formato.estado.leituras,1);assert.equal(p.lacuna.estado.leituras,1);assert.equal(p.formato.estado.substituicoes,1);assert.equal(p.lacuna.estado.substituicoes,1);
for(const f of p.fontes)assert.equal(sha(readFileSync(resolve(raiz,f.path))),f.sha256,`Fonte mudou durante a prova: ${f.path}`);
for(const f of p.dependencias)assert.equal(sha(readFileSync(resolve(raiz,f.path))),f.sha256,`Dependência mudou: ${f.path}`);
for(const f of p.arquivosBancada)assert.equal(sha(readFileSync(resolve(raiz,f.path))),f.sha256,`Bancada mudou: ${f.path}`);
if(bloqueios.length||resultados.length!==15)process.exitCode=1;salvar();
