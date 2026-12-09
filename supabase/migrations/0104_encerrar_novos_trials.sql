-- Kolo Família — 0104 · nenhum Trial novo após 09/12/2026
--
-- Preserva direitos JÁ iniciados até `trial_ends_at`. Bloqueia todas as portas
-- de concessão futura, inclusive a RPC e o default legado da tabela.

begin;

-- Inserção sem status deve falhar, não ganhar acesso grátis por omissão.
alter table public.subscription_accesses
  alter column status drop default;

-- Cortesia é um direito próprio. Não é Trial e não deve aparecer como tal.
update public.subscription_accesses
   set status = 'canceled',
       trial_ends_at = null
 where cortesia = true
   and status = 'trialing';

-- Direitos antigos ainda não resgatados deixam de poder ser consumidos.
-- A 0084 não existe em todos os bancos históricos. Não criamos a tabela aqui:
-- se ela nunca foi aplicada, não há direito legado a consumir. O SQL dinâmico
-- evita que o parser resolva uma relação ausente antes de avaliar a condição.
do $$
begin
  if to_regclass('public.trial_legado_elegivel') is not null then
    execute $sql$
      update public.trial_legado_elegivel
         set redeemed_at = now(),
             motivo = motivo || '_encerrado_20261209'
       where redeemed_at is null
    $sql$;
  end if;
end;
$$;

-- Defesa no banco: mesmo uma chamada direta à RPC não concede mais dias.
create or replace function public.iniciar_trial_se_apto(p_family_id uuid)
returns text
language plpgsql
security definer
set search_path = public, extensions, auth
as $$
begin
  if p_family_id is null or not exists (
    select 1 from public.family_accounts where id = p_family_id
  ) then
    return 'familia_inexistente';
  end if;

  if exists (
    select 1 from public.subscription_accesses
     where family_account_id = p_family_id
  ) then
    return 'ja_existia';
  end if;

  return 'sem_trial_jornada_nova';
end;
$$;

revoke all on function public.iniciar_trial_se_apto(uuid) from public;
revoke all on function public.iniciar_trial_se_apto(uuid) from anon;
revoke all on function public.iniciar_trial_se_apto(uuid) from authenticated;
grant execute on function public.iniciar_trial_se_apto(uuid) to service_role;

-- Última barreira: mesmo um fluxo antigo com service_role não pode inserir um
-- Trial novo ou estender um Trial comum. A única exceção é restaurar o prazo
-- INDIVIDUAL já registrado da Black Friday (direito adquirido, não concessão).
create or replace function public.bloquear_novo_trial_apos_20261209()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_bf_fim timestamptz;
begin
  if new.status <> 'trialing' then
    return new;
  end if;

  if tg_op = 'INSERT' then
    raise exception 'NOVO_TRIAL_ENCERRADO_20261209';
  end if;

  -- Atualizações sem ampliar o direito existente continuam válidas.
  if old.status = 'trialing'
     and new.trial_ends_at is not distinct from old.trial_ends_at then
    return new;
  end if;
  if old.status = 'trialing'
     and new.trial_ends_at <= old.trial_ends_at then
    return new;
  end if;

  -- Direito BF já concedido: permite apenas voltar exatamente ao prazo que já
  -- estava registrado antes desta migração. Não cria participação nem amplia.
  select p.trial_fim_em into v_bf_fim
    from public.black_friday_2026_participacoes p
   where p.family_account_id = new.family_account_id;
  if v_bf_fim is not null and new.trial_ends_at = v_bf_fim then
    return new;
  end if;

  raise exception 'NOVO_TRIAL_ENCERRADO_20261209';
end;
$$;

drop trigger if exists subscription_accesses_sem_novo_trial on public.subscription_accesses;
create trigger subscription_accesses_sem_novo_trial
  before insert or update of status, trial_ends_at on public.subscription_accesses
  for each row execute function public.bloquear_novo_trial_apos_20261209();

-- A campanha pública acabou. `pausada` preserva somente ofertas individuais
-- já registradas, enquanto impede qualquer leitura de campanha aberta.
insert into public.configuracao_geral (chave, valor)
values ('black_friday_2026_estado', 'pausada')
on conflict (chave) do update set valor = excluded.valor, updated_at = now();

commit;

-- PROVAS READ-ONLY APÓS APLICAÇÃO:
-- select column_default from information_schema.columns
--  where table_schema='public' and table_name='subscription_accesses' and column_name='status';
-- select case
--          when to_regclass('public.trial_legado_elegivel') is null then 0
--          else (select count(*) from public.trial_legado_elegivel where redeemed_at is null)
--        end as direitos_legados_abertos;
-- select public.iniciar_trial_se_apto(null);
