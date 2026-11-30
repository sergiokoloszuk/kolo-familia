// Verifica artefatos executados e congela o pacote local. Não consulta produção.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const pasta = 'outputs/ayla-g04-canais-corrigidos-20261123';
const ler = p => readFileSync(resolve(raiz, p));
const json = p => JSON.parse(ler(p));
const hash = b => createHash('sha256').update(b).digest('hex');
const git = args => execFileSync('git', args, { cwd: raiz, encoding: 'utf8' });
const suites = ['vitest.json', 'consumidores.json', 'guardas-integracao-final.json', 'regressao-integrada-final.json'].map(f => {
  const p = `${pasta}/${f}`, j = json(p);
  assert.equal(j.numFailedTests, 0, p);
  assert.equal(j.success, true, p);
  return { arquivo: p, sha256: hash(ler(p)), total: j.numTotalTests, passaram: j.numPassedTests, ignorados: j.numPendingTests };
});
const tsc = json(`${pasta}/typecheck-final.json`);
assert.equal(tsc.code, 0);
const build = json(`${pasta}/build-final.json`);
assert.equal(build.code, 0);
const diff = git(['diff', 'HEAD', '--', 'apps/web/src']);
assert.equal(build.diffBefore, build.diffAfter, 'Código mudou durante o build');
assert.equal(build.diffAfter, hash(diff), 'Código mudou depois do build');
const b = json('outputs/g04-correcao-20261123/verificacao-final.json');
for (const f of b.hashes.filter(f => f.arquivo.startsWith('apps/'))) assert.equal(hash(ler(f.arquivo)), f.sha256, f.arquivo);
const pacote = 'docs/documentos-ayla/referencias-piloto-2026-11-23.json';
assert.equal(hash(ler(pacote)), '3be34f1ce0a6c9b2db11771d0e5ebfa597f14eb8d25af8b734f2afc178d22cc8');
const uiDiff = git(['diff', 'HEAD', '--', 'apps/web/src/app', 'apps/web/src/lib/demonstracao']);
assert.equal(uiDiff, '', 'UI ou rota fora da propriedade alterada');
const arquivos = [...new Set([
  ...git(['diff', '--name-only', 'HEAD', '--', 'apps/web/src']).trim().split('\n'),
  ...git(['ls-files', '--others', '--exclude-standard', '--', 'apps/web/src']).trim().split('\n'),
])].filter(Boolean).map(p => ({ arquivo: p, sha256: hash(ler(p)) }));
const r = {
  veredito: 'PASSOU COM RESSALVAS', escopo: 'integração técnica local; não fecha G07 nem outro gate',
  geradoEm: new Date().toISOString(), baseSha: git(['rev-parse', 'HEAD']).trim(),
  diffFuncionalSha256: hash(diff), arquivos, suites,
  sobreposicao: 'Não somar suites: consumidores/guardas e testes B/C estão contidos na regressão ampla; canais têm configuração própria.',
  typecheck: { codigo: tsc.code, incremental: false }, build,
  pacoteEditorialPreservado: true, uiERotasPreservadas: true,
  limites: ['provider.test.ts excluído da regressão por dependência de rede já registrada em PEND-214; provider não alterado', 'sete testes ignorados permanecem sem prova', 'banco/autenticação/modelo controlados nos testes de canal', 'simulações com modelo são evidência separada', 'sem runtime publicado, latência operacional, aprovação humana editorial ou revisão G08'],
};
writeFileSync(resolve(raiz, `${pasta}/integracao-verificada.json`), JSON.stringify(r, null, 2));
console.log(JSON.stringify({ veredito: r.veredito, suites, diffFuncionalSha256: r.diffFuncionalSha256 }));
