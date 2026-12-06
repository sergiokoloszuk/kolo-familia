-- ============================================================
-- 0103 — DEMONSTRAÇÃO V2: DADOS, ESTADO E RETENÇÃO (PEND-259)
--
-- Não apaga nem renomeia dados da 0101. O aplicativo passa a gravar telefone
-- cifrado e um HMAC estável; o job de retenção migra linhas legadas em lotes.
-- RLS continua fail-closed: somente service_role.
-- ============================================================

alter table public.demonstracoes_ayla
  alter column email drop not null,
  drop constraint if exists demonstracoes_ayla_email_check;

alter table public.demonstracoes_ayla
  add column if not exists telefone_hash text,
  add column if not exists telefone_cifrado text,
  add column if not exists whatsapp_verificado_em timestamptz,
  add column if not exists aceite_termos_em timestamptz,
  add column if not exists aceite_privacidade_em timestamptz,
  add column if not exists finalidade_codigo text not null default 'conversa',
  add column if not exists status text not null default 'codigo_pendente',
  add column if not exists etapa_servidor text not null default 'codigo',
  add column if not exists retomar_ate timestamptz,
  add column if not exists tempo_usado_segundos int not null default 0,
  add column if not exists ultima_atividade_em timestamptz,
  add column if not exists lembrete_quando timestamptz,
  add column if not exists lembrete_aceito_em timestamptz,
  add column if not exists lembrete_enviado_em timestamptz,
  add column if not exists temas_internos text[] not null default '{}',
  add column if not exists crianca jsonb,
  add column if not exists resumo jsonb,
  add column if not exists avaliacao jsonb,
  add column if not exists indicacao_codigo text,
  add column if not exists indicado_por_codigo text,
  add column if not exists origem text,
  add column if not exists utm_source text,
  add column if not exists utm_medium text,
  add column if not exists utm_campaign text,
  add column if not exists is_qa boolean not null default false;

alter table public.demonstracoes_ayla
  drop constraint if exists demonstracoes_ayla_finalidade_codigo_check,
  add constraint demonstracoes_ayla_finalidade_codigo_check
    check (finalidade_codigo in ('conversa', 'lembrete')),
  drop constraint if exists demonstracoes_ayla_status_check,
  add constraint demonstracoes_ayla_status_check
    check (status in ('codigo_pendente', 'lembrete_agendado', 'em_andamento', 'interrompida', 'concluida')),
  drop constraint if exists demonstracoes_ayla_tempo_usado_check,
  add constraint demonstracoes_ayla_tempo_usado_check
    check (tempo_usado_segundos between 0 and 1200);

create unique index if not exists demonstracoes_ayla_hash_confirmado
  on public.demonstracoes_ayla (telefone_hash)
  where telefone_hash is not null and whatsapp_verificado_em is not null and finalidade_codigo = 'conversa';

create unique index if not exists demonstracoes_ayla_hash_pendente
  on public.demonstracoes_ayla (telefone_hash)
  where telefone_hash is not null and whatsapp_verificado_em is null;

-- Os índices legados consideravam qualquer verificação como consumo. Um
-- lembrete verificado não pode gastar a demonstração.
drop index if exists public.demonstracoes_ayla_um_por_numero;
drop index if exists public.demonstracoes_ayla_pendente_por_numero;

create unique index if not exists demonstracoes_ayla_indicacao_codigo
  on public.demonstracoes_ayla (indicacao_codigo)
  where indicacao_codigo is not null;

create index if not exists demonstracoes_ayla_funil_periodo
  on public.demonstracoes_ayla (is_qa, created_at desc, status, etapa_servidor);

alter table public.demonstracao_mensagens
  add column if not exists tipo text not null default 'texto',
  add column if not exists etapa text,
  add column if not exists transcricao text,
  add column if not exists audio_storage_path text,
  add column if not exists midia_expira_em timestamptz,
  add column if not exists audio_apagado_em timestamptz;

alter table public.demonstracao_mensagens
  drop constraint if exists demonstracao_mensagens_tipo_check,
  add constraint demonstracao_mensagens_tipo_check check (tipo in ('texto', 'audio'));

-- Eventos são estruturados e sem relato livre. `dados` aceita apenas valores
-- previamente validados pelo servidor; não é uma gaveta para texto da família.
create table if not exists public.demonstracao_eventos (
  id bigserial primary key,
  sessao_publica_id uuid not null,
  demonstracao_id uuid references public.demonstracoes_ayla(id) on delete cascade,
  evento text not null check (char_length(evento) between 2 and 80),
  etapa text,
  dados jsonb not null default '{}'::jsonb,
  is_qa boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists demonstracao_eventos_funil
  on public.demonstracao_eventos (is_qa, created_at desc, evento, etapa);

alter table public.demonstracao_eventos enable row level security;

-- Bucket privado: a rota pública nunca recebe credencial de Storage.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'demonstracao-audios',
  'demonstracao-audios',
  false,
  10485760,
  array['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Este ambiente não recarrega de forma confiável o cache do PostgREST após
-- DDL (PEND-119). Sem o notify, as colunas existem no Postgres, mas escritas
-- pela API podem falhar com PGRST204 até uma intervenção manual.
notify pgrst, 'reload schema';
