-- ============================================================
-- 0102 — Apoios do Lúdico (Primeiro e depois, Kit de espera, relato da espera)
--
-- Número: 0102. Em 30/11/2026 não havia 0102 em nenhum remote (PEND-261).
-- 0098 continua disputado por duas branches e NÃO é usado aqui.
-- 0101_demonstracao_ayla.sql já está em main e não é alterada.
--
-- Estas tabelas NÃO tocam family_profiles, categorias_extras nem o perfil.
-- A criança é a chave. Isolamento é o mesmo das rotinas: família da sessão.
--
-- Não aplicar em produção a partir deste arquivo sem a PEND-092 e sem o
-- procedimento de publicação. A reversão, não executada, está em
-- supabase/rollbacks/0102_ludico_apoios.sql.
-- ============================================================

create table if not exists public.ludico_apoios (
  id uuid primary key default gen_random_uuid(),
  family_account_id uuid not null references public.family_accounts(id) on delete cascade,
  membro_atipico_id uuid not null references public.membros_atipicos(id) on delete cascade,
  tipo text not null check (tipo in ('primeiro_depois', 'kit_espera', 'espera')),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (membro_atipico_id, tipo)
);

create index if not exists ludico_apoios_familia_idx
  on public.ludico_apoios (family_account_id, membro_atipico_id);

create table if not exists public.ludico_esperas (
  id uuid primary key default gen_random_uuid(),
  family_account_id uuid not null references public.family_accounts(id) on delete cascade,
  membro_atipico_id uuid not null references public.membros_atipicos(id) on delete cascade,
  duracao_min int not null check (duracao_min between 1 and 180),
  relato text not null check (relato in ('bem', 'ajuda', 'dificil')),
  created_at timestamptz not null default now()
);

create index if not exists ludico_esperas_membro_idx
  on public.ludico_esperas (membro_atipico_id, duracao_min, created_at desc);

alter table public.ludico_apoios enable row level security;
alter table public.ludico_esperas enable row level security;

drop policy if exists ludico_apoios_select on public.ludico_apoios;
create policy ludico_apoios_select on public.ludico_apoios for select
  using (family_account_id = public.current_family_account_id() or public.is_admin());

drop policy if exists ludico_apoios_insert on public.ludico_apoios;
create policy ludico_apoios_insert on public.ludico_apoios for insert
  with check (family_account_id = public.current_family_account_id());

drop policy if exists ludico_apoios_update on public.ludico_apoios;
create policy ludico_apoios_update on public.ludico_apoios for update
  using (family_account_id = public.current_family_account_id())
  with check (family_account_id = public.current_family_account_id());

drop policy if exists ludico_apoios_delete on public.ludico_apoios;
create policy ludico_apoios_delete on public.ludico_apoios for delete
  using (family_account_id = public.current_family_account_id());

drop policy if exists ludico_esperas_select on public.ludico_esperas;
create policy ludico_esperas_select on public.ludico_esperas for select
  using (family_account_id = public.current_family_account_id() or public.is_admin());

drop policy if exists ludico_esperas_insert on public.ludico_esperas;
create policy ludico_esperas_insert on public.ludico_esperas for insert
  with check (family_account_id = public.current_family_account_id());

drop trigger if exists ludico_apoios_set_updated_at on public.ludico_apoios;
create trigger ludico_apoios_set_updated_at before update on public.ludico_apoios
  for each row execute function public.set_updated_at();
