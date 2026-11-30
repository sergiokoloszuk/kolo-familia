/** M1.4: fotografia GET dos links criados em [inicio, fim), máximo sete dias.
 * Nunca consulta token, texto de conversa, telefone ou URL completa; não escreve.
 * node --use-system-ca --env-file=apps/web/.env.local scripts/bancada/conversa-continua/baseline-links.mjs INICIO_UTC FIM_UTC
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { validarJanela, grupos } from './baseline-telemetria.mjs';

export function permitirLeituraLink(input, init, origin) {
  const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
  const method = (init?.method ?? input?.method ?? 'GET').toUpperCase();
  if (method !== 'GET' || url.origin !== origin || url.pathname !== '/rest/v1/acessos_app') {
    throw Error('I/O fora da leitura de links autorizada.');
  }
  const select = url.searchParams.get('select') ?? '';
  const campos = select.split(',');
  const permitidos = new Set(['id','created_at','family_account_id','criado_por','next','usos','usado_em','ultimo_uso_em','expira_em']);
  if (!campos.length || campos.some(c => !permitidos.has(c))) throw Error('Coluna fora da leitura de links autorizada.');
  const filtrosPermitidos = new Set(['select','created_at','order','offset','limit']);
  if ([...url.searchParams.keys()].some(k=>!filtrosPermitidos.has(k))) {
    throw Error('Filtro fora da leitura de links autorizada.');
  }
}

/** Agrupa rotas sem emitir query string, identificador de artefato ou URL. */
export function classeDestino(next) {
  const caminho = typeof next === 'string' ? next.split(/[?#]/)[0] : '';
  if (caminho === '/painel') return 'painel';
  if (caminho === '/kolo-vivo') return 'perfil';
  if (caminho === '/assinatura') return 'assinatura';
  if (caminho === '/precos') return 'precos';
  if (caminho === '/historias' || caminho === '/historias/criar') return 'historias';
  if (caminho.startsWith('/configuracoes')) return 'configuracoes';
  if (caminho.startsWith('/ludico/rotinas')) return 'rotinas';
  if (caminho.startsWith('/evolucao')) return 'evolucao';
  if (caminho === '/ajuda') return 'ajuda';
  if (caminho === '/registrar/diario') return 'registro_diario';
  if (caminho === '/ludico') return 'ludico';
  if (caminho === '/estrategias') return 'estrategias';
  if (caminho === '/planos' || caminho.startsWith('/planos/')) return 'planos_legado';
  return 'outro_ou_ausente';
}

export function agregarLinks(rows, inicio, fim, agora) {
  const noIntervalo = iso => iso && Date.parse(iso) >= Date.parse(inicio) && Date.parse(iso) < Date.parse(fim);
  const usado = row => Number.isFinite(Number(row.usos)) && Number(row.usos) > 0;
  const saida = linhas => ({
    criados: linhas.length,
    comContadorDeUsoPositivoNaColeta: linhas.filter(usado).length,
    comPrimeiroUsoRegistrado: linhas.filter(r=>Boolean(r.usado_em)).length,
    comPrimeiroUsoNaJanela: linhas.filter(r=>noIntervalo(r.usado_em)).length,
    comUltimoUsoNaJanela: linhas.filter(r=>noIntervalo(r.ultimo_uso_em)).length,
    expiradosNoInstanteDaColeta: linhas.filter(r=>r.expira_em && Date.parse(r.expira_em) <= Date.parse(agora)).length,
  });
  const chaves = [...new Set(rows.map(r=>`${['ayla','suporte','app'].includes(r.criado_por) ? r.criado_por : 'outro'} / ${classeDestino(r.next)}`))].sort();
  return {total:saida(rows),porOrigemEDestino:Object.fromEntries(chaves.map(chave=>{
    const linhas = rows.filter(r=>`${['ayla','suporte','app'].includes(r.criado_por) ? r.criado_por : 'outro'} / ${classeDestino(r.next)}`===chave);
    return [chave,saida(linhas)];
  })),porOrigem:grupos(rows,r=>['ayla','suporte','app'].includes(r.criado_por) ? r.criado_por : 'outro')};
}

export async function coletar(inicio, fim) {
  validarJanela(inicio, fim);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw Error('Credenciais de leitura ausentes.');
  const db = createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{
    fetch:async(input,init)=>{
      permitirLeituraLink(input,init,new URL(url).origin);
      return fetch(input,{...init,signal:AbortSignal.timeout(30000)});
    },
  }});
  const rows = [];
  let total;
  const select = 'id,created_at,family_account_id,criado_por,next,usos,usado_em,ultimo_uso_em,expira_em';
  for(let offset=0;offset<20000;offset+=500){
    const {data,error,count} = await db.from('acessos_app').select(select,{count:'exact'})
      .gte('created_at',inicio).lt('created_at',fim).order('created_at').order('id').range(offset,offset+499);
    if(error) throw Error(`Consulta acessos_app: ${error.code ?? 'erro'} (${error.message})`);
    if(total===undefined) total=count;
    if(count===null || count!==total) throw Error('Contagem de links instável.');
    rows.push(...data);
    if(rows.length===total) break;
    if(!data.length || rows.length>total) throw Error('Paginação de links incompleta.');
  }
  if(rows.length!==total) throw Error('Limite de leitura de links excedido.');
  const agora = new Date().toISOString();
  return {coletadoEm:agora,janela:{inicioInclusive:inicio,fimExclusive:fim,fusoApresentacao:'America/Sao_Paulo'},
    metodo:{somenteLeitura:true,selectSemToken:true,coorte:'links criados na janela, estado de uso no instante da coleta',
      limitacoes:['Contador/tempos de uso são atualização sem checagem de erro no resolvedor atual; podem subcontar.',
        'Uso registrado indica resolução do token, não prova redirect, tela final, visualização no aparelho ou satisfação.',
        'Destino armazenado já é normalizado; painel não distingue pedido legítimo de fallback para /painel.',
        'Origem e destino não classificam QA versus família; os totais não representam pessoas distintas.',
        'Snapshot paginado sem transação única; repetir se a contagem mudar.']},
    ...agregarLinks(rows,inicio,fim,agora)};
}

if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try { console.log(JSON.stringify(await coletar(process.argv[2],process.argv[3]),null,2)); }
  catch(e){ console.error(e.message); process.exitCode=1; }
}
