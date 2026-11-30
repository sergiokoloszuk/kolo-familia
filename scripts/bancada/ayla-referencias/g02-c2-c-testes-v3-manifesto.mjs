import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('../../../', import.meta.url)), out = raiz + 'outputs/ayla-g07-c2-v3-20261123/';
const hash = b => createHash('sha256').update(b).digest('hex');
const bytesAntes = readFileSync(out + 'c-testes-v2-antes.json'), antes = JSON.parse(bytesAntes);
if (hash(readFileSync(raiz + antes.amplaV2.path)) !== antes.amplaV2.sha256) throw new Error('Ampla V2 alterada');
const arquivos = [], diffs = [];
for (const a of antes.arquivos) {
  if (hash(a.conteudo) !== a.sha256) throw new Error('Snapshot antes inconsistente');
  const nome = a.path.split('/').at(-1), p = out + 'c-v2-' + nome;
  if (existsSync(p) && hash(readFileSync(p)) !== a.sha256) throw new Error('Snapshot existente divergente');
  if (!existsSync(p)) writeFileSync(p, a.conteudo);
  let diff; try { diff = execFileSync('git', ['diff', '--no-index', '--', p, raiz + a.path], { cwd: raiz }); }
  catch (e) { if (e.status === 1) diff = e.stdout; else throw e; }
  const path = 'c-diff-' + nome + '.patch'; writeFileSync(out + path, diff);
  diffs.push({ path, sha256: hash(diff) }); arquivos.push({ path: a.path, antesSha256: a.sha256, depoisSha256: hash(readFileSync(raiz + a.path)) });
}
const testes = ['c-memoria-cred-ficticia-antes.json', 'c-cinco-testes-depois.json'].map(nome => {
  const bytes = readFileSync(out + nome), r = JSON.parse(bytes); return { nome, sha256: hash(bytes), total: r.numTotalTests, passaram: r.numPassedTests, falharam: r.numFailedTests, ignorados: r.numPendingTests,
    continuidade: r.testResults.flatMap(s => s.assertionResults.filter(a => a.fullName.includes('adiciona a novidade')).map(a => ({ caso: a.fullName, status: a.status, ms: a.duration }))) };
});
if (testes[0].falharam !== 1 || testes[1].total !== 60 || testes[1].falharam) throw new Error('Antes/depois inesperado');
for (const nome of ['c-lint-cinco-testes.txt', 'c-typecheck-cinco-testes.txt']) if (readFileSync(out + nome, 'utf8').trim()) throw new Error('Há diagnóstico de check final');
writeFileSync(out + 'c-manifesto-testes-v3.json', JSON.stringify({ criadoEm: new Date().toISOString(), escopo: 'Somente5arquivos de testes; nenhum funcional alterado por C', arquivos, diffs,
  snapshotV2: { path: 'c-testes-v2-antes.json', sha256: hash(bytesAntes) }, amplaV2Preservada: antes.amplaV2, testes,
  verificacoes: { lint5Saida: 0, typescriptSaida: 0, diffCheckSaida: 0 }, garantiaFixture: 'createServiceRoleClient usa o mesmo BancoMemoria; contador fetch deve ser0 em cada caso; sem elevar timeout30s nem mockarwriter/debounce.',
  extras: ['docs/analises/AYLA-G02-C2-TESTES-C-V3-2026-11-23.md', 'scripts/bancada/ayla-referencias/g02-c2-c-testes-v3-manifesto.mjs'].map(path => ({ path, sha256: hash(readFileSync(raiz + path)) })),
  veredito: 'PASSOU COM RESSALVAS nos60específicos. Não substitui ampla/buildV3 nem liberaA/B/produção.', limites: ['Sem rede/modelo/banco real nesta prova.', 'Gates e PEND centrais não encerrados por C.'] }, null, 2));
process.stdout.write(JSON.stringify({ arquivos: arquivos.length, diffs: diffs.length, testes, lint: 0, typescript: 0 }) + '\n');
