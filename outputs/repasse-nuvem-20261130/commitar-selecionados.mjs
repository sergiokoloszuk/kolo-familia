import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const root=process.cwd();
const data=JSON.parse(fs.readFileSync('outputs/repasse-nuvem-20261130/PLANO-COMMITS.json','utf8'));
const onlyBranch=process.argv[2]??null;
const results=onlyBranch&&fs.existsSync('outputs/repasse-nuvem-20261130/COMMITS-LOCAIS.json')?JSON.parse(fs.readFileSync('outputs/repasse-nuvem-20261130/COMMITS-LOCAIS.json','utf8')).results:[];
const invoke=(cwd,args,options={})=>execFileSync('git',['-c','core.autocrlf=false','-c','core.quotepath=false','-C',cwd,...args],{encoding:'utf8',maxBuffer:150*1024*1024,windowsHide:true,stdio:['pipe','pipe','pipe'],...options});
const call=(cwd,args,options={})=>invoke(cwd,args,options).trimEnd();
for(const plan of data.plans){
 if(onlyBranch&&plan.branch!==onlyBranch)continue;
 if(plan.branch==='main'||!plan.branch.startsWith('codex/'))throw Error('Destino proibido');
 const headNow=call(plan.cwd,['rev-parse','HEAD']);if(plan.mode==='advance-local-branch'&&headNow!==plan.base)throw Error(`HEAD mudou: ${plan.branch}`);
 const taskDir=fs.mkdtempSync(path.join(os.tmpdir(),'kolo-handoff-index-'));
 const indexPath=path.join(taskDir,'index'); const pathList=path.join(taskDir,'paths');
 const env={...process.env,GIT_INDEX_FILE:indexPath};
 const paths=[...new Set(plan.files.map(f=>f.path))];
 if(paths.some(p=>/(?:^|\/)\.env(?:\.|$)|(?:^|\/)\.vercel\//i.test(p)))throw Error('Ambiente selecionado indevidamente');
 fs.writeFileSync(pathList,paths.join('\0')+'\0');
 try{
  call(plan.cwd,['read-tree',plan.base],{env});
  // Preserve safe staged variants in an intermediate commit, without exporting the original index.
  const wanted=new Set(paths);
  const selectEntries=output=>output.split('\0').filter(Boolean).filter(s=>wanted.has(s.slice(s.indexOf('\t')+1))).map(s=>s+'\0').join('');
  const before=selectEntries(invoke(plan.cwd,['ls-files','--stage','-z']));
  const stagedChanged=invoke(plan.cwd,['diff','--cached','--name-only','-z']).split('\0').filter(p=>wanted.has(p));
  let safeStaged=true;
  if(stagedChanged.length){
   const stagedPatch=invoke(plan.cwd,['diff','--cached','--unified=0','--',...stagedChanged]).split('\n').filter(s=>s.startsWith('+')&&!s.startsWith('+++')).join('\n');
   safeStaged=!/(?:\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{20,}|\beyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}|[?&](?:k|_vercel_share|token)=[A-Za-z0-9_-]{20,}|[A-Za-z0-9._%+-]+@(?:gmail|hotmail|outlook|yahoo|icloud)\.[A-Za-z.]+)/i.test(stagedPatch);
  }
  if(before&&safeStaged)invoke(plan.cwd,['update-index','-z','--index-info'],{env,input:before});
  if(!safeStaged)throw Error(`Índice tem conteúdo privado não revisado: ${plan.branch}`);
  const stagedTree=call(plan.cwd,['write-tree'],{env});const baseTree=call(plan.cwd,['rev-parse',`${plan.base}^{tree}`]);
  let parent=plan.base,stagedCommit=null;
  if(stagedTree!==baseTree){stagedCommit=call(plan.cwd,['commit-tree',stagedTree,'-p',plan.base],{input:`wip(repasse): preservar índice seguro de ${plan.sourceBranch??'HEAD destacado'}\n\nSomente preservação para continuidade; não homologado e sem autorização de produção.\n`});parent=stagedCommit;}
  call(plan.cwd,['add','--pathspec-from-file='+pathList,'--pathspec-file-nul'],{env});
  const tree=call(plan.cwd,['write-tree'],{env});
  const sha=call(plan.cwd,['commit-tree',tree,'-p',parent],{input:`wip(repasse): preservar trabalho local de ${plan.branch}\n\nLista de caminhos revisada; ambientes, sessões, backups privados e arquivos não liberados excluídos. Não é homologação nem autorização de produção.\n`});
  let expected='0000000000000000000000000000000000000000';try{expected=call(root,['rev-parse',`refs/heads/${plan.branch}`])}catch{}
  if(plan.mode==='advance-local-branch'&&expected!==plan.base)throw Error(`Branch mudou: ${plan.branch}`);
  call(root,['update-ref',`refs/heads/${plan.branch}`,sha,expected]);
  // Match only the committed paths in the source worktree's own index. Excluded staged work stays staged.
  if(plan.mode==='advance-local-branch'){
   const finalEntries=selectEntries(invoke(plan.cwd,['ls-files','--stage','-z'],{env}));
   const represented=new Set(finalEntries.split('\0').filter(Boolean).map(s=>s.slice(s.indexOf('\t')+1)));
   const deleted=paths.filter(p=>!represented.has(p)).map(p=>`0 0000000000000000000000000000000000000000\t${p}\0`).join('');
   invoke(plan.cwd,['update-index','-z','--index-info'],{input:finalEntries+deleted});
  }
  const oldResult=results.findIndex(r=>r.branch===plan.branch);if(oldResult>=0)results.splice(oldResult,1);
  results.push({branch:plan.branch,sha,base:plan.base,stagedCommit,files:paths.length,cwd:plan.cwd,mode:plan.mode,pushed:false});
  fs.writeFileSync('outputs/repasse-nuvem-20261130/COMMITS-LOCAIS.json',JSON.stringify({date:'2026-11-30',results},null,2));
  console.log(JSON.stringify({branch:plan.branch,sha,files:paths.length}));
 }finally{
  for(const file of [indexPath,pathList,indexPath+'.lock'])if(fs.existsSync(file))fs.unlinkSync(file);
  fs.rmdirSync(taskDir);
 }
}
