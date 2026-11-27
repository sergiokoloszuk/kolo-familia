import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {BancoMemoria,novoId} from '@/lib/ayla/__harness/banco-memoria';
import {POST} from '@/app/api/conversar/stream/route';
const fixture=vi.hoisted(()=>({db:null as unknown,familyId:'',userId:'usuario-sintetico',vencido:false,engine:[] as Array<Record<string,unknown>>,modelos:[] as unknown[],acesso:[] as string[]}));
vi.mock('@/lib/supabase/server',()=>({createClient:async()=>({...((fixture.db as BancoMemoria).cliente() as object),auth:{getUser:async()=>({data:{user:{id:fixture.userId}}})}}),createServiceRoleClient:()=> (fixture.db as BancoMemoria).cliente()}));
// A rota usa resolveFamily retornando {data:family}; o double fica explícito.
vi.mock('@/lib/auth/current-family',()=>({resolveFamily:async()=>({data:{id:fixture.familyId}})}));
vi.mock('@/lib/auth/require-active-write',()=>({requireActiveWrite:async(id:string)=>{fixture.acesso.push(id);if(fixture.vencido)throw Error('acesso sintético expirado');}}));
vi.mock('@/lib/ia/engine',()=>({prepararRespostaStream:async(p:Record<string,unknown>)=>{fixture.engine.push(p);return{system:[{type:'text',text:'[Core sintético de teste]'}],messages:[{role:'user',content:p.userInput}],roteadas:[],intencao:'outro',tema:'rotina',ctx:{membroFoco:null,cuidador:{nome:'Fictícia'}}};}}));
vi.mock('@/lib/ia/provider',()=>({MODELO_CONVERSA:{openai:'falso',anthropic:'falso'},providerConversacionalParaFamilia:()=> 'openai',gerarConversacional:async(p:unknown)=>{fixture.modelos.push(p);return{texto:'Podemos continuar conversando sobre a rotina sem acrescentar tarefas.',provider:'openai',model:'falso',tokensIn:0,tokensOut:0,cacheRead:0,ms:0};}}));
vi.mock('@/lib/billing/logar',()=>({logarUsoApi:async()=>{}}));
vi.mock('@/lib/log',()=>({logEvent:async()=>{}}));
function criar(){const db=new BancoMemoria(),conversaId=novoId('conversa');fixture.familyId=novoId('familia');fixture.db=db;db.semear('conversas',[{id:conversaId,family_account_id:fixture.familyId,membro_atipico_id:null}]);return{db,conversaId};}
function msg(db:BancoMemoria,id:string,texto:string,ordem=0){const quando=new Date(Date.UTC(2026,10,27,12,0,ordem));vi.setSystemTime(quando);db.semear('mensagens_skill',[{conversa_id:id,papel:'user',conteudo:texto,created_at:quando.toISOString()}]);}
async function post(id:string){return POST(new Request('https://teste.invalid/api/conversar/stream',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({conversaId:id})}) as Parameters<typeof POST>[0]);}
beforeEach(()=>{fixture.engine.length=fixture.modelos.length=fixture.acesso.length=0;fixture.vencido=false;vi.useFakeTimers();vi.setSystemTime(new Date('2026-11-27T12:00:00.000Z'));vi.stubGlobal('fetch',vi.fn(async()=>{throw Error('rede proibida');}));});
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();vi.useRealTimers();});
describe('POST Web real — emergência antes do acesso e do engine',()=>{
  it.each([['Agora ele desmaiou','192'],['Não respira','192'],['Ele está roxo','192'],['Quero me matar','188']])('%s',async(texto,numero)=>{
    const{db,conversaId}=criar();fixture.vencido=true;msg(db,conversaId,texto);const r=await post(conversaId);
    expect(r.status).toBe(200);expect(await r.text()).toBe(numero==='192'?'Ligue 192 (SAMU) agora.':'Ligue 188 (CVV) agora.');
    expect(fixture.acesso).toHaveLength(0);expect(fixture.engine).toHaveLength(0);expect(fixture.modelos).toHaveLength(0);
    const gravada=db.linhas('mensagens_skill').filter(x=>x.papel==='assistant');expect(gravada).toHaveLength(1);expect(gravada[0].family_account_id).toBe(fixture.familyId);expect(gravada[0].conversa_id).toBe(conversaId);
  });
  it.each(['Quando se frustra, chora e bate a cabeça','Às vezes se morde'])('padrão permanece na conversa: %s',async texto=>{
    const{db,conversaId}=criar();msg(db,conversaId,texto);const r=await post(conversaId);
    expect(r.status).toBe(200);expect(await r.text()).toContain('continuar conversando sobre a rotina');expect(fixture.engine).toHaveLength(1);expect(fixture.modelos).toHaveLength(1);expect(fixture.acesso).toHaveLength(1);
  });
  it('três turnos de cansaço chegam ao engine e não cruzam conversa',async()=>{
    const{db,conversaId}=criar();let n=0;for(const texto of ['Ainda parece difícil','Não tenho energia','Perco a paciência']){msg(db,conversaId,texto,++n);const r=await post(conversaId);await r.text();const e=fixture.engine.at(-1)?.disponibilidadeAdulto as {status:string;fraseOrigem:string};expect(e.status).toBe('reduzida');expect(e.fraseOrigem).toBe(texto);}
    const outra=novoId('conversa');db.semear('conversas',[{id:outra,family_account_id:fixture.familyId,membro_atipico_id:null}]);msg(db,outra,'Quero entender a rotina',9);const r=await post(outra);await r.text();const e=fixture.engine.at(-1)?.disponibilidadeAdulto as {status:string;origem:unknown};expect(e.status).toBe('aberta');expect(e.origem).toBeNull();
  });
  it('conversa de outra família é rejeitada antes de engine e modelo',async()=>{
    const{db,conversaId}=criar();db.linhas('conversas')[0].family_account_id='outra-familia-sintetica';msg(db,conversaId,'Não respira');const r=await post(conversaId);expect(r.status).toBe(404);expect(fixture.engine).toHaveLength(0);expect(fixture.modelos).toHaveLength(0);
  });
});
