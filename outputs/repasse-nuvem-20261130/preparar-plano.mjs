import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const root=process.cwd();
const git=(args,cwd=root)=>execFileSync('git',['-c','core.quotepath=false','-C',cwd,...args],{encoding:'utf8',maxBuffer:150*1024*1024,windowsHide:true,stdio:['pipe','pipe','ignore']}).trimEnd();
const classified=JSON.parse(fs.readFileSync('outputs/repasse-nuvem-20261130/CLASSIFICACAO.json','utf8'));
const reviewed=fs.existsSync('outputs/repasse-nuvem-20261130/ALLOWLIST-REVISADA.json')?JSON.parse(fs.readFileSync('outputs/repasse-nuvem-20261130/ALLOWLIST-REVISADA.json','utf8')):[];
const extraAllow=Array.isArray(reviewed)?reviewed:(reviewed.allowlist??[]);
const plans=[],exclusions=[];
const basename=w=>path.basename(path.dirname(w.cwd))==='worktrees'?path.basename(w.cwd):path.basename(w.cwd.replace(/\/Kolo Família$/,''));
for(const w of classified.worktrees){
 const selected=[];
 const reviewedHere=f=>extraAllow.some(a=>a.cwd===w.cwd&&a.path===f.path)||(w.cwd.replaceAll('\\','/')===root.replaceAll('\\','/')&&['outputs/demo-nucleo-auditoria-20261130/ADMIN-TESTES-E-QUALIDADE.md','outputs/demo-nucleo-auditoria-20261130/teste-actions.ANTES.ts'].includes(f.path));
 for(const f of [...w.accepted,...w.review.filter(reviewedHere)]){
  const p=f.path;let reason=null;
  if(/(?:^|\/)(?:env\.example|\.env[^/]*|[^/]*\.env[^/]*)$/i.test(p))reason='arquivo de ambiente/template fora do repasse';
  else if(p.startsWith('outputs/')&&!p.startsWith('outputs/revisao-ludico5-20261130/')&&!p.startsWith('outputs/plano-v51-fidelidade-20261130/')&&!p.startsWith('outputs/repasse-nuvem-20261130/')){
   if(/(?:snapshot|capturas|rastro|fontes-conteudo|fontes-congeladas|contextos|dump|storage|original.*\.(?:json|txt)$|\bprova-ia\b)/i.test(p))reason='rastro/cópia bruta: revisão de privacidade adicional';
   else if(!/\.md$/i.test(p)&&!/(?:manifesto|manifest|relatorio|matriz|resultados|testes|inventario|checklist|auditoria|resumo|readme|leia|contrato|proposta|cenarios|oraculos|veredito|pendencias)[^/]*\.json$/i.test(p))reason='artefato bruto não necessário ao código e ainda sem revisão semântica';
  }
  if(/(?:^|\/)(?:\.pnpm-store|\.codex-remote-attachments|tmp|backup[^/]*|deploy-source)(?:\/|$)/i.test(p))reason='cache, backup ou artefato privado';
  if(reason)exclusions.push({cwd:w.cwd,path:p,reason});else selected.push(f);
 }
 for(const f of w.excluded)exclusions.push({cwd:w.cwd,path:f.path,reason:f.reason});
 for(const f of w.review)if(!selected.some(a=>a.path===f.path))exclusions.push({cwd:w.cwd,path:f.path,reason:'possível dado pessoal/acesso; não liberado na revisão',findings:f.findings});
 if(!selected.length)continue;
 let target=w.branch;
 if(!target||target==='main'){
  const name=w.cwd.includes('ayla-conversa-manual')?'ayla-conversa-manual':w.branch==='main'?'main-wip':basename(w).replace(/[^a-z0-9-]/gi,'-').toLowerCase();
  target=`codex/repasse-${name}-20261130`;
 }
 let remote=null;try{remote=git(['rev-parse',`refs/remotes/origin/${target}`])}catch{}
 if(remote){try{git(['merge-base','--is-ancestor',remote,w.head])}catch{target=`codex/repasse-${target.replace(/^codex\//,'')}-20261130`;remote=null}}
 plans.push({cwd:w.cwd,sourceBranch:w.branch,branch:target,base:w.head,files:selected,mode:target===w.branch?'advance-local-branch':'new-transfer-branch',remoteBefore:remote});
}
// Keep the user's Ludico branch distinct from Admin; it currently has no checked-out worktree.
const current=plans.find(p=>p.cwd.replaceAll('\\','/')===root.replaceAll('\\','/'));
if(current){const ludico=current.files.filter(f=>f.path.startsWith('outputs/revisao-ludico5-20261130/'));current.files=current.files.filter(f=>!ludico.includes(f));if(ludico.length)plans.push({cwd:root,sourceBranch:'codex/ludico5-rotina-20261130',branch:'codex/ludico5-rotina-20261130',base:git(['rev-parse','codex/ludico5-rotina-20261130']),files:ludico,mode:'unattached-branch',remoteBefore:null});}
// Mandatory handoff document, freshly created after inventory.
for(const name of ['LEIA-ME.md','inventariar.mjs','classificar.mjs','preparar-plano.mjs','auditar-historico.mjs','commitar-selecionados.mjs','ALLOWLIST-REVISADA.json','EXCLUSOES.json']){
 const p=`outputs/repasse-nuvem-20261130/${name}`;if(current&&!current.files.some(f=>f.path===p))current.files.push({path:p,status:'??'});
}
fs.writeFileSync('outputs/repasse-nuvem-20261130/PLANO-COMMITS.json',JSON.stringify({date:'2026-11-30',plans},null,2));
fs.writeFileSync('outputs/repasse-nuvem-20261130/EXCLUSOES.json',JSON.stringify({date:'2026-11-30',exclusions},null,2));
console.log(JSON.stringify(plans.map(p=>({branch:p.branch,base:p.base,files:p.files.length,mode:p.mode})),null,2));
