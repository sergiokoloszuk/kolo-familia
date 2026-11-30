/** M1: configuração editorial e contagens, somente GET. Sem falas, famílias ou escrita. */
import { createClient } from '@supabase/supabase-js';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const tabelas = ['ayla_documentos','boas_praticas','specialist_prompt_templates','onboarding_copy','rotinas','eventos_app','ayla_messages','acessos_app','rotina_tarefas'];
export function permitir(input, init, origin) {
  const u = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
  const method = (init?.method ?? input?.method ?? 'GET').toUpperCase();
  if (method !== 'GET' || u.origin !== origin || !tabelas.some(t => u.pathname === `/rest/v1/${t}`))
    throw Error('Operação fora da fotografia somente leitura');
}
export async function coletar() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw Error('Credenciais ausentes');
  const db = createClient(url, key, {auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{
    permitir(input,init,new URL(url).origin);
    return fetch(input,{...init,signal:AbortSignal.timeout(20000)});
  }}});
  const out = {inicioUtc:new Date().toISOString(),somenteLeitura:true,documentos:[],schema:[],rotinas:[],erros:[]};
  const checar = async (nome,q,transform) => {
    const {data,error,count} = await q;
    if (error) { out.erros.push({consulta:nome,codigo:error.code}); return null; }
    return transform(data,count);
  };
  out.documentos = await checar('documentos',db.from('ayla_documentos').select('chave,versao,conteudo,status').eq('status','ativo'),rows=>rows.map(r=>({chave:r.chave,versao:r.versao,sha256:createHash('sha256').update(r.conteudo).digest('hex'),caracteres:r.conteudo.length})));
  out.boasPraticasAtivas = await checar('bps',db.from('boas_praticas').select('id',{count:'exact'}).eq('status','ativo').limit(0),(_,c)=>c);
  out.skills = await checar('skills',db.from('specialist_prompt_templates').select('name').eq('ativo',true),rows=>rows.map(r=>r.name));
  out.onboarding = await checar('onboarding',db.from('onboarding_copy').select('modo,publicado').eq('id','atual'),rows=>rows.map(r=>({modo:r.modo,publicadoPresente:Boolean(r.publicado),passos:(r.publicado?.passos ?? []).map(p=>({id:p.id,tipo:p.tipo,opcoes:p.opcoes ?? []}))})));
  for (const [t,col] of [
    ['ayla_messages','id,metadata,processada_em,membro_atipico_id'],
    ['rotinas','id,family_account_id,membro_atipico_id,cards_status,tema'],
    ['rotina_tarefas','id,rotina_id,ordem,imagem_url'],
    ['acessos_app','id,next'],
  ]) {
    const ok=await checar(`schema:${t}`,db.from(t).select(col).limit(0),()=>true);
    out.schema.push({tabela:t,colunas:col,consultaValida:ok===true});
  }
  // Totais, sem IDs e sem inferir se a família está bloqueada a partir do status.
  for (const status of ['aguardando','gerando','pronto','erro','revisao']) {
    const count=await checar(`rotinas:${status}`,db.from('rotinas').select('id',{count:'exact'}).eq('cards_status',status).limit(0),(_,c)=>c);
    out.rotinas.push({status,count});
  }
  out.totalRotinas=await checar('rotinas:total',db.from('rotinas').select('id',{count:'exact'}).limit(0),(_,c)=>c);
  out.tarefasSemImagemEmProntas=await checar('tarefas:semImagem',db.from('rotina_tarefas').select('id,rotinas!inner(cards_status)',{count:'exact'}).eq('rotinas.cards_status','pronto').is('imagem_url',null).limit(0),(_,c)=>c);
  out.maisAntigas=[];
  for (const status of ['aguardando','erro']) {
    const datas=await checar(`rotinas:idade:${status}`,db.from('rotinas').select('created_at,updated_at').eq('cards_status',status).order('created_at').limit(1),rows=>rows);
    out.maisAntigas.push({status,datas});
  }
  const fim = new Date().toISOString();
  const inicio = new Date(Date.parse(fim)-7*86400000).toISOString();
  // Presença de evento não é prova de todas as invocações do agendador.
  out.jobs = {inicioInclusive:inicio,fimExclusive:fim,contagens:[]};
  for (const kind of ['artefato_reconciliado','artefato_faltou_dado','artefato_geracao_falhou']) {
    const count=await checar(`eventos:${kind}`,db.from('eventos_app').select('id',{count:'exact'}).eq('kind',kind).gte('created_at',inicio).lt('created_at',fim).limit(0),(_,c)=>c);
    out.jobs.contagens.push({kind,count});
  }
  // O mesmo kind é emitido tanto pelo cron quanto pelo retorno reativo.
  // Contar apenas o marcador de origem; nunca ler ou imprimir a mensagem.
  out.jobs.origemArtefatoFaltouDado=[];
  for (const origem of ['cron','reativo']) {
    const count=await checar(`eventos:artefato_faltou_dado:${origem}`,
      db.from('eventos_app').select('id',{count:'exact'})
        .eq('kind','artefato_faltou_dado')
        .like('message',`% · ${origem} · %`)
        .gte('created_at',inicio).lt('created_at',fim).limit(0),(_,c)=>c);
    out.jobs.origemArtefatoFaltouDado.push({origem,count});
  }
  out.fimUtc=new Date().toISOString();
  return out;
}
if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  try { console.log(JSON.stringify(await coletar(),null,2)); }
  catch { console.error('Fotografia não coletada; conferir acesso sem expor credenciais.'); process.exitCode=1; }
}
