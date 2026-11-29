-- PROPOSTA REVISÁVEL. Somente kolo-familia-preview após conferência do integrador.
-- Não executar em produção. Não cria tabela/coluna e não gera imagens.
begin;
do $preflight$
begin
  if to_regprocedure('public.persistir_cartao_rotina_v1(uuid,uuid,uuid,text,text,uuid,jsonb,jsonb)') is not null then
    raise exception 'Existe assinatura antiga de 8 parâmetros. Revisar substituição para evitar overload PostgREST.';
  end if;
end;
$preflight$;

create or replace function public.persistir_cartao_rotina_v1(
  p_rotina_id uuid,
  p_family_account_id uuid,
  p_membro_atipico_id uuid,
  p_versao_geracao text,
  p_tema text,
  p_tarefa_id uuid,
  p_snapshot jsonb,
  p_patch jsonb,
  p_operacao text default 'tarefa',
  p_tarefas_esperadas jsonb default null
)
returns jsonb
language plpgsql
security invoker
set search_path = pg_catalog
as $func$
declare
  v_rotina public.rotinas%rowtype;
  v_tarefa public.rotina_tarefas%rowtype;
  v_gravada public.rotina_tarefas%rowtype;
  v_atual jsonb;
  v_esperado jsonb;
  v_path text;
  v_tarefas jsonb;
  v_faltam boolean;
