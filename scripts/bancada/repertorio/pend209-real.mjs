// Prova observacional: módulos locais, catálogo/BPs e provider reais; banco só GET.
// node --env-file=apps/web/.env.local --use-system-ca scripts/bancada/repertorio/pend209-real.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { registerHooks } from 'node:module';
import { createClient } from '@supabase/supabase-js';
const web = resolve('apps/web');
registerHooks({ resolve(e,c,n) {
  if(e.startsWith('@/')) return n(pathToFileURL(resolve(web,'src',e.slice(2)+'.ts')).href,c);
  if(e==='next/headers'||e==='next/cache'||e==='server-only') return {url:'data:text/javascript,export const cookies=()=>{throw Error("Sem request")};export const headers=cookies;export const revalidatePath=cookies;export const revalidateTag=cookies;',shortCircuit:true};
  if(e.startsWith('.') && !/\.[a-z]+$/.test(e) && c.parentURL?.includes('/apps/web/src/')) return n(e+'.ts',c);
  return n(e,c);
}});
const originalFetch=globalThis.fetch;
const sbOrigin=new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin;
let consultas=[];
globalThis.fetch=async(input,init)=>{
  const u=new URL(typeof input==='string'?input:input instanceof URL?input.href:input.url);
  const method=(init?.method??input?.method??'GET').toUpperCase();
  const banco=u.origin===sbOrigin;
  if(!(banco && method==='GET' && ['/rest/v1/specialist_prompt_templates','/rest/v1/boas_praticas','/rest/v1/ayla_documentos'].includes(u.pathname)) && !(u.origin==='https://api.openai.com' && u.pathname==='/v1/chat/completions' && method==='POST')) throw Error('I/O fora do escopo bloqueado');
  const r=await originalFetch(input,{...init,signal:init?.signal??AbortSignal.timeout(45000)});
  if(banco){
    if(!r.ok) throw Error('Leitura real falhou: HTTP '+r.status);
    const rows=await r.clone().json();
    consultas.push({tabela:u.pathname.split('/').pop(),colunas:u.searchParams.get('select'),rows});
  }
  return r;
};
const mod=p=>import(pathToFileURL(resolve(web,'src',p)).href);
const {carregarCatalogoSkills}=await mod('lib/ayla/catalogo-skills.ts');
const {decidirTurno}=await mod('lib/conducao/decisao-do-turno.ts');
const {recuperarBoasPraticas,idadeElegivel}=await mod('lib/conhecimento/recuperar.ts');
const {ordenarPorAderencia}=await mod('lib/conhecimento/aderencia.ts');
const sb=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
if(process.argv[2]==='--respostas'){
  const {montarMundo}=await mod('lib/ayla/__harness/cenario.ts');
  const {responderExperimental}=await mod('lib/ayla/experimental.ts');
  const {resolverDocumento}=await mod('lib/ayla/documentos.ts');
  const {classificarNivelSeguranca}=await mod('lib/ayla/estado-seguranca.ts');
  const core=await resolverDocumento(sb,'core');
  if(core.origem!=='admin') throw Error('Core real indisponível');
  const traces=JSON.parse(readFileSync('docs/auditorias/pend209-traces-tablet-corrigido-2026-09-19.json','utf8'));
  const respostas={data:new Date().toISOString(),coreVersao:core.versao,cenario:'Família sintética do harness existente, 6 anos, sem fatos adicionais. Core/BPs/provider reais; sem persistência real.',saidas:[]};
  for(const caso of traces.saidas.filter(c=>['curto-1','curto-3','curto-5','curto-6'].includes(c.id))){
    const mundo=montarMundo({criancas:[{nome:'Leo',nascimento:'2020-01-01'}]});
    const memoria=mundo.db.cliente();
    const cliente={from(t){return ['boas_praticas','ayla_documentos'].includes(t)?sb.from(t):memoria.from(t);}};
    const falhas=[];
    const r=await responderExperimental(cliente,{familyId:mundo.familyId,mensagem:caso.texto,origem:'simulador',turnosSimulados:[],turnoClassificado:caso.decisao,nivelSeguranca:classificarNivelSeguranca(caso.texto),onFalha:(motivo,detalhe)=>falhas.push({motivo,detalhe})});
    respostas.saidas.push({id:caso.id,entrada:caso.texto,resultado:r,falhas});
    writeFileSync(process.argv[3]??'docs/auditorias/pend209-respostas-tablet-corrigido-2026-09-19.json',JSON.stringify(respostas,null,2)+'\n');
    console.log(JSON.stringify({id:caso.id,texto:r?.texto,metrica:r?.metrica,falhas}));
    if(!r) throw Error('Produtor não concluiu');
  }
  process.exit(0);
}
const catalogo=await carregarCatalogoSkills(sb);
if(catalogo.estado!=='ok') throw Error('Catálogo indisponível');
const anterior=JSON.parse(readFileSync('docs/auditorias/trace-recuperacao-curta-2026-09-18.json','utf8'));
const arquivoSaida=process.argv[2]??'docs/auditorias/pend209-traces-reais-2026-09-19.json';
const casos=[...anterior.saidas.map(({id,texto})=>({id,texto})),{id:'fronteira-porta',texto:'Ele bate a porta muito forte.'}];
const resultado={data:new Date().toISOString(),node:process.version,idadeFixture:6,blocoEstado:'<estado>Sem histórico anterior. Criança de 6 anos. Nenhuma outra característica conhecida.</estado>',catalogo:catalogo.skills,saidas:[]};
for(const caso of casos){
  consultas=[];
  const decisao=await decidirTurno({texto:caso.texto,blocoEstado:resultado.blocoEstado,catalogoSkills:catalogo.skills,catalogoDisponivel:true});
  if(decisao.origem!=='gpt') throw Error('Decisor real não concluiu: '+decisao.origem);
  let falha=null;
  const finais=await recuperarBoasPraticas({supabase:sb,skills:decisao.skills,idade:6,relato:caso.texto,limite:2,aoFalhar:m=>{falha=m;}});
  if(falha) throw Error('Recuperação real falhou');
  const rows=consultas.find(q=>q.tabela==='boas_praticas'&&q.colunas.includes('peso_relevancia'))?.rows??[];
  const candidatas=rows.filter(b=>idadeElegivel(6,b.faixa_etaria_min,b.faixa_etaria_max));
  const antes=anterior.saidas.find(x=>x.id===caso.id);
  const ranking=[...ordenarPorAderencia(candidatas,caso.texto).aderencias.values()];
  resultado.saidas.push({...caso,decisao,candidatas,ranking,finais,antes:antes?{decisao:antes.decisao,finais:antes.finais}:null});
  writeFileSync(arquivoSaida,JSON.stringify(resultado,null,2)+'\n');
  console.log(JSON.stringify({id:caso.id,skills:decisao.skills,candidatas:candidatas.length,finais:finais.map(b=>b.titulo)}));
}
