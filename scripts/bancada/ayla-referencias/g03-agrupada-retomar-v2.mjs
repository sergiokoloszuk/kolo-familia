// Suplemento exclusivo C4: reutiliza decisão/histórico; NÃO chama decisor ou outros turnos.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync,existsSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {registerHooks} from "node:module";
import {createHash} from "node:crypto";
import {consultaBp} from "./bp-memory.mjs";
import {inicializarFixtureDeclarada} from "./g03-c2-fixtures.mjs";
import {prepararHookFormato} from "./g03-agrupada-formato.mjs";
import {prepararHookLacuna} from "./g03-agrupada-lacuna.mjs";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."),src=resolve(raiz,"apps/web/src"),pasta=resolve(raiz,"outputs/ayla-g03-agrupada-20261123"),args=process.argv.slice(2),arg=n=>args.find(x=>x.startsWith(n+"="))?.slice(n.length+1),h=s=>createHash("sha256").update(s).digest("hex");
const origemPath=arg("--retomar")??"outputs/ayla-g03-agrupada-20261123/r2/simulacoes.json",origemRaw=readFileSync(resolve(raiz,origemPath)),d=JSON.parse(origemRaw),alvo=d.resultados.find(r=>r.id==="comunicacao-4");
assert.equal(d.braco,"r2");assert.equal(d.chamadas.length,20);assert.ok(d.chamadas.every(c=>c.http===200&&!c.falha));assert.ok(alvo&&!alvo.texto&&alvo.decisao.origem==="gpt");
assert.equal(d.resultados.filter(r=>r.texto&&r.erro===null).length,9);
const anteriores=d.resultados.filter(r=>r.conversa==="comunicacao"&&r.id!==alvo.id);assert.equal(anteriores.length,3);assert.deepEqual(alvo.historicoRecebido,anteriores.flatMap(r=>[{quem:"mae",texto:r.mensagem},{quem:"ayla",texto:r.texto}]));
const a=JSON.parse(readFileSync(resolve(pasta,"retomada-prova-frio-v2.json"),"utf8")),b=JSON.parse(readFileSync(resolve(pasta,"retomada-prova-replay-v2.json"),"utf8"));
for(const k of ["origemSha256","historicoSha256","decisaoSha256","fixtureSha256","estadoPerfilSha256"])assert.equal(a[k],b[k]);assert.deepEqual(a.pedidoPendente.pedido,b.pedidoPendente.pedido);assert.equal(b.pedidosReproduzidos.length,3);
assert.equal(a.origemSha256,h(origemRaw));assert.equal(a.historicoSha256,h(JSON.stringify(alvo.historicoRecebido)));assert.equal(a.decisaoSha256,h(JSON.stringify(alvo.decisao)));
const formato=prepararHookFormato(raiz,"r2"),lacuna=prepararHookLacuna(raiz,"r2"),core=readFileSync(resolve(raiz,d.corePath),"utf8").trim();assert.equal(h(core),d.coreSha256);
for(const [path,campo]of [["scripts/bancada/ayla-referencias/g03-c2-fixtures.mjs","fixtureScriptSha256"],["scripts/bancada/ayla-referencias/g03-agrupada-formato.mjs","formatoHookSha256"],["scripts/bancada/ayla-referencias/g03-agrupada-lacuna.mjs","lacunaHookSha256"]])assert.equal(h(readFileSync(resolve(raiz,path))),d[campo]);
const snapshot=JSON.parse(readFileSync(resolve(raiz,"tmp/ayla-referencias-snapshot.json"),"utf8")),pilotoTexto=readFileSync(resolve(raiz,"docs/documentos-ayla/referencias-piloto-2026-11-23.json"),"utf8"),unidades=JSON.parse(pilotoTexto).filter(u=>u.curadoria?.estado==="aprovado_para_teste").map(u=>({...u,status:"ativo"}));
assert.equal(h(JSON.stringify(snapshot)),d.snapshotEditorialSha256);assert.equal(h(pilotoTexto),d.pacoteSha256);
const freeze=JSON.parse(readFileSync(resolve(raiz,"outputs/ayla-g07-c2-v3-20261123/fontes-congeladas.json"),"utf8"));assert.equal(freeze.codigoSha256,d.codigoSha256);for(const f of freeze.fontes)assert.equal(h(readFileSync(resolve(raiz,f.path))),f.sha256);
const executar=args.includes("--executar");
if(!executar){console.log(JSON.stringify({estado:"PRONTO OFFLINE; NÃO EXECUTADO",alvo:alvo.id,origemPath,origemSha256:h(origemRaw),historicoSha256:a.historicoSha256,decisaoSha256:a.decisaoSha256,pedidoPendenteSha256:a.pedidoPendente.pedidoSha256,limiteProdutores:4,decisoresNovos:0,redeReal:0}));process.exit(0);}
assert.ok(arg("--retomar")&&arg("--liberacao"),"Retomada e release suplementar explícitos obrigatórios");
const releasePath=resolve(raiz,arg("--liberacao")),release=JSON.parse(readFileSync(releasePath,"utf8"));assert.equal(release.execucaoAutorizada,true);assert.equal(release.publicacaoAutorizada,false);assert.equal(release.alvo,"comunicacao-4");assert.equal(release.limiteSuplemento,4);assert.equal(release.limiteChamadasTotal,74);
assert.equal(release.retomadaOrigemSha256,h(origemRaw));assert.equal(release.pedidoPendenteSha256,a.pedidoPendente.pedidoSha256);assert.equal(release.codigoSha256,d.codigoSha256);assert.equal(release.recuperadorSha256,d.recuperadorSha256);
const principalPath=resolve(raiz,release.liberacaoPrincipalPath),principalRaw=readFileSync(principalPath),principal=JSON.parse(principalRaw);assert.equal(h(principalRaw),release.liberacaoPrincipalSha256);assert.equal(principal.limiteV3,50);assert.equal(principal.limiteSuplemento,4);assert.equal(principal.limiteChamadasTotal,74);
assert.ok(process.env.OPENAI_API_KEY,"Provider ausente; zero requests");
const out=resolve(pasta,"suplemento-r2-comunicacao-4-v2");mkdirSync(out,{recursive:true});const saida=resolve(out,"suplemento.json");assert.ok(!existsSync(saida),"Preservar suplemento/tentativa anterior");
const base={criadoEm:new Date().toISOString(),bancadaVersao:2,escopo:"Apenas produtor faltante; decisão paga reutilizada",origemPath,origemSha256:h(origemRaw),releasePath:arg("--liberacao"),releaseSha256:h(readFileSync(releasePath)),liberacaoPrincipalSha256:release.liberacaoPrincipalSha256,scriptSha256:h(readFileSync(fileURLToPath(import.meta.url))),codigoSha256:d.codigoSha256,recuperadorSha256:d.recuperadorSha256,corePath:d.corePath,coreSha256:d.coreSha256,fixtureScriptSha256:h(readFileSync(resolve(raiz,"scripts/bancada/ayla-referencias/g03-c2-fixtures.mjs"))),formato:formato.estado,lacuna:lacuna.estado,formatoHookSha256:h(readFileSync(resolve(raiz,"scripts/bancada/ayla-referencias/g03-agrupada-formato.mjs"))),lacunaHookSha256:h(readFileSync(resolve(raiz,"scripts/bancada/ayla-referencias/g03-agrupada-lacuna.mjs"))),snapshotEditorialSha256:d.snapshotEditorialSha256,pacoteSha256:d.pacoteSha256,pedidoPendenteEsperadoSha256:a.pedidoPendente.pedidoSha256,historicoReutilizadoSha256:a.historicoSha256,decisaoReutilizadaSha256:a.decisaoSha256,decisorOriginalPedidoSha256:d.chamadas.find(c=>c.turno===alvo.id).pedidoSha256,decisoresNovos:0,limiteChamadas:4,producaoAlterada:false,excecao:"Retomado em processo novo; não é latência contínua ou reexecução dos turnos anteriores."};
for(const k of Object.keys(process.env))if(!["OPENAI_API_KEY","OPENAI_MODEL_PRINCIPAL","PATH","PATHEXT","SYSTEMROOT","WINDIR","COMSPEC","TEMP","TMP","USERPROFILE","HOMEDRIVE","HOMEPATH","HOME","NODE_ENV","NODE_EXTRA_CA_CERTS","NODE_USE_SYSTEM_CA","SSL_CERT_FILE","SSL_CERT_DIR"].includes(k.toUpperCase()))delete process.env[k];process.env.AYLA_EXPERIMENTAL_TODAS="true";
const fetchReal=globalThis.fetch,chamadas=[],bloqueios=[],consultas=[];let resultado=null,erro=null,primeiroConferido=false;
const salvar=()=>writeFileSync(saida,JSON.stringify({...base,primeiroPedidoConferido:primeiroConferido,chamadas,bloqueios,resultado,erro},null,2));
globalThis.fetch=async(input,init={})=>{
 const url=new URL(typeof input==="string"||input instanceof URL?input:input.url),metodo=init.method??input?.method??"GET";
 if(url.href!=="https://api.openai.com/v1/chat/completions"||metodo!=="POST"){bloqueios.push({tipo:"destino",host:url.hostname,metodo});salvar();throw Error("Destino externo proibido");}
 const pedido=JSON.parse(init.body);assert.notEqual(pedido.response_format?.json_schema?.name,"decisao_do_turno","Decisor novo proibido na retomada");
 if(!primeiroConferido){if(h(init.body)!==a.pedidoPendente.pedidoSha256){bloqueios.push({tipo:"contexto_divergente",pedidoSha256:h(init.body),esperado:a.pedidoPendente.pedidoSha256});salvar();throw Error("Pedido reconstruído não coincide com prova offline; nenhuma API enviada");}primeiroConferido=true;}
 if(chamadas.length>=4){bloqueios.push({tipo:"orcamento",limite:4});salvar();throw Error("Teto suplementar4 atingido");}
 const rastro={turno:alvo.id,ordem:chamadas.length+1,ordemAgregadaR2:20+chamadas.length+1,pedido,pedidoSha256:h(init.body),inicio:new Date().toISOString()};chamadas.push(rastro);const inicio=performance.now();
 try{const r=await fetchReal(input,{...init,redirect:"manual",signal:init.signal?AbortSignal.any([init.signal,AbortSignal.timeout(45000)]):AbortSignal.timeout(45000)});rastro.http=r.status;const raw=await r.clone().text();rastro.respostaHttpSha256=h(raw);rastro.respostaHttpRaw=raw.replaceAll(process.env.OPENAI_API_KEY,"[CREDENCIAL_REMOVIDA]");rastro.respostaHttpRedigida=rastro.respostaHttpRaw!==raw;return r;}
 catch(e){rastro.falha={tipo:e.name,causa:e.cause?.code??null};throw Error(`Provider indisponível (${e.name}/${e.cause?.code??"sem código"})`);}
 finally{rastro.ms=Math.round(performance.now()-inicio);salvar();}
};
registerHooks({resolve(s,c,n){if(s.startsWith("@/"))return n(pathToFileURL(resolve(src,`${s.slice(2)}.ts`)).href,c);if(s.startsWith(".")&&!/\.[a-z]+$/.test(s)){try{return n(`${s}.ts`,c);}catch{}}if(["next/headers","next/cache","server-only"].includes(s))return {url:pathToFileURL(resolve(raiz,"scripts/bancada/core-v9-vs-v2/stub-next.mjs")).href,shortCircuit:true};return n(s,c);},load:(u,c,n)=>formato.load(u,c,(url,ctx)=>lacuna.load(url,ctx,n))});
const mod=p=>import(pathToFileURL(resolve(src,p)).href);
const [{responderExperimental},{montarMundo},{reduzirContribuicoes},{lerIdadeIdentidade},{lerInteressesPerfil}]=await Promise.all([mod("lib/ayla/experimental.ts"),mod("lib/ayla/__harness/cenario.ts"),mod("lib/kolo-vivo/conhecimento.ts"),mod("lib/identidade/proveniencia.ts"),mod("lib/kolo-vivo/interesses.ts")]);
const mundo=montarMundo({nomeMae:"Ana",criancas:[{nome:"Mila",nascimento:"2022-06-10",genero:"feminino"}]});
const fixture=inicializarFixtureDeclarada(mundo,"fala",{reduzirContribuicoes,lerIdadeIdentidade,lerInteressesPerfil});assert.equal(h(JSON.stringify(fixture)),a.fixtureSha256);base.fixtureSha256=a.fixtureSha256;
mundo.db.semear("boas_praticas",structuredClone([...snapshot.bps,...unidades]));const from=mundo.db.from.bind(mundo.db);mundo.db.from=t=>t==="boas_praticas"?consultaBp(mundo.db.linhas(t),q=>consultas.push(q)):from(t);
const inicio=performance.now();let resposta=null;
try{resposta=await responderExperimental(mundo.db,{familyId:mundo.familyId,membroPreferidoId:mundo.membros.Mila,mensagem:alvo.mensagem,rascunhoCore:{versao:snapshot.core.versao,conteudo:core},origem:"simulador",turnosSimulados:structuredClone(alvo.historicoRecebido),turnoClassificado:structuredClone(alvo.decisao)});if(!resposta?.texto)throw Error("Produtor sem resposta; preservar suplemento parcial");}catch(e){erro=e.message;}
const textoPedido=chamadas.flatMap(c=>c.pedido.messages.map(m=>typeof m.content==="string"?m.content:JSON.stringify(m.content))).join("\n");
const fontesNoPedido=[...snapshot.bps,...unidades].filter(u=>u.versao_conversa&&textoPedido.includes(u.titulo)&&textoPedido.includes(u.versao_conversa.trim())).map(u=>({unidadeId:u.id,titulo:u.titulo,fonte:u.curadoria?.fonte??u.referencia_bibliografica??"original não conferido",originalPosVerificado:false,associacaoAMatrizPosNaoProvaOrigem:true,conteudoIntegralNoPedido:true,revisaoRetornadaPeloProdutor:resposta?.metrica?.bpRevisoes?.find(r=>r.id===u.id)??null}));
resultado={...structuredClone(alvo),ms:Math.round(performance.now()-inicio),msOriginalParcial:alvo.ms,tempoRetomadaSeparado:true,respostaCompleta:resposta,metrica:resposta?.metrica??null,texto:resposta?.texto??null,erro,consultasBp:consultas,fontesNoPedido};
assert.equal(h(readFileSync(resolve(raiz,origemPath))),base.origemSha256);for(const f of freeze.fontes)assert.equal(h(readFileSync(resolve(raiz,f.path))),f.sha256);
assert.equal(formato.estado.substituicoes,0);assert.equal(lacuna.estado.substituicoes,0);salvar();
console.log(JSON.stringify({alvo:alvo.id,concluido:!!resultado.texto&&!erro,requests:chamadas.length,primeiroPedidoConferido:primeiroConferido,decisoresNovos:0,saida}));if(erro||bloqueios.length||!resultado.texto)process.exitCode=1;
