import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BancoMemoria } from '@/lib/ayla/__harness/banco-memoria';
import { gerarEConfirmarCardsRotina, marcarGeracaoCardsComoErro, reservarGeracaoCardsRotina, statusSeguroDosCards } from '@/lib/ludico/rotina-cards';
import type { SupabaseClient } from '@supabase/supabase-js';

// Contrato novo proposto/autorizado: preservar os sucessos parciais. Não altera
// o oráculo antigo escondido: código e resultado antigos estão nos snapshots.
// Todos os dados são fictícios, sem rede, modelo, Storage ou PostgreSQL real.
type Callbacks = {aoMascotePronto?:(url:string)=>Promise<void>;aoCardPronto?:(indice:number,url:string)=>Promise<void>;arteExistente?:Array<string|null>;referenciaUrl?:string;cards:Array<{cena:string}>};
const family='00000000-0000-4000-8000-000000000201',membro='00000000-0000-4000-8000-000000000202',rotina='00000000-0000-4000-8000-000000000203';
const a='00000000-0000-4000-8000-000000000204',b='00000000-0000-4000-8000-000000000205';
const versao='2026-11-28T15:00:00.000Z';
const img1=family+'/cena/qa-card-1.jpeg',img2=family+'/cena/qa-card-2.jpeg',mascote=family+'/cena/qa-mascote.jpeg';

