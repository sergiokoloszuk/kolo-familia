import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const git=(args,opts={})=>execFileSync('git',args,{encoding:'utf8',maxBuffer:120*1024*1024,windowsHide:true,stdio:['pipe','pipe','pipe'],...opts}).trimEnd();
const saved=JSON.parse(fs.readFileSync('outputs/repasse-nuvem-20261130/COMMITS-LOCAIS.json','utf8'));
const historic=JSON.parse(fs.readFileSync('outputs/repasse-nuvem-20261130/HISTORICO-LOCAL.json','utf8'));
const names=new Set([...saved.results.map(r=>r.branch),...historic.branches.filter(b=>!b.blocked.length).map(b=>b.branch)]);
const omitted=historic.branches.filter(b=>b.blocked.length).map(b=>({branch:b.branch,reason:'histórico contém arquivo de ambiente/template não revisado; mantido local',sha:git(['rev-parse',b.branch])}));
const mainBefore=git(['ls-remote','--heads','origin','main']).split(/\s+/)[0];
const rows=[];
for(const name of names){
 if(name==='main'||!/^codex\/[A-Za-z0-9_./-]+$/.test(name))throw Error('Ref recusada');
 const sha=git(['rev-parse',`refs/heads/${name}`]);let remote=null;try{remote=git(['rev-parse',`refs/remotes/origin/${name}`])}catch{}
 let target=name;
 if(remote){try{git(['merge-base','--is-ancestor',remote,sha])}catch{
  target=`codex/repasse-local-${name.slice(6)}-20261130`;
  try{const old=git(['rev-parse',`refs/heads/${target}`]);if(old!==sha)throw Error('Alias existente difere')}catch{git(['branch',target,sha])}
 }}
 rows.push({branch:target,sha,sourceBranch:name,previousRemote:remote,pushed:false});
}
const refs=rows.map(r=>`${r.sha}:refs/heads/${r.branch}`);
fs.writeFileSync('outputs/repasse-nuvem-20261130/BRANCHES-ENVIADAS.json',JSON.stringify({repository:'sergiokoloszuk/kolo-familia',date:'2026-11-30',mainBefore,mainAfter:null,rows,omitted,status:'preparado; push pendente'},null,2));
console.log(JSON.stringify({branches:rows.length,omitted,mainBefore}));
if(!process.argv.includes('--executar'))process.exit(0);
try{
 const result=git(['push','--atomic','origin',...refs]);if(result)console.log(result);
 const remoteHeads=new Map(git(['ls-remote','--heads','origin']).split('\n').map(s=>{const [sha,ref]=s.split(/\s+/);return[ref?.replace('refs/heads/',''),sha]}));
 for(const row of rows)row.pushed=remoteHeads.get(row.branch)===row.sha;
 const mainAfter=remoteHeads.get('main');
 const state={repository:'sergiokoloszuk/kolo-familia',date:'2026-11-30',mainBefore,mainAfter,mainUnchanged:mainBefore===mainAfter,rows,omitted,status:rows.every(r=>r.pushed)?'pushes confirmados por ls-remote':'verificação incompleta'};
 fs.writeFileSync('outputs/repasse-nuvem-20261130/BRANCHES-ENVIADAS.json',JSON.stringify(state,null,2));
 console.log(JSON.stringify({verified:rows.filter(r=>r.pushed).length,total:rows.length,mainUnchanged:state.mainUnchanged}));
 if(!state.mainUnchanged||rows.some(r=>!r.pushed))process.exitCode=2;
}catch(error){
 let message=String(error.stderr??error.message??error);
 message=message.replace(/\b(?:sk-(?:proj-|ant-)?[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{25,}|eyJ[A-Za-z0-9_.-]{30,})\b/g,'[segredo omitido]').replace(/[?&](?:k|_vercel_share|token)=[A-Za-z0-9_-]{20,}/g,'[acesso omitido]');
 console.log(message);process.exitCode=1;
}
