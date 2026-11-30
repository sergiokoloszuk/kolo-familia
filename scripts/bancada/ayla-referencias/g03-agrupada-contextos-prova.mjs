// Montagem REAL dos pedidos; fetch controlado localmente, nenhum modelo/rede real.
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {registerHooks} from "node:module";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {consultaBp} from "./bp-memory.mjs";
import {inicializarFixtureDeclarada} from "./g03-c2-fixtures.mjs";
import {prepararHookFormato} from "./g03-agrupada-formato.mjs";
import {prepararHookLacuna} from "./g03-agrupada-lacuna.mjs";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."),src=resolve(raiz,"apps/web/src"),pasta=resolve(raiz,"outputs/ayla-g03-agrupada-20261123"),h=s=>createHash("sha256").update(s).digest("hex");
const braco=process.argv.find(x=>x.startsWith("--braco="))?.slice(8),hook=prepararHookFormato(raiz,braco),lacuna=prepararHookLacuna(raiz,braco),destino=resolve(pasta,`contextos-pacote-final-${braco}.json`);
assert.ok(!existsSync(destino),"Preservar prova anterior");
const ler=p=>JSON.parse(readFileSync(resolve(raiz,p),"utf8")),corpus=ler("outputs/ayla-g03-agrupada-20261123/corpus-congelado.json"),candidato=ler("outputs/ayla-g03-agrupada-20261123/candidato.json");
const freeze=ler("outputs/ayla-g07-c2-v3-20261123/fontes-congeladas.json");
for(const f of freeze.fontes)assert.equal(h(readFileSync(resolve(raiz,f.path))),f.sha256);
const core=readFileSync(resolve(raiz,braco==="r2"?candidato.origem:candidato.destino),"utf8").trim();
assert.equal(h(core),braco==="r2"?candidato.origemCoreSha256:candidato.coreSha256);
const anterior=ler("outputs/ayla-g03-c2-20261123/v2-r2/simulacoes.json"),snapshot=ler("tmp/ayla-referencias-snapshot.json"),unidades=ler("docs/documentos-ayla/referencias-piloto-2026-11-23.json").filter(u=>u.curadoria?.estado==="aprovado_para_teste").map(u=>({...u,status:"ativo"}));
for(const k of Object.keys(process.env))if(!["PATH","PATHEXT","SYSTEMROOT","WINDIR","COMSPEC","TEMP","TMP","USERPROFILE","HOME","NODE_ENV"].includes(k.toUpperCase()))delete process.env[k];
Object.assign(process.env,{OPENAI_API_KEY:"fixture-offline-sem-credencial",OPENAI_MODEL_PRINCIPAL:"gpt-5.6-luna",AYLA_EXPERIMENTAL_TODAS:"true"});
let corrente=null,perfil=null;const pedidos=[],resultados=[];
globalThis.fetch=async(input,init={})=>{
 const url=new URL(typeof input==="string"||input instanceof URL?input:input.url);
 assert.equal(url.href,"https://api.openai.com/v1/chat/completions");assert.equal(init.method,"POST");assert.ok(pedidos.length<20);
 const pedido=JSON.parse(init.body),decisor=pedido.response_format?.json_schema?.name==="decisao_do_turno";
 pedidos.push({turno:corrente,tipo:decisor?"decisor":"produtor",pedido,pedidoSha256:h(init.body),controleLocal:true});
 const turnoAntigo=perfil==="fala"?"comunicacao-1":"mercado-2";
 const c=anterior.chamadas.find(c=>c.turno===turnoAntigo&&((c.pedido.response_format?.json_schema?.name==="decisao_do_turno")===decisor));assert.ok(c);
 const resposta=JSON.parse(c.respostaHttpRaw);resposta.id="controle-offline-sem-http";resposta.usage={prompt_tokens:0,completion_tokens:0,total_tokens:0};
 return new Response(JSON.stringify(resposta),{status:200,headers:{"content-type":"application/json"}});
};
registerHooks({resolve(s,c,n){
 if(s.startsWith("@/"))return n(pathToFileURL(resolve(src,`${s.slice(2)}.ts`)).href,c);
 if(s.startsWith(".")&&!/\.[a-z]+$/.test(s)){try{return n(`${s}.ts`,c);}catch{}}
 if(["next/headers","next/cache","server-only"].includes(s))return {url:pathToFileURL(resolve(raiz,"scripts/bancada/core-v9-vs-v2/stub-next.mjs")).href,shortCircuit:true};
 return n(s,c);
},load:(u,c,n)=>hook.load(u,c,(url,ctx)=>lacuna.load(url,ctx,n))});
const mod=p=>import(pathToFileURL(resolve(src,p)).href);
const [{responderExperimental},{decidirTurno},{montarMundo},{reduzirContribuicoes},{lerIdadeIdentidade},{lerInteressesPerfil}]=await Promise.all([mod("lib/ayla/experimental.ts"),mod("lib/conducao/decisao-do-turno.ts"),mod("lib/ayla/__harness/cenario.ts"),mod("lib/kolo-vivo/conhecimento.ts"),mod("lib/identidade/proveniencia.ts"),mod("lib/kolo-vivo/interesses.ts")]);
for(const c of corpus.conversas){
 perfil=c.perfil;
 const mundo=montarMundo({nomeMae:"Ana",criancas:[{nome:"Mila",nascimento:"2022-06-10",genero:"feminino"}]});
 inicializarFixtureDeclarada(mundo,c.perfil,{reduzirContribuicoes,lerIdadeIdentidade,lerInteressesPerfil});
 mundo.db.semear("boas_praticas",structuredClone([...snapshot.bps,...unidades]));
 const from=mundo.db.from.bind(mundo.db);mundo.db.from=t=>t==="boas_praticas"?consultaBp(mundo.db.linhas(t),()=>{}):from(t);
 const historico=structuredClone(c.prefixo);let tema=c.tema;
 for(const [i,t]of c.turnos.entries()){
  corrente=`${c.id}-${i+1}`;
  const decisao=await decidirTurno({texto:t.fala,blocoEstado:"<estado>Simulação sem ferramenta de criação, avaliação, registro de combinado ou lembrete disponível. Nenhuma ação foi executada.</estado>",ultimaAyla:historico.filter(h=>h.quem==="ayla").at(-1)?.texto,ultimaMae:historico.filter(h=>h.quem==="mae").at(-1)?.texto,temaAnterior:historico.length?tema:null,catalogoSkills:snapshot.catalogo,catalogoDisponivel:true});
  assert.equal(decisao.origem,"gpt");
  const resposta=await responderExperimental(mundo.db,{familyId:mundo.familyId,membroPreferidoId:mundo.membros.Mila,mensagem:t.fala,rascunhoCore:{versao:snapshot.core.versao,conteudo:core},origem:"simulador",turnosSimulados:historico,turnoClassificado:decisao});assert.ok(resposta?.texto);
  const ch=pedidos.filter(p=>p.turno===corrente);assert.equal(ch.length,2);
  const produtor=ch.find(p=>p.tipo==="produtor"),decisor=ch.find(p=>p.tipo==="decisor"),system=produtor.pedido.messages.filter(m=>m.role==="system").map(m=>m.content).join("\n");
  const formato=braco==="v3"?hook.candidato:hook.base;
  assert.equal(system.split(formato).length-1,1);assert.equal(system.split(core).length-1,1);
  assert.ok(!JSON.stringify(decisor.pedido).includes(hook.base));assert.ok(!JSON.stringify(decisor.pedido).includes(hook.candidato));
  const blocos=system.match(/<lacuna_decisiva>[\s\S]*?<\/lacuna_decisiva>/g)??[];assert.ok(blocos.length<=1);
  resultados.push({id:corrente,familyId:mundo.familyId,prefixoSha256:h(JSON.stringify(c.prefixo)),historicoRecebido:structuredClone(historico),systemSha256:h(system),formatoOcorrencias:1,coreOcorrencias:1,lacunaOcorrencias:blocos.length,blocoLacuna:blocos[0]??null,respostaControlada:resposta.texto,acessosSinteticosSomenteMemoria:mundo.db.linhas("acessos_app").map(r=>({token:r.token,family_account_id:r.family_account_id,next:r.next}))});
  historico.push({quem:"mae",texto:t.fala},{quem:"ayla",texto:resposta.texto});tema=decisao.tema??tema;
 }
}
assert.equal(resultados.length,10);assert.equal(pedidos.length,20);assert.equal(hook.estado.substituicoes,braco==="v3"?1:0);
assert.equal(lacuna.estado.substituicoes,braco==="v3"?1:0);
const moduloLacuna=await mod("lib/ayla/lacuna-decisiva.ts");assert.equal(moduloLacuna.blocoDaLacuna({escolhida:null}),"");
assert.ok(moduloLacuna.blocoDaLacuna({escolhida:{label:"LABEL_OFFLINE"}}).includes("**LABEL_OFFLINE**"));
const exportsLacuna=Object.fromEntries(Object.entries(moduloLacuna).map(([k,v])=>[k,{tipo:typeof v,sha256:h(typeof v==="function"?v.toString():JSON.stringify(v))}]));
for(const f of freeze.fontes)assert.equal(h(readFileSync(resolve(raiz,f.path))),f.sha256);
writeFileSync(destino,JSON.stringify({estado:"PASSOU OFFLINE; CONTEXTOS REAIS COM RESPOSTAS CONTROLADAS",braco,pacoteComparado:braco==="v3"?"Core v3 + formato candidato + bloco lacuna candidato":"Core r2 + formato original + bloco lacuna original",hook:hook.estado,lacuna: lacuna.estado,exportsLacuna,corpusSha256:corpus.corpusSha256,coreSha256:h(core),resultados,pedidos,redeReal:0,modeloReal:false,envFileCarregado:false,avaliacaoSemantica:false},null,2));
console.log(JSON.stringify({arquivo:destino,turnos:10,pedidosControlados:20,redeReal:0,modeloReal:false,substituicoesFormato:hook.estado.substituicoes,substituicoesLacuna:lacuna.estado.substituicoes}));
