-- PROPOSTA complementar ao preflight ABA. Revisar antes de aplicar só no Preview.
-- NÃO altera public.set_updated_at(), compartilhado com billing e outros domínios.
begin;
create or replace function public.rotinas_updated_at_monotonico()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog
as $func$
begin
  new.updated_at := greatest(clock_timestamp(), old.updated_at + interval '1 microsecond');
  return new;
end;
$func$;
revoke all on function public.rotinas_updated_at_monotonico() from public, anon, authenticated;

-- DROP+CREATE é transacional e evita assumir suporte a OR REPLACE TRIGGER.
drop trigger if exists rotinas_set_updated_at on public.rotinas;
create trigger rotinas_set_updated_at before update on public.rotinas
 for each row execute function public.rotinas_updated_at_monotonico();
commit;
