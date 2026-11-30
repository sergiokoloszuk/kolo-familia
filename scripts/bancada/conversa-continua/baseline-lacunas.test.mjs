import test from 'node:test';
import assert from 'node:assert/strict';
import {mesmoEscopo,tempo,vizinhos,resumirLacunas} from './baseline-lacunas.mjs';
test('família ausente não une registros de desconhecidos',()=>{
  assert.equal(mesmoEscopo(null,null),false);assert.equal(mesmoEscopo('A','B'),false);assert.equal(mesmoEscopo('A','A'),true);
});
test('zero é valor; ausência e negativo não são',()=>{
  for(const v of [null,undefined,'',false,-1,'ruim']) assert.equal(tempo(v),null);
  assert.equal(tempo('0'),0);
});
test('candidatos respeitam família e intervalo',()=>{
  const rows=[{family_account_id:'A',created_at:'2026-10-09T03:00:00Z'},{family_account_id:'B',created_at:'2026-10-09T03:00:00Z'}];
  const start=Date.parse(rows[0].created_at);
  assert.equal(vizinhos(rows,'A',start,start+1000).length,1);
  assert.equal(vizinhos(rows,'A',start+1,start+1000).length,0);
});
test('saída não expõe IDs e não trata timestamp zero como ausência',()=>{
  const rows=[{id:'segredo-id',family_account_id:'segredo-familia',primeira:null,marcos:{inicio:1000},ms:{total:20}},
    {id:'outro',family_account_id:'outra-familia',primeira:0,marcos:{inicio:1000},ms:{total:20}}];
  const result=resumirLacunas(rows,[],[],[]);
  assert.equal(result.length,1);assert.equal(result[0].outrosRastrosProximos.length,0);
  assert.equal(JSON.stringify(result).includes('segredo'),false);
});
test('sem marcos válidos não fabrica intervalo',()=>assert.throws(()=>resumirLacunas([{primeira:null,marcos:{},ms:{}}],[],[],[])));
