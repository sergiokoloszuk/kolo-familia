-- ============================================================
-- Kolo Família — Migração 0087
-- Guia editorial opcional de teste para Boas Práticas.
--
-- Não popula nenhuma linha: a curadoria e a publicação de conteúdo são
-- deliberadamente etapas separadas desta estrutura.
-- ============================================================

alter table public.boas_praticas
  add column if not exists guia_de_teste jsonb;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'boas_praticas_guia_de_teste_objeto'
      and conrelid = 'public.boas_praticas'::regclass
  ) then
    alter table public.boas_praticas
      add constraint boas_praticas_guia_de_teste_objeto
      check (guia_de_teste is null or jsonb_typeof(guia_de_teste) = 'object')
      not valid;
  end if;
end $$;

notify pgrst, 'reload schema';