/** Simula o gatilho Postgres de updated_at na mesma escrita condicional. */
class BancoCards {
 private base=new BancoMemoria();private ticks=0;
 falhaConclusao=false;falhaReleitura=false;private leiturasTarefas=0;
 get tabelas(){return this.base.tabelas;}get escritas(){return this.base.escritas;}
 get falhamAoEscrever(){return this.base.falhamAoEscrever;}
 semear(tabela:string,linhas:Parameters<BancoMemoria['semear']>[1]){this.base.semear(tabela,linhas);return this;}
 linhas(tabela:string){return this.base.linhas(tabela);}
 /** Duplo do CONTRATO RPC, não executa SQL/locks/RLS reais. */
 async rpc(nome:string,p:Record<string,unknown>){
  if(nome!=='persistir_cartao_rotina_v1')return{data:null,error:{message:'RPC desconhecida no duplo'}};
  const r=this.linhas('rotinas').find(r=>r.id===p.p_rotina_id&&r.family_account_id===p.p_family_account_id);
  const saida=(estado:string)=>({data:{estado,gravou:false},error:null});
  if(!r||r.membro_atipico_id!==p.p_membro_atipico_id||r.tema!==p.p_tema)return saida('alvo_invalido');
  if(r.cards_status!=='gerando'||r.updated_at!==p.p_versao_geracao)return saida('geracao_obsoleta');
  if(r.membro_atipico_id&&!this.linhas('membros_atipicos').some(m=>m.id===r.membro_atipico_id&&m.family_account_id===p.p_family_account_id))return saida('alvo_invalido');
  if(p.p_operacao==='finalizar'){
   if(this.falhaConclusao)return{data:null,error:{message:'Conclusão recusada (fixture)'}};
   const lista=this.linhas('rotina_tarefas').filter(t=>t.rotina_id===r.id);
   const esperado=p.p_tarefas_esperadas as Array<Record<string,unknown>>;
   const campos=['id','texto','cena','nome_tematico','imagem_url'];
   if(!esperado||lista.length!==esperado.length||lista.some(t=>!t.imagem_url||!esperado.some(e=>campos.every(c=>e[c]===t[c]))))return saida('tarefas_divergentes');
   Object.assign(r,{cards_status:'pronto',updated_at:new Date(Date.parse(versao)+ ++this.ticks).toISOString()});
   this.escritas.push({tabela:'rotinas',op:'update',linha:r});
   return{data:{estado:'finalizado',gravou:true,rotina_id:r.id,versao_anterior:p.p_versao_geracao,versao_confirmada:r.updated_at,cards_status:'pronto'},error:null};
  }
  const t=this.linhas('rotina_tarefas').find(t=>t.id===p.p_tarefa_id&&t.rotina_id===r.id);
  if(!t)return saida('tarefa_divergente');
  const snapshot=p.p_snapshot as Record<string,unknown>,patch=p.p_patch as Record<string,unknown>;
  const campos=['texto','cena','nome_tematico','imagem_url'];
  const atual=()=>Object.fromEntries(campos.map(c=>[c,t[c]]));
  const esperado={...snapshot,...patch};
  if(t.imagem_url&&'imagem_url'in patch&&patch.imagem_url!==t.imagem_url)return saida('tarefa_divergente');
  const retorno=(estado:'salvo'|'ja_salvo')=>({data:{estado,gravou:estado==='salvo',tarefa_id:t.id,versao_confirmada:p.p_versao_geracao,campos:atual()},error:null});
  if(campos.every(c=>t[c]===esperado[c]))return retorno('ja_salvo');
  if(campos.some(c=>t[c]!==snapshot[c]))return saida('tarefa_divergente');
  if(this.falhamAoEscrever.has('rotina_tarefas'))return{data:null,error:{message:'Falha de escrita simulada'}};
  // Esta seção síncrona representa a indivisibilidade do contrato; não prova Postgres.
  Object.assign(t,patch);this.escritas.push({tabela:'rotina_tarefas',op:'update',linha:t});
  return retorno('salvo');
 }
 cliente():SupabaseClient {
  const base=this.base.cliente() as SupabaseClient;
  return {rpc:(nome:string,p:Record<string,unknown>)=>this.rpc(nome,p),from:(tabela:string)=>{
   const consulta=base.from(tabela);let patch:Record<string,unknown>|null=null;
   const proxy:typeof consulta=new Proxy(consulta,{get:(alvo,chave)=>{
    if(chave==='then')return async(resolve:(v:unknown)=>unknown,reject?:(e:unknown)=>unknown)=>{
     try{
      if(tabela==='rotinas'&&patch){
       if(this.falhaConclusao&&patch.cards_status==='pronto')return resolve({data:null,error:{message:'Conclusão recusada (fixture)'}});
       patch.updated_at=new Date(Date.parse(versao)+ ++this.ticks).toISOString();
      }
      if(tabela==='rotina_tarefas'&&!patch&&++this.leiturasTarefas>1&&this.falhaReleitura)return resolve({data:null,error:{message:'Releitura recusada (fixture)'}});
      const resultado=await consulta;
      return resolve(JSON.parse(JSON.stringify(resultado)));
     }catch(e){if(reject)return reject(e);throw e;}
    };
    const valor=Reflect.get(alvo,chave);
    if(typeof valor!=='function')return valor;
    return (...args:unknown[])=>{if(chave==='update')patch={...(args[0] as Record<string,unknown>)};Reflect.apply(valor,alvo,chave==='update'?[patch]:args);return proxy;};
   }});
   return proxy;
  }} as unknown as SupabaseClient;
 }
}
export function fixture(){
 const db=new BancoCards();
 db.semear('membros_atipicos',[{id:membro,family_account_id:family}]);
 db.semear('rotinas',[{id:rotina,family_account_id:family,membro_atipico_id:membro,tema:'animais',cards_status:'gerando',updated_at:versao,historia:null,mascote_url:null}]);
 db.semear('rotina_tarefas',[{id:a,rotina_id:rotina,texto:'Escovar os dentes',ordem:0,cena:null,nome_tematico:null,imagem_url:null},{id:b,rotina_id:rotina,texto:'Guardar a escova',ordem:1,cena:null,nome_tematico:null,imagem_url:null}]);
 const cards=[{atividade:'Escovar os dentes',nome_tematico:'ESCOVAR OS DENTES',cena:'Escova os dentes.'},{atividade:'Guardar a escova',nome_tematico:'GUARDAR A ESCOVA',cena:'Guarda a escova.'}];
 const runtime={gerarRoteiro:vi.fn(async(p:unknown)=>{void p;return{mascote:'Mascote fictício',historia:'História fictícia.',cards};}),ilustrar:vi.fn(async(_supabase:SupabaseClient,p:Callbacks)=>{await p.aoMascotePronto?.(mascote);await p.aoCardPronto?.(0,img1);await p.aoCardPronto?.(1,img2);return {mascoteUrl:mascote,imagens:[img1,img2] as Array<string|null>};})};
 const params={rotinaId:rotina,familyAccountId:family,membroAtipicoId:membro,geracaoIniciadaEm:versao,tema:'animais',atividades:cards.map(c=>c.atividade),idade:6,nomeRotina:'Rotina fictícia de higiene',usarAvatar:false,tarefaIds:[a,b],retomar:true};
 return {db,runtime,params,row:()=>db.linhas('rotinas')[0],tarefa:(id:string)=>db.linhas('rotina_tarefas').find(t=>t.id===id)!};
}
beforeEach(()=>{vi.stubGlobal('fetch',vi.fn(()=>{throw Error('REDE_PROIBIDA_NA_BANCADA');}));});

