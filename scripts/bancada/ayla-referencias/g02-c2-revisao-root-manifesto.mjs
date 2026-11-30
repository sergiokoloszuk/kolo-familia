import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('../../../', import.meta.url)), out = raiz + 'outputs/g02-c2-20261123/';
const hash = b => createHash('sha256').update(b).digest('hex');
const antes = readFileSync(out + 'baseline-revisao-root.json');
if (hash(antes) !== '7fa64a35a6b598d578f56b5389faa5a4b22caab38379e1e61203c1e40feae7a3') throw new Error('Baseline revisão modificado');
const fontes = ['apps/web/src/lib/kolo-vivo/confirmar-web.ts', 'apps/web/src/lib/kolo-vivo/fontes-conversa.ts', 'apps/web/src/lib/kolo-vivo/propostas-web.ts', 'apps/web/src/lib/kolo-vivo/recibo-conhecimento.ts',
  'apps/web/src/lib/kolo-vivo/contexto-conhecimento.ts', 'apps/web/src/app/(app)/conversar/actions.ts', 'apps/web/src/lib/ayla/orchestrator.ts', 'apps/web/src/lib/ia/context.ts',
  'apps/web/src/lib/ia/prompt.ts', 'apps/web/src/lib/ayla/experimental-contexto.ts', 'apps/web/src/lib/ayla/experimental.ts', 'apps/web/src/lib/conhecimento/fato.ts', 'apps/web/src/lib/identidade/proveniencia.ts'];
const criados = ['scripts/bancada/ayla-referencias/g02-c2-revisao-root-baseline.config.mts', 'scripts/bancada/ayla-referencias/g02-c2-revisao-root-baseline.test.mts',
  'scripts/bancada/ayla-referencias/g02-c2-revisao-root-depois.config.mts', 'scripts/bancada/ayla-referencias/g02-c2-revisao-root-depois.test.mts',
  'scripts/bancada/ayla-referencias/g02-c2-revisao-root-manifesto.mjs', 'docs/analises/AYLA-G02-C2-REVISAO-INDEPENDENTE-ROOT-2026-11-23.md'];
const entradas = paths => paths.map(path => ({ path, sha256: hash(readFileSync(raiz + path)) }));
const testes = ['vitest-revisao-root-antes.json', 'vitest-revisao-root-depois.json', 'vitest-revisao-root-web.json', 'vitest-revisao-root-wa.json'].map(nome => {
  const bytes = readFileSync(out + nome), r = JSON.parse(bytes); if (r.numFailedTests) throw new Error('Teste com falha: ' + nome);
  return { nome, sha256: hash(bytes), total: r.numTotalTests, passaram: r.numPassedTests, falharam: r.numFailedTests, observacao: nome.includes('antes') ? 'Diagnósticos verdes reproduzem dois bloqueios e dois controles anteriores.' : nome.includes('depois') ? 'Aceitação independente depois dos dois hunks familiares.' : 'Regressão anterior aos dois últimos hunks; não substituir ampla central.' };
});
const identidadeAnterior = JSON.parse(readFileSync(out + 'manifesto-c2-c-final.json')).contratosIntegrados.find(a => a.path === 'apps/web/src/lib/identidade/proveniencia.ts');
if (hash(readFileSync(raiz + identidadeAnterior.path)) !== identidadeAnterior.sha256) throw new Error('Contrato identidade congelado alterado');
writeFileSync(out + 'manifesto-revisao-root.json', JSON.stringify({ criadoEm: new Date().toISOString(), head: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: raiz, encoding: 'utf8' }).trim(),
  modo: 'REVISÃO independente. Frente C criou só scripts/testes/documento; nenhum appedit. Correções funcionais de recibo/legado feitas pelo root.',
  fontes: entradas(fontes), arquivosCriados: entradas(criados), baseline: { path: 'baseline-revisao-root.json', sha256: hash(antes) }, testes,
  identidadeApiCongeladaPreservada: true, veredito: 'PASSOU COM RESSALVAS — pacote local revisado; G02 e produção não aprovados integralmente.',
  limites: ['Modelo, rede, env e produção não usados.', 'Regressão central/build/TSC são do integrador.', 'Sim global sem vínculo explícito e limites de contexto/correferência permanecem pendências.', 'Nenhuma ficha PEND criada/editada/encerrada nesta revisão.'] }, null, 2));
process.stdout.write(JSON.stringify({ fontes: fontes.length, arquivosCriados: criados.length, testes, identidadeApiCongeladaPreservada: true }) + '\n');
