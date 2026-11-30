import { test } from 'node:test';
import assert from 'node:assert/strict';
import { permitir } from './fotografia-fechamento.mjs';
const origin='https://db.example.invalid';
test('GET editorial/contagem permitido',()=>assert.doesNotThrow(()=>permitir(`${origin}/rest/v1/rotinas`,{},origin)));
test('escritas e RPC bloqueadas',()=>{
  for(const method of ['POST','PUT','PATCH','DELETE']) assert.throws(()=>permitir(`${origin}/rest/v1/rotinas`,{method},origin));
  assert.throws(()=>permitir(`${origin}/rest/v1/rpc/enviar`,{},origin));
});
test('outro host e tabelas fora da lista bloqueados',()=>{
  assert.throws(()=>permitir('https://outro.invalid/rest/v1/rotinas',{},origin));
  assert.throws(()=>permitir(`${origin}/rest/v1/family_profiles`,{},origin));
});
