-- C2 LOCAL: NÃO APLICADA. Mesma linha canônica, sem backfill de autoria/DOB.
-- {} significa origem/precisão desconhecidas; não significa "família confirmou".
alter table public.membros_atipicos
  add column if not exists identidade_proveniencia jsonb not null default '{}'::jsonb;
alter table public.family_profiles
  add column if not exists identidade_proveniencia jsonb not null default '{}'::jsonb;

comment on column public.membros_atipicos.identidade_proveniencia is
  'Proveniência versionada por atributo na mesma linha de identidade. Legado vazio é desconhecido; data de registro não substitui observação/nascimento.';
comment on column public.family_profiles.identidade_proveniencia is
  'Proveniência versionada por atributo, inclusive faixa declarada sem DOB inventada. Não constitui confirmação clínica.';

-- Reserva só o alvo inicial do checkpoint conversacional. Não é limite de
-- crianças, regra de cobrança ou garantia de concorrência entre fluxos.
-- Chave de fluxo constante, sem nome/DOB/telefone ou outro conteúdo sensível.
create unique index if not exists membros_identidade_criacao_conversacional_uidx
  on public.membros_atipicos (family_account_id, (identidade_proveniencia ->> 'criacao_chave'))
  where identidade_proveniencia ->> 'criacao_chave' = 'onboarding_conversacional';

-- Rollback a revisar antes de aplicar: primeiro voltar escritores/leitores.
-- Remover só índice NÃO remove dados. Não dropar colunas com histórico novo
-- sem exportação/revisão e autorização; {} legado nunca recebe fonte retroativa.
-- drop index if exists public.membros_identidade_criacao_conversacional_uidx;
notify pgrst, 'reload schema';
