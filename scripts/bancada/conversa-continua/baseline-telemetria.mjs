/** M1.4: GET somente; IDs de família/usuário só em memória, nunca na saída.
 * node --use-system-ca --env-file=apps/web/.env.local scripts/bancada/conversa-continua/baseline-telemetria.mjs INICIO_ISO FIM_ISO
 * Janela inclusiva no início e exclusiva no fim: [inicio, fim). Não escreve arquivos ou banco.
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';

export function resumo(values) {
  const validos = values.filter(v => v !== null && v !== undefined && v !== '' &&
    ['string', 'number'].includes(typeof v)).map(Number).filter(v => Number.isFinite(v) && v >= 0).sort((a,b) => a-b);
  const q = p => validos.length ? validos[Math.max(0, Math.ceil(p * validos.length)-1)] : null;
  return { universo: values.length, n: validos.length, ausentesOuInvalidos: values.length-validos.length,
    minimo: validos[0] ?? null, p50: q(.5), p95: q(.95), maximo: validos.at(-1) ?? null };
}
export function grupos(rows, key) {
  const out = Object.create(null);
  for (const row of rows) {
    const k = String(key(row) ?? 'ausente');
    out[k] = (out[k] ?? 0)+1;
  }
  return out;
}
export function agruparTemplates(sends) {
  return Object.fromEntries([...new Set(sends.map(s=>s.template_key ?? 'ausente'))].map(k=>{
    const rows=sends.filter(s=>(s.template_key ?? 'ausente')===k);
    return [k,{n:rows.length,status:grupos(rows,r=>r.status),caminho:grupos(rows,r=>r.caminho)}];
  }));
}
/** Vínculo explícito por `turno`; nunca aproxima por família ou horário. */
export function coberturaVinculo(turns, rows) {
  const chave = row => typeof row.turno === 'string' && row.turno.trim() ? row.turno : null;
  const rastroPorChave = grupos(turns.filter(t=>chave(t)), t=>chave(t));
  const unicos = new Set(Object.keys(rastroPorChave).filter(k=>rastroPorChave[k]===1));
  const ambiguos = new Set(Object.keys(rastroPorChave).filter(k=>rastroPorChave[k]>1));
  const comChave = rows.filter(r=>chave(r));
  return {rastros:turns.length,rastrosComChave:turns.filter(t=>chave(t)).length,
    linhas:rows.length,linhasComChave:comChave.length,
    linhasVinculadasARastroUnico:comChave.filter(r=>unicos.has(chave(r))).length,
    linhasComChaveAmbigua:comChave.filter(r=>ambiguos.has(chave(r))).length,
    linhasComChaveSemRastroNaJanela:comChave.filter(r=>!unicos.has(chave(r))&&!ambiguos.has(chave(r))).length};
}
/** Mesmo recorte de acesso interno do Admin; não classifica QA sem marca. */
export function contasInternasConfirmadas(contas, acessosAdmin, coAcessos) {
  const usuarios = new Set([...acessosAdmin, ...coAcessos]
    .filter(r => r.ativo === true && r.user_id).map(r => r.user_id));
  return new Set(contas.filter(r => usuarios.has(r.user_id)).map(r => r.id));
}
export function classificarPopulacao(rows, contasEncontradas, internosConfirmados) {
  return grupos(rows, row => !row.family_account_id ? 'sem_conta_no_registro'
    : !contasEncontradas.has(row.family_account_id) ? 'conta_nao_encontrada'
    : internosConfirmados.has(row.family_account_id) ? 'interno_ativo_confirmado'
    : 'demais_qa_ou_familia_indistintos');
}
/** Mesmo ID de aceite e mesma conta; duplicata ou ID ausente não vira vínculo. */
export function coberturaProvider(sends, outbounds) {
  const chave = (familia, id) => familia && typeof id === 'string' && id.trim()
    ? `${familia}\u0000${id}` : null;
  const chaveLog = row => chave(row.family_account_id,
    [row.providerMessageId,row.providerZaapId,row.providerId]
      .find(id=>typeof id === 'string' && id.trim()));
  const chaveMensagem = row => chave(row.family_account_id,row.zaap_message_id);
  const logsPorChave = grupos(sends.filter(r=>chaveLog(r)),chaveLog);
  const mensagensPorChave = grupos(outbounds.filter(r=>chaveMensagem(r)),chaveMensagem);
  const chavesUnicas = new Set(Object.keys(logsPorChave).filter(k=>logsPorChave[k]===1 && mensagensPorChave[k]===1));
  const logsSemId = sends.filter(r=>!chaveLog(r));
  const outboundsSemPar = outbounds.filter(r=>chaveMensagem(r) && !chavesUnicas.has(chaveMensagem(r)));
  return {logs:sends.length,logsComIdEConta:sends.filter(r=>chaveLog(r)).length,
    outbounds:outbounds.length,outboundsComIdEConta:outbounds.filter(r=>chaveMensagem(r)).length,
    paresUnicos:chavesUnicas.size,
    logsSemParUnico:sends.filter(r=>chaveLog(r) && !chavesUnicas.has(chaveLog(r))).length,
    outboundsSemParUnico:outboundsSemPar.length,
    logsSemIdPorStatus:grupos(logsSemId,r=>r.status),
    outboundsSemParPorTipo:grupos(outboundsSemPar,r=>r.tipo)};
}
/** Ponte excepcional registrada pela história entregue no chat; nunca extrapolar ao fluxo geral. */
export function coberturaHistoriaTurno(turns, eventos, outbounds) {
  const chaveTurno = r => r.family_account_id && typeof r.turno === 'string' && r.turno.trim()
    ? `${r.family_account_id}\u0000${r.turno}` : null;
  const chaveProvider = (familia, id) => familia && typeof id === 'string' && id.trim()
    ? `${familia}\u0000${id}` : null;
  const turnos = grupos(turns.filter(r=>chaveTurno(r)),chaveTurno);
  const mensagens = grupos(outbounds.filter(r=>chaveProvider(r.family_account_id,r.zaap_message_id)),
    r=>chaveProvider(r.family_account_id,r.zaap_message_id));
  const pontes = grupos(eventos.filter(r=>chaveTurno(r) && chaveProvider(r.family_account_id,r.providerId)),
    r=>`${chaveTurno(r)}\u0000${r.providerId}`);
  return {eventos:eventos.length,
    porOrigem:grupos(eventos,r=>r.origem),
    presencaDeChaves:grupos(eventos,r=>`turno_${Boolean(chaveTurno(r))}/provider_${Boolean(chaveProvider(r.family_account_id,r.providerId))}`),
    eventosComOutboundUnico:eventos.filter(r=>mensagens[chaveProvider(r.family_account_id,r.providerId)]===1).length,
    eventosComAmbasChaves:eventos.filter(r=>chaveTurno(r) && chaveProvider(r.family_account_id,r.providerId)).length,
    pontesUnicas:eventos.filter(r=>chaveTurno(r) && chaveProvider(r.family_account_id,r.providerId) &&
      turnos[chaveTurno(r)]===1 &&
      mensagens[chaveProvider(r.family_account_id,r.providerId)]===1 &&
      pontes[`${chaveTurno(r)}\u0000${r.providerId}`]===1).length};
}
export function validarJanela(inicio, fim) {
  const a = Date.parse(inicio), b = Date.parse(fim);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a || b-a > 7*86400000 ||
      !/Z$/.test(inicio) || !/Z$/.test(fim)) throw Error('Janela UTC inválida; máximo sete dias.');
}
export function permitirGet(input, init, origin) {
  const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
  const method = (init?.method ?? input?.method ?? 'GET').toUpperCase();
  const tabelas = ['eventos_app','ayla_send_log','ayla_messages','api_calls','feedback_beta','feedbacks',
    'mensagens_skill','rotinas','historias','family_accounts','controle_acessos','family_acessos'];
  if (method !== 'GET' || url.origin !== origin ||
      !tabelas.some(t => url.pathname === `/rest/v1/${t}`)) throw Error('I/O fora da leitura autorizada.');
}

