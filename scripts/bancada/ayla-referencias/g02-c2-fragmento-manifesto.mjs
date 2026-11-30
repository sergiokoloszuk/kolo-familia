import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('../../../', import.meta.url)), out = raiz + 'outputs/g02-c2-20261123/';
const hash = b => createHash('sha256').update(b).digest('hex');
if (hash(readFileSync(out + 'baseline-citacao-parcial.json')) !== '9393841ab3019f9e94349c3387503ec5aa8bc51156d4f85a9431b8dbbfbe3fdc') throw new Error('Antes de citação modificado');
const paths = ['apps/web/src/lib/conhecimento/fato.ts', 'apps/web/src/lib/kolo-vivo/conhecimento.ts', 'apps/web/src/lib/conhecimento/citacao-contexto.test.ts', 'apps/web/src/lib/kolo-vivo/editor-actions.test.ts'];
const t = JSON.parse(readFileSync(out + 'vitest-citacao-parcial-regressao.json', 'utf8'));
const diff = execFileSync('git', ['diff', '--', ...paths], { cwd: raiz });
writeFileSync(out + 'diff-citacao-parcial.patch', diff);
writeFileSync(out + 'manifesto-citacao-parcial.json', JSON.stringify({ criadoEm: new Date().toISOString(), baselinePreservado: true,
 arquivos: paths.map(path => ({ path, sha256: hash(readFileSync(raiz + path)) })), diffTrackedSha256: hash(diff),
 testes: { arquivo: 'vitest-citacao-parcial-regressao.json', total: t.numTotalTests, passaram: t.numPassedTests, falharam: t.numFailedTests },
 limite: 'Snapshot local, com testes de outras frentes no subtree. Diff tracked inclui mudanças prévias. Fonte de produção, modelo real, Postgres/RLS/latência não demonstrados.' }, null, 2));
process.stdout.write(JSON.stringify({ arquivos: paths.length, total: t.numTotalTests, falhas: t.numFailedTests, antesPreservado: true }) + '\n');
