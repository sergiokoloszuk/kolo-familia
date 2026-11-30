// Reproduz somente os três timeouts designados. Banco/modelos falsos; rede bloqueada.
import { readFileSync,writeFileSync,mkdirSync,existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const raiz=process.cwd(),out=resolve(raiz,"outputs/ayla-g07-stack-20261123"),etapa=process.argv[2]??"baseline",hash=s=>createHash("sha256").update(s).digest("hex");
assert.ok(["baseline","instrumentado","rede","depois","depois-checkin","final"].includes(etapa));mkdirSync(out,{recursive:true});
const arquivos=["aprendizado-aguardado","checkin-caminho-real","lacuna-integracao-e2e"].map(n=>`src/lib/ayla/${n}.test.ts`);
const captura=()=>arquivos.map(path=>({path,sha256:hash(readFileSync(resolve(raiz,"apps/web",path)))}));
assert.ok(!existsSync(resolve(out,`${etapa}.json`)),"Preservar tentativa anterior; não sobrescrever");
const antes=captura();
if(etapa==="baseline"){
 for(const f of antes)writeFileSync(resolve(out,f.path.split("/").at(-1)+".antes"),readFileSync(resolve(raiz,"apps/web",f.path)));
 const ampla=JSON.parse(readFileSync(resolve(raiz,"outputs/ayla-g07-c2-20261123/regressao.json"),"utf8"));
 writeFileSync(resolve(out,"falhas-ampla.json"),JSON.stringify(ampla.testResults.filter(t=>arquivos.some(p=>t.name.endsWith(p))),null,2));
}
const env={};for(const k of ["PATH","PATHEXT","SYSTEMROOT","WINDIR","COMSPEC","TEMP","TMP","USERPROFILE","HOMEDRIVE","HOMEPATH","LOCALAPPDATA","APPDATA"])if(process.env[k])env[k]=process.env[k];
Object.assign(env,{NODE_ENV:"test",NEXT_TELEMETRY_DISABLED:"1",NEXT_PUBLIC_SUPABASE_URL:"https://supabase.invalid",NEXT_PUBLIC_SUPABASE_ANON_KEY:"chave-ficticia",SUPABASE_SERVICE_ROLE_KEY:"service-role-ficticia",ANTHROPIC_API_KEY:"anthropic-ficticia",OPENAI_API_KEY:"openai-ficticia",STRIPE_SECRET_KEY:"sk_test_ficticio",STRIPE_WEBHOOK_SECRET:"whsec_ficticio",NEXT_PUBLIC_APP_URL:"http://localhost:3000",NODE_OPTIONS:`--import=${pathToFileURL(resolve(raiz,"scripts/bancada/ayla-referencias/g07-c2-rede.mjs")).href}`});
const selecionados=etapa==="depois-checkin"?arquivos.filter(f=>f.includes("checkin-caminho-real")):arquivos;
const args=[resolve(raiz,"node_modules/vitest/vitest.mjs"),"run",...selecionados,"--reporter=json",`--outputFile=${resolve(out,`${etapa}.json`)}`];
if(etapa==="baseline")args.push("-t","dois turnos seguidos|UPSERT: segundo relato|T1→T5");
if(etapa==="instrumentado"){
 env.NODE_OPTIONS=`--import=${pathToFileURL(resolve(raiz,"scripts/bancada/ayla-referencias/g07-stack-tempos.mjs")).href}`;
 args.push("-t","dois turnos seguidos|UPSERT: segundo relato","--disableConsoleIntercept");
}
if(etapa==="rede"){
 env.NODE_OPTIONS=`--import=${pathToFileURL(resolve(raiz,"scripts/bancada/ayla-referencias/g07-stack-rede-sonda.mjs")).href}`;
 args.push("-t","UPSERT: segundo relato","--disableConsoleIntercept");
}
const inicio=new Date().toISOString(),r=spawnSync(process.execPath,args,{cwd:resolve(raiz,"apps/web"),env,encoding:"utf8",timeout:240000,maxBuffer:8*1024*1024});
const resultado={etapa,inicio,fim:new Date().toISOString(),comando:["node",...args],codigo:r.status,sinal:r.signal,erro:r.error?.message??null,testesAntes:antes,testesDepois:captura(),ambiente:"Sem env-file; credenciais fictícias; preload bloqueia rede externa; modelos e transportes controlados nos testes",stdout:r.stdout??"",stderr:r.stderr??""};
writeFileSync(resolve(out,`${etapa}-execucao.json`),JSON.stringify(resultado,null,2));console.log(JSON.stringify({etapa,codigo:r.status,erro:resultado.erro}));process.exitCode=r.status??1;
