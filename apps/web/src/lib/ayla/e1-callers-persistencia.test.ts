import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {montarMundo,inboundDe,passouPeloExperimental,type Mundo} from '@/lib/ayla/__harness/cenario';
import {clienteFalso,type Registro} from '@/lib/ayla/__harness/modelo';
import {processInbound} from '@/lib/ayla/orchestrator';
const fixture={mundo:null as Mundo|null,alvo:null as string|null};
const registros:Registro[]=[];
vi.mock('@/lib/ayla/whatsappSender',()=>({enviarTexto:async(p:{phoneE164:string;texto:string})=>{fixture.mundo?.enviadas.push({para:p.phoneE164,texto:p.texto});return{ok:true,messageId:'saida-ficticia'};},enviarImagem:async()=>{throw Error('imagem proibida');},enviarDocumento:async()=>{throw Error('documento proibido');},enviarListaBotoes:async()=>{throw Error('botões proibidos');}}));
vi.mock('@/lib/conducao/decisao-do-turno',()=>({decidirTurno:async()=>({intencao:'outro',tema:'rotina',aceite:null,skills:['comunicacao'],pedidoExplicito:false,continuacao:true,naturezaEmocional:null,pediuParaContar:false,necessidadeConhecimento:'boas_praticas',temaConhecimento:null,origem:'modelo',skillsAvaliadas:true})}));
vi.mock('@/lib/ia/provider',()=>({MODELO_CONVERSA:{openai:'falso',anthropic:'falso'},providerConversacionalParaFamilia:()=> 'openai',gerarConversacional:async()=>({texto:JSON.stringify({fala:'Podemos continuar conversando sobre a rotina sem acrescentar tarefas.',campo_investigado:null}),provider:'openai',model:'falso',tokensIn:0,tokensOut:0,cacheRead:0,ms:0})}));
vi.mock('@/lib/conhecimento/recuperar',()=>({recuperarBoasPraticas:async()=>[],blocoBoasPraticas:()=>''}));
vi.mock('@/lib/ayla/documentos',()=>({resolverDocumento:async()=>({conteudo:'[Core sintético de fluxo]',origem:'admin',versao:1})}));
vi.mock('@/lib/ayla/anthropic',()=>({AYLA_MODEL:'falso',AYLA_MODEL_FALLBACK:'falso',getAylaAnthropicClient:()=>clienteFalso({alvo:fixture.alvo},registros)}));
vi.mock('@/lib/ai/prompts',()=>({getSystemPrompt:async(_k:string,fallback:string)=>fallback}));
vi.mock('@/lib/billing/logar',()=>({logarUsoApi:async()=>{}}));
vi.mock('@/lib/log',()=>({logEvent:async()=>{},logServerError:async()=>{}}));
beforeEach(()=>{vi.useFakeTimers();vi.setSystemTime(new Date('2026-11-27T13:00:00.000Z'));vi.stubEnv('AYLA_EXPERIMENTAL_TODAS','true');vi.stubGlobal('fetch',vi.fn(async()=>{throw Error('rede proibida');}));vi.spyOn(console,'log').mockImplementation(()=>{});vi.spyOn(console,'warn').mockImplementation(()=>{});vi.spyOn(console,'error').mockImplementation(()=>{});registros.length=0;});
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();vi.unstubAllEnvs();vi.useRealTimers();});
it('processInbound real grava e recupera disponibilidade em metadata por três turnos e retomada',async()=>{
  const m=montarMundo({nomeMae:'Responsável fictícia',criancas:[{nome:'Alfa',nascimento:'2019-01-01'}]});
  m.db.semear('ayla_preferences',[{family_account_id:m.familyId,consentimento_em:'2026-01-01T00:00:00.000Z',desativada:false,pausada_ate:null}]);
  fixture.mundo=m;fixture.alvo=m.membros.Alfa;
  for(const texto of ['Ainda parece difícil','Não tenho energia','Perco a paciência','Ela sentou perto de mim']){
    const p=processInbound(m.db.cliente(),inboundDe(m,texto,new Date()));await vi.runAllTimersAsync();await p;
    expect(passouPeloExperimental(m),'não aceitar queda silenciosa para Legacy').toBe(true);
    const saida=m.db.linhas('ayla_messages').filter(x=>x.direcao==='outbound').at(-1);
    expect(saida?.family_account_id).toBe(m.familyId);expect(saida?.membro_atipico_id).toBe(m.membros.Alfa);
    const meta=saida?.metadata as {disponibilidade_adulto?:{status:string;origem:string;fraseOrigem:string}}|null;
    expect(meta?.disponibilidade_adulto?.status).toBe('reduzida');expect(meta?.disponibilidade_adulto?.origem).toBe('familia');
    expect(meta?.disponibilidade_adulto?.fraseOrigem).toBe(texto==='Ela sentou perto de mim'?'Perco a paciência':texto);
  }
  expect(m.enviadas).toHaveLength(4);
});
