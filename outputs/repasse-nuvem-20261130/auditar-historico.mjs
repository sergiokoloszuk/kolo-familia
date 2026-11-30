import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const run=args=>execFileSync('git',args,{encoding:'utf8',maxBuffer:120*1024*1024,windowsHide:true,stdio:['pipe','pipe','ignore']}).trimEnd();
const commits=run(['rev-list','--branches','--not','--remotes=origin']).split('\n').filter(Boolean);
const patterns=[['credencial',/\b(?:sk-(?:proj-|ant-)?[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{25,}|github_pat_[A-Za-z0-9_]{30,})/],['jwt-literal',/\beyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}/],['acesso',/[?&](?:k|_vercel_share|x-vercel-protection-bypass|token)=[A-Za-z0-9_-]{20,}/],['chave-privada',/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],['email-pessoal',/[A-Za-z0-9._%+-]+@(?:gmail|hotmail|outlook|yahoo|icloud)\.[A-Za-z.]+/i]];
const results=[];
for(const sha of commits){
 const paths=run(['diff-tree','--root','--no-commit-id','--name-only','-r',sha]).split('\n').filter(Boolean);
 const privatePaths=paths.filter(p=>/(?:^|\/)(?:\.env[^/]*|[^/]*\.env[^/]*|\.vercel|cookies[^/]*|auth-state[^/]*|storage-state[^/]*)(?:\/|$)/i.test(p));
 const safePaths=paths.filter(p=>!privatePaths.includes(p));
 const patch=safePaths.length?run(['show','--format=','--unified=0','--no-ext-diff',sha,'--',...safePaths]):'';
 let file=null;const findings=[];
 for(const line of patch.split('\n')){if(line.startsWith('+++ b/')){file=line.slice(6);continue}if(!line.startsWith('+')||line.startsWith('+++'))continue;for(const [category,re]of patterns)if(re.test(line))findings.push({path:file,category});}
 results.push({sha,privatePaths,findings:[...new Map(findings.map(f=>[`${f.path}|${f.category}`,f])).values()]});
}
const branches=run(['for-each-ref','--format=%(refname:short) %(objectname)','refs/heads']).split('\n').map(s=>{const i=s.indexOf(' ');return{branch:s.slice(0,i),sha:s.slice(i+1)}});
const selected=[];
for(const b of branches){if(b.branch==='main')continue;const novel=run(['rev-list',b.sha,'--not','--remotes=origin']).split('\n').filter(Boolean);if(novel.length)selected.push({...b,novel,blocked:results.filter(r=>novel.includes(r.sha)&&(r.privatePaths.length||r.findings.length))});}
fs.writeFileSync('outputs/repasse-nuvem-20261130/HISTORICO-LOCAL.json',JSON.stringify({date:'2026-11-30',commits:results,branches:selected},null,2));
console.log(JSON.stringify({commits:commits.length,branches:selected.map(b=>({branch:b.branch,sha:b.sha,novel:b.novel.length,blocked:b.blocked.map(c=>({sha:c.sha,privatePaths:c.privatePaths,findings:c.findings}))}))},null,2));
