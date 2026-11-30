import test from 'node:test';
import assert from 'node:assert/strict';
import {resumo,grupos,agruparTemplates,coberturaVinculo,coberturaProvider,coberturaHistoriaTurno,contasInternasConfirmadas,classificarPopulacao,validarJanela,permitirGet} from './baseline-telemetria.mjs';
test('ausência não vira zero; zero medido permanece',()=>{
  assert.deepEqual(resumo([null,undefined,'',false,-1,'ruim',0,'10',20]),
    {universo:9,n:3,ausentesOuInvalidos:6,minimo:0,p50:10,p95:20,maximo:20});
});
test('universo vazio não inventa percentil',()=>assert.equal(resumo([]).p95,null));
test('percentil nearest rank explícito',()=>assert.equal(resumo(Array.from({length:20},(_,i)=>i+1)).p95,19));
test('contagens preservam categorias ausentes',()=>assert.equal(grupos([{a:null},{a:null}],r=>r.a).ausente,2));
test('templates preservam denominador, estado e caminho sem unir turnos',()=>{
  const rows=[
    {template_key:'rotina',status:'enviada',caminho:null},
    {template_key:'rotina',status:'enfileirada',caminho:null},
    {template_key:'resposta_registro',status:'enviada',caminho:'experimental'},
    {template_key:null,status:'enviada',caminho:null},
  ];
  const got=JSON.parse(JSON.stringify(agruparTemplates(rows)));
  assert.deepEqual(got.rotina,{n:2,status:{enviada:1,enfileirada:1},caminho:{ausente:2}});
  assert.deepEqual(got.resposta_registro,{n:1,status:{enviada:1},caminho:{experimental:1}});
  assert.deepEqual(got.ausente,{n:1,status:{enviada:1},caminho:{ausente:1}});
});
test('vincula só chave explícita e única, sem inferir por ordem ou horário',()=>{
  const turns=[{turno:'tn_a'},{turno:'tn_b'},{turno:'tn_b'},{turno:null}];
  const rows=[{turno:'tn_a'},{turno:'tn_b'},{turno:'tn_fora'},{turno:null},{turno:'  '}];
  assert.deepEqual(coberturaVinculo(turns,rows),{
    rastros:4,rastrosComChave:3,linhas:5,linhasComChave:3,
    linhasVinculadasARastroUnico:1,linhasComChaveAmbigua:1,linhasComChaveSemRastroNaJanela:1,
  });
});
test('admin e co-acesso ativo são internos; inativo e QA sem marca não viram famílias reais',()=>{
  const contas=[{id:'staff',user_id:'u1'},{id:'analista',user_id:'u2'},
    {id:'inativo',user_id:'u3'},{id:'qa-sem-marca',user_id:'u4'}];
  const internos=contasInternasConfirmadas(contas,[{user_id:'u1',ativo:true}],
    [{user_id:'u2',ativo:true},{user_id:'u3',ativo:false}]);
  assert.deepEqual([...internos].sort(),['analista','staff']);
  const rows=[{family_account_id:'staff'},{family_account_id:'analista'},
    {family_account_id:'inativo'},{family_account_id:'qa-sem-marca'},
    {family_account_id:'apagada'},{family_account_id:null}];
  assert.deepEqual(JSON.parse(JSON.stringify(classificarPopulacao(rows,
    new Set(contas.map(r=>r.id)),internos))),{
    interno_ativo_confirmado:2,demais_qa_ou_familia_indistintos:2,
    conta_nao_encontrada:1,sem_conta_no_registro:1,
  });
});
test('ID do provedor liga só log e outbound únicos da mesma conta',()=>{
  const sends=[
    {family_account_id:'a',providerMessageId:'m1'},
    {family_account_id:'a',providerZaapId:'m2'},
    {family_account_id:'a',providerMessageId:'dup'},
    {family_account_id:'a',providerMessageId:'dup'},
    {family_account_id:'b',providerMessageId:'m1'},
    {family_account_id:'a',providerMessageId:null,status:'enfileirada'},
  ];
  const outbounds=[
    {family_account_id:'a',zaap_message_id:'m1'},
    {family_account_id:'a',zaap_message_id:'m2'},
    {family_account_id:'a',zaap_message_id:'dup',tipo:'resposta_registro'},
    {family_account_id:'b',zaap_message_id:'outro',tipo:'rotina'},
    {family_account_id:'a',zaap_message_id:null},
  ];
  assert.deepEqual(JSON.parse(JSON.stringify(coberturaProvider(sends,outbounds))),{
    logs:6,logsComIdEConta:5,outbounds:5,outboundsComIdEConta:4,
    paresUnicos:2,logsSemParUnico:3,outboundsSemParUnico:2,
    logsSemIdPorStatus:{enfileirada:1},
    outboundsSemParPorTipo:{resposta_registro:1,rotina:1},
  });
});
test('evento de história só forma ponte com turno, ID e conta únicos',()=>{
  const turns=[{family_account_id:'a',turno:'t1'},{family_account_id:'a',turno:'dup'},
    {family_account_id:'a',turno:'dup'},{family_account_id:'b',turno:'t1'}];
  const events=[{family_account_id:'a',turno:'t1',providerId:'p1'},
    {family_account_id:'a',turno:'dup',providerId:'p2'},
    {family_account_id:'b',turno:'t1',providerId:'p1'},
    {family_account_id:'a',turno:'t1',providerId:null},
    {family_account_id:'a',turno:'fora',providerId:'p1'}];
  const outbounds=[{family_account_id:'a',zaap_message_id:'p1'},
    {family_account_id:'a',zaap_message_id:'p2'},
    {family_account_id:'b',zaap_message_id:'outro'}];
  assert.deepEqual(JSON.parse(JSON.stringify(coberturaHistoriaTurno(turns,events,outbounds))),{
    eventos:5,porOrigem:{ausente:5},
    presencaDeChaves:{'turno_true/provider_true':4,'turno_true/provider_false':1},
    eventosComOutboundUnico:3,eventosComAmbasChaves:4,pontesUnicas:1,
  });
  assert.equal(coberturaHistoriaTurno(turns,[events[0],events[0]],outbounds).pontesUnicas,0);
});
test('rejeita janela inválida, invertida e grande',()=>{
  for(const pair of [['x','y'],['2026-10-09T03:00:00Z','2026-10-09T02:00:00Z'],['2026-10-01T03:00:00Z','2026-10-09T03:00:00Z']])
    assert.throws(()=>validarJanela(...pair));
});
test('permite apenas GET nas tabelas previstas',()=>{
  permitirGet('https://db.example/rest/v1/eventos_app',{},'https://db.example');
  for(const method of ['POST','PATCH','DELETE','PUT']) assert.throws(()=>permitirGet('https://db.example/rest/v1/eventos_app',{method},'https://db.example'));
  assert.throws(()=>permitirGet('https://outro.example/rest/v1/eventos_app',{},'https://db.example'));
  assert.throws(()=>permitirGet('https://db.example/rest/v1/family_profiles',{},'https://db.example'));
  permitirGet('https://db.example/rest/v1/family_accounts',{},'https://db.example');
  permitirGet('https://db.example/rest/v1/controle_acessos',{},'https://db.example');
  permitirGet('https://db.example/rest/v1/family_acessos',{},'https://db.example');
  for (const table of ['mensagens_skill','rotinas','historias'])
    permitirGet(`https://db.example/rest/v1/${table}`,{},'https://db.example');
});
