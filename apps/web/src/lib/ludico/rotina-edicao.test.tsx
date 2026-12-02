import {beforeEach,describe,expect,it,vi} from 'vitest';
import {BancoMemoria} from '@/lib/ayla/__harness/banco-memoria';
const h=vi.hoisted(()=>({db:null as unknown as BancoMemoria,falha:false,corrida:false}));
const f='00000000-0000-4000-8000-000000000501',r='00000000-0000-4000-8000-000000000502',t='00000000-0000-4000-8000-000000000503';
vi.mock('next/cache',()=>({revalidatePath:vi.fn()}));vi.mock('next/server',()=>({after:vi.fn()}));
vi.mock('@/lib/auth/require-active-write',()=>({requireActiveWrite:async()=>{}}));
vi.mock('@/lib/auth/current-family',()=>({resolveFamily:async()=>({data:{id:'00000000-0000-4000-8000-000000000501'}})}));
vi.mock('@/lib/supabase/server',()=>({createServiceRoleClient:()=>h.db.cliente(),createClient:async()=>({auth:{getUser:async()=>({data:{user:{id:'qa-user'}}})},from:(table:string)=>{
 const q=h.db.from(table);if(table==='rotina_tarefas'){
  const update=q.update.bind(q);q.update=(p:Record<string,unknown>)=>{
   if(h.corrida)h.db.tabelas.set(table,[]);
   const chain=update(p);if(h.falha)Object.assign(chain,{then:(ok:(v:unknown)=>unknown)=>Promise.resolve({data:null,error:{message:'QA falha controlada'}}).then(ok)});return chain;
  };
 }return q;
}})}));
const {editarTarefa,reordenarTarefas}=await import('@/app/(app)/ludico/rotinas/actions');
beforeEach(()=>{h.falha=false;h.corrida=false;h.db=new BancoMemoria();h.db.semear('rotinas',[{id:r,family_account_id:f}]);h.db.semear('rotina_tarefas',[{id:t,rotina_id:r,texto:'Tomar café',nome_tematico:'CAFÉ DA MANHÃ',imagem_url:'qa/imagem-existente.jpg',cena:'Cena QA',hora:'08:00'}]);vi.stubGlobal('fetch',vi.fn(()=>{throw Error('REDE_PROIBIDA');}));});
describe('editar etapa e reler cartão salvo',()=>{
 it('texto novo retira título derivado antigo sem apagar imagem/cena/horário',async()=>{expect((await editarTarefa({rotinaId:r,tarefaId:t,texto:'Tomar café QA'})).ok).toBe(true);expect(h.db.tabelas.get('rotina_tarefas')![0]).toMatchObject({texto:'Tomar café QA',nome_tematico:null,imagem_url:'qa/imagem-existente.jpg',cena:'Cena QA',hora:'08:00'});});
 it('mesmo texto com outro ícone preserva título já adequado',async()=>{expect((await editarTarefa({rotinaId:r,tarefaId:t,texto:'Tomar café',icone:'carro'})).ok).toBe(true);expect(h.db.tabelas.get('rotina_tarefas')![0].nome_tematico).toBe('CAFÉ DA MANHÃ');});
 it('outra família não consegue editar a etapa',async()=>{h.db.tabelas.get('rotinas')![0].family_account_id='qa-outra';expect((await editarTarefa({rotinaId:r,tarefaId:t,texto:'Novo'})).ok).toBe(false);expect(h.db.tabelas.get('rotina_tarefas')![0].texto).toBe('Tomar café');});
 it('etapa ausente não produz falso sucesso',async()=>{h.db.tabelas.set('rotina_tarefas',[]);expect((await editarTarefa({rotinaId:r,tarefaId:t,texto:'Novo'})).ok).toBe(false);});
 it('falha devolvida pela escrita é informada',async()=>{h.falha=true;expect((await editarTarefa({rotinaId:r,tarefaId:t,texto:'Novo'})).ok).toBe(false);});
 it('exclusão entre leitura e escrita não produz falso sucesso',async()=>{h.corrida=true;expect((await editarTarefa({rotinaId:r,tarefaId:t,texto:'Novo'})).ok).toBe(false);});
 it('falha devolvida ao reordenar não é apresentada como sucesso',async()=>{h.falha=true;const resultado=await reordenarTarefas({rotinaId:r,ordemIds:[t]});expect(resultado.ok).toBe(false);if(!resultado.ok)expect(resultado.error).toContain('Não consegui salvar a nova ordem');});
});