describe('contrato novo de persistência incremental e retomada',()=>{
 it('parcial: salva cartão bem-sucedido e mascote mesmo quando outro falha',async()=>{
  const f=fixture();f.runtime.ilustrar.mockImplementationOnce(async(_db,p)=>{await p.aoMascotePronto?.(mascote);await p.aoCardPronto?.(0,img1);return{mascoteUrl:mascote,imagens:[img1,null]};});
  await expect(gerarEConfirmarCardsRotina(f.db.cliente(),f.params,f.runtime)).rejects.toThrow();
  expect(f.tarefa(a).imagem_url).toBe(img1);expect(f.tarefa(b).imagem_url).toBeNull();expect(f.row().mascote_url).toBe(mascote);expect(f.row().cards_status).not.toBe('pronto');
 });
 it('interrupção: sucesso já concluído permanece antes de o ilustrador devolver resultado final',async()=>{
  const f=fixture();f.runtime.ilustrar.mockImplementationOnce(async(_db,p)=>{await p.aoMascotePronto?.(mascote);await p.aoCardPronto?.(0,img1);throw Error('INTERRUPCAO_FICTICIA');});
  await expect(gerarEConfirmarCardsRotina(f.db.cliente(),f.params,f.runtime)).rejects.toThrow('INTERRUPCAO_FICTICIA');
  expect(f.tarefa(a).imagem_url).toBe(img1);expect(f.row().cards_status).not.toBe('pronto');
 });
 it('retry: oferece arte e cenas persistidas ao ilustrador e não sobrescreve a pronta',async()=>{
  const f=fixture();Object.assign(f.row(),{mascote_url:mascote,historia:'História que já existe.'});Object.assign(f.tarefa(a),{imagem_url:img1,cena:'Cena persistida A',nome_tematico:'A'});Object.assign(f.tarefa(b),{cena:'Cena persistida B',nome_tematico:'B'});
  await gerarEConfirmarCardsRotina(f.db.cliente(),{...f.params,tarefaAlvoId:b},f.runtime);
  const entrada=f.runtime.ilustrar.mock.calls[0][1];expect(entrada.arteExistente).toEqual([img1,null]);expect(entrada.referenciaUrl).toBe(mascote);expect(entrada.cards.map(c=>c.cena)).toEqual(['Cena persistida A','Cena persistida B']);
  expect(f.db.escritas.filter(w=>w.tabela==='rotina_tarefas'&&w.linha.id===a)).toHaveLength(0);
 });
 it('rotina já completa: confirma estado sem gerar roteiro nem ilustração novamente',async()=>{
  const f=fixture();Object.assign(f.row(),{mascote_url:mascote,historia:'História existente.'});Object.assign(f.tarefa(a),{imagem_url:img1});Object.assign(f.tarefa(b),{imagem_url:img2});
  await gerarEConfirmarCardsRotina(f.db.cliente(),f.params,f.runtime);expect(f.runtime.gerarRoteiro).not.toHaveBeenCalled();expect(f.runtime.ilustrar).not.toHaveBeenCalled();expect(f.row().cards_status).toBe('pronto');
 });
 it('falha de escrita: nunca confirma cartão sem persistência',async()=>{
  const f=fixture();f.db.falhamAoEscrever.add('rotina_tarefas');await expect(gerarEConfirmarCardsRotina(f.db.cliente(),f.params,f.runtime)).rejects.toThrow();expect(f.row().cards_status).not.toBe('pronto');expect(f.tarefa(a).imagem_url).toBeNull();
 });
 it('família errada é recusada antes do modelo e de qualquer escrita',async()=>{
  const f=fixture();await expect(gerarEConfirmarCardsRotina(f.db.cliente(),{...f.params,familyAccountId:'00000000-0000-4000-8000-000000000299'},f.runtime)).rejects.toThrow();expect(f.runtime.gerarRoteiro).not.toHaveBeenCalled();expect(f.db.escritas).toHaveLength(0);
 });
 it('criança errada é recusada antes do modelo e de qualquer escrita',async()=>{
  const f=fixture();await expect(gerarEConfirmarCardsRotina(f.db.cliente(),{...f.params,membroAtipicoId:'00000000-0000-4000-8000-000000000298'},f.runtime)).rejects.toThrow();expect(f.runtime.gerarRoteiro).not.toHaveBeenCalled();expect(f.db.escritas).toHaveLength(0);
 });
 it('tarefa de outra rotina é recusada antes do modelo',async()=>{
  const f=fixture();f.tarefa(b).rotina_id='00000000-0000-4000-8000-000000000297';await expect(gerarEConfirmarCardsRotina(f.db.cliente(),f.params,f.runtime)).rejects.toThrow();expect(f.runtime.gerarRoteiro).not.toHaveBeenCalled();expect(f.db.escritas).toHaveLength(0);
 });
 it('callback atrasado não sobrescreve o texto e a imagem corrigidos pela família',async()=>{
  const f=fixture();f.runtime.ilustrar.mockImplementationOnce(async(_db,p)=>{Object.assign(f.tarefa(a),{texto:'Etapa corrigida',imagem_url:'imagem-corrigida.jpeg'});await p.aoCardPronto?.(0,img1);return{mascoteUrl:mascote,imagens:[img1,img2]};});
  await expect(gerarEConfirmarCardsRotina(f.db.cliente(),f.params,f.runtime)).rejects.toThrow();expect(f.tarefa(a).imagem_url).toBe('imagem-corrigida.jpeg');expect(f.row().cards_status).not.toBe('pronto');
 });
 it('callback atrasado não ressuscita uma tarefa excluída',async()=>{
  const f=fixture();f.runtime.ilustrar.mockImplementationOnce(async(_db,p)=>{f.db.tabelas.set('rotina_tarefas',f.db.linhas('rotina_tarefas').filter(t=>t.id!==a));await p.aoCardPronto?.(0,img1);return{mascoteUrl:mascote,imagens:[img1,img2]};});
  await expect(gerarEConfirmarCardsRotina(f.db.cliente(),f.params,f.runtime)).rejects.toThrow();expect(f.db.linhas('rotina_tarefas').some(t=>t.id===a)).toBe(false);expect(f.row().cards_status).not.toBe('pronto');
 });
 it('geração antiga não escreve depois de outra versão da rotina iniciar',async()=>{
  const f=fixture();f.row().updated_at='2026-11-28T15:01:00.000Z';await expect(gerarEConfirmarCardsRotina(f.db.cliente(),f.params,f.runtime)).rejects.toThrow();expect(f.runtime.gerarRoteiro).not.toHaveBeenCalled();expect(f.db.escritas).toHaveLength(0);
 });
 it('retry individual não regenera as imagens dos demais cartões',async()=>{
  const f=fixture();Object.assign(f.row(),{mascote_url:mascote,historia:'História existente.'});Object.assign(f.tarefa(a),{imagem_url:img1,cena:'Cena A',nome_tematico:'A'});Object.assign(f.tarefa(b),{cena:'Cena B',nome_tematico:'B'});
  await gerarEConfirmarCardsRotina(f.db.cliente(),{...f.params,tarefaAlvoId:b},f.runtime);expect(f.runtime.gerarRoteiro).not.toHaveBeenCalled();expect(f.runtime.ilustrar.mock.calls[0][1].arteExistente?.[0]).toBe(img1);expect(f.tarefa(a).imagem_url).toBe(img1);expect(f.tarefa(b).imagem_url).toBe(img2);
 });
});

