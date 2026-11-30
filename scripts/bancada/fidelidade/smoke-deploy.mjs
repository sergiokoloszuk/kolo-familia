
/** SMOKE PÓS-DEPLOY — natureza do turno é determinística, roda sem modelo. */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fileURLToPath } from 'node:url';
import { registerHooks } from 'node:module';
// O smoke precisa sobreviver à troca de máquina: a raiz vem da localização
// deste arquivo, não de uma pasta pessoal de quem o escreveu.
const RAIZ = resolve(fileURLToPath(new URL('../../..', import.meta.url)));
const SRC = resolve(RAIZ, 'apps/web/src');
registerHooks({ resolve(e, c, n) {
  if (e.startsWith('@/')) return n(pathToFileURL(resolve(SRC, e.slice(2) + '.ts')).href, c);
  if (e.startsWith('.') && !/\.[a-z]+$/.test(e)) { try { return n(e + '.ts', c); } catch {} }
  if (['next/headers','next/cache','server-only'].includes(e))
    return { url: pathToFileURL(resolve(RAIZ,'scripts/bancada/core-v9-vs-v2/stub-next.mjs')).href, shortCircuit: true };
  return n(e, c);
}});
const { naturezaDoTurno, TETO } = await import(pathToFileURL(SRC + '/lib/conducao/fronteiras-forma.ts').href);
const { notaDeProporcao, FORMATO_WHATSAPP } = await import(pathToFileURL(SRC + '/lib/conducao/formas.ts').href);
console.log('SMOKE 1 — natureza=entrega para pedido explícito de N3');
for (const m of ['Pode me passar.', 'me passa o passo a passo', 'manda a lista', 'me manda o roteiro']) {
  const n = naturezaDoTurno(m, true);
  console.log(`   "${m}" -> ${n} (teto ${TETO[n]})  ${n === 'entrega' ? 'OK' : 'FALHOU'}`);
}
console.log('\nSMOKE 2 — "me mostra"/"como?" NÃO viram entrega');
for (const m of ['Me mostra.', 'Como?', 'me explica', 'me ensina']) {
  const n = naturezaDoTurno(m, true);
  console.log(`   "${m}" -> ${n}  ${n !== 'entrega' ? 'OK' : 'FALHOU'}`);
}
console.log('\nSMOKE 3 — a nota de entrega é permissão, não cota');
const nota = notaDeProporcao('entrega');
console.log('   ' + (/permissão de espaço, não obrigação/.test(nota) ? 'OK' : 'FALHOU') + ' — ' + nota.slice(0, 90) + '...');
console.log('\nSMOKE 4 — desabafo graduado no bloco de formato');
for (const [rot, rx] of [['acolhe e oferece escolha', /quer contar ou pensar no que fazer/],
                          ['não abre rastreio sem sinal', /não rastreio/],
                          ['checa com sinal real', /sinal real: UMA checagem curta/]])
  console.log(`   ${rot}: ${rx.test(FORMATO_WHATSAPP) ? 'OK' : 'FALHOU'}`);
console.log('\nSMOKE 5 — o negrito segue permitido no prompt');
console.log('   ' + (/NEGRITO é permitido/.test(FORMATO_WHATSAPP) ? 'OK' : 'FALHOU'));
