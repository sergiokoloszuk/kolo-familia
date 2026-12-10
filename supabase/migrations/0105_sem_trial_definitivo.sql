-- Kolo Família — 0105 · política definitiva sem Trial (10/12/2026)
--
-- A demonstração pública de 20 minutos continua existindo, mas é uma jornada
-- separada: não cria conta, assinatura nem acesso ao app. Esta migração fecha
-- as portas históricas de 7 e 15 dias no banco e deixa um estado verificável
-- pelo relatório diário das 10h.

begin;

-- Qualquer Trial interno perde o estado de acesso, inclusive se ainda houver
-- vínculo com uma assinatura antiga no Stripe. Os ids ficam preservados para
-- reconciliação e uma cobrança realmente paga ainda pode promover a `active`.
-- Mantemos `trial_ends_at` apenas como evidência histórica.
update public.subscription_accesses
   set status = 'canceled', updated_at = now()
 where status = 'trialing';

-- A RPC antiga continua com a mesma assinatura para não quebrar clientes em
-- cache, mas não concede nem altera nada.
create or replace function public.ativar_meu_trial_black_friday_2026()
returns text
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  return 'sem_trial_politica_definitiva';
end;
$$;

revoke all on function public.ativar_meu_trial_black_friday_2026() from public;
revoke all on function public.ativar_meu_trial_black_friday_2026() from anon;
revoke all on function public.ativar_meu_trial_black_friday_2026() from authenticated;

-- Nem o painel administrativo pode reativar a campanha que estendia Trial.
create or replace function public.ativar_black_friday_2026()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  raise exception 'TRIAL_ENCERRADO_DEFINITIVAMENTE';
end;
$$;

revoke all on function public.ativar_black_friday_2026() from public;
revoke all on function public.ativar_black_friday_2026() from anon;
revoke all on function public.ativar_black_friday_2026() from authenticated;

-- Barreira final: nenhuma inserção ou transição para `trialing`, nem extensão
-- de prazo histórico, é aceita. A única saída permitida é sair de `trialing`.
create or replace function public.bloquear_novo_trial_apos_20261209()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status <> 'trialing' then
    return new;
  end if;

  if tg_op = 'INSERT' then
    raise exception 'TRIAL_ENCERRADO_DEFINITIVAMENTE';
  end if;

  if old.status is distinct from 'trialing'
     or new.trial_ends_at is distinct from old.trial_ends_at then
    raise exception 'TRIAL_ENCERRADO_DEFINITIVAMENTE';
  end if;

  -- Atualização de outro campo em registro histórico não reabre acesso; o
  -- gatilho só é chamado para status/trial_ends_at, então isto é idempotência.
  return new;
end;
$$;

drop trigger if exists subscription_accesses_sem_novo_trial on public.subscription_accesses;
create trigger subscription_accesses_sem_novo_trial
  before insert or update of status, trial_ends_at on public.subscription_accesses
  for each row execute function public.bloquear_novo_trial_apos_20261209();

insert into public.configuracao_geral (chave, valor, descricao, updated_at)
values
  ('politica_trial', 'encerrado_definitivo_v1', 'Política definitiva: demonstração não é Trial; acesso somente pago, cortesia ou staff', now()),
  ('black_friday_2026_estado', 'encerrada', 'Campanha histórica encerrada; não pode conceder Trial', now())
on conflict (chave) do update
  set valor = excluded.valor,
      descricao = excluded.descricao,
      updated_at = excluded.updated_at;

commit;

-- PROVAS READ-ONLY APÓS APLICAÇÃO:
-- select chave, valor from public.configuracao_geral
--  where chave in ('politica_trial', 'black_friday_2026_estado');
-- select count(*) from public.subscription_accesses
--  where status = 'trialing' and trial_ends_at > now();
