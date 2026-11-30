import test from 'node:test';
import assert from 'node:assert/strict';
import { diaSaoPaulo, motivoTrialSeguro, resumoTurnos, repeticoesPorConta } from './falhas-latencia-72h.mjs';

test('dia é apresentado em São Paulo, não em UTC', () => {
  assert.equal(diaSaoPaulo('2026-10-11T01:00:00.000Z'), '2026-10-10');
});
test('motivo com nome bruto nunca sai na classificação', () => {
  assert.equal(motivoTrialSeguro('Sem criança específica definida (nome="Nome Privado")', false), 'sem_crianca_especifica');
  assert.equal(motivoTrialSeguro('erro contendo telefone 31999999999', false), 'outro_nao_classificado');
  assert.equal(motivoTrialSeguro('Fora da janela preferida (08:00–18:00).', false), 'fora_da_janela_preferida');
  assert.equal(motivoTrialSeguro('Janela de 48h após crise/exaustão — comercial bloqueada.', false), 'janela_apos_crise');
});
test('ausência de primeira aceitação não vira zero ou falha confirmada', () => {
  const x = resumoTurnos([{tipo:'audio',saida:'tratada',primeira:null,antes:'500',apos:null,total:'20000',debounce:'3200',modelo:'2000',naoMedido:null}]);
  assert.equal(x['audio/tratada'].primeiraAceitacaoMs.n, 0);
  assert.equal(x['audio/tratada'].primeiraAceitacaoMs.ausentesOuInvalidos, 1);
  assert.equal(x['audio/tratada'].processamentoTotalMs.p50, 20000);
});
test('repetições não expõem identificador de conta', () => {
  const x = repeticoesPorConta([{family_account_id:'segredo-A'}, {family_account_id:'segredo-A'}, {family_account_id:'segredo-B'}]);
  assert.deepEqual(JSON.parse(JSON.stringify(x)), {eventos:3,contasDistintas:2,distribuicaoDeRepeticoes:{'1':1,'2':1}});
  assert.equal(JSON.stringify(x).includes('segredo'), false);
});
