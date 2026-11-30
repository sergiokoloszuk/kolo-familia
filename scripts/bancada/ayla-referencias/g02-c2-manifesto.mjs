import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('../../../', import.meta.url));
const paths = [
  'apps/web/src/lib/conhecimento/fato.ts', 'apps/web/src/lib/conhecimento/extrair.ts',
  'apps/web/src/lib/conhecimento/extrair.test.ts', 'apps/web/src/lib/conhecimento/fronteira-do-fato.test.ts',
  'apps/web/src/lib/conhecimento/fato-fontes.test.ts', 'apps/web/src/lib/conhecimento/extrair-proveniencia.test.ts',
  'apps/web/src/lib/kolo-vivo/conhecimento.ts', 'apps/web/src/lib/kolo-vivo/conhecimento.test.ts',
  'apps/web/src/lib/kolo-vivo/incorporar.ts', 'apps/web/src/lib/kolo-vivo/incorporar-conhecimento.test.ts',
];
const hash = b => createHash('sha256').update(b).digest('hex');
const out = raiz + 'outputs/g02-c2-20261123/';
const antes = hash(readFileSync(out + 'baseline.json'));
if (antes !== '6bcefb80095bbbf2beffead8edaaf1ca38937e4fecae5adc1b622d5360956633') throw new Error('Baseline antes foi modificado');
const testes = JSON.parse(readFileSync(out + 'vitest-c2-regressao.json', 'utf8'));
const diff = execFileSync('git', ['diff', '--', ...paths], { cwd: raiz });
writeFileSync(out + 'diff-c2.patch', diff);
writeFileSync(out + 'manifesto-nucleo.json', JSON.stringify({
  criadoEm: new Date().toISOString(), sha: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: raiz, encoding: 'utf8' }).trim(),
  baselineAntesSha256: antes, diffTrackedSha256: hash(diff),
  arquivos: paths.map(path => ({ path, sha256: hash(readFileSync(raiz + path)) })),
  testes: { arquivo: 'vitest-c2-regressao.json', total: testes.numTotalTests, passaram: testes.numPassedTests, falharam: testes.numFailedTests, sucesso: testes.success },
  limite: 'Fundação local. Diff inclui alterações previamente existentes no incorporador; revisão deve respeitar a fotografia prévia. Arquivos novos possuem hashes mas não entram no git diff tracked. Sem produção/rede/env. Não comprova PostgreSQL/RLS/triggers/consumidores integrados.',
}, null, 2));
process.stdout.write(JSON.stringify({ baselineAntesPreservado: true, arquivos: paths.length, testes: testes.numTotalTests, falhas: testes.numFailedTests }) + '\n');
