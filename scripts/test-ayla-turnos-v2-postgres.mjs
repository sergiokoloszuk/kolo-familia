import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import pg from "pg";

const { Client, Pool } = pg;
const host = process.env.AYLA_V2_TEST_PGHOST ?? "127.0.0.1";
const port = Number(process.env.AYLA_V2_TEST_PGPORT ?? "55439");
const database = "ayla_v2_test";
const conexaoBase = { host, port, user: "postgres", password: "", ssl: false };

function exigir(condicao, mensagem) {
  if (!condicao) throw new Error(mensagem);
}

async function rpc(pool, nome, args) {
  const placeholders = args.map((_, i) => `$${i + 1}`).join(", ");
  const { rows } = await pool.query(`select public.${nome}(${placeholders}) as resultado`, args);
  return rows[0]?.resultado;
}

async function familia(pool, sufixo) {
  const userId = randomUUID();
  const familyId = randomUUID();
  await pool.query("insert into auth.users (id) values ($1)", [userId]);
  await pool.query(
    "insert into public.family_accounts (id, user_id, whatsapp_e164) values ($1, $2, $3)",
    [familyId, userId, `+55119${String(Math.floor(Math.random() * 1e8)).padStart(8, "0")}`],
  );
  return { familyId, sufixo };
}

async function inbound(pool, familyId, texto) {
  const id = randomUUID();
  const { rows } = await pool.query(
    `insert into public.ayla_messages
       (id, family_account_id, direcao, texto, recebida_em)
     values ($1, $2, 'inbound', $3, clock_timestamp())
     returning id, turno_versao`,
    [id, familyId, texto],
  );
  return rows[0];
}

async function reivindicar(pool, familyId, worker) {
  return rpc(pool, "ayla_turno_v2_reivindicar", [familyId, worker, 180, 12]);
}

async function reservar(pool, claim, familyId, parte = "texto-1") {
  return rpc(pool, "ayla_turno_v2_reservar_publicacao", [
    familyId,
    claim.tentativa_id,
    claim.lease_id,
    claim.versao,
    claim.fencing_token,
    parte,
    JSON.stringify({ tipo: "texto", phone: "+5511999999999", texto: "resposta teste" }),
    "hash-teste",
  ]);
}

async function iniciar(pool, claim, familyId, outboxId) {
  return rpc(pool, "ayla_turno_v2_iniciar_envio", [
    familyId,
    claim.tentativa_id,
    claim.lease_id,
    claim.versao,
    claim.fencing_token,
    outboxId,
  ]);
}

async function finalizar(pool, claim, familyId, outboxId, resultado = "enviada") {
  return rpc(pool, "ayla_turno_v2_finalizar_envio", [
    familyId,
    claim.tentativa_id,
    claim.fencing_token,
    outboxId,
    resultado,
    resultado === "enviada" ? ["zapi-teste"] : [],
    null,
    null,
  ]);
}

const admin = new Client({ ...conexaoBase, database: "postgres" });
let pool;
const evidencias = [];

