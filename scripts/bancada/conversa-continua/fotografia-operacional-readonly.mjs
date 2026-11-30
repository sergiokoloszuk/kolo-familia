/** Metadados de produção: transação READ ONLY, sem dados de famílias ou segredos na saída. */
import pg from "pg";
import { execFileSync } from "node:child_process";

const expectedSha = process.env.AYLA_BASELINE_SHA;
if (!expectedSha) throw new Error("SHA de referência ausente");
const actualSha = execFileSync("git", ["rev-parse", "origin/main"], { encoding: "utf8" }).trim();
if (actualSha !== expectedSha) throw new Error("origin/main divergiu do SHA de referência");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const password = process.env.POSTGRES_PASSWORD;
if (!url || !password) throw new Error("Configuração de leitura indisponível");
const host = process.env.AYLA_DB_HOST;
if (!host || !/^[a-z0-9.-]+$/i.test(host)) {
  throw new Error("Host Postgres explícito ausente ou inválido; não derivar do endpoint Supabase");
}

const tables = [
  "acessos_app", "api_calls", "ayla_documentos", "ayla_messages",
  "boas_praticas", "eventos_app", "family_accounts", "family_profiles",
  "membros_atipicos", "onboarding_copy", "rotina_tarefas", "rotinas",
  "specialist_prompt_templates",
];
const client = new pg.Client({
  host,
  port: 5432,
  user: "postgres",
  database: "postgres",
  password,
  ssl: { rejectUnauthorized: true },
  connectionTimeoutMillis: 7000,
  application_name: "ayla_m1_readonly_catalog",
});
let connected = false;

try {
  await client.connect();
  connected = true;
  await client.query("BEGIN READ ONLY");
  await client.query("SET LOCAL statement_timeout = '10s'");
  const migrationTable = await client.query("SELECT to_regclass('supabase_migrations.schema_migrations') AS present");
  const migrationRelationPresent = Boolean(migrationTable.rows[0]?.present);
  const migrations = migrationRelationPresent
    ? await client.query("SELECT version::text AS version FROM supabase_migrations.schema_migrations ORDER BY version")
    : { rows: [] };
  const tableResult = await client.query(`
    SELECT c.relname AS tabela, c.relrowsecurity AS rls, c.relforcerowsecurity AS rls_forcada,
      (SELECT count(*)::int FROM pg_policy p WHERE p.polrelid = c.oid) AS politicas
    FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind IN ('r','p') AND c.relname = ANY($1)
    ORDER BY c.relname
  `, [tables]);
  const grantResult = await client.query(`
    SELECT table_name AS tabela, grantee, array_agg(privilege_type ORDER BY privilege_type) AS privilegios
    FROM information_schema.role_table_grants
    WHERE table_schema = 'public' AND table_name = ANY($1)
      AND grantee IN ('anon','authenticated','service_role')
    GROUP BY table_name, grantee ORDER BY table_name, grantee
  `, [tables]);
  const readonly = await client.query("SHOW transaction_read_only");
  await client.query("ROLLBACK");
  const versions = migrations.rows.map((r) => r.version);
  console.log(JSON.stringify({
    observadoEmUtc: new Date().toISOString(),
    shaReferencia: actualSha,
    transacaoReadOnly: readonly.rows[0]?.transaction_read_only === "on",
    migrationRelationPresent,
    migrationCount: versions.length,
    migrationVersions: versions,
    tabelasEsperadas: tables,
    tabelas: tableResult.rows,
    grants: grantResult.rows,
    limite: "Catálogo remoto; não prova política eficaz por usuário, deploy de job, canal ou migração executada por outra via.",
  }, null, 2));
} catch (error) {
  try { await client.query("ROLLBACK"); } catch { /* conexão pode nem ter aberto */ }
  console.error(JSON.stringify({
    erro: "fotografia operacional indisponível",
    codigo: typeof error?.code === "string" ? error.code : null,
    etapa: connected ? "consulta" : "conexao",
  }));
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
