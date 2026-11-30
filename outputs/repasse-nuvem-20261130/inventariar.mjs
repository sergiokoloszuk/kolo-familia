import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const root = process.cwd();
const git = (cwd, args) => execFileSync('git', ['-c','core.quotepath=false','-C',cwd,...args], {encoding:'utf8', maxBuffer:100*1024*1024, windowsHide:true}).trimEnd();
const worktrees = git(root,['worktree','list','--porcelain']).split(/\r?\n\r?\n/).filter(Boolean).map(block=>{
 const rows=block.split(/\r?\n/); const cwd=rows.find(x=>x.startsWith('worktree '))?.slice(9); const branch=rows.find(x=>x.startsWith('branch '))?.slice(7).replace('refs/heads/','')??null;
 try {
  const status=git(cwd,['status','--porcelain=v1','-uall']);
  const files=status?status.split(/\r?\n/).map(row=>({status:row.slice(0,2),path:row.slice(3)})):[];
  const details=files.map(item=>{let bytes=null;try{bytes=fs.lstatSync(path.join(cwd,item.path)).size}catch{};return {...item,bytes}});
  return {cwd,branch,head:git(cwd,['rev-parse','HEAD']),files:details};
 }catch(error){return {cwd,branch,error:'worktree indisponível'}}
});
fs.writeFileSync(path.join(root,'outputs/repasse-nuvem-20261130/INVENTARIO-WORKTREES.json'),JSON.stringify({date:'2026-11-30',worktrees},null,2));
console.log(JSON.stringify(worktrees.map(w=>({cwd:w.cwd,branch:w.branch,head:w.head,changed:w.files?.length??null,bytes:w.files?.reduce((n,f)=>n+(f.bytes??0),0)})),null,2));