try {
  await admin.connect();
  await admin.query(`drop database if exists ${database} with (force)`);
  await admin.query(`create database ${database}`);
  pool = new Pool({ ...conexaoBase, database, max: 12 });

  await pool.query(`
    create extension if not exists pgcrypto;
    do $$ begin create role anon; exception when duplicate_object then null; end $$;
    do $$ begin create role authenticated; exception when duplicate_object then null; end $$;
    do $$ begin create role service_role; exception when duplicate_object then null; end $$;
    create schema auth;
    create table auth.users (id uuid primary key);
    create table public.family_accounts (
      id uuid primary key default gen_random_uuid(),
      user_id uuid not null unique references auth.users(id),
      whatsapp_e164 text not null,
      created_at timestamptz not null default now()
    );
    create table public.membros_atipicos (
      id uuid primary key default gen_random_uuid(),
      family_account_id uuid not null references public.family_accounts(id) on delete cascade
    );
    create table public.ayla_messages (
      id uuid primary key default gen_random_uuid(),
      family_account_id uuid not null references public.family_accounts(id) on delete cascade,
      membro_atipico_id uuid references public.membros_atipicos(id) on delete cascade,
      direcao text not null check (direcao in ('inbound','outbound')),
      category text,
      tipo text,
      texto text,
      midia_url text,
      midia_tipo text,
      metadata jsonb,
      enviada_em timestamptz,
      recebida_em timestamptz,
      respondeu boolean,
      processada_em timestamptz,
      zaap_message_id text,
      created_at timestamptz not null default clock_timestamp()
    );
  `);
  const migration = await readFile(
    new URL("../supabase/migrations/0098_ayla_turnos_v2.sql", import.meta.url),
    "utf8",
  );
  await pool.query(migration);

  // Flag desligada: nenhuma versão/estado é criado e o legado permanece livre.
  const fOff = await familia(pool, "flag-off");
  const mOff = await inbound(pool, fOff.familyId, "legado");
  const estadoOff = await pool.query(
    "select count(*)::int as n from public.ayla_turnos_estado where family_account_id = $1",
    [fOff.familyId],
  );
  exigir(mOff.turno_versao === null && estadoOff.rows[0].n === 0, "flag-off alterou o fluxo legado");
  evidencias.push({ cenario: "flag_off", status: "PASSOU", estado_criado: false });

  await pool.query(
    "update public.ayla_turnos_v2_config set enabled = true, updated_by = 'teste_descartavel' where singleton",
  );

  // 1. Nova mensagem imediatamente antes da reserva: resposta velha obsoleta.
  const fReserva = await familia(pool, "antes-reserva");
  const primeira = await inbound(pool, fReserva.familyId, "primeira parte");
  const claimVelho = await reivindicar(pool, fReserva.familyId, "instancia-a");
  const segunda = await inbound(pool, fReserva.familyId, "complemento imediatamente antes da reserva");
  const reservaVelha = await reservar(pool, claimVelho, fReserva.familyId);
  const outboxVelha = await pool.query(
    "select count(*)::int as n from public.ayla_turnos_outbox where tentativa_id = $1",
    [claimVelho.tentativa_id],
  );
  exigir(
    Number(primeira.turno_versao) === 1 && Number(segunda.turno_versao) === 2,
    `versão não foi monotônica: ${primeira.turno_versao} → ${segunda.turno_versao}`,
  );
  exigir(reservaVelha.status === "obsoleta", "resposta velha foi reservada");
  exigir(outboxVelha.rows[0].n === 0, "outbox obsoleta foi criada");
  const claimNovo = await reivindicar(pool, fReserva.familyId, "instancia-b");
  exigir(claimNovo.status === "reivindicado", "turno atualizado não foi retomado");
  exigir(claimNovo.inbound_ids.length === 2, "mensagem anterior se perdeu na invalidação");
  evidencias.push({
    cenario: "nova_mensagem_antes_reserva",
    status: "PASSOU",
    versoes: [primeira.turno_versao, segunda.turno_versao],
    reserva_antiga: reservaVelha.status,
    mensagens_retomadas: claimNovo.inbound_ids.length,
  });
  await rpc(pool, "ayla_turno_v2_concluir", [
    fReserva.familyId,
    claimNovo.tentativa_id,
    claimNovo.lease_id,
    claimNovo.fencing_token,
    "teste_concluido",
  ]);

  // 1b. A corrida prioritária: inbound depois da reserva e antes do envio.
  const fAntesEnvio = await familia(pool, "antes-envio");
  await inbound(pool, fAntesEnvio.familyId, "mensagem completa");
  const claimAntesEnvio = await reivindicar(pool, fAntesEnvio.familyId, "instancia-reservou");
  const reservaAntesEnvio = await reservar(pool, claimAntesEnvio, fAntesEnvio.familyId);
  await inbound(pool, fAntesEnvio.familyId, "complemento entre reserva e envio");
  const inicioObsoleto = await iniciar(
    pool,
    claimAntesEnvio,
    fAntesEnvio.familyId,
    reservaAntesEnvio.outbox_id,
  );
  const outboxCancelada = await pool.query(
    "select estado, tentativas_envio from public.ayla_turnos_outbox where id = $1",
    [reservaAntesEnvio.outbox_id],
  );
  exigir(inicioObsoleto.status === "obsoleta", "inbound pré-envio não invalidou a reserva");
  exigir(
    outboxCancelada.rows[0].estado === "cancelada" &&
      outboxCancelada.rows[0].tentativas_envio === 0,
    "outbox obsoleta chegou ao provedor",
  );
  const claimAtualizado = await reivindicar(pool, fAntesEnvio.familyId, "instancia-atualizada");
  exigir(claimAtualizado.inbound_ids.length === 2, "mensagens se perderam na invalidação pré-envio");
  evidencias.push({
    cenario: "nova_mensagem_entre_reserva_e_envio",
    status: "PASSOU",
    inicio_antigo: inicioObsoleto.status,
    tentativas_envio: outboxCancelada.rows[0].tentativas_envio,
    mensagens_retomadas: claimAtualizado.inbound_ids.length,
  });
  await rpc(pool, "ayla_turno_v2_concluir", [
    fAntesEnvio.familyId,
    claimAtualizado.tentativa_id,
    claimAtualizado.lease_id,
    claimAtualizado.fencing_token,
    "teste_concluido",
  ]);

  // 2. Duas instâncias disputam a mesma família; famílias distintas não se bloqueiam.
  const fConc = await familia(pool, "concorrencia");
  await inbound(pool, fConc.familyId, "uma mensagem");
  const [c1, c2] = await Promise.all([
    reivindicar(pool, fConc.familyId, "instancia-1"),
    reivindicar(pool, fConc.familyId, "instancia-2"),
  ]);
  const statuses = [c1.status, c2.status].sort();
  exigir(statuses.join(",") === "ocupado,reivindicado", `concorrência inesperada: ${statuses}`);
  const vencedor = c1.status === "reivindicado" ? c1 : c2;
  const fIsoA = await familia(pool, "iso-a");
  const fIsoB = await familia(pool, "iso-b");
  await Promise.all([inbound(pool, fIsoA.familyId, "família A"), inbound(pool, fIsoB.familyId, "família B")]);
  const [isoA, isoB] = await Promise.all([
    reivindicar(pool, fIsoA.familyId, "instancia-a"),
    reivindicar(pool, fIsoB.familyId, "instancia-b"),
  ]);
  exigir(isoA.status === "reivindicado" && isoB.status === "reivindicado", "famílias se bloquearam");
  exigir(isoA.inbound_ids[0] !== isoB.inbound_ids[0], "inbounds cruzaram famílias");
  const cruzada = await rpc(pool, "ayla_turno_v2_reservar_publicacao", [
    fIsoA.familyId,
    isoB.tentativa_id,
    isoA.lease_id,
    isoA.versao,
    isoA.fencing_token,
    "cruzada",
    JSON.stringify({ tipo: "texto", texto: "não pode sair" }),
    "hash-cruzado",
  ]);
  const outboxCruzada = await pool.query(
    "select count(*)::int as n from public.ayla_turnos_outbox where parte = 'cruzada'",
  );
  exigir(cruzada.status === "fence_rejeitado", "tentativa cruzada entre famílias foi aceita");
  exigir(outboxCruzada.rows[0].n === 0, "outbox cruzada entre famílias foi criada");
  evidencias.push({
    cenario: "concorrencia_e_isolamento",
    status: "PASSOU",
    mesma_familia: statuses,
    fences_familias_distintas: [isoA.fencing_token, isoB.fencing_token],
    parametros_cruzados: cruzada.status,
  });
  for (const [f, c] of [[fConc, vencedor], [fIsoA, isoA], [fIsoB, isoB]]) {
    await rpc(pool, "ayla_turno_v2_concluir", [f.familyId, c.tentativa_id, c.lease_id, c.fencing_token, "teste_concluido"]);
  }

  // 3. Queda antes do envio: lease expira, mensagem volta à fila e fencing avança.
  const fRec = await familia(pool, "recuperacao");
  const mRec = await inbound(pool, fRec.familyId, "recuperar sem perder");
  const claimRec = await reivindicar(pool, fRec.familyId, "instancia-que-caiu");
  await pool.query(
    "update public.ayla_turnos_estado set lease_expira_em = clock_timestamp() - interval '1 second' where family_account_id = $1",
    [fRec.familyId],
  );
  const recuperadas = await pool.query("select * from public.ayla_turno_v2_recuperar_expiradas(10)");
  const linhaRec = recuperadas.rows.find((r) => r.family_account_id === fRec.familyId);
  exigir(linhaRec?.desfecho === "reprocessar", "queda pré-envio não virou reprocessamento");
  const mensagemRec = await pool.query(
    "select processada_em, turno_tentativa_id, turno_finalizado_em from public.ayla_messages where id = $1",
    [mRec.id],
  );
  exigir(mensagemRec.rows[0].processada_em === null, "mensagem não voltou à fila");
  exigir(mensagemRec.rows[0].turno_finalizado_em === null, "mensagem foi finalizada indevidamente");
  const claimRec2 = await reivindicar(pool, fRec.familyId, "instancia-recuperadora");
  exigir(claimRec2.fencing_token > claimRec.fencing_token, "fencing token não avançou na recuperação");
  evidencias.push({
    cenario: "recuperacao_pre_envio",
    status: "PASSOU",
    desfecho: linhaRec.desfecho,
    fencing: [claimRec.fencing_token, claimRec2.fencing_token],
  });
  await rpc(pool, "ayla_turno_v2_concluir", [fRec.familyId, claimRec2.tentativa_id, claimRec2.lease_id, claimRec2.fencing_token, "teste_concluido"]);

  // 3b. Duas recuperações concorrentes usam SKIP LOCKED e não tomam a mesma família.
  const fRecA = await familia(pool, "recovery-concorrente-a");
  const fRecB = await familia(pool, "recovery-concorrente-b");
  await Promise.all([inbound(pool, fRecA.familyId, "A"), inbound(pool, fRecB.familyId, "B")]);
  await Promise.all([
    reivindicar(pool, fRecA.familyId, "worker-a-caiu"),
    reivindicar(pool, fRecB.familyId, "worker-b-caiu"),
  ]);
  await pool.query(
    "update public.ayla_turnos_estado set lease_expira_em = clock_timestamp() - interval '1 second' where family_account_id = any($1::uuid[])",
    [[fRecA.familyId, fRecB.familyId]],
  );
  const [recConcA, recConcB] = await Promise.all([
    pool.query("select * from public.ayla_turno_v2_recuperar_expiradas(1)"),
    pool.query("select * from public.ayla_turno_v2_recuperar_expiradas(1)"),
  ]);
  const familiasRecuperadas = [...recConcA.rows, ...recConcB.rows].map((r) => r.family_account_id);
  exigir(familiasRecuperadas.length === 2, "recuperações concorrentes não dividiram o trabalho");
  exigir(new Set(familiasRecuperadas).size === 2, "mesma família foi recuperada duas vezes");
  evidencias.push({
    cenario: "recuperacoes_concorrentes",
    status: "PASSOU",
    familias_distintas: new Set(familiasRecuperadas).size,
  });

  // 3c. Queda depois de uma parte aceita não pode reabrir o turno inteiro.
  const fPosEnvio = await familia(pool, "pos-envio");
  await inbound(pool, fPosEnvio.familyId, "resposta em mais de uma parte");
  const claimPosEnvio = await reivindicar(pool, fPosEnvio.familyId, "worker-multipartes");
  const parteEnviada = await reservar(pool, claimPosEnvio, fPosEnvio.familyId, "texto-1");
  exigir((await iniciar(pool, claimPosEnvio, fPosEnvio.familyId, parteEnviada.outbox_id)).status === "enviando", "parte 1 não iniciou");
  exigir((await finalizar(pool, claimPosEnvio, fPosEnvio.familyId, parteEnviada.outbox_id)).status === "enviada", "parte 1 não finalizou");
  const parteReservada = await reservar(pool, claimPosEnvio, fPosEnvio.familyId, "texto-2");
  exigir(parteReservada.status === "reservada", "parte 2 não foi reservada");
  await pool.query(
    "update public.ayla_turnos_estado set lease_expira_em = clock_timestamp() - interval '1 second' where family_account_id = $1",
    [fPosEnvio.familyId],
  );
  const recPosEnvio = await pool.query("select * from public.ayla_turno_v2_recuperar_expiradas(10)");
  const linhaPosEnvio = recPosEnvio.rows.find((r) => r.family_account_id === fPosEnvio.familyId);
  const outboxesPosEnvio = await pool.query(
    "select parte, estado, tentativas_envio from public.ayla_turnos_outbox where family_account_id = $1 order by parte",
    [fPosEnvio.familyId],
  );
  const claimPosRecovery = await reivindicar(pool, fPosEnvio.familyId, "worker-nao-repete");
  exigir(linhaPosEnvio?.desfecho === "parcial_sem_reenvio", "queda multipartes reabriu envio");
  exigir(
    outboxesPosEnvio.rows[0].estado === "enviada" &&
      outboxesPosEnvio.rows[1].estado === "cancelada",
    "recovery não preservou a parte aceita e cancelou a não iniciada",
  );
  exigir(claimPosRecovery.status === "sem_pendente", "turno parcialmente aceito voltou à fila");
  evidencias.push({
    cenario: "crash_pos_finalizacao_multipartes",
    status: "PASSOU",
    desfecho: linhaPosEnvio.desfecho,
    outboxes: outboxesPosEnvio.rows,
    reenvio_automatico: false,
  });

  // 4. Timeout depois do ponto externo: ambíguo, detectável e sem reenvio.
  const fAmb = await familia(pool, "ambiguo");
  await inbound(pool, fAmb.familyId, "pode ter sido enviada");
  const claimAmb = await reivindicar(pool, fAmb.familyId, "instancia-timeout");
  const reservaAmb = await reservar(pool, claimAmb, fAmb.familyId);
  exigir(reservaAmb.status === "reservada", "não reservou outbox ambígua");
  const inicioAmb = await iniciar(pool, claimAmb, fAmb.familyId, reservaAmb.outbox_id);
  exigir(inicioAmb.status === "enviando", "não marcou início externo");
  await pool.query(
    "update public.ayla_turnos_estado set lease_expira_em = clock_timestamp() - interval '1 second' where family_account_id = $1",
    [fAmb.familyId],
  );
  const recAmb = await pool.query("select * from public.ayla_turno_v2_recuperar_expiradas(10)");
  const linhaAmb = recAmb.rows.find((r) => r.family_account_id === fAmb.familyId);
  exigir(linhaAmb?.desfecho === "ambigua_sem_reenvio", "timeout externo não ficou ambíguo");
  const auditAmb = await pool.query(
    `select o.estado, o.tentativas_envio, o.payload_hash, o.payload, o.erro_codigo,
            t.family_account_id, t.fencing_token
       from public.ayla_turnos_outbox o
       join public.ayla_turnos_tentativas t on t.id = o.tentativa_id
      where o.id = $1`,
    [reservaAmb.outbox_id],
  );
  const a = auditAmb.rows[0];
  exigir(a.estado === "ambigua" && a.tentativas_envio === 1, "ambiguidade não é auditável");
  exigir(a.payload_hash && a.payload && a.erro_codigo === "EXECUCAO_INTERROMPIDA", "faltam dados de reconciliação");
  const recAmb2 = await pool.query("select * from public.ayla_turno_v2_recuperar_expiradas(10)");
  const claimDepoisAmb = await reivindicar(pool, fAmb.familyId, "instancia-nao-reenvia");
  const outboxesAmb = await pool.query(
    "select count(*)::int as n, max(tentativas_envio)::int as tentativas from public.ayla_turnos_outbox where family_account_id = $1",
    [fAmb.familyId],
  );
  exigir(recAmb2.rows.length === 0, "ambígua reapareceu na recuperação");
  exigir(claimDepoisAmb.status === "sem_pendente", "ambígua voltou como mensagem reenviável");
  exigir(outboxesAmb.rows[0].n === 1 && outboxesAmb.rows[0].tentativas === 1, "houve reenvio indevido");
  evidencias.push({
    cenario: "timeout_ambiguo_reconciliavel",
    status: "PASSOU",
    desfecho: linhaAmb.desfecho,
    outbox_estado: a.estado,
    tentativas_envio: a.tentativas_envio,
    detectavel_por: ["family_account_id", "fencing_token", "payload_hash", "erro_codigo"],
    reenvio_automatico: false,
  });

  console.log(JSON.stringify({ status: "PASSOU", postgres: "17.11", evidencias }, null, 2));
} finally {
  if (pool) await pool.end().catch(() => {});
  if (admin._connected) {
    await admin.query(`drop database if exists ${database} with (force)`).catch(() => {});
    await admin.end().catch(() => {});
  }
}
