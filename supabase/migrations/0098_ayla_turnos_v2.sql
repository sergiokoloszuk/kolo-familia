-- V2A — coordenação estrutural de turnos da Ayla.
--
-- IMPORTANTE:
--   * esta migração é apenas preparada nesta frente; não deve ser aplicada em
--     produção antes da prova de backup/restauração da PEND-092;
--   * a configuração nasce DESLIGADA e o runtime exige também a feature flag;
--   * o portão de 10 segundos, prompts, modelos e regras de segurança não são
--     alterados por esta migração;
--   * num resultado externo desconhecido, nunca há reenvio automático.

create table if not exists public.ayla_turnos_v2_config (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by text
);

insert into public.ayla_turnos_v2_config (singleton, enabled, updated_by)
values (true, false, 'migration_0098')
on conflict (singleton) do nothing;

create table if not exists public.ayla_turnos_estado (
  family_account_id uuid primary key references public.family_accounts(id) on delete cascade,
  versao bigint not null default 0 check (versao >= 0),
  fencing_token bigint not null default 0 check (fencing_token >= 0),
  -- Não é FK de propósito: o valor é atribuído no BEFORE INSERT da própria
  -- ayla_messages, quando a linha referenciada ainda não existe.
  ultimo_inbound_id uuid,
  lease_id uuid,
  lease_worker_id text,
  lease_versao bigint,
  lease_fencing_token bigint,
  lease_expira_em timestamptz,
  updated_at timestamptz not null default now(),
  check ((lease_id is null) = (lease_expira_em is null)),
  check ((lease_id is null) = (lease_fencing_token is null)),
  check ((lease_id is null) = (lease_versao is null))
);

create table if not exists public.ayla_turnos_tentativas (
  id uuid primary key default gen_random_uuid(),
  family_account_id uuid not null references public.family_accounts(id) on delete cascade,
  lease_id uuid not null,
  worker_id text not null,
  versao bigint not null check (versao > 0),
  fencing_token bigint not null check (fencing_token > 0),
  inbound_ids uuid[] not null check (cardinality(inbound_ids) > 0),
  estado text not null check (estado in (
    'gerando', 'reservada', 'publicando', 'enviada', 'obsoleta',
    'expirada', 'falhou', 'ambigua', 'parcial', 'concluida'
  )),
  motivo text,
  iniciada_em timestamptz not null default now(),
  finalizada_em timestamptz,
  updated_at timestamptz not null default now(),
  unique (family_account_id, fencing_token),
  unique (lease_id)
);

create index if not exists ayla_turnos_tentativas_family_idx
  on public.ayla_turnos_tentativas (family_account_id, iniciada_em desc);
create index if not exists ayla_turnos_tentativas_abertas_idx
  on public.ayla_turnos_tentativas (updated_at)
  where finalizada_em is null;

create table if not exists public.ayla_turnos_outbox (
  id uuid primary key default gen_random_uuid(),
  tentativa_id uuid not null references public.ayla_turnos_tentativas(id) on delete restrict,
  family_account_id uuid not null references public.family_accounts(id) on delete cascade,
  versao bigint not null check (versao > 0),
  fencing_token bigint not null check (fencing_token > 0),
  parte text not null,
  estado text not null check (estado in (
    'reservada', 'enviando', 'enviada', 'falhou', 'ambigua', 'parcial', 'cancelada'
  )),
  payload jsonb not null,
  payload_hash text not null,
  tentativas_envio integer not null default 0 check (tentativas_envio >= 0),
  provider_message_ids text[] not null default '{}',
  erro_codigo text,
  erro_detalhe text,
  reservada_em timestamptz not null default now(),
  envio_iniciado_em timestamptz,
  finalizada_em timestamptz,
  updated_at timestamptz not null default now(),
  unique (tentativa_id, parte),
  unique (family_account_id, fencing_token, parte)
);

create index if not exists ayla_turnos_outbox_reconciliacao_idx
  on public.ayla_turnos_outbox (updated_at)
  where estado in ('enviando', 'ambigua', 'parcial');

alter table public.ayla_messages
  add column if not exists turno_versao bigint,
  add column if not exists turno_tentativa_id uuid references public.ayla_turnos_tentativas(id) on delete set null,
  add column if not exists turno_finalizado_em timestamptz,
  add column if not exists turno_desfecho text;

alter table public.ayla_messages
  drop constraint if exists ayla_messages_turno_desfecho_check;
