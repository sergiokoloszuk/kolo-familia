import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('../../../', import.meta.url)), out = raiz + 'outputs/g02-c2-20261123/';
const nome = process.argv.includes('--legado') ? 'editor-legado' : 'editor';
const hash = b => createHash('sha256').update(b).digest('hex');
if (hash(readFileSync(out + 'baseline-editor.json')) !== '9f1e3cac49a1460b9652d26cee324369534dd6be24f58593268bca0b51383aa0') throw new Error('Baseline editor alterado');
if (hash(readFileSync(out + 'baseline.json')) !== '6bcefb80095bbbf2beffead8edaaf1ca38937e4fecae5adc1b622d5360956633') throw new Error('Baseline Web alterado');
const anterior = JSON.parse(readFileSync(out + 'manifesto-nucleo.json', 'utf8'));
const paths = [...anterior.arquivos.map(x => x.path), 'apps/web/src/app/(app)/kolo-vivo/actions.ts', 'apps/web/src/lib/kolo-vivo/editor-actions.test.ts'];
const arquivoTestes = nome === 'editor-legado' ? 'vitest-editor-legado-regressao.json' : 'vitest-editor-regressao.json';
const t = JSON.parse(readFileSync(out + arquivoTestes, 'utf8'));
const diff = execFileSync('git', ['diff', '--', ...paths], { cwd: raiz });
writeFileSync(out + `diff-${nome}.patch`, diff);
writeFileSync(out + `manifesto-${nome}.json`, JSON.stringify({ criadoEm: new Date().toISOString(), baseFundacaoSha256: hash(readFileSync(out + 'manifesto-nucleo.json')), baselineEditorPreservado: true, baselineWebPreservado: true,
  arquivos: paths.map(path => ({ path, sha256: hash(readFileSync(raiz + path)) })), diffTrackedSha256: hash(diff),
  testes: { arquivo: arquivoTestes, total: t.numTotalTests, passaram: t.numPassedTests, falharam: t.numFailedTests, sucesso: t.success },
  limite: 'Snapshot local; diff completo inclui mudanças prévias preservadas. Arquivos novos só nos hashes, não no diff tracked. Rodada inclui testes de consumidores do integrador; sem comprovação de banco real/produção/latência.' }, null, 2));
process.stdout.write(JSON.stringify({ arquivos: paths.length, testes: t.numTotalTests, falhas: t.numFailedTests, baselinesPreservados: true }) + '\n');