begin
  if p_rotina_id is null or p_family_account_id is null
    or p_versao_geracao is null or btrim(p_versao_geracao) = ''
    or p_operacao is null or p_operacao not in ('tarefa','finalizar') then
    return jsonb_build_object('estado','entrada_invalida','gravou',false);
  end if;
  if p_operacao='finalizar' then
    if p_tarefa_id is not null or p_snapshot is not null
      or p_patch is distinct from '{"cards_status":"pronto"}'::jsonb
      or p_tarefas_esperadas is null or jsonb_typeof(p_tarefas_esperadas) <> 'array'
      or jsonb_array_length(p_tarefas_esperadas)=0 then
      return jsonb_build_object('estado','entrada_invalida','gravou',false);
    end if;
  elsif p_tarefa_id is null or p_snapshot is null or jsonb_typeof(p_snapshot) <> 'object'
    or not (p_snapshot ?& array['texto', 'cena', 'nome_tematico', 'imagem_url'])
    or (select count(*) from jsonb_object_keys(p_snapshot)) <> 4
    or jsonb_typeof(p_snapshot->'texto') <> 'string'
    or jsonb_typeof(p_snapshot->'cena') not in ('string', 'null')
    or jsonb_typeof(p_snapshot->'nome_tematico') not in ('string', 'null')
    or jsonb_typeof(p_snapshot->'imagem_url') not in ('string', 'null')
    or p_patch is null or jsonb_typeof(p_patch) <> 'object' or p_patch = '{}'::jsonb
    or exists (select 1 from jsonb_object_keys(p_patch) as k(nome)
               where k.nome not in ('cena', 'nome_tematico', 'imagem_url'))
    or exists (select 1 from jsonb_each(p_patch) as k(nome, valor)
               where jsonb_typeof(k.valor) <> 'string' or btrim(k.valor #>> '{}') = '')
  then
    return jsonb_build_object('estado', 'entrada_invalida', 'gravou', false);
  end if;
  if p_operacao='tarefa' and p_patch ? 'imagem_url' then
    -- Preserva o formato já usado pelo gerador: URL pública, assinada ou path.
    -- Não faz HTTP nem reescreve a URL. O UUID da família é segmento não codificado.
    v_path := substring(p_patch->>'imagem_url' from '/object/(?:public|sign)/imagens/([^?]+)');
    if v_path is null then
      if p_patch->>'imagem_url' ~* '^https?://' then
        return jsonb_build_object('estado', 'entrada_invalida', 'gravou', false);
      end if;
      v_path := ltrim(btrim(p_patch->>'imagem_url'), '/');
    end if;
    if left(v_path, length(p_family_account_id::text || '/')) is distinct from p_family_account_id::text || '/' then
      return jsonb_build_object('estado', 'entrada_invalida', 'gravou', false);
    end if;
  end if;

  -- O lock é adquirido ANTES de validar a versão e continua até o fim da TX.
  -- SECURITY INVOKER mantém RLS; service_role tem o escopo validado abaixo.
  select * into v_rotina from public.rotinas
   where id = p_rotina_id and family_account_id = p_family_account_id
   for update;
  if not found or v_rotina.membro_atipico_id is distinct from p_membro_atipico_id
    or v_rotina.tema is distinct from p_tema then
    return jsonb_build_object('estado', 'alvo_invalido', 'gravou', false);
  end if;
  if v_rotina.cards_status is distinct from 'gerando'
    or v_rotina.updated_at is distinct from p_versao_geracao::timestamptz then
    return jsonb_build_object('estado', 'geracao_obsoleta', 'gravou', false);
  end if;
  if p_membro_atipico_id is not null then
    perform 1 from public.membros_atipicos
     where id = p_membro_atipico_id and family_account_id = p_family_account_id
     for share;
    if not found then
      return jsonb_build_object('estado', 'alvo_invalido', 'gravou', false);
    end if;
  end if;

  if p_operacao='finalizar' then
    -- Mesmo lock pai. Uma inserção concorrente depende do FK e espera este lock;
    -- se já venceu antes, a lista atual diverge do snapshot e não fica pronta.
    select jsonb_agg(jsonb_build_object('id',t.id,'texto',t.texto,'cena',t.cena,
             'nome_tematico',t.nome_tematico,'imagem_url',t.imagem_url) order by t.id),
           coalesce(bool_or(t.imagem_url is null or btrim(t.imagem_url)=''),true)
      into v_tarefas,v_faltam
      from (select * from public.rotina_tarefas where rotina_id=p_rotina_id order by id for update) t;
    select jsonb_agg(e.value order by e.value->>'id') into v_esperado from jsonb_array_elements(p_tarefas_esperadas) e;
    if v_faltam or v_tarefas is distinct from v_esperado then
      return jsonb_build_object('estado','tarefas_divergentes','gravou',false);
    end if;
    update public.rotinas set cards_status='pronto' where id=p_rotina_id and family_account_id=p_family_account_id
      returning * into v_rotina;
    if not found or v_rotina.cards_status is distinct from 'pronto' or v_rotina.updated_at is null
      or v_rotina.updated_at <= p_versao_geracao::timestamptz then
      raise exception using errcode='P0001',message='A conclusão da rotina não foi confirmada.';
    end if;
    return jsonb_build_object('estado','finalizado','gravou',true,'rotina_id',v_rotina.id,
      'versao_anterior',p_versao_geracao,'versao_confirmada',v_rotina.updated_at::text,'cards_status',v_rotina.cards_status);
  end if;

  select * into v_tarefa from public.rotina_tarefas
   where id = p_tarefa_id and rotina_id = p_rotina_id for update;
  if not found then
    return jsonb_build_object('estado', 'tarefa_divergente', 'gravou', false);
  end if;
  v_atual := jsonb_build_object('texto', v_tarefa.texto, 'cena', v_tarefa.cena,
    'nome_tematico', v_tarefa.nome_tematico, 'imagem_url', v_tarefa.imagem_url);
  v_esperado := p_snapshot || p_patch;

  if v_tarefa.imagem_url is not null and p_patch ? 'imagem_url'
    and v_tarefa.imagem_url is distinct from p_patch->>'imagem_url' then
    return jsonb_build_object('estado', 'tarefa_divergente', 'gravou', false);
  end if;
  if v_atual is not distinct from v_esperado then
    return jsonb_build_object('estado', 'ja_salvo', 'gravou', false,
      'tarefa_id', v_tarefa.id, 'versao_confirmada', p_versao_geracao, 'campos', v_atual);
  end if;
  if v_atual is distinct from p_snapshot then
    return jsonb_build_object('estado', 'tarefa_divergente', 'gravou', false);
  end if;

  update public.rotina_tarefas set
    cena = case when p_patch ? 'cena' then p_patch->>'cena' else v_tarefa.cena end,
    nome_tematico = case when p_patch ? 'nome_tematico' then p_patch->>'nome_tematico' else v_tarefa.nome_tematico end,
    imagem_url = case when p_patch ? 'imagem_url' then p_patch->>'imagem_url' else v_tarefa.imagem_url end
   where id = p_tarefa_id and rotina_id = p_rotina_id
   returning * into v_gravada;
  if not found then
    return jsonb_build_object('estado', 'gravacao_nao_confirmada', 'gravou', false);
  end if;
  v_atual := jsonb_build_object('texto', v_gravada.texto, 'cena', v_gravada.cena,
    'nome_tematico', v_gravada.nome_tematico, 'imagem_url', v_gravada.imagem_url);
  if v_atual is distinct from v_esperado then
    raise exception using errcode = 'P0001', message = 'A gravação do cartão não confirmou o resultado esperado.';
  end if;
  return jsonb_build_object('estado', 'salvo', 'gravou', true, 'tarefa_id', v_gravada.id,
    'versao_confirmada', p_versao_geracao, 'campos', v_atual);
end;
$func$;

revoke all on function public.persistir_cartao_rotina_v1(uuid, uuid, uuid, text, text, uuid, jsonb, jsonb, text, jsonb) from public;
revoke all on function public.persistir_cartao_rotina_v1(uuid, uuid, uuid, text, text, uuid, jsonb, jsonb, text, jsonb) from anon, authenticated;
-- Os callbacks existentes usam o cliente service_role após autorização no app.
grant execute on function public.persistir_cartao_rotina_v1(uuid, uuid, uuid, text, text, uuid, jsonb, jsonb, text, jsonb) to service_role;

notify pgrst, 'reload schema';
commit;
