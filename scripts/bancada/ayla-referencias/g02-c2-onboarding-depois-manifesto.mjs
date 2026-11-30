import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('../../../', import.meta.url)), out = raiz + 'outputs/g02-c2-20261123/';
const hash = b => createHash('sha256').update(b).digest('hex');
const antes = readFileSync(out + 'baseline-onboarding.json');
if (hash(antes) !== '6b44ada0cd58f0492e870a3ecf81d2cbebdb79ba2d3965a9eec52b2663aaac84') throw new Error('Baseline onboarding modificado');
const baseline = JSON.parse(antes);
const alvos = baseline.fontes.map(f => f.path);
const compartilhados = ['apps/web/src/lib/conhecimento/fato.ts', 'apps/web/src/lib/kolo-vivo/conhecimento.ts', 'apps/web/src/lib/kolo-vivo/incorporar.ts'];
const novos = ['apps/web/src/lib/identidade/proveniencia.ts', 'apps/web/src/lib/identidade/proveniencia.test.ts',
  'apps/web/src/lib/kolo-vivo/conhecimento-ordem-controles.test.ts', 'supabase/migrations/20261123170000_identidade_proveniencia.sql',
  'scripts/bancada/ayla-referencias/g02-c2-onboarding-depois.config.mts', 'scripts/bancada/ayla-referencias/g02-c2-onboarding-depois.test.mts',
  'scripts/bancada/ayla-referencias/g02-c2-onboarding-depois-manifesto.mjs', 'docs/analises/AYLA-G02-ONBOARDING-IDENTIDADE-CORRECOES-2026-11-23.md'];
const linhas = s => s.replace(/\r\n/g, '\n');
const caminhoConv = 'apps/web/src/lib/onboarding/salvar-conversacional.ts';
const original = linhas(execFileSync('git', ['show', `HEAD:${caminhoConv}`], { cwd: raiz, encoding: 'utf8' }));
const atual = linhas(readFileSync(raiz + caminhoConv, 'utf8'));
const bloco = (s, inicio, fim) => { const a = s.indexOf(inicio), b = fim ? s.indexOf(fim, a) : s.length; if (a < 0 || b < a) throw new Error('Bloco protegido não localizado'); return s.slice(a, b); };
const preservados = [
  ['cpRascunho', 'export async function cpRascunho(', '/** ETAPA 1'],
  ['cpWhatsapp', 'export async function cpWhatsapp(', '/**\n * ETAPA 3'],
  ['cpAceites', 'export async function cpAceites(', 'const JANELAS:'],
  ['trial/envios/admin posteriores', '    // ⚠️ O TESTE COMEÇA AQUI', null],
].map(([nome, inicio, fim]) => {
  const antes = bloco(original, inicio, fim), depois = bloco(atual, inicio, fim);
  if (antes !== depois) throw new Error(`Bloco comercial/externo alterado: ${nome}`);
  return { nome, sha256Normalizado: hash(antes), preservado: true };
});
const arquivos = [...alvos, ...compartilhados, ...novos].map(path => ({ path, sha256: hash(readFileSync(raiz + path)), antesSha256: baseline.fontes.find(f => f.path === path)?.sha256 ?? null }));
const testes = ['vitest-onboarding-depois-congelado.json', 'vitest-identidade-api-freeze.json', 'vitest-onboarding-fundacao-especificos.json'].map(nome => {
  const b = readFileSync(out + nome), r = JSON.parse(b);
  if (r.numFailedTests || r.numPassedTests !== r.numTotalTests) throw new Error('Teste específico falhou: ' + nome);
  return { nome, sha256: hash(b), total: r.numTotalTests, passaram: r.numPassedTests, falharam: r.numFailedTests };
});
const diff = execFileSync('git', ['diff', '--', ...alvos, ...compartilhados], { cwd: raiz });
writeFileSync(out + 'diff-onboarding-identidade.patch', diff);
writeFileSync(out + 'manifesto-onboarding-depois.json', JSON.stringify({ criadoEm: new Date().toISOString(), head: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: raiz, encoding: 'utf8' }).trim(),
  escopo: 'Correção local autorizada. Nenhuma rede/env/produção/migração aplicada. Não equivale a G02 concluído.', baselineSha256: hash(antes),
  arquivos, blocosPreservados: preservados, testes, diff: { path: 'diff-onboarding-identidade.patch', sha256: hash(diff), limite: 'Diff rastreado cumulativo inclui fundação C2 anterior; novos arquivos constam em hashes, não no git diff sem stage.' },
  limites: ['SQL não executado em Postgres; índice/RLS/CAS real e compatibilidade pendentes.', 'Identidade e Perfil em duas linhas não são atômicos; erro parcial impede checkpoint.', 'Root e D integram leitores/WA; integração e simulações/G07/G08 pendentes.', 'Nenhum PEND editado/encerrado por esta frente.'] }, null, 2));
process.stdout.write(JSON.stringify({ fontes: arquivos.length, blocosPreservados: preservados.length, testes, baselinePreservado: true }) + '\n');
