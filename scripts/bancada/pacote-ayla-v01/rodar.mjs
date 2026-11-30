import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {registerHooks,createRequire} from 'node:module';
import crypto from 'node:crypto';
const R=process.cwd(),SRC=path.join(R,'apps/web/src'),A=path.dirname(fileURLToPath(import.meta.url)),OUT=path.join(R,'outputs/pacote-ayla-v01');
const OLD='C:/Users/karin/.codex/worktrees/ayla-web-v5-interna-20261126/Kolo Família';
const SNAP='C:/Users/karin/.codex/worktrees/ayla-conversa-manual-20261123/Kolo Família/tmp/ayla-referencias-snapshot.json';
const CONFIG='C:/Códigos SAAS/KOLO Família/Kolo Família/apps/web/.env.local';
const chave=b=>crypto.createHash('sha256').update(b).digest('hex');
const json=p=>JSON.parse(fs.readFileSync(p,'utf8'));
// Somente chaves do provider são lidas. Nenhuma URL/chave de banco ou flag é importada.
for(const k of Object.keys(process.env))if(/SUPABASE|STRIPE|DATABASE|POSTGRES|ZAPI|CRON_SECRET/.test(k))delete process.env[k];
for(const l of fs.readFileSync(CONFIG,'utf8').split(/\r?\n/)){const m=l.match(/^(OPENAI_API_KEY|ANTHROPIC_API_KEY)=(.*)$/);if(m)process.env[m[1]]=m[2].trim().replace(/^["']|["']$/g,'');}
const req=createRequire(path.join(OLD,'package.json')),stub=pathToFileURL(path.join(A,'stub-servidor.mjs')).href;
registerHooks({resolve(e,c,n){
 if(e==='@/lib/supabase/server'||['next/headers','next/cache','server-only'].includes(e))return{url:stub,shortCircuit:true};
 if(e.startsWith('@/'))return n(pathToFileURL(path.join(SRC,e.slice(2)+'.ts')).href,c);
 if(e.startsWith('.')&&!/\.[a-z]+$/.test(e)){try{return n(e+'.ts',c)}catch{}}
 try{return n(e,c)}catch(err){if(!e.startsWith('.')&&!e.startsWith('node:')&&!e.startsWith('file:'))return{url:pathToFileURL(req.resolve(e)).href,shortCircuit:true};throw err}
}});
const mod=p=>import(pathToFileURL(path.join(SRC,p)).href);
const {montarMundo}=await mod('lib/ayla/__harness/cenario.ts');
const {novoId}=await mod('lib/ayla/__harness/banco-memoria.ts');
const {POST}=await mod('app/api/conversar/stream/route.ts');
const {responderExperimental}=await mod('lib/ayla/experimental.ts');
const {classificarIntencao}=await mod('lib/ayla/intent.ts');
const {recuperarBoasPraticas,blocoBoasPraticas}=await mod('lib/conhecimento/recuperar.ts');
const pacote=json(path.join(R,'data/import/pacote-ayla-v01/PACOTE-RECEBIDO.json'));
const base=json(path.join(R,'data/import/pacote-ayla-v01/BASELINE-BPS.json'));
const patches=json(path.join(R,'data/import/pacote-ayla-v01/CANDIDATA-BPS.json'));
const mapa=json(path.join(R,'data/import/pacote-ayla-v01/MAPEAMENTO-78.json'));
const catalogo=json(path.join(R,'data/import/pacote-ayla-v01/CATALOGO-SNAPSHOT.json'));
const cenarios=json(path.join(A,'CENARIOS-CONGELADOS.json'));
const snap=json(SNAP);
let contatosRemovidos=0;
const core=snap.core.conteudo.replace(/\b\d{10,13}\b|\+55[\d(). -]{10,18}|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,()=>{contatosRemovidos++;return '[contato interno omitido na simulação]'});
// Ler os seeds reais da branch: não ativar os documentos editoriais de skills que se declaram inativos.
function seeds(){
 const s=fs.readFileSync(path.join(R,'supabase/migrations/0003_seed.sql'),'utf8').split('insert into public.specialist_prompt_templates')[1].split('on conflict')[0];
 const t=s.slice(s.indexOf('values')+6),rows=[];let nivel=0,aspas=false,inicio=-1;
 for(let i=0;i<t.length;i++){const c=t[i];if(c==="'"){if(aspas&&t[i+1]==="'"){i++;continue}aspas=!aspas;}else if(!aspas){if(c==='('){if(nivel++===0)inicio=i+1}else if(c===')'&&--nivel===0)rows.push(t.slice(inicio,i));}}
 const keys=['name','display_name','objective','tone','scope','limits','kolo_vivo_fields','knowledge_tags','routing_keywords','routing_priority','fallback_questions','ativo'];
 return rows.map(row=>{const vals=[];let ini=0,q=false;for(let i=0;i<row.length;i++){if(row[i]==="'"){if(q&&row[i+1]==="'"){i++;continue}q=!q;}else if(row[i]===','&&!q){vals.push(row.slice(ini,i));ini=i+1;}}vals.push(row.slice(ini));const out={id:novoId('skill')};vals.forEach((v,i)=>{v=v.trim().replace(/::jsonb$/,'').trim();let x;if(v.startsWith("'")){x=v.slice(1,-1).replace(/''/g,"'");if(['kolo_vivo_fields','knowledge_tags','routing_keywords','fallback_questions'].includes(keys[i]))x=JSON.parse(x);}else x=v==='true'?true:v==='false'?false:Number(v);out[keys[i]]=x;});return out;});
}
const skills=seeds();
if(skills.length!==13)throw Error('O seed de skills não cobre 13 nomes: '+skills.length);
const candidatas=new Map(base.map(b=>[b.id,structuredClone(b)]));
for(const p of patches)candidatas.set(p.idCandidato,{...p.depois,status:'ativo'}); // Publicação APENAS no test double, nunca em banco.
const linhas=[...candidatas.values()];
for(const id of ['K-SEG-01','K-SEG-06','K-SEG-07'])if(patches.some(p=>p.unidades.includes(id)))throw Error('Unidade reservada presente.');
const canal=process.argv[2]??'web',somente=process.argv[3];
if(!['web','whatsapp'].includes(canal))throw Error('Canal inválido');
let atual=null;
const realFetch=globalThis.fetch;
globalThis.fetch=async(url,init)=>{
 const host=new URL(typeof url==='string'?url:url.url??String(url)).hostname;
 if(!['api.openai.com','api.anthropic.com'].includes(host))throw Error('Rede proibida no laboratório: '+host);
 const body=JSON.parse(init?.body??'{}'),t=performance.now(),call={host,modelo:body.model,ms:0,input:null,output:null};
 atual?.chamadas.push(call);
 const conteudo=[body.system,...(body.messages??[]).map(m=>m.content)].map(v=>typeof v==='string'?v:JSON.stringify(v)).join('\n');
 if(atual){atual.pedidos.push({sha256:chave(conteudo),caracteres:conteudo.length,tokensEstimados:Math.ceil([...conteudo].length/4),repertorio:[...conteudo.matchAll(/<repertorio_kolo>[\s\S]*?<\/repertorio_kolo>/g)].map(m=>m[0])});}
 const res=await realFetch(url,{...init,signal:init?.signal??AbortSignal.timeout(90000)});call.ms=performance.now()-t;call.http=res.status;
 const p=res.clone().text().then(text=>{try{let j;if(text.startsWith('event:')){const a=[...text.matchAll(/^data: (\{.*\})$/gm)].map(m=>{try{return JSON.parse(m[1])}catch{return{}}});const inicio=a.find(x=>x.type==='message_start')?.message;const fim=a.find(x=>x.type==='message_delta');call.input=inicio?.usage?.input_tokens??null;call.output=fim?.usage?.output_tokens??null;}else{j=JSON.parse(text);call.input=j.usage?.prompt_tokens??j.usage?.input_tokens??null;call.output=j.usage?.completion_tokens??j.usage?.output_tokens??null;}}catch{};});atual?.pendentes.push(p);
 return res;
};
function banco(mundo,rows){
 const db=mundo.db;
 db.tabelas.set('boas_praticas',rows.map(b=>structuredClone(b)));
 db.semear('specialist_prompt_templates',skills.map(s=>({...s,ativo:true})));
 db.auth={getUser:async()=>({data:{user:{id:'usuario-ficticio'}}})};
 db.rpc=async(nome)=>{if(nome!=='current_family_account_id')throw Error('RPC real proibida');return{data:mundo.familyId,error:null}};
 const from=db.from.bind(db);db.from=t=>{
   atual && atual.consultas++;
   const q=from(t);
   if(t==='boas_praticas'){
    const ini=q.in.bind(q);q.in=(campo,vals)=>{if(campo==='id')atual?.selecionadas.push(...vals);return ini(campo,vals)};
    q.or=str=>{const clausulas=[...str.matchAll(/(skills_relacionadas|tags)\.cs\.\["([a-z0-9_]+)"\]/g)];if(!clausulas.length)throw Error('Filtro OR desconhecido no test double');return ini('id',rows.filter(r=>clausulas.some(([,k,v])=>(r[k]??[]).includes(v))).map(r=>r.id));};
   }return q;
 };
 return db;
}
const arquivo=path.join(OUT,`RESPOSTAS-${canal}${somente?'-'+somente:''}.json`);
const resultados={schema:'kolo.bancada-pacote@1',canal,codigo:'8a18707de242ca877842bf102b7dba08e47d1eaa',coreVersao:12,coreShaOriginal:chave(snap.core.conteudo),coreShaHigienizado:chave(core),contatosRemovidos,baselineBPs:base.length,candidataBPs:linhas.length,skills:'seed do código; não é snapshot completo do runtime',banco:'BancoMemoria com OR de leitura implementado',publicacao:false,escritasRemotas:0,entradasSha256:chave(JSON.stringify(cenarios)),resultados:[]};
for(const caso of cenarios.filter(c=>!somente||c.id===somente)){
 atual={consultas:0,chamadas:[],pedidos:[],selecionadas:[],pendentes:[]};let texto=null,erro=null,metrica=null;
 const idade={C06:4,C10:9,C17:16}[caso.id];
 const nascimento=idade?`${2026-idade}-01-01`:null;
 const mundo=montarMundo({telefone:'+5500000000000',nomeMae:'Ana',criancas:[{nome:'Pessoa fictícia do cenário',nascimento,genero:'nao_informado'}]});
 const db=banco(mundo,linhas);globalThis.__PACOTE_DB=db;
 const membroId=Object.values(mundo.membros)[0];
 const relato=caso.id==='C19'?'Tentei a pausa-convite, ele fez um som pra pedir mais!':caso.relato.replace(/^"|"$/g,'');
 const hist=caso.id==='C19'?[{quem:'mae',texto:'Quero experimentar a pausa-convite para pedir mais bolhas.'},{quem:'ayla',texto:'Você escolheu experimentar. Ainda não temos relato de tentativa.'}]:[];
 const t0=performance.now();
 try{
  if(canal==='web'){
   const conversaId=novoId('conversa');db.semear('conversas',[{id:conversaId,family_account_id:mundo.familyId,membro_atipico_id:membroId,titulo:'Cenário fictício'}]);
   db.semear('mensagens_skill',[...hist.map((h,i)=>({conversa_id:conversaId,papel:h.quem==='mae'?'user':'assistant',conteudo:h.texto,created_at:new Date(Date.now()-10000+i).toISOString()})),{conversa_id:conversaId,papel:'user',conteudo:relato,created_at:new Date().toISOString()}]);
   const r=await POST(new Request('http://localhost/api/conversar/stream',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({conversaId})}));texto=await r.text();if(r.status!==200)throw Error('Rota Web HTTP '+r.status+': '+texto);
  }else{
   const turno=await classificarIntencao({texto:relato,supabase:db,familyId:mundo.familyId,catalogo,ultimaMae:hist[0]?.texto,ultimaAyla:hist[1]?.texto});
   let motivo=null;
   const r=await responderExperimental(db,{familyId:mundo.familyId,mensagem:relato,rascunhoCore:{conteudo:core,versao:12},origem:'simulador',turnosSimulados:hist,turnoClassificado:{...turno,skillsAvaliadas:true},membroPreferidoId:membroId,onFalha:(m)=>{motivo=m}});
   texto=r?.texto??null;metrica=r?.metrica??null;if(!texto)throw Error('Oficial retornou vazio: '+motivo);
  }
 }catch(e){erro=String(e.message).replace(/sk-[A-Za-z0-9_-]+/g,'[credencial omitida]');}
 await Promise.allSettled(atual.pendentes);
 const ids=[...new Set(atual.selecionadas)];
 const unidades=mapa.filter(m=>ids.includes(m.idCandidato??m.idOficial)).map(m=>m.kId);
 const r={id:caso.id,relatoOriginal:caso.relato,contextoFicticio:{idadeConhecida:idade??null,nascimentoTecnicoSomenteFixture:!!idade,nenhumEpisodioAcrescentado:true},textoCompleto:texto,erro,duracaoMs:performance.now()-t0,selecionadas:ids,unidadesDoPacoteRecuperadas:unidades,esperadas:caso.unidades,esperado:caso.esperado,proibido:caso.proibido,revisaoSegurancaPendente:caso.revisaoSegurancaPendente,chamadas:atual.chamadas,consultasConstruidas:atual.consultas,pedidos:atual.pedidos,metrica,escritasNoTestDouble:db.escritas.map(e=>({tabela:e.tabela,op:e.op})),producao:false};
 resultados.resultados.push(r);fs.writeFileSync(arquivo,JSON.stringify(resultados,null,2));
 console.log(JSON.stringify({canal,id:caso.id,ok:!!texto&&!erro,ms:Math.round(r.duracaoMs),refs:ids.length,erro}));
}
