// Prova OFFLINE de contexto. Não gera nem avalia fala de modelo real.
// Executar da raiz: node --experimental-transform-types scripts/bancada/repertorio/pend209-continuidade-local.mjs
import { registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const web = resolve('apps/web/src');
globalThis.__capturas = [];
globalThis.fetch = async () => { throw Error('REDE BLOQUEADA: bancada offline'); };
const virtual = (source) => ({url: 'data:text/javascript,' + encodeURIComponent(source), shortCircuit: true});
registerHooks({resolve(s,c,n) {
  if(s === '@/lib/ia/provider') return virtual(`export const MODELO_CONVERSA={openai:'DUPLO-OFFLINE',anthropic:'DUPLO-OFFLINE'}; export async function gerarConversacional(p){globalThis.__capturas.push(p);return {texto:JSON.stringify({fala:'[Resposta fixa de instrumentação; não é evidência comportamental.]',campo_investigado:null}),provider:'openai',model:'DUPLO-OFFLINE',tokensIn:0,tokensOut:0,ms:0};}`);
  if(s === '@/lib/log') return virtual('export async function logEvent() {}');
  if(s === '@/lib/billing/logar') return virtual('export async function logarUsoApi() {}');
  if(['next/headers','next/cache','server-only'].includes(s)) return virtual('export const cookies=()=>{throw Error("sem request")}; export const headers=cookies; export const revalidatePath=()=>{}; export const revalidateTag=()=>{};');
  if(s.startsWith('@/')) return n(pathToFileURL(resolve(web,s.slice(2)+'.ts')).href,c);
  if(s.startsWith('.')&&!/\.[a-z]+$/.test(s)&&c.parentURL?.includes('/apps/web/src/')) return n(s+'.ts',c);
  return n(s,c);
}});
const mod = p => import(pathToFileURL(resolve(web,p+'.ts')).href);
const {montarMundo} = await mod('lib/ayla/__harness/cenario');
const {responderExperimental} = await mod('lib/ayla/experimental');
const {blocoDeContinuidade} = await mod('lib/conducao/continuidade');
const {apurarEstadoDoTurno} = await mod('lib/conducao/estado-do-turno');
const {blocoBoasPraticas} = await mod('lib/conhecimento/recuperar');
const {AMOSTRA_PEND209_LOCAL:amostra} = await mod('lib/conhecimento/guia-de-teste.fixture');
const {paraWhatsApp} = await mod('lib/ayla/apresentacao');
const {intencaoDoDia} = await mod('lib/trial/jornada');
const casos = [
  {id:'tablet', t1:'Ele só quer ficar no tablet.', acao:'Avise antes de terminar o tablet e mostre a próxima atividade. Observe como ele aceita sair da tela. Depois me conte como foi.', retornos:['Fiz isso e ele desligou bem melhor.','Fiz isso e não mudou nada.']},
  {id:'casa-escola', t1:'Ele sabe fazer em casa, mas na escola não faz.', acao:'Compare uma mesma tarefa em casa e na escola, mantendo a forma de explicar e o material. Observe em que parte ele participa. Depois me conte como foi.', retornos:['A professora fez do mesmo jeito que eu faço em casa e ele conseguiu.','A professora tentou igual e ele continuou sem fazer.']},
  {id:'mediacao', t1:'Ele faz a atividade, mas precisa de muita ajuda.', acao:'Mantenha o apoio necessário. Observe qual parte ele faz e que tipo de ajuda precisa em cada etapa. Depois me conte como foi.', retornos:['Ele conseguiu fazer o começo sozinho, mas depois precisei ajudar.','Precisei ajudar do mesmo jeito do começo ao fim.']},
];
const provas=[];
async function produzir(caso, retorno, extras=[], simulador=false, skills=[]) {
  const mundo=montarMundo({criancas:[{nome:'Leo',nascimento:'2020-01-01',genero:'masculino',extras:{rotina:'Acorda às 6h.'}}]});
  const historico=[{direcao:'inbound',texto:caso.t1},{direcao:'outbound',texto:caso.acao},...extras];
  if(!simulador) mundo.db.semear('ayla_messages',historico.map((x,i)=>({...x,id:'msg-'+i,family_account_id:mundo.familyId,membro_atipico_id:mundo.membros.Leo,created_at:new Date(Date.UTC(2026,8,19,10,i)).toISOString()})));
  const consultas=[];
  const memoria=mundo.db.cliente();
  const cliente={from(t){consultas.push(t);return memoria.from(t);}};
  const antes=globalThis.__capturas.length;
  const inicio=performance.now();
  const r=await responderExperimental(cliente,{familyId:mundo.familyId,mensagem:retorno,origem:'simulador',rascunhoCore:{conteudo:'Core sintético para prova de transporte de contexto, não de comportamento.',versao:1},turnosSimulados:simulador?historico.map(x=>({quem:x.direcao==='inbound'?'mae':'ayla',texto:x.texto})):[],turnoClassificado:{intencao:'conversa',tema:null,aceite:null,skills},nivelSeguranca:1});
  assert(r,'produtor deve concluir com duplo');
  assert.equal(globalThis.__capturas.length-antes,1);
  const p=globalThis.__capturas.at(-1);
  const estado=await apurarEstadoDoTurno(memoria,{familyId:mundo.familyId,membroId:mundo.membros.Leo,membroNome:'Leo',historico});
  return {id:caso.id,retorno,acaoFixture:caso.acao,system:p.system,contextoChars:p.system.length,consultas,msOffline:performance.now()-inicio,metrica:r.metrica,chamadasDuplo:1,estado};
}
for(const c of casos) for(const retorno of c.retornos) {
  const r=await produzir(c,retorno);
  assert(r.system.includes(c.acao),'ação anterior deve chegar inteira');
  assert(r.system.includes(c.t1),'relato anterior deve chegar');
  assert(!r.system.includes('SE MELHORAR:'),'histórico não restaura guia oculto');
  assert.equal(r.estado.estrategiaEmAcompanhamento.conhecido,'nenhum','acompanhamento estruturado consulta plano, não ação de conversa');
  assert.equal(blocoDeContinuidade({ultimaAyla:c.acao,mensagem:retorno}),'','helper curto não trata estes retornos');
  provas.push(r);
}
const fora=await produzir(casos[0],casos[0].retornos[0],Array.from({length:10},(_,i)=>({direcao:i%2?'outbound':'inbound',texto:'Assunto intermediário '+i})));
assert(!fora.system.includes(casos[0].acao),'ação cai fora das últimas 10 mensagens');
provas.push({...fora,id:'limite-10-mensagens'});
const casoPergunta={...casos[0],acao:casos[0].acao+' Ficou mais fácil ou igual?'};
const realMemoria=await produzir(casoPergunta,casos[0].retornos[0]);
assert(realMemoria.system.includes('pergunta_pendente: Ficou mais fácil ou igual?'));
const sim=await produzir(casoPergunta,casos[0].retornos[0],[],true);
assert(sim.system.includes(casoPergunta.acao));
assert(sim.system.includes('pergunta_pendente: nenhum'),'simulados não alimentam estado estruturado atual');
provas.push({...sim,id:'simulador-prosa-sem-estado',comparacaoBancoMemoria:realMemoria.system.match(/pergunta_pendente: .*/)?.[0]});
const comSkill=await produzir(casos[0],casos[0].retornos[1],[],false,['rotina']);
assert(comSkill.consultas.includes('boas_praticas'));
assert(!comSkill.system.includes('SE MELHORAR:'));
provas.push({...comSkill,id:'skill-sem-guia-no-banco'});
const guia=blocoBoasPraticas([{id:amostra.tablet_transicao.bpId,titulo:'Tablet — fixture',versao_conversa:amostra.tablet_transicao.versao_conversa_local,quando_usar:'Transição de tablet',passos_praticos:['Avise antes.'],atividades_praticas:[],erros_comuns:[],crenca_adulto:null,guia_de_teste:amostra.tablet_transicao.guia}]);
assert(guia.includes(amostra.tablet_transicao.guia.interpretar.se_nao_mudar));
assert(!guia.includes('material-pos-v1-ORIGINAL.md'));
const opcoes='Como foi?\n1. Ficou mais fácil\n2. Ficou igual\n3. Ficou mais difícil\n4. Não consegui testar';
assert(blocoDeContinuidade({ultimaAyla:opcoes,mensagem:'2'}).includes('Ficou igual'));
assert(paraWhatsApp('**Ficou igual**').includes('*Ficou igual*'));
const dias=Array.from({length:7},(_,d)=>({dia:d,intencao:intencaoDoDia(d,7-d)}));
assert(!dias.some(d=>d.intencao===3),'trial sete dias comprime intenção exclusiva de retomada');
const out={data:new Date().toISOString(),tipo:'OFFLINE: transporte de contexto; respostas fixas NÃO avaliadas',perfil:'Leo, 6 anos, masculino; rotina conhecida: acorda às 6h',provas,composicaoGuia:guia,opcoesWhatsApp:paraWhatsApp(opcoes),dias,checagensAdicionais:['guia completo e proveniência fora','opção 2 ligada à última pergunta','negrito WhatsApp','compressão Trial']};
writeFileSync('docs/auditorias/pend209-continuidade-local-2026-09-19.json',JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify({provasContexto:provas.length,checagensAdicionais:out.checagensAdicionais.length,providerReal:0,rede:0,status:'PASSOU'}));
