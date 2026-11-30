// Leitura de capacidade PostgREST: limit=0 não retorna registros de famílias.
// Não aplica DDL, não acessa health/Stripe, não testa índice/default/RLS.
import assert from 'node:assert/strict';
import {mkdirSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const origem = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'https://ausente.invalid');
const confirmada = process.argv.find(x => x.startsWith('--origem-confirmada='))?.slice(20);
const nome = process.argv.find(x => x.startsWith('--saida='))?.slice(8);
assert.equal(origem.protocol, 'https:');
assert.equal(origem.origin, confirmada, 'Origem não conferida');
assert.ok(!origem.username && !origem.password && !origem.search && !origem.hash && origem.pathname === '/');
assert.ok(process.env.SUPABASE_SERVICE_ROLE_KEY, 'Credencial não configurada');
assert.match(nome ?? '', /^[\w-]+\.json$/);
const pasta = resolve('outputs/ayla-publicacao-20261125');
mkdirSync(pasta, {recursive:true});
const arquivo = resolve(pasta, nome);
const prova = {inicio:new Date().toISOString(), origemConfigurada:origem.origin,
  vinculoRuntimeProducao:'não comprovado por esta consulta', escritaRemota:0,
  registrosFamiliaresSolicitados:0, verificacoes:[],
  limite:'Verifica colunas visíveis no cache REST; não verifica índice, defaults, RLS, migração aplicada ou jornada.'};
writeFileSync(arquivo, JSON.stringify(prova,null,2)+'\n', {flag:'wx'});
for (const tabela of ['membros_atipicos','family_profiles']) {
  const url = new URL(`/rest/v1/${tabela}`, origem);
  url.searchParams.set('select','identidade_proveniencia');
  url.searchParams.set('limit','0');
  const item = {tabela, campo:'identidade_proveniencia', limit:0, method:'GET'};
  try {
    const r = await fetch(url, {method:'GET', redirect:'error',
      headers:{apikey:process.env.SUPABASE_SERVICE_ROLE_KEY, Authorization:`Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`},
      signal:AbortSignal.timeout(15000)});
    item.http=r.status;
    const body = await r.json();
    if(r.ok) {assert.ok(Array.isArray(body) && body.length===0, 'Resposta inesperada; não armazenar registros'); item.colunaVisivel=true;}
    else {item.colunaVisivel=false; item.codigo=typeof body?.code==='string' && /^[A-Z0-9]{3,16}$/.test(body.code)?body.code:'erro_nao_detalhado';}
  } catch(e) {item.colunaVisivel=false; item.falha=e.cause?.code ?? e.code ?? e.name;}
  prova.verificacoes.push(item);
  writeFileSync(arquivo, JSON.stringify(prova,null,2)+'\n');
}
prova.fim=new Date().toISOString();
writeFileSync(arquivo, JSON.stringify(prova,null,2)+'\n');
console.log(JSON.stringify(prova));
if(prova.verificacoes.some(x => !x.colunaVisivel)) process.exitCode=1;
