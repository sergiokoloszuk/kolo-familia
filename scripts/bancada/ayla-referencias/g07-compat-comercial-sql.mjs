// Ensaio DDL em PostgreSQL WASM isolado. Não chama RPCs ou sistemas externos.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const out = resolve("outputs/ayla-g07-sql-20261123");
const destino = resolve(out,"compatibilidade-0098-c2.json");
assert.ok(!existsSync(destino),"Preservar resultado anterior");
const { PGlite } = await import(pathToFileURL(resolve(out,"ferramenta/pglite/dist/index.js")).href);
const fontes = [];
const ler = path => { const texto=readFileSync(path,"utf8"); fontes.push({path,sha256:createHash("sha256").update(texto).digest("hex")});return texto; };
const inicial=ler("supabase/migrations/0001_init.sql");
const comercial=ler("outputs/ayla-g07-sql-20261123/comercial-0098-snapshot.sql");
const c2=ler("supabase/migrations/20261123170000_identidade_proveniencia.sql");
const nascimento=ler("supabase/migrations/0023_data_nascimento.sql");
const outros=["0023_responsavel_parentesco_genero.sql","0024_papel_responsavel.sql","0032_membro_genero.sql"].map(n=>ler(`supabase/migrations/${n}`));
const provas=[];
for(const ordem of ["C2 antes de 0098","0098 antes de C2"]) {
  const pg=new PGlite();
  try {
    await pg.exec("create role anon; create role authenticated; create role service_role; create table public.family_accounts(id uuid primary key);");
    const funcao=inicial.match(/create or replace function public\.set_updated_at\(\)[\s\S]*?\$\$;/)?.[0];assert.ok(funcao);await pg.exec(funcao);
    for(const tabela of ["family_profiles","membros_atipicos","avatares_membros_atipicos"]) {
      const ddl=inicial.match(new RegExp(`create table if not exists public\\.${tabela} \\([\\s\\S]*?\\n\\);`))?.[0];assert.ok(ddl);await pg.exec(ddl);
      const nome=tabela==="avatares_membros_atipicos"?"avatares":tabela;
      const trigger=inicial.match(new RegExp(`create trigger ${nome}_set_updated_at[\\s\\S]*?;`))?.[0];assert.ok(trigger);await pg.exec(trigger);
    }
    await pg.exec(nascimento);for(const sql of outros)await pg.exec(sql);
    if(ordem.startsWith("C2")){await pg.exec(c2);await pg.exec(comercial);}else{await pg.exec(comercial);await pg.exec(c2);}
    assert.equal((await pg.query("select count(*)::int as n from information_schema.columns where table_schema='public' and column_name='identidade_proveniencia' and table_name in ('family_profiles','membros_atipicos')")).rows[0].n,2);
    assert.equal((await pg.query("select count(*)::int as n from pg_proc where pronamespace='public'::regnamespace and proname in ('preparar_demonstracao_otp','finalizar_envio_demonstracao_otp','confirmar_demonstracao_otp','consumir_demonstracao_primeiro_valor')")).rows[0].n,4);
    assert.equal((await pg.query("select count(*)::int as n from pg_trigger where not tgisinternal and tgname in ('demonstracoes_publicas_set_updated_at','membros_atipicos_set_updated_at','family_profiles_set_updated_at')")).rows[0].n,3);
    const estado=(await pg.query("select relrowsecurity as rls from pg_class where oid='public.demonstracoes_publicas'::regclass")).rows[0];assert.equal(estado.rls,true);
    provas.push({ordem,passou:true});
  }catch(e){provas.push({ordem,passou:false,erro:String(e.message),codigo:e.code??null});}
  finally{await pg.close();}
}
const resultado={criadoEm:new Date().toISOString(),ambiente:"PGlite isolado; somente DDL; sem env/clientes remotos",fontes,provas,limites:["Schema parcial com FK parental simplificada e roles vazios; não representa schema instalado", "Não executa RPCs/OTP, contratos comerciais, RLS/autenticação reais ou corrida multiconexão", "Compatibilidade DDL não autoriza migração nem publicação"]};
writeFileSync(destino,JSON.stringify(resultado,null,2));console.log(JSON.stringify({total:provas.length,passaram:provas.filter(p=>p.passou).length,falhas:provas.filter(p=>!p.passou).length}));
if(provas.some(p=>!p.passou))process.exitCode=1;
