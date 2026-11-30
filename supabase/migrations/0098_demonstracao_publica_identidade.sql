-- ============================================================
-- Kolo Família — Migração 0098
--   IDENTIDADE DA DEMONSTRAÇÃO PÚBLICA
--
-- Uma visitante ainda não tem family_account. Por isso esta tabela NÃO usa
-- nem cria conta, trial, membro, perfil ou memória da Ayla. Ela guarda apenas
-- o estado temporário necessário para provar o WhatsApp, impedir outro uso e
-- retomar a mesma degustação pelo tempo restante.
--
-- Acesso somente por service-role. O navegador recebe um token opaco em
-- cookie httpOnly; o banco guarda apenas o hash desse token e do telefone.
-- ============================================================

create table if not exists public.demonstracoes_publicas (
  id uuid primary key default gen_random_uuid(),

  nome text not null,
  email text not null,
  telefone_e164 text not null,
  telefone_hash text not null,
  assunto text not null,
  desafio text not null,
  consentimento_marketing_em timestamptz,

  token_hash text not null,
  codigo_hash text,
  codigo_expira_em timestamptz,
  codigo_tentativas int not null default 0,
  codigo_reenvios int not null default 0,
  codigo_janela_em timestamptz not null default now(),
  codigo_solicitado_em timestamptz,
  codigo_enviado_em timestamptz,
  codigo_verificado_em timestamptz,

  estado text not null default 'codigo_solicitado'
    check (estado in (
      'codigo_solicitado', 'verificada', 'preparada', 'em_conversa',
      'consumida', 'concluida', 'falhou_tecnicamente', 'abandonada'
    )),
  conversa_iniciada_em timestamptz,
  primeiro_valor_em timestamptz,
  conversa_expira_em timestamptz,
  consumida_em timestamptz,
  concluida_em timestamptz,
  expira_em timestamptz not null default (now() + interval '24 hours'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Uma linha por WhatsApp normalizado: esta é a garantia durável de uso único.
create unique index if not exists demonstracoes_publicas_telefone_idx
  on public.demonstracoes_publicas (telefone_hash);
create unique index if not exists demonstracoes_publicas_token_idx
  on public.demonstracoes_publicas (token_hash);
create index if not exists demonstracoes_publicas_expira_idx
  on public.demonstracoes_publicas (expira_em);

drop trigger if exists demonstracoes_publicas_set_updated_at
  on public.demonstracoes_publicas;
create trigger demonstracoes_publicas_set_updated_at
  before update on public.demonstracoes_publicas
  for each row execute function public.set_updated_at();

alter table public.demonstracoes_publicas enable row level security;
revoke all on table public.demonstracoes_publicas from public, anon, authenticated;
grant all on table public.demonstracoes_publicas to service_role;

comment on table public.demonstracoes_publicas is
  'Sessão temporária da degustação pública. Não cria conta e só é acessível por service-role.';
comment on column public.demonstracoes_publicas.telefone_hash is
  'HMAC do telefone canônico, calculado no servidor. Índice único garante uma degustação por número.';
comment on column public.demonstracoes_publicas.token_hash is
  'SHA-256 do token opaco guardado apenas no cookie httpOnly da visitante.';

-- Reserva atomicamente um novo desafio OTP. O lock e o índice único impedem
-- que dois cliques concorrentes abram estados paralelos para o mesmo número.
create or replace function public.preparar_demonstracao_otp(
  p_nome text,
  p_email text,
  p_telefone_e164 text,
  p_telefone_hash text,
  p_assunto text,
  p_desafio text,
  p_consentimento_marketing boolean,
  p_token_hash text,
  p_codigo_hash text,
  p_codigo_expira_em timestamptz
)
returns table (status text, segundos_restantes int, reenvios int)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_linha public.demonstracoes_publicas%rowtype;
  v_inseridas int := 0;
  v_reenvios int := 0;
  v_restantes int := 0;
begin
  insert into public.demonstracoes_publicas (
    nome, email, telefone_e164, telefone_hash, assunto, desafio,
    consentimento_marketing_em, token_hash, codigo_hash, codigo_expira_em,
    codigo_tentativas, codigo_reenvios, codigo_janela_em,
    codigo_solicitado_em, expira_em
  ) values (
    p_nome, p_email, p_telefone_e164, p_telefone_hash, p_assunto, p_desafio,
    case when p_consentimento_marketing then now() else null end,
    p_token_hash, p_codigo_hash, p_codigo_expira_em,
    0, 0, now(), now(), now() + interval '24 hours'
  )
  on conflict (telefone_hash) do nothing;
  get diagnostics v_inseridas = row_count;

  if v_inseridas = 1 then
    return query select 'pronto'::text, 0, 0;
    return;
  end if;

  select * into v_linha
    from public.demonstracoes_publicas
   where telefone_hash = p_telefone_hash
   for update;

  if v_linha.codigo_solicitado_em is not null
     and v_linha.codigo_solicitado_em > now() - interval '60 seconds' then
    v_restantes := greatest(
      1,
      ceil(extract(epoch from (
        v_linha.codigo_solicitado_em + interval '60 seconds' - now()
      )))::int
    );
    return query select 'cooldown'::text, v_restantes, v_linha.codigo_reenvios;
    return;
  end if;

  if v_linha.codigo_janela_em <= now() - interval '24 hours' then
    v_reenvios := 0;
  else
    v_reenvios := v_linha.codigo_reenvios + 1;
  end if;

  if v_reenvios > 3 then
    return query select 'max_reenvios'::text, 0, v_linha.codigo_reenvios;
    return;
  end if;

  update public.demonstracoes_publicas
     set nome = p_nome,
         email = p_email,
         telefone_e164 = p_telefone_e164,
         assunto = p_assunto,
         desafio = p_desafio,
         consentimento_marketing_em = case
           when p_consentimento_marketing then coalesce(consentimento_marketing_em, now())
           else null
         end,
         token_hash = p_token_hash,
         codigo_hash = p_codigo_hash,
         codigo_expira_em = p_codigo_expira_em,
         codigo_tentativas = 0,
         codigo_reenvios = v_reenvios,
         codigo_janela_em = case
           when v_linha.codigo_janela_em <= now() - interval '24 hours' then now()
           else v_linha.codigo_janela_em
         end,
         codigo_solicitado_em = now(),
         codigo_enviado_em = null,
         codigo_verificado_em = null,
         estado = case when consumida_em is null then 'codigo_solicitado' else estado end,
         expira_em = now() + interval '24 hours'
   where id = v_linha.id;

  return query select 'pronto'::text, 0, v_reenvios;
end;
$$;

-- Confirma que a mensagem saiu. Uma falha do provedor libera o cooldown e não
-- deve gastar uma tentativa de reenvio que nunca chegou ao telefone.
create or replace function public.finalizar_envio_demonstracao_otp(
  p_token_hash text,
  p_enviado boolean
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_enviado then
    update public.demonstracoes_publicas
       set codigo_enviado_em = now()
     where token_hash = p_token_hash
       and codigo_hash is not null;
  else
    update public.demonstracoes_publicas
       set codigo_hash = null,
           codigo_expira_em = null,
           codigo_solicitado_em = null,
           codigo_enviado_em = null,
           codigo_reenvios = greatest(codigo_reenvios - 1, 0)
     where token_hash = p_token_hash;
  end if;
  return found;
end;
$$;

-- A tentativa é contada sob lock. Código correto prova a posse, mas só depois
-- disso a função revela se a mesma sessão pode retomar ou se o uso terminou.
create or replace function public.confirmar_demonstracao_otp(
  p_token_hash text,
  p_codigo_hash text
)
returns table (status text, segundos_restantes int)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_linha public.demonstracoes_publicas%rowtype;
  v_restantes int := 0;
begin
  select * into v_linha
    from public.demonstracoes_publicas
   where token_hash = p_token_hash
   for update;

  if not found or v_linha.codigo_hash is null then
    return query select 'sem_pedido'::text, 0;
    return;
  end if;
  if v_linha.codigo_expira_em <= now() then
    return query select 'expirado'::text, 0;
    return;
  end if;
  if v_linha.codigo_tentativas >= 5 then
    return query select 'max_tentativas'::text, 0;
    return;
  end if;

  if v_linha.codigo_hash <> p_codigo_hash then
    update public.demonstracoes_publicas
       set codigo_tentativas = codigo_tentativas + 1
     where id = v_linha.id;
    return query select 'codigo_errado'::text, 0;
    return;
  end if;

  update public.demonstracoes_publicas
     set codigo_verificado_em = now(),
         estado = case when consumida_em is null then 'verificada' else estado end
   where id = v_linha.id;

  if v_linha.consumida_em is not null then
    if v_linha.conversa_expira_em is not null and v_linha.conversa_expira_em > now() then
      v_restantes := ceil(extract(epoch from (v_linha.conversa_expira_em - now())))::int;
      return query select 'retomar'::text, greatest(v_restantes, 1);
    else
      return query select 'ja_usou'::text, 0;
    end if;
    return;
  end if;

  return query select 'verificada'::text, 0;
end;
$$;

-- Chamada futura SOMENTE depois que a primeira resposta útil da Ayla tiver
-- sido entregue. Falha anterior não chama esta função e não consome o uso.
create or replace function public.consumir_demonstracao_primeiro_valor(
  p_token_hash text
)
returns table (status text, segundos_restantes int)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_linha public.demonstracoes_publicas%rowtype;
  v_agora timestamptz := now();
  v_restantes int := 0;
begin
  select * into v_linha
    from public.demonstracoes_publicas
   where token_hash = p_token_hash
   for update;

  if not found or v_linha.codigo_verificado_em is null then
    return query select 'nao_verificada'::text, 0;
    return;
  end if;

  if v_linha.consumida_em is not null then
    if v_linha.conversa_expira_em is not null and v_linha.conversa_expira_em > v_agora then
      v_restantes := ceil(extract(epoch from (v_linha.conversa_expira_em - v_agora)))::int;
      return query select 'retomar'::text, greatest(v_restantes, 1);
    end if;
    return query select 'ja_usou'::text, 0;
    return;
  end if;

  update public.demonstracoes_publicas
     set estado = 'consumida',
         conversa_iniciada_em = coalesce(conversa_iniciada_em, v_agora),
         primeiro_valor_em = v_agora,
         consumida_em = v_agora,
         conversa_expira_em = v_agora + interval '20 minutes',
         expira_em = v_agora + interval '24 hours'
   where id = v_linha.id;

  return query select 'consumida'::text, 1200;
end;
$$;

revoke all on function public.preparar_demonstracao_otp(text, text, text, text, text, text, boolean, text, text, timestamptz)
  from public, anon, authenticated;
revoke all on function public.finalizar_envio_demonstracao_otp(text, boolean)
  from public, anon, authenticated;
revoke all on function public.confirmar_demonstracao_otp(text, text)
  from public, anon, authenticated;
revoke all on function public.consumir_demonstracao_primeiro_valor(text)
  from public, anon, authenticated;

grant execute on function public.preparar_demonstracao_otp(text, text, text, text, text, text, boolean, text, text, timestamptz)
  to service_role;
grant execute on function public.finalizar_envio_demonstracao_otp(text, boolean)
  to service_role;
grant execute on function public.confirmar_demonstracao_otp(text, text)
  to service_role;
grant execute on function public.consumir_demonstracao_primeiro_valor(text)
  to service_role;

notify pgrst, 'reload schema';

-- ROLLBACK (somente antes de haver dado real):
-- drop function if exists public.consumir_demonstracao_primeiro_valor(text);
-- drop function if exists public.confirmar_demonstracao_otp(text, text);
-- drop function if exists public.finalizar_envio_demonstracao_otp(text, boolean);
-- drop function if exists public.preparar_demonstracao_otp(text, text, text, text, text, text, boolean, text, text, timestamptz);
-- drop table if exists public.demonstracoes_publicas;
