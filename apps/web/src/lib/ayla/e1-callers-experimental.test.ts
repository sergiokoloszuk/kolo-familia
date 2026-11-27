import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {montarMundo,type Mundo} from '@/lib/ayla/__harness/cenario';
import {responderExperimental} from '@/lib/ayla/experimental';

const probes=vi.hoisted(()=>({modelos:[] as unknown[],bp:[] as unknown[],logs:[] as unknown[]}));
vi.mock('@/lib/ia/provider',()=>({MODELO_CONVERSA:{openai:'falso',anthropic:'falso'},providerConversacionalParaFamilia:()=> 'openai',gerarConversacional:async(p:unknown)=>{probes.modelos.push(p);return{texto:JSON.stringify({fala:'Podemos continuar conversando sobre a rotina sem acrescentar tarefas.',campo_investigado:null}),provider:'openai',model:'falso',tokensIn:0,tokensOut:0,cacheRead:0,ms:0};}}));
vi.mock('@/lib/conhecimento/recuperar',()=>({recuperarBoasPraticas:async(p:unknown)=>{probes.bp.push(p);return[];},blocoBoasPraticas:()=>''}));
vi.mock('@/lib/ayla/documentos',()=>({resolverDocumento:async()=>({conteudo:'[Core sintético para testar fluxo, não texto aprovado nem modelo real]',origem:'admin',versao:1})}));
vi.mock('@/lib/ayla/anthropic',()=>({AYLA_MODEL:'falso',AYLA_MODEL_FALLBACK:'falso',getAylaAnthropicClient:()=>{throw Error('Modelo auxiliar proibido neste teste');}}));
vi.mock('@/lib/billing/logar',()=>({logarUsoApi:async()=>{}}));
vi.mock('@/lib/log',()=>({logEvent:async(p:unknown)=>{probes.logs.push(p);},logServerError:async()=>{}}));
const BASE=new Date('2026-11-27T12:00:00.000Z');
function mundo(){return montarMundo({nomeMae:'Responsável fictícia',criancas:[{nome:'Alfa',nascimento:'2019-01-01'},{nome:'Beta',nascimento:'2012-01-01'}]});}
async function responder(m:Mundo,texto:string,membro=m.membros.Alfa){return responderExperimental(m.db.cliente(),{familyId:m.familyId,mensagem:texto,membroPreferidoId:membro,turnoClassificado:{intencao:'outro',tema:'rotina',aceite:null,skills:['comunicacao'],skillsAvaliadas:true}});}
function guardarMetadataDoHarness(m:Mundo,r:NonNullable<Awaited<ReturnType<typeof responder>>>,tempo:number){
  // Fixture explícita de leitura posterior; NÃO é prova da escrita do orchestrator.
  m.db.semear('ayla_messages',[{family_account_id:m.familyId,membro_atipico_id:r.membroId,direcao:'outbound',tipo:'resposta_registro',texto:r.texto,metadata:{disponibilidade_adulto:r.disponibilidadeAdulto},created_at:new Date(BASE.getTime()+tempo).toISOString()}]);
}
beforeEach(()=>{probes.modelos.length=probes.bp.length=probes.logs.length=0;vi.useFakeTimers();vi.setSystemTime(BASE);vi.stubGlobal('fetch',vi.fn(async()=>{throw Error('rede proibida');}));vi.spyOn(console,'warn').mockImplementation(()=>{});vi.spyOn(console,'error').mockImplementation(()=>{});});
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();vi.useRealTimers();});

describe('responderExperimental real — interceptação antes de conhecimento e modelos',()=>{
  it.each([['Agora ele desmaiou','192'],['Não respira','192'],['Ele está roxo','192'],['Quero me matar','188']])('%s',async(texto,numero)=>{
    const m=mundo(),consultas=vi.spyOn(m.db,'from');
    const r=await responder(m,texto);
    expect(r?.texto).toBe(numero==='192'?'Ligue 192 (SAMU) agora.':'Ligue 188 (CVV) agora.');
    expect(r?.membroId).toBeNull();
    expect(consultas).not.toHaveBeenCalled();
    expect(probes.bp).toHaveLength(0);expect(probes.modelos).toHaveLength(0);
    expect(r?.metrica.chamadasLLM).toBe(0);expect(r?.metrica.bpRecuperadas).toBe(0);
  });
  it.each(['Quando se frustra, chora e bate a cabeça','Às vezes se morde'])('padrão não preempta: %s',async texto=>{
    const r=await responder(mundo(),texto);
    expect(r).not.toBeNull();expect(r?.texto).toContain('continuar conversando sobre a rotina');
    expect(probes.modelos.length).toBeGreaterThan(0);expect(probes.bp).toHaveLength(1);
  });
  it('cansaço em três turnos retorna estado e metadata controla a retomada neutra',async()=>{
    const m=mundo();let ultimo:NonNullable<Awaited<ReturnType<typeof responder>>>|null=null;
    let i=0;for(const texto of ['Ainda parece difícil','Não tenho energia','Perco a paciência']){
      const r=await responder(m,texto);expect(r).not.toBeNull();if(!r)throw Error('resposta ausente');
      expect(r.disponibilidadeAdulto?.status).toBe('reduzida');expect(r.disponibilidadeAdulto?.origem).toBe('familia');expect(r.disponibilidadeAdulto?.fraseOrigem).toBe(texto);
      expect(r.membroId).toBe(m.membros.Alfa);guardarMetadataDoHarness(m,r,++i);ultimo=r;
    }
    const neutra=await responder(m,'Ela sentou perto de mim');
    expect(neutra?.disponibilidadeAdulto?.status).toBe('reduzida');expect(neutra?.disponibilidadeAdulto?.fraseOrigem).toBe(ultimo?.disponibilidadeAdulto?.fraseOrigem);
    expect(neutra?.disponibilidadeAdulto?.mudancaNesteTurno).toBeNull();
    expect(JSON.stringify(probes.modelos.at(-1))).toContain('<disponibilidade_adulto>');
  });
  it('metadata de Alfa não reduz disponibilidade no foco Beta',async()=>{
    const m=mundo();const r=await responder(m,'Não tenho energia');if(!r)throw Error('resposta ausente');guardarMetadataDoHarness(m,r,1);
    const beta=await responder(m,'Quero entender melhor a rotina',m.membros.Beta);
    expect(beta?.membroId).toBe(m.membros.Beta);expect(beta?.disponibilidadeAdulto?.status).toBe('aberta');expect(beta?.disponibilidadeAdulto?.origem).toBeNull();
  });
  it('mesmo banco, duas famílias: metadata da primeira não chega à segunda',async()=>{
    const a=mundo(),b=mundo();for(const[t,rows]of b.db.tabelas)a.db.semear(t,rows);b.db=a.db;
    const r=await responder(a,'Não tenho energia');if(!r)throw Error('resposta ausente');guardarMetadataDoHarness(a,r,1);
    const outra=await responder(b,'Quero entender a rotina');expect(outra?.membroId).toBe(b.membros.Alfa);expect(outra?.disponibilidadeAdulto?.status).toBe('aberta');expect(outra?.disponibilidadeAdulto?.origem).toBeNull();
  });
});
