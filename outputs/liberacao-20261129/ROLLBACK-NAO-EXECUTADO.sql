-- NÃO EXECUTADO. Revisar no ambiente correto. Não apaga dados.
-- Antes: impedir novos trabalhos ou reverter o caller RPC de forma coordenada.
-- Se o caller novo ficar sem RPC, ele falha fechado, sem UPDATE vulnerável.
begin;
drop trigger if exists rotinas_set_updated_at on public.rotinas;
create trigger rotinas_set_updated_at before update on public.rotinas
 for each row execute function public.set_updated_at();
drop function if exists public.rotinas_updated_at_monotonico();
drop function if exists public.persistir_cartao_rotina_v1(uuid, uuid, uuid, text, text, uuid, jsonb, jsonb, text, jsonb);
notify pgrst, 'reload schema';
commit;
