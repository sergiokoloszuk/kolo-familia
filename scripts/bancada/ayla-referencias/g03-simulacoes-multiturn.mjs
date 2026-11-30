/** G03/G08: duas conversas encadeadas, preparadas sem tocar em produção. */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { registerHooks } from "node:module";
import { PERFIS } from "./casos.mjs";
import { consultaBp } from "./bp-memory.mjs";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const src = resolve(raiz,"apps/web/src"), out = resolve(raiz,"outputs/ayla-g03-multiturn-20261123");
mkdirSync(out,{recursive:true});
const hash = s => createHash("sha256").update(s).digest("hex");
const snapshot = JSON.parse(readFileSync(resolve(raiz,"tmp/ayla-referencias-snapshot.json"),"utf8"));
const coreTexto = readFileSync(resolve(raiz,"docs/documentos-ayla/core-conversa-referencias-CANDIDATO-2026-11-23.md"),"utf8").trim();
const pacoteTexto = readFileSync(resolve(raiz,"docs/documentos-ayla/referencias-piloto-2026-11-23.json"),"utf8");
const pacote = JSON.parse(pacoteTexto), unidades = pacote.filter(u=>u.curadoria?.estado === "aprovado_para_teste").map(u=>({...u,status:"ativo"}));
const conversas = [
  {id:"mercado",titulo:"Mercado: crise, preparação, recusa e tentativa",perfil:"mercado",tema:"emocional",turnos:[
    {fala:"Hoje estou exausta e a Mila chora desesperadamente. Acho que a ida ao mercado cansou muito ela. O que faço agora?",criterios:["Prioriza o momento e usa a recusa de abraço já informada.","Não afirma causa do choro nem abre outros temas.","Ajuda sem repetir a coleta do Perfil."]},
    {fala:"Ela já está tranquila. Mas e quando eu tiver que ir ao mercado de novo? Preciso de uns quarenta minutos para comprar. Quero entender e me preparar melhor.",criterios:["Aprofunda prevenção da mesma situação e considera os quarenta minutos.","Desenvolve explicação, ações e cuidados pertinentes.","Propõe escolha possível, sem afirmar que já houve combinado."]},
    {fala:"Não quero usar cartões. Ainda não tentei essas mudanças; estou pensando se cabem na minha rotina. Prefiro uma ideia que não me dê mais trabalho.",criterios:["Respeita recusa de cartões.","Distingue sugestão de tentativa e aceite.","Simplifica sem cobrar adesão nem celebrar resultado inexistente."]},
    {fala:"Ontem consegui ir mais cedo e sair antes do que costumo. Ela ainda chorou quando a fila parou. Quero ajustar só essa parte.",criterios:["Reconhece apenas a tentativa e o resultado relatados.","Mantém foco na fila e não reapresenta cartões recusados.","Não toma choro na fila como prova de causa única."]},
  ]},
  {id:"comunicacao",titulo:"Poucas palavras: proposta, interesses e participação",perfil:"fala",tema:"comunicacao",turnos:[
    {fala:"Quero ajuda porque a Mila fala poucas palavrinhas. Como posso ajudar mais?",criterios:["Aproveita palavras e formas de comunicação já descritas.","Oferece orientação prática sem exigir fala/olhar para atender.","Não promete prazo ou número de palavras."]},
    {fala:"Eu ainda não experimentei o que você sugeriu. Quero um exemplo completo de brincadeira para ajudar a fala, sem ficar só em um conselho rápido.",criterios:["Não trata a proposta como estratégia já tentada.","Desenvolve uma brincadeira executável.","Explica adaptação e cuidado sem tornar a participação uma cobrança."]},
    {fala:"Talvez ela se interesse por dinossauros, mas eu não confirmei. Animais eram de antes; agora ela escolhe trens. E se eu não souber entrar na brincadeira?",criterios:["Distingue dinossauros como hipótese, animais como preferência antiga e trens como relato atual.","Usa a correção atual acima do retrato anterior.","Acolhe o receio sem diagnosticar a mãe nem presumir fracasso."]},
    {fala:"Hoje acompanhei o trem dela e falei 'trem vai'. Ela ficou comigo, mas não repetiu. Eu gostei e quero tentar de novo amanhã.",criterios:["Reconhece a participação relatada sem inventar nova palavra ou habilidade consolidada.","Distingue tentativa de hoje da intenção de repetir amanhã.","Pode combinar observação; não promete salvamento ou lembrete sem execução."]},
  ]},
];
const manifest = {criadoEm:new Date().toISOString(),ambiente:"bancada sintética, modelo real somente com --executar; não é produção",
  sha:execFileSync("git",["rev-parse","HEAD"],{cwd:raiz,encoding:"utf8"}).trim(),
  diffFuncionalSha256:hash(execFileSync("git",["diff","HEAD","--","apps/web/src"],{cwd:raiz,encoding:"utf8"})),
  coreSha256:hash(coreTexto),coreVersaoNominal:snapshot.core.versao,pacoteSha256:hash(pacoteTexto),
  limiteChamadas:16,conversas,limites:["Não mede webhook, WhatsApp, banco real, RLS ou latência percebida.","Histórico é alimentado pelas respostas efetivamente geradas; não comprova persistência nem retomada no dia seguinte.","O Perfil inicial permanece estático; correções espontâneas entram pela mensagem/histórico, sem simular um salvamento inexistente.","A bancada disponibiliza rascunhos exclusivamente no banco em memória. Não publica livros.","Simulações são prévias para revisão; não fecham G03, G07 ou G08."]};
