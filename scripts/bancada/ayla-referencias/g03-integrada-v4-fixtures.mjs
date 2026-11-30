// Fixture nova só para Lili; as duas fixtures C2 anteriores são reutilizadas sem alteração.
import assert from 'node:assert/strict';
import { inicializarFixtureDeclarada, VERDADES_FIXTURE } from './g03-c2-fixtures.mjs';
export const EM_LILI = '2026-11-22T12:00:00.000Z';
export const VERDADES_V4 = {anteriores:VERDADES_FIXTURE,lili:{responsavel:'Ana',nome:'Sofia',genero:'feminino',idadeDeclarada:'cinco anos',precisaoIdade:'aproximada',dataNascimento:null,interessesIniciais:[],origem:'declarações fictícias explícitas para a bancada, não legado nem produção',em:EM_LILI}};
export function montarFixtureV4(perfil, apis) {
  const {montarMundo,lerIdadeIdentidade,lerInteressesPerfil}=apis;
  if(perfil!=='lili') {
    const mundo=montarMundo({nomeMae:'Ana',criancas:[{nome:'Mila',nascimento:'2022-06-10',genero:'feminino'}]});
    const fixture=inicializarFixtureDeclarada(mundo,perfil,apis);
    return {mundo,fixture,membroId:fixture.alvo.membro_atipico_id};
  }
  // O gerador só copia nascimento para a linha; null é explícito desde a origem.
  const mundo=montarMundo({nomeMae:'Ana',criancas:[{nome:'Sofia',nascimento:null,genero:'feminino'}]});
  const antesFam=mundo.familyId,antesMembro=mundo.membros.Sofia;
  const familyId='55555555-5555-4555-8555-555555555555',membroId='66666666-6666-4666-8666-666666666666';
  for(const [t,rows]of mundo.db.tabelas)for(const r of rows){
    if(r.family_account_id===antesFam)r.family_account_id=familyId;
    if(t==='family_accounts'&&r.id===antesFam)r.id=familyId;
    if(t==='membros_atipicos'&&r.id===antesMembro)r.id=membroId;
    if(r.membro_atipico_id===antesMembro)r.membro_atipico_id=membroId;
  }
  mundo.familyId=familyId;mundo.membros.Sofia=membroId;
  const alvo={family_account_id:familyId,membro_atipico_id:membroId};
  const fonte={id:'fixture:identidade:lili',por:'familia',usuario_id:null,via:'bancada_ficticia',em:EM_LILI,alvo};
  const atual=(valor,citacao,precisao='exata')=>({valor,fonte:{...fonte,citacao,citacao_contexto:'Minha filha se chama Sofia e tem cinco anos.'},natureza:'relato',certeza:'afirmada',precisao,registrado_em:EM_LILI,confirmado_em:EM_LILI,estado:'informado'});
  const membro=mundo.db.linhas('membros_atipicos').find(r=>r.id===membroId);
  membro.identidade_proveniencia={versao:1,atributos:{nome:{atual:atual('Sofia','Sofia'),historico:[]},genero:{atual:atual('feminino','Minha filha Sofia.'),historico:[]},idade_declarada:{atual:atual({descricaoOriginal:'cinco anos',valor:5,unidade:'anos',referencia_em:EM_LILI},'cinco anos','aproximada'),historico:[]}},operacoes:['fixture:identidade:lili']};
  // O gerador não semeia family_profiles. Esta declaração sintética usa a
  // própria tabela canônica da aplicação, somente no banco em memória.
  mundo.db.semear('family_profiles',[{id:'77777777-7777-4777-8777-777777777777',family_account_id:familyId,nome_mae:'Ana',created_at:EM_LILI,updated_at:EM_LILI}]);
  const mae=mundo.db.linhas('family_profiles')[0];
  mae.identidade_proveniencia={versao:1,atributos:{nome_mae:{atual:{...atual('Ana','Responsável fictícia Ana.'),fonte:{...fonte,id:'fixture:responsavel:lili',alvo:{...alvo,membro_atipico_id:null},citacao:'Responsável fictícia Ana.',citacao_contexto:'Responsável fictícia Ana.'}},historico:[]}},operacoes:['fixture:responsavel:lili']};
  const perfilVivo={family_account_id:familyId,membro_atipico_id:membroId,categorias_extras:{},created_at:EM_LILI,updated_at:EM_LILI};
  mundo.db.tabelas.set('perfil_vivo_membro',[perfilVivo]);
  for(const tabela of ['family_accounts','family_profiles','membros_atipicos','perfil_vivo_membro'])for(const row of mundo.db.linhas(tabela)){row.created_at=EM_LILI;row.updated_at=EM_LILI;}
  const idade=lerIdadeIdentidade(membro,{agora:new Date('2026-11-23T12:00:00Z')}),interesses=lerInteressesPerfil(perfilVivo,{alvo:{familyId,membroId},agora:new Date('2026-11-23T12:00:00Z')});
  assert.equal(membro.data_nascimento,null);assert.equal(idade.anosExatos,null);assert.match(idade.descricaoDeclarada,/cinco anos.*aproximada/);assert.equal(interesses.atuaisConfirmados.length,0);
  return {mundo,membroId,fixture:{perfilNome:perfil,alvo,membro:structuredClone(membro),perfil:structuredClone(perfilVivo),idade,interesses,limite:'Lili entra no histórico no turno2, não no Perfil; nenhum writer é executado.'}};
}
