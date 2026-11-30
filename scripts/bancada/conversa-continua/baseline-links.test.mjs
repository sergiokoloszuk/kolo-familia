import test from 'node:test';
import assert from 'node:assert/strict';
import { permitirLeituraLink, classeDestino, agregarLinks } from './baseline-links.mjs';

const origin = 'https://db.example.test';
test('guard permite apenas GET e colunas sem token na tabela exata',()=>{
  const url = `${origin}/rest/v1/acessos_app?select=id%2Cnext%2Cusos`;
  assert.doesNotThrow(()=>permitirLeituraLink(url,{method:'GET'},origin));
  for (const [alvo,init] of [
    [url,{method:'PATCH'}],
    [`${origin}/rest/v1/family_accounts?select=id`,{method:'GET'}],
    [`${origin}/rest/v1/acessos_app?select=id%2Ctoken`,{method:'GET'}],
    [`${origin}/rest/v1/acessos_app?select=id&token=eq.secret`,{method:'GET'}],
    [`https://other.test/rest/v1/acessos_app?select=id`,{method:'GET'}],
    [`${origin}/rest/v1/acessos_app?select=*`,{method:'GET'}],
  ]) assert.throws(()=>permitirLeituraLink(alvo,init,origin));
});

test('destino não expõe query, ID ou URL e separa fallback não detectável',()=>{
  assert.equal(classeDestino('/kolo-vivo?dominio=identificador'), 'perfil');
  assert.equal(classeDestino('/ludico/rotinas/11111111-1111-1111-1111-111111111111'), 'rotinas');
  assert.equal(classeDestino('/painel'),'painel');
  assert.equal(classeDestino('https://external.test/secret'),'outro_ou_ausente');
});

test('coorte criada distingue contador atual e primeiro uso dentro da janela',()=>{
  const inicio='2026-10-03T03:00:00.000Z', fim='2026-10-10T03:00:00.000Z';
  const rows=[
    {criado_por:'ayla',next:'/kolo-vivo?dominio=segredo',usos:2,usado_em:'2026-10-09T12:00:00Z',ultimo_uso_em:'2026-10-10T12:00:00Z',expira_em:'2026-10-11T00:00:00Z'},
    {criado_por:'suporte',next:'/painel',usos:0,usado_em:null,ultimo_uso_em:null,expira_em:'2026-10-09T00:00:00Z'},
  ];
  const result=agregarLinks(rows,inicio,fim,'2026-10-10T15:00:00Z');
  assert.deepEqual(result.total,{criados:2,comContadorDeUsoPositivoNaColeta:1,
    comPrimeiroUsoRegistrado:1,comPrimeiroUsoNaJanela:1,comUltimoUsoNaJanela:0,
    expiradosNoInstanteDaColeta:1});
  assert.equal(result.porOrigemEDestino['ayla / perfil'].criados,1);
  assert.ok(!JSON.stringify(result).includes('segredo'));
});