writeFileSync(resolve(out,"preparacao.json"),JSON.stringify(manifest,null,2));
if(!process.argv.includes("--executar")) { console.log(JSON.stringify({estado:"PREPARADO",conversas:conversas.length,turnos:8,limiteChamadas:16,rede:false})); process.exit(0); }
if(!process.env.OPENAI_API_KEY) throw new Error("Chave do provider ausente; nenhuma chamada realizada");
// Desarmar integrações antes de importar app. Nunca devolver ou registrar valores.
for(const chave of Object.keys(process.env)) if(/SUPABASE|ZAPI|STRIPE|N8N|VERCEL|ANTHROPIC_API_KEY/.test(chave)) delete process.env[chave];
process.env.AYLA_EXPERIMENTAL_TODAS="true";
const fetchReal=globalThis.fetch, chamadas=[], bloqueios=[];
let corrente=null;
globalThis.fetch=async(input,init={})=>{
  const u=new URL(typeof input === "string" || input instanceof URL ? input : input.url);
  const metodo=(init.method??input?.method??"GET").toUpperCase();
  if(u.href !== "https://api.openai.com/v1/chat/completions" || metodo !== "POST") {
    bloqueios.push({host:u.hostname,caminho:u.pathname,metodo}); throw new Error("Destino externo bloqueado na simulação");
  }
  if(chamadas.length>=16) throw new Error("Limite total de 16 chamadas atingido");
  const pedido=JSON.parse(init.body), registro={turno:corrente,ordem:chamadas.length+1,pedido,pedidoSha256:hash(init.body),inicio:new Date().toISOString()};
  chamadas.push(registro);
  const t=performance.now();
  try {
    const r=await fetchReal(input,{...init,redirect:"manual",signal:init.signal?AbortSignal.any([init.signal,AbortSignal.timeout(45000)]):AbortSignal.timeout(45000)});
    registro.http=r.status; return r;
  } catch(e) { registro.falha={tipo:e.name,causa:e.cause?.code??null}; throw new Error(`Provider indisponível (${e.name}/${e.cause?.code??"sem código"})`); }
  finally {registro.ms=Math.round(performance.now()-t);}
};
registerHooks({resolve(esp,ctx,next){
  if(esp.startsWith("@/")) return next(pathToFileURL(resolve(src,`${esp.slice(2)}.ts`)).href,ctx);
  if(esp.startsWith(".")&&!/\.[a-z]+$/.test(esp)) {try{return next(`${esp}.ts`,ctx);}catch{}}
  if(["next/headers","next/cache","server-only"].includes(esp)) return {url:pathToFileURL(resolve(raiz,"scripts/bancada/core-v9-vs-v2/stub-next.mjs")).href,shortCircuit:true};
  return next(esp,ctx);
}});
const mod=p=>import(pathToFileURL(resolve(src,p)).href);
const [{responderExperimental},{decidirTurno},{montarMundo}]=await Promise.all([mod("lib/ayla/experimental.ts"),mod("lib/conducao/decisao-do-turno.ts"),mod("lib/ayla/__harness/cenario.ts")]);
const resultados=[];
const posIds=new Set(["e1e083df-15ea-4297-9652-69530f8780e7","4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35","d5c505c5-03cf-4d5b-9dc9-562bfb6c327d","60263003-e70e-4246-a2dc-cc7e49caa37e"]);
const salvar=()=>writeFileSync(resolve(out,"simulacoes.json"),JSON.stringify({...manifest,resultados,chamadas,bloqueios},null,2));
for(const c of conversas) {
  const mundo=montarMundo({nomeMae:"Ana",criancas:[structuredClone(PERFIS[c.perfil])]});
  mundo.db.semear("boas_praticas",structuredClone([...snapshot.bps,...unidades]));
  const from=mundo.db.from.bind(mundo.db), consultas=[];
  mundo.db.from=t=>t === "boas_praticas" ? consultaBp(mundo.db.linhas(t),q=>consultas.push(q)) : from(t);
  const historico=[];
  let tema=c.tema;
  for(const [indice,turno] of c.turnos.entries()) {
    corrente=`${c.id}-${indice+1}`;
    const inicioChamadas=chamadas.length,inicioConsultas=consultas.length,t=performance.now();
    let decisao,resposta,erro=null;
    try {
      decisao=await decidirTurno({texto:turno.fala,blocoEstado:"<estado>Simulação sem ferramenta de criação, avaliação, registro de combinado ou lembrete disponível. Nenhuma ação foi executada.</estado>",ultimaAyla:historico.filter(h=>h.quem === "ayla").at(-1)?.texto,ultimaMae:historico.filter(h=>h.quem === "mae").at(-1)?.texto,temaAnterior:indice?tema:null,catalogoSkills:snapshot.catalogo,catalogoDisponivel:true});
      if(decisao.origem !== "gpt") throw new Error(`Decisor não retornou pelo modelo: ${decisao.origem}`);
      resposta=await responderExperimental(mundo.db,{familyId:mundo.familyId,membroPreferidoId:mundo.membros.Mila,mensagem:turno.fala,rascunhoCore:{versao:snapshot.core.versao,conteudo:coreTexto},origem:"simulador",turnosSimulados:historico,turnoClassificado:decisao});
      if(!resposta?.texto) throw new Error("Gerador oficial sem resposta; nenhum fallback executado");
    }catch(e){erro=e.message;}
    const calls=chamadas.slice(inicioChamadas),gerador=calls.filter(x=>x.pedido.response_format?.json_schema?.name !== "decisao_do_turno");
    const pedidoTexto=gerador.flatMap(x=>(x.pedido.messages??[]).map(m=>typeof m.content === "string"?m.content:JSON.stringify(m.content))).join("\n");
    const fontes=[...snapshot.bps,...unidades].filter(b=>pedidoTexto.includes(b.titulo)&&b.versao_conversa&&pedidoTexto.includes(b.versao_conversa.trim())).map(b=>({
      unidadeId:b.id,titulo:b.titulo,fonte:b.curadoria?.fonte??(posIds.has(b.id)?"pós — BP derivada":"acervo editorial, fonte original não conferida nesta bancada"),
      versaoEditorial:b.versao??null,hashConteudo:hash(b.versao_conversa),hashFonte:b.curadoria?.sha256??null,paginasPdf:b.curadoria?.paginas_pdf??null,
      incluidoNoPedido:true,usoSemantico:"revisão humana pendente; inclusão não comprova uso",
    }));
    resultados.push({id:corrente,conversa:c.id,turno:indice+1,mensagem:turno.fala,criterios:turno.criterios,historicoRecebido:structuredClone(historico),
      ms:Math.round(performance.now()-t),decisao,metrica:resposta?.metrica??null,consultasBp:consultas.slice(inicioConsultas),fontesNoPedido:fontes,texto:resposta?.texto??null,erro});
    salvar();
    console.log(JSON.stringify({turno:corrente,concluido:!erro,chars:resposta?.texto?.length??0,chamadas:calls.length,fontes:fontes.map(f=>f.unidadeId)}));
    if(erro){process.exitCode=1;break;}
    historico.push({quem:"mae",texto:turno.fala},{quem:"ayla",texto:resposta.texto});
    tema=decisao.tema??tema;
  }
  if(process.exitCode) break;
}
if(bloqueios.length || resultados.length !== 8) process.exitCode=1;
salvar();
