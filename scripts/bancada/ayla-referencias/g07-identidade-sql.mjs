// PostgreSQL WASM em memória. Sem cliente/env/banco remoto ou ações comerciais.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const out = resolve("outputs/ayla-g07-sql-20261123"); mkdirSync(out, { recursive: true });
const { PGlite } = await import(pathToFileURL(resolve(out, "ferramenta/pglite/dist/index.js")).href);
const pg = new PGlite(), provas = [], fontes = [];
const ler = path => { const texto = readFileSync(path, "utf8"); fontes.push({ path, sha256: createHash("sha256").update(texto).digest("hex") }); return texto; };
const teste = async (nome, fn) => { try { await fn(); provas.push({ nome, passou: true }); } catch (e) { provas.push({ nome, passou: false, erro: String(e.message), codigo: e.code ?? null }); } };
const F = "22222222-2222-4222-8222-222222222222", G = "33333333-3333-4333-8333-333333333333";
const M = "44444444-4444-4444-8444-444444444444";
const inicial = ler("supabase/migrations/0001_init.sql");
// Somente o FK parental é stub. As duas tabelas e seus triggers usam DDL original.
await pg.exec("create table public.family_accounts(id uuid primary key);");
const funcao = inicial.match(/create or replace function public\.set_updated_at\(\)[\s\S]*?\$\$;/)?.[0]; assert.ok(funcao); await pg.exec(funcao);
for (const t of ["family_profiles", "membros_atipicos", "avatares_membros_atipicos"]) {
  const ddl = inicial.match(new RegExp(`create table if not exists public\\.${t} \\([\\s\\S]*?\\n\\);`))?.[0]; assert.ok(ddl); await pg.exec(ddl);
  const triggerNome = t === "avatares_membros_atipicos" ? "avatares" : t;
  const trigger = inicial.match(new RegExp(`create trigger ${triggerNome}_set_updated_at[\\s\\S]*?;`))?.[0]; assert.ok(trigger); await pg.exec(trigger);
}
for (const nome of ["0023_data_nascimento.sql", "0023_responsavel_parentesco_genero.sql", "0024_papel_responsavel.sql", "0032_membro_genero.sql"]) await pg.exec(ler(`supabase/migrations/${nome}`));
await pg.query("insert into family_accounts(id) values ($1),($2)", [F,G]);
await pg.query("insert into family_profiles(family_account_id,nome_mae,data_nascimento_mae,papel) values($1,'Responsável fictícia','1993-04-15','mae')",[F]);
await pg.query("insert into membros_atipicos(id,family_account_id,nome,perfil,data_nascimento) values($1,$2,'Mila fictícia','TEA','2022-06-10')",[M,F]);
const antes = (await pg.query("select to_jsonb(m) as dado from membros_atipicos m where id=$1",[M])).rows[0].dado;
const migracao = ler("supabase/migrations/20261123170000_identidade_proveniencia.sql");
await teste("DDL aditiva aplica sobre definições originais e não altera legado", async()=>{
  await pg.exec(migracao); const depois = (await pg.query("select to_jsonb(m) as dado from membros_atipicos m where id=$1",[M])).rows[0].dado;
  assert.deepEqual(depois.identidade_proveniencia,{}); delete depois.identidade_proveniencia; assert.deepEqual(depois,antes);
});
await teste("reaplicação idempotente de colunas/índice", async()=>{ await pg.exec(migracao); assert.equal((await pg.query("select count(*)::int as n from pg_indexes where indexname='membros_identidade_criacao_conversacional_uidx'")).rows[0].n,1); });
await teste("wizard existente admite dois membros sem chave de criação", async()=>{ await pg.query("insert into membros_atipicos(family_account_id,nome,perfil) values($1,'Irmão fictício','TEA'),($1,'Outro fictício','Outro')",[F]); });
await teste("chave conversacional única por família rejeita segunda criação", async()=>{
  await pg.query("insert into membros_atipicos(family_account_id,nome,perfil,identidade_proveniencia) values($1,'Inicial fictícia','TEA',$2::jsonb)",[F,JSON.stringify({criacao_chave:"onboarding_conversacional"})]);
  await assert.rejects(pg.query("insert into membros_atipicos(family_account_id,nome,perfil,identidade_proveniencia) values($1,'Duplicada fictícia','TEA',$2::jsonb)",[F,JSON.stringify({criacao_chave:"onboarding_conversacional"})]),e=>e.code==="23505");
});
await teste("outra família conserva chave conversacional independente",async()=>{await pg.query("insert into membros_atipicos(family_account_id,nome,perfil,identidade_proveniencia) values($1,'Outra família fictícia','TEA',$2::jsonb)",[G,JSON.stringify({criacao_chave:"onboarding_conversacional"})]);});
await teste("CAS com updated_at antigo não atualiza identidade", async()=>{
  const velho = (await pg.query("select updated_at::text as v from membros_atipicos where id=$1",[M])).rows[0].v;
  await pg.query("update membros_atipicos set nome='Correção fictícia' where id=$1",[M]);
  assert.equal((await pg.query("update membros_atipicos set nome='Sobrescrita indevida' where id=$1 and updated_at=$2::timestamptz returning id",[M,velho])).rows.length,0);
});
await teste("papel/sexo e nascimento preservam constraints existentes",async()=>{
  await assert.rejects(pg.query("update membros_atipicos set genero='inferido' where id=$1",[M]),e=>e.code==="23514");
  await assert.rejects(pg.query("update membros_atipicos set data_nascimento='2026-02-30' where id=$1",[M]),e=>e.code==="22008");
});
await teste("rollback ensaiado do índice preserva colunas/histórico",async()=>{
  await pg.exec("begin; drop index public.membros_identidade_criacao_conversacional_uidx;");
  assert.equal((await pg.query("select count(*)::int as n from information_schema.columns where table_name='membros_atipicos' and column_name='identidade_proveniencia'")).rows[0].n,1);
  await pg.exec("rollback;"); assert.equal((await pg.query("select count(*)::int as n from pg_indexes where indexname='membros_identidade_criacao_conversacional_uidx'")).rows[0].n,1);
});
const engine=(await pg.query("select version() as versao")).rows[0].versao; await pg.close();
writeFileSync(resolve(out,"identidade-sql.json"),JSON.stringify({ ambiente:"PGlite em memória; PostgreSQL WASM; não produção", engine, fontes, provas, total:provas.length, passaram:provas.filter(p=>p.passou).length, falhas:provas.filter(p=>!p.passou).length,
  limites:["FK parental stub; não schema comercial completo", "sem RLS/auth/PostgREST/concorrência de conexões reais", "não comprova esquema instalado nem conflito com migração comercial não disponível", "rollback somente simulado em memória; produção não alterada"] },null,2));
console.log(JSON.stringify({total:provas.length,passaram:provas.filter(p=>p.passou).length,falhas:provas.filter(p=>!p.passou)}));
if(provas.some(p=>!p.passou)) process.exitCode=1;