export function criarLeitor(inicio, fim) {
  validarJanela(inicio, fim);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw Error('Credenciais de leitura ausentes.');
  const db = createClient(url, key, {auth:{persistSession:false,autoRefreshToken:false}, global:{
    fetch: async (input, init) => {
      permitirGet(input, init, new URL(url).origin);
      return fetch(input, {...init, signal:AbortSignal.timeout(30000)});
    }
  }});
  const consultas = [];
  async function ler(table, select, filter) {
    const rows = [];
    let total;
    for (let offset=0; offset<20000; offset+=500) {
      let query = db.from(table).select(select,{count:'exact'}).gte('created_at',inicio).lt('created_at',fim)
        .order('created_at').order('id').range(offset,offset+499);
      if (filter) query = filter(query);
      const {data,error,count} = await query;
      if (error) throw Error(`Consulta ${table}: ${error.code ?? 'erro'} (${error.message})`);
      if (total === undefined) total = count;
      if (count !== total || total === null) throw Error(`Contagem instável em ${table}; repetir coleta.`);
      rows.push(...data);
      if (rows.length === total) {
        consultas.push({table,select,linhas:rows.length,contagemExata:total});
        return rows;
      }
      if (!data.length || rows.length > total) throw Error(`Paginação incompleta em ${table}.`);
    }
    throw Error(`Limite de leitura excedido em ${table}.`);
  }
  async function lerIdentidades(table, select, field, ids) {
    if (!((table === 'family_accounts' && field === 'id') ||
      ((table === 'controle_acessos' || table === 'family_acessos') && field === 'user_id'))) throw Error('Consulta de identidade fora do escopo.');
    const rows = [];
    for (let i=0; i<ids.length; i+=100) {
      const {data,error,count} = await db.from(table).select(select,{count:'exact'})
        .in(field,ids.slice(i,i+100)).range(0,999);
      if (error) throw Error(`Consulta ${table}: ${error.code ?? 'erro'}`);
      if (count === null || data.length !== count) throw Error(`Consulta incompleta em ${table}.`);
      rows.push(...data);
    }
    consultas.push({table,select,linhas:rows.length,escopo:'somente IDs presentes na janela'});
    return rows;
  }
  return {ler,lerIdentidades,consultas};
}