alter table public.ayla_messages
  add constraint ayla_messages_turno_desfecho_check check (
    turno_desfecho is null or turno_desfecho in ('legado', 'enviada', 'ambigua', 'parcial')
  );

create index if not exists ayla_messages_turno_pendente_idx
  on public.ayla_messages (family_account_id, turno_versao, created_at)
  where direcao = 'inbound' and turno_finalizado_em is null;

comment on table public.ayla_turnos_outbox is
  'Outbox auditável da V2A. Estado enviando sem confirmação vira ambigua; nunca é reenviado automaticamente.';
comment on column public.ayla_turnos_estado.lease_fencing_token is
  'Token monotônico. Só o detentor atual pode reservar/publicar/finalizar.';
comment on column public.ayla_turnos_outbox.payload is
  'Payload durável necessário para auditoria/reconciliação; contém conteúdo da própria família e é restrito ao service_role.';

alter table public.ayla_turnos_v2_config enable row level security;
alter table public.ayla_turnos_estado enable row level security;
alter table public.ayla_turnos_tentativas enable row level security;
alter table public.ayla_turnos_outbox enable row level security;

revoke all on public.ayla_turnos_v2_config from anon, authenticated;
revoke all on public.ayla_turnos_estado from anon, authenticated;
revoke all on public.ayla_turnos_tentativas from anon, authenticated;
revoke all on public.ayla_turnos_outbox from anon, authenticated;
grant all on public.ayla_turnos_v2_config to service_role;
grant all on public.ayla_turnos_estado to service_role;
grant all on public.ayla_turnos_tentativas to service_role;
grant all on public.ayla_turnos_outbox to service_role;

create or replace function public.ayla_turno_v2_antes_inbound()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_enabled boolean;
  v_versao bigint;
begin
  if new.direcao <> 'inbound' then
    return new;
  end if;

  select enabled into v_enabled
    from public.ayla_turnos_v2_config
   where singleton = true;
  if coalesce(v_enabled, false) is not true then
    return new;
  end if;

  insert into public.ayla_turnos_estado (
    family_account_id, versao, fencing_token, ultimo_inbound_id, updated_at
  ) values (
    new.family_account_id, 1, 0, new.id, now()
  )
  on conflict (family_account_id) do update
    set versao = public.ayla_turnos_estado.versao + 1,
        ultimo_inbound_id = excluded.ultimo_inbound_id,
        updated_at = now()
  returning versao into v_versao;

  new.turno_versao := v_versao;
  return new;
end;
$$;

drop trigger if exists ayla_turno_v2_antes_inbound on public.ayla_messages;
create trigger ayla_turno_v2_antes_inbound
before insert on public.ayla_messages
for each row execute function public.ayla_turno_v2_antes_inbound();

