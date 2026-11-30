import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import ts from 'typescript';

// Leitura estática apenas: não importa executáveis da aplicação nem lê env.
const raiz = process.cwd();
const src = path.join(raiz, 'apps/web/src');
const bases = ['5a9bc579', '234d156b'];
const entradas = ['app/api/ayla/webhook/route.ts', 'app/api/ayla/cron/route.ts'];
const visitados = new Map();
const faltantes = new Set();
const hash = texto => createHash('sha256').update(texto.replace(/\r\n/g, '\n')).digest('hex');
function resolver(de, especificador) {
  if (!especificador.startsWith('.') && !especificador.startsWith('@/')) return null;
  const base = especificador.startsWith('@/') ? path.join(src, especificador.slice(2)) : path.resolve(path.dirname(de), especificador);
  if (!base.startsWith(src + path.sep)) { faltantes.add(especificador); return null; }
  const f = [base, base+'.ts', base+'.tsx', base+'.js', path.join(base,'index.ts'), path.join(base,'index.tsx')]
    .find(p => /\.(?:ts|tsx|js)$/.test(p) && fs.existsSync(p) && fs.statSync(p).isFile());
  if (!f && !/\.(?:css|json|svg|jpg|png)$/.test(base)) faltantes.add(especificador);
  return f ?? null;
}
function visitar(arquivo) {
  if (visitados.has(arquivo)) return;
  const texto = fs.readFileSync(arquivo,'utf8');
  const referencias = [];
  visitados.set(arquivo, {texto, referencias});
  const arvore = ts.createSourceFile(arquivo,texto,ts.ScriptTarget.Latest,true);
  function percorrer(no) {
    let modulo = null;
    if ((ts.isImportDeclaration(no) || ts.isExportDeclaration(no)) && no.moduleSpecifier && ts.isStringLiteral(no.moduleSpecifier)) modulo = no.moduleSpecifier.text;
    if (ts.isCallExpression(no) && no.arguments.length && ts.isStringLiteral(no.arguments[0]) &&
      (no.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(no.expression) && no.expression.text==='require'))) modulo = no.arguments[0].text;
    if (modulo) { const f=resolver(arquivo,modulo); if(f){referencias.push(f);visitar(f);} }
    ts.forEachChild(no,percorrer);
  }
  percorrer(arvore);
}
for(const e of entradas) visitar(path.join(src,e));
const arquivos=[...visitados].map(([arquivo,{texto}])=>{
  const relativo=path.relative(raiz,arquivo).replaceAll('\\','/');
  return {arquivo:relativo,sha256:hash(texto),bases:Object.fromEntries(bases.map(base=>{
    try {return [base,hash(execFileSync('git',['show',base+':'+relativo],{cwd:raiz,encoding:'utf8',stdio:['ignore','pipe','pipe']}))===hash(texto)];}
    catch{return [base,false];}
  }))};
});
const saida={metodo:'Grafo estático de imports/exports e import/require literais; não é execução real nem prova de configuração de produção.',
  entradas,arquivos:arquivos.length,dependenciasLocaisNaoResolvidas:[...faltantes],
  candidataNoGrafo:arquivos.filter(x=>/ayla-web\/|contrato-karina|skills-canonicas|risco-atual/.test(x.arquivo)),
  diferencas:Object.fromEntries(bases.map(b=>[b,arquivos.filter(x=>!x.bases[b])])),inventario:arquivos};
fs.writeFileSync('outputs/coordenacao-20261130/WHATSAPP-ISOLAMENTO.json',JSON.stringify(saida,null,2)+'\n');
console.log(JSON.stringify({...saida,inventario:undefined},null,2));
