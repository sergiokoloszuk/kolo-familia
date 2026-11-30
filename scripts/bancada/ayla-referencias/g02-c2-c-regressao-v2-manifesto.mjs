import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('../../../', import.meta.url)), out = raiz + 'outputs/ayla-g07-c2-20261123/';
const hash = b => createHash('sha256').update(b).digest('hex');
const paths = ['apps/web/src/lib/identidade/proveniencia.ts', 'apps/web/src/lib/identidade/proveniencia.test.ts', 'apps/web/src/lib/ayla/memoria-continuidade-caminho-real.test.ts', 'apps/web/src/lib/familia/limite-criancas.test.ts', 'apps/web/src/lib/ayla/sujeito-samara.test.ts'];
const helperAntes = readFileSync(out + 'c-compacto-identidade-v1.ts');
if (hash(helperAntes) !== '271221438d59d04b8e412139d5726d8ab436d97f279bd8996a9e8091497326f1') throw new Error('Helper V1 alterado');
const baseline = readFileSync(out + 'c-fixtures-baseline.json'), fontes = JSON.parse(baseline).fontes;
for (const f of fontes) if (hash(f.conteudo) !== f.sha256) throw new Error('Snapshot de teste anterior divergente');
function diffSemEstado(antes, depois) {
  try { return execFileSync('git', ['diff', '--no-index', '--', antes, depois], { cwd: raiz }); }
  catch (e) { if (e.status === 1) return e.stdout; throw e; }
}
const diffs = [];
for (const f of fontes) {
  const nome = f.path.split('/').at(-1), anterior = out + 'c-v1-' + nome;
  if (existsSync(anterior) && hash(readFileSync(anterior)) !== f.sha256) throw new Error('Snapshot anterior já existente diferente');
  if (!existsSync(anterior)) writeFileSync(anterior, f.conteudo);
  const diff = diffSemEstado(anterior, raiz + f.path), path = 'c-diff-' + nome + '.patch'; writeFileSync(out + path, diff); diffs.push({ path, sha256: hash(diff) });
}
const helperDiff = diffSemEstado(out + 'c-compacto-identidade-v1.ts', raiz + paths[0]); writeFileSync(out + 'c-diff-compacto.patch', helperDiff); diffs.push({ path: 'c-diff-compacto.patch', sha256: hash(helperDiff) });
const testes = ['c-fixtures-antes.json', 'c-fixtures-compacto-final-v2.json'].map(nome => { const bytes = readFileSync(out + nome), r = JSON.parse(bytes); return { nome, sha256: hash(bytes), total: r.numTotalTests, passaram: r.numPassedTests, falharam: r.numFailedTests }; });
if (testes[0].falharam !== 6 || testes[1].total !== 45 || testes[1].falharam) throw new Error('Contagem antes/depois inesperada');
for (const nome of ['c-typecheck-final-v2.txt', 'c-lint-final-v2.txt']) if (readFileSync(out + nome, 'utf8').trim()) throw new Error('Diagnóstico final de check exige revisão');
writeFileSync(out + 'c-manifesto-v2.json', JSON.stringify({ criadoEm: new Date().toISOString(), escopo: 'Somente3testes autorizados+compacto do helper/teste; nenhum outro funcional por C',
  arquivos: paths.map(path => ({ path, sha256: hash(readFileSync(raiz + path)) })), baseline: { path: 'c-fixtures-baseline.json', sha256: hash(baseline) }, helperV1Sha256: hash(helperAntes), diffs, testes,
  verificacoes: { typescriptFinalSaida: 0, lint5FinalSaida: 0, diffCheckSaida: 0 },
  extras: ['docs/analises/AYLA-G02-C2-REGRESSAO-C-V2-2026-11-23.md', 'scripts/bancada/ayla-referencias/g02-c2-c-regressao-v2-manifesto.mjs'].map(path => ({ path, sha256: hash(readFileSync(raiz + path)) })),
  veredito: 'PASSOU COM RESSALVAS nos específicos. Não substitui ampla central V2 nem libera A/B/produção.',
  limites: ['Modelo/extrator controlados, rede bloqueada; nenhum ambiente real.', 'Baseline amplaV1 preservado pelo root; suas outras falhas não são reclassificadas aqui.', 'Sem alteração de PEND por C.'] }, null, 2));
process.stdout.write(JSON.stringify({ fontes: paths.length, antes: testes[0], depois: testes[1], diffs: diffs.length, lint: 0, typescript: 0 }) + '\n');