export async function coletar(inicio, fim) {
  const {ler,lerIdentidades,consultas} = criarLeitor(inicio,fim);
  const turns = await ler('eventos_app',
    'id,created_at,family_account_id,turno:payload->>turno,sha:payload->>sha,saida:payload->>saida,tipo:payload->>tipo_mensagem,primeira:payload->>ms_ate_primeira_resposta,antes:payload->>ms_ate_processar,total:payload->ms->>total,modelo:payload->detalhes->>resposta_modelo,contexto:payload->detalhes->>resposta_contexto,envio:payload->ms->>envio,debounce:payload->ms->>debounce_deliberado',q=>q.eq('kind','turno_externo'));
  const sends = await ler('ayla_send_log',
    'id,created_at,family_account_id,turno:payload->meta->>turno,status,template_key,providerMessageId:resposta_provider->>messageId,providerZaapId:resposta_provider->>zaapId,providerId:resposta_provider->>id,caminho:payload->meta->>ayla_path,contexto:payload->meta->>msContexto,modelo:payload->meta->>msModelo,bp:payload->meta->>msBp,total:payload->meta->>msTotal,core:payload->meta->>coreVersao,bpRecuperadas:payload->meta->>bpRecuperadas,bpInjetadas:payload->meta->>bpInjetadas');
  const messages = await ler('ayla_messages','id,created_at,family_account_id,zaap_message_id,turno:metadata->>turno,direcao,category,tipo,midia_tipo,bolhas:metadata->entrega->>bolhas');
  const calls = await ler('api_calls','id,created_at,feature,input_tokens,output_tokens,custo_usd');
  const errors = await ler('eventos_app','id,created_at,kind,severity',q=>q.in('severity',['warn','error','fatal']));
  const knowledge = await ler('eventos_app','id,created_at,canal:payload->>canal,recuperados:payload->>n_recuperados,enviados:payload->>n_enviados',q=>q.eq('kind','conhecimento_consultado'));
  const historiasAceitas = await ler('eventos_app',
    'id,created_at,family_account_id,origem:payload->>origem,turno:payload->>turno,providerId:payload->>zaap_message_id',
    q=>q.eq('kind','historia_whatsapp_aceita'));
  const beta = await ler('feedback_beta','id,created_at');
  const feedbacks = await ler('feedbacks','id,created_at,tipo');
  const web = await ler('mensagens_skill','id,created_at,family_account_id,papel,output_type');
  const rotinas = await ler('rotinas','id,created_at,family_account_id,cards_status');
  const historias = await ler('historias','id,created_at,family_account_id,status');
  const idsFamilia = [...new Set([...turns,...sends,...messages,...web,...rotinas,...historias]
    .map(r=>r.family_account_id).filter(Boolean))];
  const contas = await lerIdentidades('family_accounts','id,user_id','id',idsFamilia);
  const idsUsuario = [...new Set(contas.map(r=>r.user_id).filter(Boolean))];
  const acessos = await lerIdentidades('controle_acessos','user_id,ativo','user_id',idsUsuario);
  const coAcessos = await lerIdentidades('family_acessos','user_id,ativo','user_id',idsUsuario);
  const contasEncontradas = new Set(contas.map(r=>r.id));
  const internosConfirmados = contasInternasConfirmadas(contas,acessos,coAcessos);
  const saidas = messages.filter(r=>r.direcao==='outbound');
  const metricas = (rows,fields) => Object.fromEntries(fields.map(f=>[f,resumo(rows.map(r=>r[f]))]));
  const porSaidaSha = Object.fromEntries([...new Set(turns.map(t=>`${t.sha ?? 'ausente'}/${t.saida ?? 'ausente'}`))].map(k=>{
    const rows=turns.filter(t=>`${t.sha ?? 'ausente'}/${t.saida ?? 'ausente'}`===k);
    return [k,metricas(rows,['primeira','antes','total','modelo','contexto','envio','debounce'])];
  }));
  const porCaminho = Object.fromEntries([...new Set(sends.map(s=>s.caminho ?? 'ausente'))].map(k=>{
    const rows=sends.filter(s=>(s.caminho ?? 'ausente')===k);
    return [k,{n:rows.length,status:grupos(rows,r=>r.status),core:grupos(rows,r=>r.core),
      comBpInjetada:rows.filter(r=>Number(r.bpInjetadas)>0).length,
      bpCronometroQuandoInjetada:resumo(rows.filter(r=>Number(r.bpInjetadas)>0).map(r=>r.bp)),
      medidas:metricas(rows,['contexto','modelo','bp','total','bpRecuperadas','bpInjetadas'])}];
  }));
  const porTemplate = agruparTemplates(sends);
  return {coletadoEm:new Date().toISOString(),janela:{inicioInclusive:inicio,fimExclusive:fim,fusoApresentacao:'America/Sao_Paulo'},
    metodo:{percentis:'nearest rank',somenteLeitura:true,conteudoDeConversasConsultado:false,
      populacao:'Registros operacionais; apenas acesso interno ativo confirmado é separado. Demais QA e famílias indistintos; não usar como satisfação ou número de famílias reais.',
      limitacoes:['Snapshot de leituras sequenciais, sem transação única; contagens conferidas por consulta.',
        'Ausência de rastro não comprova ausência de falha ou chamada.',
        'Aceitação pelo provedor não é entrega/visualização no aparelho.',
        'Totais de tabelas diferentes não formam relação 1:1; não calcular taxa de cobertura cruzada.',
        'Vínculo por turno exige a mesma chave explícita; chaves ausentes ou fora da janela não são reconstruídas por horário/família.',
        'ID do provedor pode ligar log a mensagem persistida; não liga a um rastro de turno nem prova entrega ao aparelho.',
        'Meta de envio sem SHA não é atribuída automaticamente ao SHA do health.',
        'Classificação interna usa acesso admin ou co-acesso ativo no instante da coleta, não o estado histórico na data de cada linha.',
        'Mensagens Web e artefatos são linhas criadas na janela, sem prova de link aberto, visualização ou qualidade; status de artefato é o estado atual.',
        'No SHA analisado msBp cronometra ctxP.then(recuperar): inclui espera pelo contexto, não é consulta pura.',
        'msBp zero pode representar ramo não consultado; não é prova de busca instantânea.',
        'Bolhas são unidades registradas em metadata de cada outbound, não entrega completa correlacionada por turno.',
        'Sem leitura de texto não há classificação de satisfação espontânea. Feedback beta/suporte não substitui utilidade por entrega.']},
    populacao:{criterio:'interno ativo confirmado por family_accounts.user_id e controle_acessos.ativo ou family_acessos.ativo no instante da coleta; demais QA/famílias indistintos',
      universoContasComRegistro:idsFamilia.length,contasEncontradas:contasEncontradas.size,
      internosConfirmados:internosConfirmados.size,
      turnos:classificarPopulacao(turns,contasEncontradas,internosConfirmados),
      envios:classificarPopulacao(sends,contasEncontradas,internosConfirmados),
      mensagensOutbound:classificarPopulacao(saidas,contasEncontradas,internosConfirmados),
      mensagensWeb:classificarPopulacao(web,contasEncontradas,internosConfirmados),
      rotinas:classificarPopulacao(rotinas,contasEncontradas,internosConfirmados),
      historias:classificarPopulacao(historias,contasEncontradas,internosConfirmados)},
    turnos:{n:turns.length,porTipo:grupos(turns,r=>r.tipo),porSaidaSha},envios:{n:sends.length,porCaminho,porTemplate},
    vinculoExplicito:{rastroParaEnvio:coberturaVinculo(turns,sends),rastroParaMensagem:coberturaVinculo(turns,saidas),
      logParaMensagemPorProvider:coberturaProvider(sends,saidas),
      historiaTurnoParaMensagemPorEvento:coberturaHistoriaTurno(turns,historiasAceitas,saidas)},
    mensagens:{n:messages.length,porDirecaoCategoria:grupos(messages,r=>`${r.direcao}/${r.category ?? 'ausente'}`),porMidia:grupos(messages,r=>r.midia_tipo),bolhasRegistradasPorOutbound:resumo(messages.filter(r=>r.direcao==='outbound').map(r=>r.bolhas))},
    web:{mensagensCriadas:web.length,porPapel:grupos(web,r=>r.papel),porOutputType:grupos(web,r=>r.output_type)},
    artefatos:{rotinasCriadas:rotinas.length,rotinasPorEstadoAtual:grupos(rotinas,r=>r.cards_status),
      historiasCriadas:historias.length,historiasPorEstadoAtual:grupos(historias,r=>r.status)},
    chamadas:{n:calls.length,porFeature:grupos(calls,r=>r.feature),tokensEntrada:resumo(calls.map(r=>r.input_tokens)),tokensSaida:resumo(calls.map(r=>r.output_tokens))},
    eventosAlerta:{n:errors.length,porKind:grupos(errors,r=>`${r.severity}/${r.kind}`)},
    conhecimento:{n:knowledge.length,porCanal:grupos(knowledge,r=>r.canal),medidas:metricas(knowledge,['recuperados','enviados'])},
    feedback:{beta:beta.length,suporte:feedbacks.length,porTipo:grupos(feedbacks,r=>r.tipo),satisfacaoPorEntrega:null},consultas};
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { console.log(JSON.stringify(await coletar(process.argv[2],process.argv[3]),null,2)); }
  catch(e) {console.error(e.message); process.exitCode=1;}
}
