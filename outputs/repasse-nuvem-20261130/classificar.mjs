import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const root=process.cwd();
const git=(cwd,args)=>execFileSync('git',['-c','core.quotepath=false','-C',cwd,...args],{encoding:'utf8',maxBuffer:150*1024*1024,windowsHide:true,stdio:['pipe','pipe','ignore']});
const previous=JSON.parse(fs.readFileSync('outputs/repasse-nuvem-20261130/INVENTARIO-WORKTREES.json','utf8'));
const rules=[
 ['credencial',/\b(?:sk-(?:proj-|ant-)?[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{25,}|github_pat_[A-Za-z0-9_]{30,}|vcp_[A-Za-z0-9]{25,})/g],
 ['jwt-literal',/\beyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}/g],
 ['chave-privada',/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g],
 ['url-acesso',/(?:[?&](?:k|_vercel_share|x-vercel-protection-bypass|token)=)[A-Za-z0-9_-]{20,}/g],
 ['conexao-com-senha',/(?:postgres(?:ql)?|mysql):\/\/[^\s:@/]+:[^\s@/]{4,}@/g],
 ['email-pessoal',/[A-Za-z0-9._%+-]+@(?:gmail|hotmail|outlook|yahoo|icloud)\.[A-Za-z.]+/gi],
 ['telefone-literal',/(?<![\w-])(?:\+?55[ .-]?)?\(?[1-9][0-9]\)?[ .-]?9[0-9]{4}[ .-]?[0-9]{4}(?![\w-])/g],
];
const allowedExt=new Set(['.ts','.tsx','.js','.jsx','.mjs','.cjs','.md','.json','.yaml','.yml','.css','.html','.sql','.txt','.svg','.csv','.toml','.mts','.cts','.sh','.ps1','.d.ts','.ttf','.woff2']);
const results=[];
for(const w of previous.worktrees){
 let status;try{status=git(w.cwd,['status','--porcelain=v1','-z','--untracked-files=all']).split('\0')}catch{continue}
 const files=[];for(let i=0;i<status.length;i++){const row=status[i];if(!row)continue;const st=row.slice(0,2);files.push({status:st,path:row.slice(3)});if(/[RC]/.test(st))i++}
 const accepted=[],excluded=[],review=[];
 for(const f of files){
  const p=f.path.replaceAll('\\','/');const full=path.join(w.cwd,p);let reason=null;
  if(/(?:^|\/)(?:\.env[^/]*|[^/]+\.env|[^/]+\.env\.[^/]+|\.vercel|\.pnpm-store|node_modules|\.next|\.codex-remote-attachments)(?:\/|$)/i.test(p))reason='ambiente, cache ou configuração privada; não lido';
  else if(/(?:^|\/)(?:tmp|logs|backup[^/]*|snapshot[^/]*|deploy-source|browser-profile[^/]*|cookies[^/]*|auth-state[^/]*|storage-state[^/]*)(?:\/|$)|\.local\.|\.log$|\.zip$|\.git\//i.test(p))reason='backup, sessão, log ou cópia de deploy; preservado local';
  else if(/apps\/web\/apps\//.test(p))reason='cópia de caminho duplicado; não participa da aplicação';
  else if(/\.(?:png|jpe?g|webp|gif|pdf|docx?|xlsx?|mp[34]|wav|webm|mov|db|sqlite|bin|lockb)$/i.test(p))reason='binário, captura ou documento: revisão de dados/licença não concluída';
  else if(!allowedExt.has(path.extname(p).toLowerCase())&&!/(?:^|\/)(?:AGENTS|README|LICENSE|\.gitignore|\.vercelignore|\.npmrc|\.nvmrc)$/.test(p))reason='formato fora da lista revisável';
  let bytes=0;try{if(fs.lstatSync(full).isSymbolicLink())reason='link simbólico local';bytes=fs.statSync(full).size}catch{}
  if(bytes>6*1024*1024)reason='artefato maior que6MB; revisão manual necessária';
  if(reason){excluded.push({...f,reason});continue}
  if(f.status.includes('D')){accepted.push(f);continue}
  let text;try{text=fs.readFileSync(full,'utf8')}catch{excluded.push({...f,reason:'arquivo não disponível no disco'});continue}
  if(/\.(?:ttf|woff2)$/.test(p)){accepted.push(f);continue}
  // Existing remote/base literals are not introduced by this worktree diff.
  let base='';if(f.status!=='??'&&!f.status.includes('A'))try{base=git(w.cwd,['show',`HEAD:${p}`])}catch{}
  const findings=[];
  for(const [category,re] of rules){re.lastIndex=0;for(const m of text.matchAll(re)){if(base.includes(m[0]))continue;findings.push({category,line:text.slice(0,m.index).split('\n').length});if(findings.length>=30)break}}
  if(findings.length)review.push({...f,findings});else accepted.push(f);
 }
 results.push({cwd:w.cwd,branch:w.branch,head:w.head,accepted,review,excluded});
}
fs.writeFileSync('outputs/repasse-nuvem-20261130/CLASSIFICACAO.json',JSON.stringify({date:'2026-11-30',notice:'Triagem conservadora; não prova anonimização sem revisão. Nenhum valor sensível incluído.',worktrees:results},null,2));
console.log(JSON.stringify(results.filter(w=>w.accepted.length||w.review.length||w.excluded.length).map(w=>({branch:w.branch,cwd:w.cwd,accepted:w.accepted.length,review:w.review.length,excluded:w.excluded.length,reviewFiles:w.review.map(f=>({path:f.path,categories:[...new Set(f.findings.map(m=>m.category))]}))})),null,2));
