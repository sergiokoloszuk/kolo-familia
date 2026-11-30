import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('../../../', import.meta.url)), out = raiz + 'outputs/g02-c2-20261123/';
const hash = b => createHash('sha256').update(b).digest('hex');
const antes = readFileSync(out + 'baseline-identidade-fronteiras.json');
if (hash(antes) !== '26c48bca90a43e15ccb8698a253ee4402c3f7ef0eaadf9e38dad55bccc37dc46') throw new Error('Baseline fronteiras modificado');
const baseOnboarding = readFileSync(out + 'baseline-onboarding.json');
if (hash(baseOnboarding) !== '6b44ada0cd58f0492e870a3ecf81d2cbebdb79ba2d3965a9eec52b2663aaac84') throw new Error('Baseline onboarding modificado');
const anteriores = JSON.parse(readFileSync(out + 'manifesto-onboarding-depois.json'));
const autorizadosDepois = ['apps/web/src/lib/kolo-vivo/conhecimento.ts', 'apps/web/src/lib/kolo-vivo/incorporar.ts', 'apps/web/src/lib/identidade/proveniencia.ts', 'apps/web/src/app/onboarding/actions.ts'];
const preservados = anteriores.arquivos.filter(a => !autorizadosDepois.includes(a.path)).map(a => ({ path: a.path, sha256: a.sha256, preservado: hash(readFileSync(raiz + a.path)) === a.sha256 }));
if (preservados.some(p => !p.preservado)) throw new Error('Arquivo anterior fora da liberação final foi alterado');
const alteradosNestaFatia = ['apps/web/src/lib/identidade/proveniencia.ts', 'apps/web/src/app/onboarding/actions.ts'];
const novosNestaFatia = ['scripts/bancada/ayla-referencias/g02-c2-identidade-fronteiras-baseline.config.mts', 'scripts/bancada/ayla-referencias/g02-c2-identidade-fronteiras-baseline.test.mts',
  'scripts/bancada/ayla-referencias/g02-c2-identidade-fronteiras-depois.config.mts', 'scripts/bancada/ayla-referencias/g02-c2-identidade-fronteiras-depois.test.mts',
  'scripts/bancada/ayla-referencias/g02-c2-c-final-manifesto.mjs', 'docs/analises/AYLA-G02-C2-FECHAMENTO-TECNICO-C-2026-11-23.md'];
const arquivos = [...alteradosNestaFatia, ...novosNestaFatia].map(path => ({ path, sha256: hash(readFileSync(raiz + path)) }));
const contratosIntegrados = [...autorizadosDepois, 'apps/web/src/lib/conhecimento/fato.ts', 'apps/web/src/lib/conhecimento/extrair.ts', 'apps/web/src/app/(app)/kolo-vivo/actions.ts',
  'apps/web/src/app/onboarding/actions-conversacional.ts', 'apps/web/src/lib/onboarding/salvar-conversacional.ts', 'apps/web/src/app/(app)/configuracoes/membros/actions.ts',
  'apps/web/src/app/(app)/painel/genero-actions.ts', 'apps/web/src/app/(app)/configuracoes/conta/actions.ts', 'supabase/migrations/20261123170000_identidade_proveniencia.sql'
].map(path => ({ path, sha256: hash(readFileSync(raiz + path)) }));
const provas = ['vitest-identidade-fronteiras-antes.json', 'vitest-identidade-fronteiras-depois-final.json', 'vitest-onboarding-pos-fronteiras.json', 'vitest-c2-c-especificos-congelado.json', 'vitest-validacao-pre-replay-integrado.json'].map(nome => {
  const bytes = readFileSync(out + nome), t = JSON.parse(bytes);
  if (t.numFailedTests) throw new Error('Testes finais com falha: ' + nome);
  return { nome, sha256: hash(bytes), executados: t.numPassedTests + t.numFailedTests, passaram: t.numPassedTests, falharam: t.numFailedTests, ignorados: t.numPendingTests, ressalva: nome.includes('antes') ? 'Diagnósticos verdes confirmam riscos anteriores; não são aceitação.' : 'Local controlado, não produção.' };
});
const evidenciasExternas = [
  ['outputs/ayla-g07-sql-20261123/identidade-sql.json', 'root; PostgreSQL WASM local8/8, sem RLS/auth/PostgREST/produção'],
  ['outputs/ayla-g02-identidade-wa-depois-20261123/apos-guarda-adulto-central.json', 'D; integração WA controlada, sem publicar'],
].map(([path, dono]) => ({ path, dono, sha256: hash(readFileSync(raiz + path)) }));
for (const nome of ['eslint-identidade-fronteiras-final.txt', 'typescript-identidade-fronteiras-final.txt']) if (readFileSync(out + nome, 'utf8').trim()) throw new Error('Há diagnóstico final de lint/typecheck; revisar antes de marcar saída0');
const diff = execFileSync('git', ['diff', '--', ...contratosIntegrados.map(a => a.path)], { cwd: raiz }); writeFileSync(out + 'diff-c2-c-final.patch', diff);
writeFileSync(out + 'manifesto-c2-c-final.json', JSON.stringify({ criadoEm: new Date().toISOString(), head: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: raiz, encoding: 'utf8' }).trim(),
  escopo: 'Últimos hunks autorizados: sujeito adulto/JSONB/delete; callback pré-replay entregue antes. Sem nova mudança funcional além desses, sem deploy/env/produção.',
  arquivos, contratosIntegrados, anterioresPreservados: preservados, provas, evidenciasExternas,
  baselines: [{ path: 'baseline-identidade-fronteiras.json', sha256: hash(antes) }, { path: 'baseline-onboarding.json', sha256: hash(baseOnboarding) }],
  verificacoes: { lintFinalSaida: 0, typescriptFinalSaida: 0, diffCheckSaida: 0 },
  diff: { path: 'diff-c2-c-final.patch', sha256: hash(diff), limite: 'Cumulativo só nos caminhos C revisáveis; inclui fatias anteriores. Novos arquivos sem stage são identificados nos hashes.' },
  veredito: 'PASSOU COM RESSALVAS — local. G02 global não encerrado.',
  limites: ['DDL/índice não aplicados, conflitos remotos/comerciais não comprovados.', 'PostgREST/RLS/concorrência entre conexões e produção pendentes.', 'Identidade e Perfil em duas linhas: erro parcial honesto, não transação global.', 'Guarda de sujeito explícito não é resolvedor universal de português.', 'Sem PEND criada/editada/encerrada pela frente C.'] }, null, 2));
process.stdout.write(JSON.stringify({ arquivosFatia: arquivos.length, contratos: contratosIntegrados.length, anterioresPreservados: preservados.length, provas, lint: 0, typescript: 0 }) + '\n');
