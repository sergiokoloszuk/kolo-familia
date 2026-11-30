/** Diagnóstico M1.4: metadados, sem falas/envio/escrita. IDs usados só em memória.
 * Mesma janela do baseline; proximidade temporal não é correlação causal.
 */
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {criarLeitor,grupos} from './baseline-telemetria.mjs';

export function mesmoEscopo(a,b) { return Boolean(a && b && a===b); }
export function tempo(v) {
  if (v===null || v===undefined || v==='' || typeof v==='boolean') return null;
  const n=Number(v); return Number.isFinite(n) && n>=0 ? n : null;
}
export function vizinhos(rows,familia,inicio,fim) {
  return rows.filter(r=>mesmoEscopo(familia,r.family_account_id) &&
    Date.parse(r.created_at)>=inicio && Date.parse(r.created_at)<=fim);
}
export function resumirLacunas(turns,messages,sends,calls) {
  return turns.filter(t=>tempo(t.primeira)===null).map((t,index)=>{
    const inicio=tempo(t.marcos?.inicio), total=tempo(t.ms?.total);
    if(inicio===null || total===null) throw Error('Rastro sem intervalo válido.');
    const fim=inicio+total, familia=t.family_account_id;
    const msg=vizinhos(messages,familia,inicio-5000,fim+120000);
    const send=vizinhos(sends,familia,inicio-5000,fim+120000);
    const call=vizinhos(calls,familia,inicio-5000,fim+120000);
    const outros=turns.filter(r=>r.id!==t.id && mesmoEscopo(familia,r.family_account_id) &&
      tempo(r.marcos?.inicio)!==null && Number(r.marcos.inicio)>=inicio-5000 && Number(r.marcos.inicio)<=fim+120000);
    return {caso:index+1,saida:t.saida,sha:t.sha,tipo:t.tipo,inicioUtc:new Date(inicio).toISOString(),totalMs:total,
      etapaMs:t.ms,detalhesMs:t.detalhes,
      marcosRelativosMs:Object.fromEntries(Object.entries(t.marcos ?? {}).filter(([,v])=>tempo(v)!==null).map(([k,v])=>[k,Number(v)-inicio])),
      mensagensProximas:msg.map(r=>({direcao:r.direcao,tipo:r.tipo,criadaAposInicioMs:Date.parse(r.created_at)-inicio,
        claimAposInicioMs:r.processada_em ? Date.parse(r.processada_em)-inicio : null,
        aceitaAposInicioMs:r.aceito_em ? Date.parse(r.aceito_em)-inicio : null})),
      enviosProximos:send.map(r=>({status:r.status,caminho:r.caminho,tipo:r.template_key,criadoAposInicioMs:Date.parse(r.created_at)-inicio})),
      chamadasProximas:grupos(call,r=>r.feature),
      outrosRastrosProximos:outros.map(r=>({saida:r.saida,inicioRelativoMs:Number(r.marcos.inicio)-inicio,
        primeiraAceitacaoMs:tempo(r.primeira),totalMs:tempo(r.ms?.total)})),
      limite:'Mesma família e janela -5s/+120s do processo; candidatos temporais, sem vínculo causal comprovado.'};
  });
}
export async function coletarLacunas(inicio,fim) {
  const {ler,consultas}=criarLeitor(inicio,fim);
  const turns=await ler('eventos_app','id,created_at,family_account_id,sha:payload->>sha,saida:payload->>saida,tipo:payload->>tipo_mensagem,primeira:payload->>ms_ate_primeira_resposta,marcos:payload->marcos,ms:payload->ms,detalhes:payload->detalhes',q=>q.eq('kind','turno_externo'));
  const families=[...new Set(turns.filter(t=>tempo(t.primeira)===null).map(t=>t.family_account_id).filter(Boolean))];
  const filtro=q=>q.in('family_account_id',families);
  const messages=families.length ? await ler('ayla_messages','id,created_at,family_account_id,direcao,tipo,processada_em,aceito_em:metadata->entrega->>aceito_em',filtro):[];
  const sends=families.length ? await ler('ayla_send_log','id,created_at,family_account_id,status,template_key,caminho:payload->meta->>ayla_path',filtro):[];
  const calls=families.length ? await ler('api_calls','id,created_at,family_account_id,feature',filtro):[];
  return {coletadoEm:new Date().toISOString(),janela:{inicioInclusive:inicio,fimExclusive:fim},
    metodo:{somenteLeitura:true,conteudoDeConversasConsultado:false,idsFamiliasNaSaida:false,
      relacao:'Proximidade temporal com escopo por família, não junção por turno.',
      limiteJanela:'Vizinhos são truncados à janela original; não provam ausência de resposta posterior.'},
    rastrosLidos:turns.length,semPrimeira:resumirLacunas(turns,messages,sends,calls),consultas};
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  try { console.log(JSON.stringify(await coletarLacunas(process.argv[2],process.argv[3]),null,2)); }
  catch(e) { console.error(e.message);process.exitCode=1; }
}
