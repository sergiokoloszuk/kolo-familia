import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { resolve, relative } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const ciclo=process.argv.find(a=>a.startsWith("--ciclo="))?.slice(8)??"v1";
assert.ok(["v1","v2","v3"].includes(ciclo));
const raiz=process.cwd(), app=resolve(raiz,"apps/web"), out=resolve(raiz,ciclo==="v1"?"outputs/ayla-g07-c2-20261123":`outputs/ayla-g07-c2-${ciclo}-20261123`);mkdirSync(out,{recursive:true});
const etapa=process.argv.find(a=>a.startsWith("--etapa="))?.slice(8)??"congelar";
const hash=v=>createHash("sha256").update(v).digest("hex");
const listar=p=>readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?listar(resolve(p,e.name)):/\.[cm]?[jt]sx?$|\.json$/.test(e.name)&&!/[.](?:test|spec)[.]/.test(e.name)?[resolve(p,e.name)]:[]);
const caminhos=()=>[...listar(resolve(app,"src")),...listar(resolve(raiz,"packages/shared/src"))].sort();
const listarTestes=p=>readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?listarTestes(resolve(p,e.name)):/[.](?:test|spec)[.][cm]?[jt]sx?$/.test(e.name)?[resolve(p,e.name)]:[]);
const caminhosVerificacao=()=>[...listarTestes(resolve(app,"src")),...listarTestes(resolve(raiz,"packages/shared/src")),...[
  "package.json","pnpm-lock.yaml","package-lock.json","pnpm-workspace.yaml","apps/web/package.json","packages/shared/package.json",
  "apps/web/vitest.config.ts","apps/web/tsconfig.json","apps/web/eslint.config.mjs","apps/web/next.config.ts",
  "supabase/migrations/20261123170000_identidade_proveniencia.sql",
  "scripts/bancada/ayla-referencias/g07-c2-checar.mjs","scripts/bancada/ayla-referencias/g07-c2-rede.mjs"
].map(p=>resolve(raiz,p)).filter(existsSync)].sort();
const verificacao=()=>caminhosVerificacao().map(p=>({path:relative(raiz,p).replaceAll("\\","/"),sha256:hash(readFileSync(p))}));
const fontes=caminhos().map(p=>({path:relative(raiz,p).replaceAll("\\","/"),sha256:hash(readFileSync(p))}));
const codigoSha256=hash(JSON.stringify(fontes)), freeze=resolve(out,"fontes-congeladas.json");
if(etapa==="congelar") {
  assert.ok(!existsSync(freeze),"Freeze existente: preservar e abrir novo ciclo se código mudou");
  writeFileSync(freeze,JSON.stringify({criadoEm:new Date().toISOString(),codigoSha256,node:process.version,fontes},null,2));
  writeFileSync(resolve(out,"fontes-conteudo.json"),JSON.stringify(fontes.map(f=>({...f,conteudo:readFileSync(resolve(raiz,f.path),"utf8")}))));
  if(ciclo!=="v1") { const arquivos=verificacao(); writeFileSync(resolve(out,"verificacao-congelada.json"),JSON.stringify({criadoEm:new Date().toISOString(),sha256:hash(JSON.stringify(arquivos)),arquivos},null,2)); }
  console.log(JSON.stringify({estado:"CONGELADO LOCAL",codigoSha256,arquivos:fontes.length}));process.exit(0);
}
assert.equal(JSON.parse(readFileSync(freeze,"utf8")).codigoSha256,codigoSha256,"Código mudou após congelamento");
const verificacaoAntes=ciclo!=="v1"?hash(JSON.stringify(verificacao())):null;
if(ciclo!=="v1")assert.equal(JSON.parse(readFileSync(resolve(out,"verificacao-congelada.json"),"utf8")).sha256,verificacaoAntes,"Testes/configuração/dependências mudaram após congelamento");
const env={};for(const k of ["PATH","PATHEXT","SYSTEMROOT","WINDIR","COMSPEC","TEMP","TMP","USERPROFILE","HOMEDRIVE","HOMEPATH","LOCALAPPDATA","APPDATA"])if(process.env[k])env[k]=process.env[k];
// Next pode ler .env local. Sobrescrever NOMES, sem imprimir ou usar seus valores.
for(const dir of [raiz,app])for(const f of [".env",".env.local",".env.production",".env.production.local"]){const p=resolve(dir,f);if(existsSync(p))for(const linha of readFileSync(p,"utf8").split(/\r?\n/)){const k=/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/.exec(linha)?.[1];if(k)env[k]="";}}
Object.assign(env,{NODE_ENV:etapa==="build"?"production":"test",NEXT_TELEMETRY_DISABLED:"1",NEXT_PUBLIC_SUPABASE_URL:"https://supabase.invalid",NEXT_PUBLIC_SUPABASE_ANON_KEY:"chave-ficticia",SUPABASE_SERVICE_ROLE_KEY:"service-role-ficticia",ANTHROPIC_API_KEY:"anthropic-ficticia",OPENAI_API_KEY:"openai-ficticia",STRIPE_SECRET_KEY:"sk_test_ficticio",STRIPE_WEBHOOK_SECRET:"whsec_ficticio",NEXT_PUBLIC_APP_URL:"http://localhost:3000"});
const preload=pathToFileURL(resolve(raiz,"scripts/bancada/ayla-referencias/g07-c2-rede.mjs")).href;
env.NODE_OPTIONS=`--import=${preload}`;
const node=process.execPath, vitest=resolve(raiz,"node_modules/vitest/vitest.mjs"), tsc=resolve(raiz,"node_modules/typescript/bin/tsc"), eslint=resolve(raiz,"node_modules/eslint/bin/eslint.js");
let args;
if(etapa==="regressao")args=[vitest,"run","--exclude","src/lib/ia/provider.test.ts","--reporter=json",`--outputFile=${resolve(out,"regressao.json")}`];
else if(etapa==="tipos")args=[tsc,"--noEmit","--incremental","false","--pretty","false"];
else if(etapa==="lint") {
  const tracked=execFileSync("git",["diff","--name-only","--","apps/web/src"],{encoding:"utf8"}).trim().split(/\r?\n/);
  const novos=execFileSync("git",["ls-files","--others","--exclude-standard","--","apps/web/src"],{encoding:"utf8"}).trim().split(/\r?\n/);
  const arquivos=[...new Set([...tracked,...novos])].filter(p=>/\.tsx?$/.test(p)).map(p=>resolve(raiz,p));
  args=[eslint,...arquivos];writeFileSync(resolve(out,"lint-arquivos.json"),JSON.stringify(arquivos,null,2));
} else if(etapa==="build"){env.AYLA_QA_FONTES_BUILD="1";args=["--use-system-ca",resolve(raiz,"node_modules/next/dist/bin/next"),"build","--webpack"];}
else throw Error("Etapa inválida");
const inicio=new Date().toISOString(), r=spawnSync(node,args,{cwd:app,env,encoding:"utf8",maxBuffer:32*1024*1024,timeout:900000});
const depois=caminhos().map(p=>({path:relative(raiz,p).replaceAll("\\","/"),sha256:hash(readFileSync(p))}));
const resultado={etapa,inicio,fim:new Date().toISOString(),comando:["node",...args.map(a=>a.startsWith(raiz)?relative(raiz,a):a)],code:r.status,sinal:r.signal,erro:r.error?.message??null,codigoSha256,codigoDepoisSha256:hash(JSON.stringify(depois)),ambiente:"Credenciais fictícias; fetch/http externos bloqueados; build permite somente GET de fontes Google",stdout:r.stdout??"",stderr:r.stderr??""};
if(ciclo!=="v1") { resultado.verificacaoSha256=verificacaoAntes; resultado.verificacaoDepoisSha256=hash(JSON.stringify(verificacao())); }
writeFileSync(resolve(out,`${etapa}-execucao.json`),JSON.stringify(resultado,null,2));
console.log(JSON.stringify({etapa,code:r.status,codigoImutavel:resultado.codigoSha256===resultado.codigoDepoisSha256,erro:resultado.erro}));
assert.equal(resultado.codigoDepoisSha256,codigoSha256,"Código mudou durante a etapa");
if(ciclo!=="v1")assert.equal(resultado.verificacaoDepoisSha256,verificacaoAntes,"Testes/configuração/dependências mudaram durante a etapa");
process.exitCode=r.status??1;
