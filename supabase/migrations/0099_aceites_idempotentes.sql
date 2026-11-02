-- Torna o histórico de aceites idempotente por evento.
--
-- O signup grava um timestamp estável no navegador para permitir retry. Antes
-- desta migração, repetir exatamente o mesmo pedido preservava corretamente o
-- estado de family_accounts, mas inseria de novo Termos, Privacidade e
-- Marketing em aceites_documentos.

begin;

-- Remove somente cópias byte a byte do mesmo evento. Aceites/revogações em
-- momentos diferentes continuam sendo eventos distintos e são preservados.
with repetidos as (
  select
    id,
    row_number() over (
      partition by
        family_account_id,
        documento,
        versao,
        aceito,
        origem,
        registrado_em
      order by id
    ) as ordem
  from public.aceites_documentos
)
delete from public.aceites_documentos a
using repetidos r
where a.id = r.id
  and r.ordem > 1;

create unique index if not exists aceites_documentos_evento_unico_idx
  on public.aceites_documentos (
    family_account_id,
    documento,
    versao,
    aceito,
    origem,
    registrado_em
  );

create or replace function public.registrar_meus_aceites_kolo(
  p_aceitos_em timestamptz,
  p_marketing boolean,
  p_marketing_informado boolean
)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user uuid := auth.uid();
  v_family uuid;
begin
  if v_user is null then raise exception 'NAO_AUTENTICADO'; end if;
  select id into v_family from public.family_accounts where user_id = v_user for update;
  if v_family is null then return null; end if;

  update public.family_accounts
     set termos_aceitos_em = coalesce(termos_aceitos_em, p_aceitos_em),
         privacidade_aceita_em = coalesce(privacidade_aceita_em, p_aceitos_em),
         termos_versao = '2026-10-23',
         privacidade_versao = '2026-10-23',
         marketing_consentido_em = case when p_marketing_informado and p_marketing
           then p_aceitos_em when p_marketing_informado then null else marketing_consentido_em end,
         marketing_consentimento_versao = case when p_marketing_informado
           then '2026-10-23' else marketing_consentimento_versao end,
         marketing_consentimento_revogado_em = case when p_marketing_informado and not p_marketing
           then p_aceitos_em when p_marketing_informado then null else marketing_consentimento_revogado_em end
   where id = v_family;

  insert into public.aceites_documentos
    (family_account_id, user_id, documento, versao, aceito, origem, registrado_em)
  values
    (v_family, v_user, 'termos', '2026-10-23', true, 'cadastro', p_aceitos_em),
    (v_family, v_user, 'privacidade', '2026-10-23', true, 'cadastro', p_aceitos_em)
  on conflict do nothing;

  if p_marketing_informado then
    insert into public.aceites_documentos
      (family_account_id, user_id, documento, versao, aceito, origem, registrado_em)
    values
      (v_family, v_user, 'marketing', '2026-10-23', p_marketing, 'cadastro', p_aceitos_em)
    on conflict do nothing;

    if p_marketing then
      delete from public.categorias_optout
       where family_account_id = v_family and categoria in ('informacional', 'promocional');
    else
      insert into public.categorias_optout (family_account_id, categoria)
      values (v_family, 'informacional'), (v_family, 'promocional')
      on conflict (family_account_id, categoria) do nothing;
    end if;
  end if;
  return v_family;
end;
$$;

grant execute on function public.registrar_meus_aceites_kolo(timestamptz, boolean, boolean)
  to authenticated;

comment on index public.aceites_documentos_evento_unico_idx is
  'Impede retry do mesmo aceite de criar eventos duplicados; registrado_em funciona como chave do evento.';

commit;