describe('regressões do portão anterior e reserva de geração',()=>{
 it('gerando abandonado e pronto incompleto continuam recuperáveis',()=>{
  const agora=Date.parse('2026-11-28T15:10:00.000Z');
  expect(statusSeguroDosCards({status:'gerando',updatedAt:versao,imagens:[null],agoraMs:agora})).toBe('erro');
  expect(statusSeguroDosCards({status:'pronto',updatedAt:versao,imagens:[img1,null],agoraMs:agora})).toBe('erro');
  expect(statusSeguroDosCards({status:'pronto',updatedAt:versao,imagens:[img1,img2],agoraMs:agora})).toBe('pronto');
 });
 it('só confirma pronto com todas as imagens persistidas e relidas',async()=>{
  const f=fixture();await gerarEConfirmarCardsRotina(f.db.cliente(),f.params,f.runtime);
  expect(f.tarefa(a).imagem_url).toBe(img1);expect(f.tarefa(b).imagem_url).toBe(img2);expect(f.row().cards_status).toBe('pronto');
 });
 it('releitura que falha nunca confirma pronto',async()=>{
  const f=fixture();f.db.falhaReleitura=true;await expect(gerarEConfirmarCardsRotina(f.db.cliente(),f.params,f.runtime)).rejects.toThrow('conferir os cartões');expect(f.row().cards_status).toBe('erro');
 });
 it('falha na conclusão não produz falso pronto e usa a versão corrente no erro',async()=>{
  const f=fixture();f.db.falhaConclusao=true;await expect(gerarEConfirmarCardsRotina(f.db.cliente(),f.params,f.runtime)).rejects.toThrow('gravação da rotina');expect(f.row().cards_status).toBe('erro');expect(f.row().updated_at).not.toBe(versao);
 });
 it('estado que deixou de ser gerando é recusado antes do gerador',async()=>{
  const f=fixture();f.row().cards_status='erro';await expect(gerarEConfirmarCardsRotina(f.db.cliente(),f.params,f.runtime)).rejects.toThrow();expect(f.runtime.gerarRoteiro).not.toHaveBeenCalled();expect(f.db.escritas).toHaveLength(0);
 });
 it('duas reservas concorrentes sobre a mesma versão têm um único vencedor',async()=>{
  const f=fixture();f.row().cards_status='erro';const p={rotinaId:rotina,familyAccountId:family,statusAnterior:'erro',updatedAtAnterior:versao,tema:'animais'};
  const r=await Promise.all([reservarGeracaoCardsRotina(f.db.cliente(),p),reservarGeracaoCardsRotina(f.db.cliente(),p)]);
  expect(r.filter(x=>x.iniciada)).toHaveLength(1);expect(r.find(x=>x.iniciada)?.updatedAt).toBe(f.row().updated_at);expect(f.db.escritas).toHaveLength(1);
 });
 it('reserva com status nulo usa o mesmo CAS e devolve versão confirmada',async()=>{
  const f=fixture();f.row().cards_status=null;const r=await reservarGeracaoCardsRotina(f.db.cliente(),{rotinaId:rotina,familyAccountId:family,statusAnterior:null,updatedAtAnterior:versao});expect(r.iniciada).toBe(true);expect(r.updatedAt).toBe(f.row().updated_at);
 });
 it('catch sem token não pode marcar a rotina como erro',async()=>{
  const f=fixture();await marcarGeracaoCardsComoErro(f.db.cliente(),{rotinaId:rotina,familyAccountId:family,origem:'fixture',erro:new Error('falha fictícia')});expect(f.db.escritas).toHaveLength(0);expect(f.row().cards_status).toBe('gerando');
 });
 it('catch antigo não marca uma geração nova como erro',async()=>{
  const f=fixture();f.row().updated_at='2026-11-28T15:01:00.000Z';await marcarGeracaoCardsComoErro(f.db.cliente(),{rotinaId:rotina,familyAccountId:family,origem:'fixture',erro:new Error('falha antiga'),geracaoIniciadaEm:versao});expect(f.db.escritas).toHaveLength(0);expect(f.row().cards_status).toBe('gerando');
 });
 it('edição WhatsApp preserva cena/arte prontas e gera roteiro só para completar novos passos',async()=>{
  const f=fixture();Object.assign(f.row(),{mascote_url:mascote,historia:'História anterior.'});Object.assign(f.tarefa(a),{imagem_url:img1,cena:'Cena original A',nome_tematico:'A'});
  await gerarEConfirmarCardsRotina(f.db.cliente(),{...f.params,retomar:false,preservarArte:true,arteExistente:[img1,null]},f.runtime);
  expect(f.runtime.gerarRoteiro).toHaveBeenCalledTimes(1);expect(f.runtime.ilustrar.mock.calls[0][1].arteExistente).toEqual([img1,null]);expect(f.tarefa(a).cena).toBe('Cena original A');expect(f.tarefa(a).imagem_url).toBe(img1);expect(f.row().cards_status).toBe('pronto');
 });
 it('rotina da família com FK para criança de outra família é recusada sem geração',async()=>{
  const f=fixture();f.db.linhas('membros_atipicos')[0].family_account_id='00000000-0000-4000-8000-000000000299';
  await expect(gerarEConfirmarCardsRotina(f.db.cliente(),f.params,f.runtime)).rejects.toThrow('criança desta rotina');expect(f.runtime.gerarRoteiro).not.toHaveBeenCalled();expect(f.db.escritas).toHaveLength(0);
 });
 it('rotina legada sem vínculo mantém o modo genérico sem inventar criança',async()=>{
  const f=fixture();f.row().membro_atipico_id=null;
  await gerarEConfirmarCardsRotina(f.db.cliente(),{...f.params,membroAtipicoId:null,idade:9},f.runtime);
  expect(f.runtime.gerarRoteiro.mock.calls[0][0]).toMatchObject({idade:null,usarAvatar:false});expect(f.row().membro_atipico_id).toBeNull();expect(f.row().cards_status).toBe('pronto');
 });
 it('rotina sem criança não usa avatar por conveniência',async()=>{
  const f=fixture();f.row().membro_atipico_id=null;
  await expect(gerarEConfirmarCardsRotina(f.db.cliente(),{...f.params,membroAtipicoId:null,usarAvatar:true,referenciaUrl:mascote},f.runtime)).rejects.toThrow('Vincule');expect(f.runtime.gerarRoteiro).not.toHaveBeenCalled();expect(f.db.escritas).toHaveLength(0);
 });
});
