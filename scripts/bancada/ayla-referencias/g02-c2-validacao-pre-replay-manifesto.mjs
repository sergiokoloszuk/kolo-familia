import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('../../../', import.meta.url)), out = raiz + 'outputs/g02-c2-20261123/';
const hash = b => createHash('sha256').update(b).digest('hex');
const base = readFileSync(out + 'baseline-validacao-pre-replay.json');
const nucleo = ['apps/web/src/lib/kolo-vivo/conhecimento.ts', 'apps/web/src/lib/kolo-vivo/incorporar.ts'];
const onboarding = JSON.parse(readFileSync(out + 'manifesto-onboarding-depois.json'));
const preservados = onboarding.arquivos.filter(a => !nucleo.includes(a.path)).map(a => ({ ...a, preservado: hash(readFileSync(raiz + a.path)) === a.sha256 }));
if (preservados.some(p => !p.preservado)) throw new Error('Entrega onboarding congelada foi alterada');
const paths = [...nucleo, 'apps/web/src/lib/kolo-vivo/validacao-pre-replay.test.ts', 'docs/analises/AYLA-G02-VALIDACAO-PRE-REPLAY-2026-11-23.md', 'scripts/bancada/ayla-referencias/g02-c2-validacao-pre-replay-manifesto.mjs'];
const arquivos = paths.map(path => ({ path, sha256: hash(readFileSync(raiz + path)) }));
const suites = ['vitest-validacao-pre-replay-antes.json', 'vitest-validacao-pre-replay-core-final.json', 'vitest-validacao-pre-replay-integrado.json'].map(nome => {
  const bytes = readFileSync(out + nome), r = JSON.parse(bytes); return { nome, sha256: hash(bytes), executados: r.numPassedTests + r.numFailedTests, passaram: r.numPassedTests, falharam: r.numFailedTests, ignorados: r.numPendingTests };
});
const diff = execFileSync('git', ['diff', '--', ...nucleo], { cwd: raiz }); writeFileSync(out + 'diff-validacao-pre-replay.patch', diff);
const consumidores = ['apps/web/src/lib/regras/adaptacoes.ts', 'apps/web/src/lib/regras/adaptacoes-conhecimento.test.ts'].map(path => ({ path, sha256: hash(readFileSync(raiz + path)), dono: 'B; somente leitura pela frente C' }));
writeFileSync(out + 'manifesto-validacao-pre-replay.json', JSON.stringify({ data: new Date().toISOString(), escopo: 'Correção local; sem rede/env/produção', arquivos, consumidores, suites,
  baseline: { path: 'baseline-validacao-pre-replay.json', sha256: hash(base) },
  onboardingCongelado: { preservados: preservados.length, arquivos: preservados },
  typecheck: { saida: 2, limite: 'Sete erros WIP em orchestrator.ts/rules.ts sobre ConsultaCriancaPendente, preservados no output; não corrigidos aqui.' }, lintEspecificoSaida: 0,
  limites: ['Diff cumulativo dos dois módulos inclui fundação anterior.', 'Teste em memória não prova produção/CAS PostgREST.', 'Nenhum PEND editado, nenhum gate operacional encerrado.'] }, null, 2));
process.stdout.write(JSON.stringify({ fontes: arquivos.length, preservadosOnboarding: preservados.length, suites }) + '\n');
