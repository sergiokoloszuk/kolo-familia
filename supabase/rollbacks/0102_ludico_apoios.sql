-- Reversão da 0102. NÃO entra em supabase/migrations: o runner aplicaria
-- este arquivo e apagaria as tabelas logo depois de criá-las.
-- Não foi executado contra produção nem contra nenhum banco neste ciclo.
--
-- Ordem: a espera não referencia o apoio; as duas podem cair juntas.
-- family_profiles e rotinas não são tocadas.

drop trigger if exists ludico_apoios_set_updated_at on public.ludico_apoios;
drop table if exists public.ludico_esperas;
drop table if exists public.ludico_apoios;