create or replace function public.ayla_turno_v2_reivindicar(
  p_family_account_id uuid,
  p_worker_id text,
  p_lease_seconds integer default 180,
  p_limite integer default 12
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_enabled boolean;
  v_estado public.ayla_turnos_estado%rowtype;
  v_lease_id uuid := gen_random_uuid();
  v_tentativa_id uuid := gen_random_uuid();
  v_ids uuid[];
  v_textos text[];
  v_criados timestamptz[];
begin
  select enabled into v_enabled
    from public.ayla_turnos_v2_config
   where singleton = true;
  if coalesce(v_enabled, false) is not true then
    return jsonb_build_object('status', 'desligado');
  end if;

  insert into public.ayla_turnos_estado (family_account_id)
  values (p_family_account_id)
  on conflict (family_account_id) do nothing;

  select * into v_estado
    from public.ayla_turnos_estado
   where family_account_id = p_family_account_id
   for update;

  -- Mensagens que chegaram no intervalo flag-off → flag-on recebem uma única
  -- versão, sem serem perdidas nem misturadas com outra família.
  if exists (
    select 1 from public.ayla_messages
     where family_account_id = p_family_account_id
       and direcao = 'inbound'
       and turno_versao is null
       and turno_finalizado_em is null
       and processada_em is null
  ) then
    v_estado.versao := v_estado.versao + 1;
    update public.ayla_messages
       set turno_versao = v_estado.versao
     where family_account_id = p_family_account_id
       and direcao = 'inbound'
       and turno_versao is null
       and turno_finalizado_em is null
       and processada_em is null;
    update public.ayla_turnos_estado
       set versao = v_estado.versao, updated_at = now()
     where family_account_id = p_family_account_id;
  end if;

  if v_estado.lease_id is not null and v_estado.lease_expira_em > clock_timestamp() then
    return jsonb_build_object(
      'status', 'ocupado',
      'versao', v_estado.versao,
      'lease_expira_em', v_estado.lease_expira_em
    );
  end if;

  select array_agg(id order by created_at, id),
         array_agg(coalesce(texto, '') order by created_at, id),
         array_agg(created_at order by created_at, id)
    into v_ids, v_textos, v_criados
    from (
      select id, texto, created_at
        from public.ayla_messages
       where family_account_id = p_family_account_id
         and direcao = 'inbound'
         and turno_finalizado_em is null
         and turno_versao is not null
         and turno_versao <= v_estado.versao
         and (processada_em is null or turno_tentativa_id is not null)
       order by created_at desc, id desc
       limit greatest(1, least(p_limite, 50))
    ) pendentes;

  if coalesce(cardinality(v_ids), 0) = 0 then
    update public.ayla_turnos_estado
       set lease_id = null,
           lease_worker_id = null,
           lease_versao = null,
           lease_fencing_token = null,
           lease_expira_em = null,
           updated_at = now()
     where family_account_id = p_family_account_id;
    return jsonb_build_object('status', 'sem_pendente', 'versao', v_estado.versao);
  end if;

  v_estado.fencing_token := v_estado.fencing_token + 1;
  update public.ayla_turnos_estado
     set fencing_token = v_estado.fencing_token,
         lease_id = v_lease_id,
         lease_worker_id = left(p_worker_id, 180),
         lease_versao = v_estado.versao,
         lease_fencing_token = v_estado.fencing_token,
         lease_expira_em = clock_timestamp() + make_interval(secs => greatest(15, least(p_lease_seconds, 900))),
         updated_at = now()
   where family_account_id = p_family_account_id;

  insert into public.ayla_turnos_tentativas (
    id, family_account_id, lease_id, worker_id, versao, fencing_token, inbound_ids, estado
  ) values (
    v_tentativa_id, p_family_account_id, v_lease_id, left(p_worker_id, 180),
    v_estado.versao, v_estado.fencing_token, v_ids, 'gerando'
  );

  update public.ayla_messages
     set processada_em = coalesce(processada_em, now()),
         turno_tentativa_id = v_tentativa_id
   where id = any(v_ids);

  return jsonb_build_object(
    'status', 'reivindicado',
    'tentativa_id', v_tentativa_id,
    'lease_id', v_lease_id,
    'versao', v_estado.versao,
    'fencing_token', v_estado.fencing_token,
    'lease_expira_em', clock_timestamp() + make_interval(secs => greatest(15, least(p_lease_seconds, 900))),
    'inbound_ids', to_jsonb(v_ids),
    'textos', to_jsonb(v_textos),
    'criados_em', to_jsonb(v_criados)
  );
end;
$$;

create or replace function public.ayla_turno_v2_reservar_publicacao(
  p_family_account_id uuid,
  p_tentativa_id uuid,
  p_lease_id uuid,
  p_versao bigint,
  p_fencing_token bigint,
  p_parte text,
  p_payload jsonb,
  p_payload_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_estado public.ayla_turnos_estado%rowtype;
  v_outbox_id uuid;
begin
  select * into v_estado
    from public.ayla_turnos_estado
   where family_account_id = p_family_account_id
   for update;

  -- A tentativa é parte da mesma capacidade distribuída. Não basta validar a
  -- linha de estado e depois confiar em um UUID recebido pelo service role:
  -- parâmetros cruzados nunca podem criar uma outbox entre famílias.
  perform 1
    from public.ayla_turnos_tentativas
   where id = p_tentativa_id
     and family_account_id = p_family_account_id
     and lease_id = p_lease_id
     and versao = p_versao
     and fencing_token = p_fencing_token
     and finalizada_em is null
   for update;
  if not found then
    return jsonb_build_object('status', 'fence_rejeitado');
  end if;

  if v_estado.family_account_id is null
     or v_estado.versao <> p_versao
     or v_estado.lease_id is distinct from p_lease_id
     or v_estado.lease_fencing_token is distinct from p_fencing_token
     or v_estado.lease_expira_em <= clock_timestamp() then
    update public.ayla_turnos_tentativas
       set estado = 'obsoleta', motivo = 'reserva_rejeitada', finalizada_em = now(), updated_at = now()
     where id = p_tentativa_id
       and family_account_id = p_family_account_id
       and lease_id = p_lease_id
       and fencing_token = p_fencing_token
       and finalizada_em is null;
    update public.ayla_turnos_estado
       set lease_id = null, lease_worker_id = null, lease_versao = null,
           lease_fencing_token = null, lease_expira_em = null, updated_at = now()
     where family_account_id = p_family_account_id
       and lease_id = p_lease_id
       and lease_fencing_token = p_fencing_token;
    return jsonb_build_object('status', 'obsoleta');
  end if;

  insert into public.ayla_turnos_outbox (
    tentativa_id, family_account_id, versao, fencing_token, parte,
    estado, payload, payload_hash
  ) values (
    p_tentativa_id, p_family_account_id, p_versao, p_fencing_token,
    left(p_parte, 100), 'reservada', p_payload, p_payload_hash
  )
  on conflict (tentativa_id, parte) do update
    set payload = excluded.payload,
        payload_hash = excluded.payload_hash,
        updated_at = now()
    where public.ayla_turnos_outbox.estado = 'reservada'
      and public.ayla_turnos_outbox.payload_hash = excluded.payload_hash
  returning id into v_outbox_id;

  if v_outbox_id is null then
    return jsonb_build_object('status', 'conflito_payload');
  end if;

  update public.ayla_turnos_tentativas
     set estado = 'reservada', updated_at = now()
   where id = p_tentativa_id
     and family_account_id = p_family_account_id
     and lease_id = p_lease_id
     and fencing_token = p_fencing_token;
  return jsonb_build_object('status', 'reservada', 'outbox_id', v_outbox_id);
end;
$$;

create or replace function public.ayla_turno_v2_iniciar_envio(
  p_family_account_id uuid,
  p_tentativa_id uuid,
  p_lease_id uuid,
  p_versao bigint,
  p_fencing_token bigint,
  p_outbox_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_estado public.ayla_turnos_estado%rowtype;
  v_atualizadas integer;
begin
  select * into v_estado
    from public.ayla_turnos_estado
   where family_account_id = p_family_account_id
   for update;

  perform 1
    from public.ayla_turnos_tentativas
   where id = p_tentativa_id
     and family_account_id = p_family_account_id
     and lease_id = p_lease_id
     and versao = p_versao
     and fencing_token = p_fencing_token
     and finalizada_em is null
   for update;
  if not found then
    return jsonb_build_object('status', 'fence_rejeitado');
  end if;

  if v_estado.family_account_id is null
     or v_estado.versao <> p_versao
     or v_estado.lease_id is distinct from p_lease_id
     or v_estado.lease_fencing_token is distinct from p_fencing_token
     or v_estado.lease_expira_em <= clock_timestamp() then
    update public.ayla_turnos_outbox
       set estado = 'cancelada', erro_codigo = 'TURNO_OBSOLETO', finalizada_em = now(), updated_at = now()
     where id = p_outbox_id
       and tentativa_id = p_tentativa_id
       and family_account_id = p_family_account_id
       and fencing_token = p_fencing_token
       and estado = 'reservada';
    update public.ayla_turnos_tentativas
       set estado = 'obsoleta', motivo = 'inicio_envio_rejeitado', finalizada_em = now(), updated_at = now()
     where id = p_tentativa_id
       and family_account_id = p_family_account_id
       and lease_id = p_lease_id
       and fencing_token = p_fencing_token
       and finalizada_em is null;
    update public.ayla_turnos_estado
       set lease_id = null, lease_worker_id = null, lease_versao = null,
           lease_fencing_token = null, lease_expira_em = null, updated_at = now()
     where family_account_id = p_family_account_id
       and lease_id = p_lease_id
       and lease_fencing_token = p_fencing_token;
    return jsonb_build_object('status', 'obsoleta');
  end if;

  update public.ayla_turnos_outbox
     set estado = 'enviando',
         tentativas_envio = tentativas_envio + 1,
         envio_iniciado_em = clock_timestamp(),
         updated_at = now()
   where id = p_outbox_id
     and tentativa_id = p_tentativa_id
     and family_account_id = p_family_account_id
     and versao = p_versao
     and fencing_token = p_fencing_token
     and estado = 'reservada';
  get diagnostics v_atualizadas = row_count;
  if v_atualizadas <> 1 then
    return jsonb_build_object('status', 'nao_reservada');
  end if;

  update public.ayla_turnos_tentativas
     set estado = 'publicando', updated_at = now()
   where id = p_tentativa_id
     and family_account_id = p_family_account_id
     and lease_id = p_lease_id
     and fencing_token = p_fencing_token;
  return jsonb_build_object('status', 'enviando');
end;
$$;

create or replace function public.ayla_turno_v2_finalizar_envio(
  p_family_account_id uuid,
  p_tentativa_id uuid,
  p_fencing_token bigint,
  p_outbox_id uuid,
  p_resultado text,
  p_provider_message_ids text[] default '{}',
  p_erro_codigo text default null,
  p_erro_detalhe text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_estado_outbox text;
  v_estado_tentativa text;
  v_desfecho text;
  v_inbound_ids uuid[];
begin
  if p_resultado not in ('enviada', 'falhou', 'ambigua', 'parcial') then
    raise exception 'resultado inválido';
  end if;

  select inbound_ids into v_inbound_ids
    from public.ayla_turnos_tentativas
   where id = p_tentativa_id
     and family_account_id = p_family_account_id
     and fencing_token = p_fencing_token;
  if not found then
    return jsonb_build_object('status', 'fence_rejeitado');
  end if;

  v_estado_outbox := p_resultado;
  v_estado_tentativa := p_resultado;
  update public.ayla_turnos_outbox
     set estado = v_estado_outbox,
         provider_message_ids = coalesce(p_provider_message_ids, '{}'),
         erro_codigo = left(p_erro_codigo, 100),
         erro_detalhe = left(p_erro_detalhe, 1000),
         finalizada_em = now(),
         updated_at = now()
   where id = p_outbox_id
     and tentativa_id = p_tentativa_id
     and family_account_id = p_family_account_id
     and fencing_token = p_fencing_token
     and estado = 'enviando';
  if not found then
    return jsonb_build_object('status', 'estado_rejeitado');
  end if;

  update public.ayla_turnos_tentativas
     set estado = v_estado_tentativa,
         motivo = left(p_erro_codigo, 100),
         updated_at = now()
   where id = p_tentativa_id
     and family_account_id = p_family_account_id
     and fencing_token = p_fencing_token;

  -- Enviada, ambígua e parcial são terminais para estes inbounds. Repeti-los
  -- poderia duplicar uma mensagem que o provedor aceitou sem responder.
  if p_resultado in ('enviada', 'ambigua', 'parcial') then
    v_desfecho := p_resultado;
    update public.ayla_messages
       set turno_finalizado_em = coalesce(turno_finalizado_em, now()),
           turno_desfecho = coalesce(turno_desfecho, v_desfecho),
           processada_em = coalesce(processada_em, now())
     where id = any(v_inbound_ids)
       and family_account_id = p_family_account_id;
  end if;

  return jsonb_build_object('status', p_resultado);
end;
$$;

create or replace function public.ayla_turno_v2_concluir(
  p_family_account_id uuid,
  p_tentativa_id uuid,
  p_lease_id uuid,
  p_fencing_token bigint,
  p_motivo text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_estado_atual text;
begin
  perform 1
    from public.ayla_turnos_estado
   where family_account_id = p_family_account_id
     and lease_id = p_lease_id
     and lease_fencing_token = p_fencing_token
   for update;
  if not found then
    return jsonb_build_object('status', 'fence_rejeitado');
  end if;

  select estado into v_estado_atual
    from public.ayla_turnos_tentativas
   where id = p_tentativa_id
     and family_account_id = p_family_account_id
     and lease_id = p_lease_id
     and fencing_token = p_fencing_token
   for update;
  if not found then
    return jsonb_build_object('status', 'fence_rejeitado');
  end if;

  -- Se já existe publicação reservada/em andamento ou a execução caiu, o
  -- lease fica intacto. O recovery é quem decide com informação durável; uma
  -- liberação otimista aqui reabriria a corrida que a V2A elimina.
  if v_estado_atual in ('reservada', 'publicando') or p_motivo = 'null_excecao' then
    return jsonb_build_object('status', 'aguardando_recuperacao');
  end if;

  -- Caminho tratado sem publicação externa (comando/ação determinística).
  if v_estado_atual = 'gerando' then
    update public.ayla_messages
       set turno_finalizado_em = coalesce(turno_finalizado_em, now()),
           turno_desfecho = coalesce(turno_desfecho, 'legado')
     where turno_tentativa_id = p_tentativa_id
       and family_account_id = p_family_account_id;
  end if;

  update public.ayla_turnos_tentativas
     set estado = case
           when v_estado_atual in ('enviada', 'ambigua', 'parcial', 'obsoleta', 'expirada', 'falhou')
             then v_estado_atual
           else 'concluida'
         end,
         motivo = coalesce(motivo, left(p_motivo, 180)),
         finalizada_em = coalesce(finalizada_em, now()),
         updated_at = now()
   where id = p_tentativa_id;

  update public.ayla_turnos_estado
     set lease_id = null, lease_worker_id = null, lease_versao = null,
         lease_fencing_token = null, lease_expira_em = null, updated_at = now()
   where family_account_id = p_family_account_id
     and lease_id = p_lease_id
     and lease_fencing_token = p_fencing_token;
  return jsonb_build_object('status', 'concluida');
end;
$$;

create or replace function public.ayla_turno_v2_recuperar_expiradas(
  p_limite integer default 25
)
returns table (
  family_account_id uuid,
  desfecho text,
  tentativa_id uuid
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_estado record;
  v_em_envio boolean;
  v_tem_terminal boolean;
  v_tem_inconclusiva boolean;
  v_tem_reservada boolean;
begin
  for v_estado in
    select e.family_account_id, e.lease_id, e.lease_fencing_token, t.id as tentativa_id,
           t.inbound_ids
      from public.ayla_turnos_estado e
      join public.ayla_turnos_tentativas t
        on t.lease_id = e.lease_id
       and t.family_account_id = e.family_account_id
       and t.fencing_token = e.lease_fencing_token
     where e.lease_expira_em <= clock_timestamp()
     order by e.lease_expira_em
     limit greatest(1, least(p_limite, 100))
     for update of e skip locked
  loop
    select
      coalesce(bool_or(o.estado = 'enviando'), false),
      coalesce(bool_or(o.estado in ('enviada', 'ambigua', 'parcial')), false),
      coalesce(bool_or(o.estado in ('ambigua', 'parcial')), false),
      coalesce(bool_or(o.estado = 'reservada'), false)
      into v_em_envio, v_tem_terminal, v_tem_inconclusiva, v_tem_reservada
      from public.ayla_turnos_outbox o
     where o.tentativa_id = v_estado.tentativa_id
       and o.family_account_id = v_estado.family_account_id;

    if v_em_envio then
      update public.ayla_turnos_outbox o
         set estado = 'ambigua', erro_codigo = 'EXECUCAO_INTERROMPIDA',
             erro_detalhe = 'Resultado externo desconhecido; reenvio automático bloqueado.',
             finalizada_em = now(), updated_at = now()
       where o.tentativa_id = v_estado.tentativa_id and o.estado = 'enviando';
      update public.ayla_turnos_outbox o
         set estado = 'cancelada', erro_codigo = 'RECOVERY_APOS_INICIO_ENVIO',
             erro_detalhe = 'Outra parte ficou ambígua; reenvio automático bloqueado.',
             finalizada_em = now(), updated_at = now()
       where o.tentativa_id = v_estado.tentativa_id and o.estado = 'reservada';
      update public.ayla_turnos_tentativas t
         set estado = 'ambigua', motivo = 'execucao_interrompida_apos_inicio_envio',
             finalizada_em = now(), updated_at = now()
       where t.id = v_estado.tentativa_id;
      update public.ayla_messages m
         set turno_finalizado_em = coalesce(turno_finalizado_em, now()),
             turno_desfecho = coalesce(turno_desfecho, 'ambigua')
       where m.id = any(v_estado.inbound_ids);
      family_account_id := v_estado.family_account_id;
      desfecho := 'ambigua_sem_reenvio';
      tentativa_id := v_estado.tentativa_id;
    elsif v_tem_terminal then
      -- Pelo menos uma parte já foi aceita ou ficou inconclusiva. Reabrir os
      -- inbounds repetiria a parte anterior; partes apenas reservadas são
      -- canceladas e a reconciliação segue pela outbox.
      update public.ayla_turnos_outbox o
         set estado = 'cancelada', erro_codigo = 'RECOVERY_APOS_PARTE_TERMINAL',
             erro_detalhe = 'Parte anterior já terminal; reenvio automático bloqueado.',
             finalizada_em = now(), updated_at = now()
       where o.tentativa_id = v_estado.tentativa_id and o.estado = 'reservada';
      update public.ayla_turnos_tentativas t
         set estado = case
               when v_tem_inconclusiva then 'ambigua'
               when v_tem_reservada then 'parcial'
               else 'enviada'
             end,
             motivo = case
               when v_tem_inconclusiva then 'parte_inconclusiva_sem_reenvio'
               when v_tem_reservada then 'queda_apos_parte_enviada'
               else 'queda_apos_envio_finalizado'
             end,
             finalizada_em = now(), updated_at = now()
       where t.id = v_estado.tentativa_id;
      update public.ayla_messages m
         set turno_finalizado_em = coalesce(turno_finalizado_em, now()),
             turno_desfecho = coalesce(
               turno_desfecho,
               case when v_tem_inconclusiva or v_tem_reservada then 'parcial' else 'enviada' end
             )
       where m.id = any(v_estado.inbound_ids);
      family_account_id := v_estado.family_account_id;
      desfecho := case
        when v_tem_inconclusiva then 'ambigua_sem_reenvio'
        when v_tem_reservada then 'parcial_sem_reenvio'
        else 'finalizada_sem_reenvio'
      end;
      tentativa_id := v_estado.tentativa_id;
    else
      update public.ayla_turnos_outbox o
         set estado = 'cancelada', erro_codigo = 'LEASE_EXPIRADO_ANTES_ENVIO',
             finalizada_em = now(), updated_at = now()
       where o.tentativa_id = v_estado.tentativa_id and o.estado = 'reservada';
      update public.ayla_turnos_tentativas t
         set estado = 'expirada', motivo = 'lease_expirado_antes_envio',
             finalizada_em = now(), updated_at = now()
       where t.id = v_estado.tentativa_id;
      update public.ayla_messages m
         set processada_em = null, turno_tentativa_id = null
       where m.id = any(v_estado.inbound_ids)
         and m.turno_finalizado_em is null;
      family_account_id := v_estado.family_account_id;
      desfecho := 'reprocessar';
      tentativa_id := v_estado.tentativa_id;
    end if;

    update public.ayla_turnos_estado e
       set lease_id = null, lease_worker_id = null, lease_versao = null,
           lease_fencing_token = null, lease_expira_em = null, updated_at = now()
     where e.family_account_id = v_estado.family_account_id
       and e.lease_id = v_estado.lease_id
       and e.lease_fencing_token = v_estado.lease_fencing_token;
    return next;
  end loop;
end;
$$;

revoke all on function public.ayla_turno_v2_reivindicar(uuid, text, integer, integer) from public, anon, authenticated;
revoke all on function public.ayla_turno_v2_reservar_publicacao(uuid, uuid, uuid, bigint, bigint, text, jsonb, text) from public, anon, authenticated;
revoke all on function public.ayla_turno_v2_iniciar_envio(uuid, uuid, uuid, bigint, bigint, uuid) from public, anon, authenticated;
revoke all on function public.ayla_turno_v2_finalizar_envio(uuid, uuid, bigint, uuid, text, text[], text, text) from public, anon, authenticated;
revoke all on function public.ayla_turno_v2_concluir(uuid, uuid, uuid, bigint, text) from public, anon, authenticated;
revoke all on function public.ayla_turno_v2_recuperar_expiradas(integer) from public, anon, authenticated;
grant execute on function public.ayla_turno_v2_reivindicar(uuid, text, integer, integer) to service_role;
grant execute on function public.ayla_turno_v2_reservar_publicacao(uuid, uuid, uuid, bigint, bigint, text, jsonb, text) to service_role;
grant execute on function public.ayla_turno_v2_iniciar_envio(uuid, uuid, uuid, bigint, bigint, uuid) to service_role;
grant execute on function public.ayla_turno_v2_finalizar_envio(uuid, uuid, bigint, uuid, text, text[], text, text) to service_role;
grant execute on function public.ayla_turno_v2_concluir(uuid, uuid, uuid, bigint, text) to service_role;
grant execute on function public.ayla_turno_v2_recuperar_expiradas(integer) to service_role;

-- PEND-119: o procedimento de publicação precisa recarregar o schema após a
-- migração, pois novas colunas e RPCs dependem do cache do PostgREST.
notify pgrst, 'reload schema';
