/** Diagnóstico read-only M1.4. Não seleciona texto, telefone, nome ou token.
 * Usa criarLeitor: apenas GET, janela máxima de sete dias e contagem conferida.
 * Saída agregada, sem IDs; `motivo` bruto do trial é classificado em memória.
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { criarLeitor, grupos, resumo } from './baseline-telemetria.mjs';

export function diaSaoPaulo(iso) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date(iso));
}

export function motivoTrialSeguro(motivo, enviada) {
  if (enviada === 'true' || enviada === true) return 'enviada';
  const m = String(motivo ?? '').toLowerCase();
  if (m.includes('fechamento reativo recente')) return 'fechamento_reativo_recente';
  if (m.includes('fora da janela')) return 'fora_da_janela_preferida';
  if (m.includes('já conversamos hoje')) return 'conversa_no_dia';
  if (m.includes('sem consentimento')) return 'sem_consentimento';
  if (m.includes('sem ayla_preferences')) return 'sem_preferencia';
  if (m.includes('desativou a ayla')) return 'desativada';
  if (m.includes('pausa em vigor')) return 'pausada';
  if (m.includes('sem acesso liberado')) return 'sem_acesso';
  if (m.includes('sem criança específica')) return 'sem_crianca_especifica';
  if (m.includes('sem contexto da família')) return 'sem_contexto';
  if (m.includes('limite de 2 proativas')) return 'limite_proativas';
  if (m.includes('janela de 48h após crise')) return 'janela_apos_crise';
  if (m.includes('comercial já saiu hoje')) return 'comercial_no_dia';
  if (m.includes('última mensagem da ayla')) return 'ayla_recente';
  if (m.includes('mais de 10 dias sem resposta')) return 'sem_resposta_prolongada';
  if (m.includes('cadencia') || m.includes('cadência') || m.includes('conversa ativa') ||
      m.includes('iniciativa do dia') || m.includes('trial obrigatório')) return 'cadencia';
  return 'outro_nao_classificado';
}

export function resumoTurnos(rows) {
  const chaves = [...new Set(rows.map(r => `${r.tipo ?? 'ausente'}/${r.saida ?? 'ausente'}`))].sort();
  return Object.fromEntries(chaves.map(chave => {
    const part = rows.filter(r => `${r.tipo ?? 'ausente'}/${r.saida ?? 'ausente'}` === chave);
    return [chave, {
      turnos: part.length,
      primeiraAceitacaoMs: resumo(part.map(r => r.primeira)),
      antesDeProcessarMs: resumo(part.map(r => r.antes)),
      aposPrimeiraAceitacaoMs: resumo(part.map(r => r.apos)),
      processamentoTotalMs: resumo(part.map(r => r.total)),
      debounceDeliberadoMs: resumo(part.map(r => r.debounce)),
      modeloMs: resumo(part.map(r => r.modelo)),
      naoMedidoAtePrimeiraMs: resumo(part.map(r => r.naoMedido)),
    }];
  }));
}

export function repeticoesPorConta(rows) {
  const porConta = grupos(rows.filter(r => r.family_account_id), r => r.family_account_id);
  return { eventos: rows.length, contasDistintas: Object.keys(porConta).length,
    distribuicaoDeRepeticoes: grupos(Object.values(porConta), n => String(n)) };
}

export async function coletarFalhasLatencia(inicio, fim) {
  const { ler, consultas } = criarLeitor(inicio, fim);
  const turnos = await ler('eventos_app',
    'created_at,sha:payload->>sha,saida:payload->>saida,tipo:payload->>tipo_mensagem,primeira:payload->>ms_ate_primeira_resposta,antes:payload->>ms_ate_processar,apos:payload->>ms_apos_primeira_resposta,total:payload->ms->>total,debounce:payload->ms->>debounce_deliberado,modelo:payload->detalhes->>resposta_modelo,naoMedido:payload->detalhes->>nao_medido_ate_primeira_resposta',
    q => q.eq('kind', 'turno_externo'));
  const trial = await ler('eventos_app',
    'created_at,family_account_id,tipo:payload->>tipo,enviada:payload->>enviada,motivo:payload->>motivo,erro:payload->>erro',
    q => q.eq('kind', 'trial_fechamento_tentativa'));
  const artefatos = await ler('eventos_app', 'created_at,family_account_id',
    q => q.eq('kind', 'artefato_faltou_dado'));
  return {
    coletadoEm: new Date().toISOString(),
    janela: { inicioInclusive: inicio, fimExclusive: fim, fuso: 'America/Sao_Paulo' },
    metodo: { somenteLeitura: true, textosConsultados: false, idsNaSaida: false,
      limites: [
        'Primeira aceitação pelo provedor não prova entrega ou leitura no aparelho.',
        'Rastro sem primeira aceitação não é, por si, turno sem resposta: pode haver concorrência, saída estruturada ou falha do rastro.',
        'Severidade error em trial_fechamento_tentativa significa não enviada; a causa precisa ser classificada antes de chamar incidente.',
        'Eventos repetidos de artefato_faltou_dado não são número de famílias ou rotinas distintas.',
        'Rastro e envio ainda não têm chave de turno comum; não fazer pareamento temporal como prova causal.',
      ] },
    turnos: { n: turnos.length, porSha: grupos(turnos, r => r.sha),
      porDiaSaoPaulo: grupos(turnos, r => diaSaoPaulo(r.created_at)),
      porTipoESaida: resumoTurnos(turnos) },
    trial: { eventos: trial.length,
      porTipoEMotivo: grupos(trial, r => `${r.tipo ?? 'ausente'}/${motivoTrialSeguro(r.motivo, r.enviada)}`),
      comErroTecnicoPreenchido: trial.filter(r => r.erro != null && String(r.erro).trim()).length,
      repeticoesPorConta: repeticoesPorConta(trial) },
    rotinaPendente: repeticoesPorConta(artefatos),
    consultas,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { console.log(JSON.stringify(await coletarFalhasLatencia(process.argv[2], process.argv[3]), null, 2)); }
  catch (e) { console.error(e.message); process.exitCode = 1; }
}
