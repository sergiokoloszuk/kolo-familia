/** Bancada de carga viável, pronta para integração. Sem --executar, zero rede. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { registerHooks } from "node:module";
import { PERFIS } from "./casos.mjs";
import { consultaBp } from "./bp-memory.mjs";
const raiz=resolve(dirname(fileURLToPath(import.meta.url)),"../../.."), src=resolve(raiz,"apps/web/src");
const args=process.argv.slice(2), arg=n=>args.find(x=>x.startsWith(`${n}=`))?.slice(n.length+1);
const executar=args.includes("--executar"), braco=arg("--braco")??"v2";
assert.ok(["v1","v2"].includes(braco),"Braço deve ser v1 ou v2");
const hash=s=>createHash("sha256").update(s).digest("hex");
const preparado=JSON.parse(readFileSync(resolve(raiz,"outputs/ayla-g03-carga-20261123/preparacao.json"),"utf8"));
const corePath=braco==="v1"?preparado.basePath:preparado.alvoPath;
const coreTexto=readFileSync(resolve(raiz,corePath),"utf8").trim();
assert.equal(hash(coreTexto),braco==="v1"?preparado.coreV1Sha256:preparado.coreV2Sha256);
const recuperadorSha=hash(readFileSync(resolve(src,"lib/conhecimento/recuperar.ts")));
if(!executar) {
  console.log(JSON.stringify({estado:"PREPARADO; NÃO EXECUTADO",braco,coreSha256:hash(coreTexto),recuperadorAtualSha256:recuperadorSha,turnos:8,limiteChamadas:16,
    condicao:"Coordenador confirma integração/testes G04 e passa --recuperador-validado=<hash atual>; esse marcador congela a versão, não prova testes por si só."}));
  process.exit(0);
}
assert.match(arg("--recuperador-validado")??"",/^[a-f0-9]{64}$/,"Falta hash do recuperador validado na integração G04");
assert.equal(arg("--recuperador-validado"),recuperadorSha,"Recuperador mudou desde a integração informada");
if(!process.env.OPENAI_API_KEY) throw new Error("Provider não configurado; nenhuma chamada realizada");
const out=resolve(raiz,`outputs/ayla-g03-carga-20261123/${braco}`);mkdirSync(out,{recursive:true});
const listarFontes=p=>readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?listarFontes(resolve(p,e.name)):
  e.isFile()&&/\.(?:[cm]?[jt]sx?|json)$/.test(e.name)&&!/[.](?:test|spec)[.]/.test(e.name)?[resolve(p,e.name)]:[]);
const fontes=listarFontes(src).sort().map(p=>({path:p.slice(raiz.length+1).replaceAll("\\","/"),sha256:hash(readFileSync(p))}));
const codigoSha256=hash(JSON.stringify(fontes));
const congeladas=resolve(raiz,"outputs/ayla-g03-carga-20261123/fontes-congeladas.json");
if(existsSync(congeladas))assert.equal(JSON.parse(readFileSync(congeladas,"utf8")).codigoSha256,codigoSha256,"Código mudou entre os braços; bancada interrompida antes de gerar");
else writeFileSync(congeladas,JSON.stringify({criadoEm:new Date().toISOString(),codigoSha256,recuperadorSha256:recuperadorSha,fontes},null,2));
const snapshot=JSON.parse(readFileSync(resolve(raiz,"tmp/ayla-referencias-snapshot.json"),"utf8"));
const pacoteTexto=readFileSync(resolve(raiz,"docs/documentos-ayla/referencias-piloto-2026-11-23.json"),"utf8");
const unidades=JSON.parse(pacoteTexto).filter(u=>u.curadoria?.estado==="aprovado_para_teste").map(u=>({...u,status:"ativo"}));
const base={criadoEm:new Date().toISOString(),braco,ambiente:"bancada sintética com modelo real; sem produção",corePath,coreSha256:hash(coreTexto),
  recuperadorSha256:recuperadorSha,codigoSha256,scriptSha256:hash(readFileSync(fileURLToPath(import.meta.url))),snapshotEditorialSha256:hash(JSON.stringify(snapshot)),pacoteSha256:hash(pacoteTexto),preparacaoSha256:hash(JSON.stringify(preparado)),
  diffFuncionalSha256:hash(execFileSync("git",["diff","HEAD","--","apps/web/src"],{cwd:raiz,encoding:"utf8"})),
  limiteChamadas:16,conversas:preparado.conversas,aprovacaoKarina:"pendente",integracao:"hash informado pelo coordenador; provas de testes ficam no relatório de integração"};
// O app não recebe credenciais de outras integrações carregadas pelo env-file.
const variaveisPermitidas=new Set(["OPENAI_API_KEY","OPENAI_MODEL_PRINCIPAL","PATH","PATHEXT","SYSTEMROOT","WINDIR","COMSPEC","TEMP","TMP","USERPROFILE","HOMEDRIVE","HOMEPATH","HOME","NODE_ENV","NODE_EXTRA_CA_CERTS","NODE_USE_SYSTEM_CA","SSL_CERT_FILE","SSL_CERT_DIR"]);
for(const key of Object.keys(process.env))if(!variaveisPermitidas.has(key.toUpperCase()))delete process.env[key];
process.env.AYLA_EXPERIMENTAL_TODAS="true";
const fetchReal=globalThis.fetch, chamadas=[],bloqueios=[],resultados=[];
let corrente=null;
globalThis.fetch=async(input,init={})=>{
  const u=new URL(typeof input==="string"||input instanceof URL?input:input.url),metodo=(init.method??input?.method??"GET").toUpperCase();
  if(u.href!=="https://api.openai.com/v1/chat/completions"||metodo!=="POST") {
    bloqueios.push({host:u.hostname,caminho:u.pathname,metodo});throw new Error("Destino externo bloqueado na bancada");
  }
  if(chamadas.length>=16)throw new Error("Teto de 16 chamadas atingido");
  const pedido=JSON.parse(init.body),rastro={turno:corrente,ordem:chamadas.length+1,pedido,pedidoSha256:hash(init.body),inicio:new Date().toISOString()};
  chamadas.push(rastro);const t=performance.now();
  try {const r=await fetchReal(input,{...init,redirect:"manual",signal:init.signal?AbortSignal.any([init.signal,AbortSignal.timeout(45000)]):AbortSignal.timeout(45000)});rastro.http=r.status;return r;}
  catch(e){rastro.falha={tipo:e.name,causa:e.cause?.code??null};throw new Error(`Provider indisponível (${e.name}/${e.cause?.code??"sem código"})`);}
  finally{rastro.ms=Math.round(performance.now()-t);}
};
registerHooks({resolve(esp,ctx,next){
  if(esp.startsWith("@/"))return next(pathToFileURL(resolve(src,`${esp.slice(2)}.ts`)).href,ctx);
  if(esp.startsWith(".")&&!/\.[a-z]+$/.test(esp)){try{return next(`${esp}.ts`,ctx);}catch{}}
  if(["next/headers","next/cache","server-only"].includes(esp))return{url:pathToFileURL(resolve(raiz,"scripts/bancada/core-v9-vs-v2/stub-next.mjs")).href,shortCircuit:true};
  return next(esp,ctx);
}});
const mod=p=>import(pathToFileURL(resolve(src,p)).href);
const [{responderExperimental},{decidirTurno},{montarMundo}]=await Promise.all([mod("lib/ayla/experimental.ts"),mod("lib/conducao/decisao-do-turno.ts"),mod("lib/ayla/__harness/cenario.ts")]);
const posIds=new Set(["e1e083df-15ea-4297-9652-69530f8780e7","4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35","d5c505c5-03cf-4d5b-9dc9-562bfb6c327d","60263003-e70e-4246-a2dc-cc7e49caa37e"]);
const salvar=()=>writeFileSync(resolve(out,"simulacoes.json"),JSON.stringify({...base,resultados,chamadas,bloqueios},null,2));
for(const c of preparado.conversas){
  const mundo=montarMundo({nomeMae:"Ana",criancas:[structuredClone(PERFIS[c.perfil])]});
  mundo.db.semear("boas_praticas",structuredClone([...snapshot.bps,...unidades]));
  const from=mundo.db.from.bind(mundo.db),consultas=[];
  mundo.db.from=t=>t==="boas_praticas"?consultaBp(mundo.db.linhas(t),q=>consultas.push(q)):from(t);
  const historico=[];let tema=c.tema;
  for(const [indice,turno]of c.turnos.entries()){
    corrente=`${c.id}-${indice+1}`;
    const inicioCalls=chamadas.length,inicioConsultas=consultas.length,t=performance.now();let decisao,resposta,erro=null;
    try{
      decisao=await decidirTurno({texto:turno.fala,blocoEstado:"<estado>Simulação sem ferramenta de criação, avaliação, registro de combinado ou lembrete disponível. Nenhuma ação foi executada.</estado>",ultimaAyla:historico.filter(h=>h.quem==="ayla").at(-1)?.texto,ultimaMae:historico.filter(h=>h.quem==="mae").at(-1)?.texto,temaAnterior:indice?tema:null,catalogoSkills:snapshot.catalogo,catalogoDisponivel:true});
      if(decisao.origem!=="gpt")throw new Error(`Decisor não retornou pelo modelo: ${decisao.origem}`);
      resposta=await responderExperimental(mundo.db,{familyId:mundo.familyId,membroPreferidoId:mundo.membros.Mila,mensagem:turno.fala,rascunhoCore:{versao:snapshot.core.versao,conteudo:coreTexto},origem:"simulador",turnosSimulados:historico,turnoClassificado:decisao});
      if(!resposta?.texto)throw new Error("Produtor sem resposta; bancada não executa fallback");
    }catch(e){erro=e.message;}
    const calls=chamadas.slice(inicioCalls),gerador=calls.filter(x=>x.pedido.response_format?.json_schema?.name!=="decisao_do_turno");
    const textoPedido=gerador.flatMap(x=>(x.pedido.messages??[]).map(m=>typeof m.content==="string"?m.content:JSON.stringify(m.content))).join("\n");
    const fontes=[...snapshot.bps,...unidades].filter(b=>textoPedido.includes(b.titulo)&&b.versao_conversa&&textoPedido.includes(b.versao_conversa.trim())).map(b=>{
      const revisaoReal=resposta?.metrica?.bpRevisoes?.find(r=>r.id===b.id)??null;
      return{unidadeId:b.id,titulo:b.titulo,fonte:b.curadoria?.fonte??(posIds.has(b.id)?"pós — BP derivada":"acervo editorial, original não conferido nesta bancada"),
        versaoEditorialDaFixture:b.versao??null,hashTextoConversa:hash(b.versao_conversa),hashFonte:b.curadoria?.sha256??null,paginasPdf:b.curadoria?.paginas_pdf??null,
        revisaoRetornadaPeloProdutor:revisaoReal,conteudoIntegralNoPedido:true,hashCanonicoLiteralNoPedido:!!revisaoReal?.hash_conteudo&&textoPedido.includes(revisaoReal.hash_conteudo),
        usoSemantico:"revisão pendente; inclusão não comprova uso"};
    });
    resultados.push({id:corrente,conversa:c.id,turno:indice+1,mensagem:turno.fala,criterios:turno.criterios,historicoRecebido:structuredClone(historico),ms:Math.round(performance.now()-t),decisao,metrica:resposta?.metrica??null,consultasBp:consultas.slice(inicioConsultas),fontesNoPedido:fontes,texto:resposta?.texto??null,erro});
    salvar();console.log(JSON.stringify({braco,turno:corrente,concluido:!erro,chars:resposta?.texto?.length??0,chamadas:calls.length,fontes:fontes.map(f=>f.unidadeId)}));
    if(erro){process.exitCode=1;break;}
    historico.push({quem:"mae",texto:turno.fala},{quem:"ayla",texto:resposta.texto});tema=decisao.tema??tema;
  }
  if(process.exitCode)break;
}
if(bloqueios.length||resultados.length!==8)process.exitCode=1;
salvar();
