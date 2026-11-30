// Contrafactual editorial SOMENTE em memória. Não aplica a proposta ao acervo.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { consultaBp } from './bp-memory.mjs';
registerHooks({ resolve(s, c, n) { if (s.startsWith('.') && !/\.[a-z]+$/.test(s)) return n(`${s}.ts`, c); return n(s, c); } });
globalThis.fetch = async () => { throw new Error('Rede proibida no contrafactual editorial'); };
const ler = p => JSON.parse(readFileSync(p, 'utf8'));
const hash = x => createHash('sha256').update(x).digest('hex');
const snapshot = ler('tmp/ayla-referencias-snapshot.json');
const pacote = ler('docs/documentos-ayla/referencias-piloto-2026-11-23.json');
const proposta = ler('docs/documentos-ayla/g04-mercado-quarentena-PROPOSTA-2026-11-23.json');
const ids = proposta.alteracoes_propostas.map(x => x.unidade_id);
const base = [...snapshot.bps, ...pacote.filter(u => u.curadoria?.estado === 'aprovado_para_teste').map(u => ({ ...u, status: 'ativo' }))];
for (const p of proposta.alteracoes_propostas) {
  const b = base.find(x => x.id === p.unidade_id);
  assert.equal(b?.status, p.precondicao.status); assert.equal(b?.versao, p.precondicao.versao);
}
const hipotetico = base.map(b => ids.includes(b.id) ? { ...b, status: 'arquivado' } : b);
const { recuperarBoasPraticas } = await import(pathToFileURL(resolve('apps/web/src/lib/conhecimento/recuperar.ts')).href);
async function consultar(acervo, params) {
  const consultas = [], falhas = [], vazios = [];
  const supabase = { from(t) { assert.equal(t, 'boas_praticas'); return consultaBp(acervo, q => consultas.push(q)); } };
  const r = await recuperarBoasPraticas({ supabase, ...params, aoFalhar: x => falhas.push(x), aoAbster: x => vazios.push(x) });
  assert.deepEqual(falhas, []);
  return { ids: r.map(b => b.id), titulos: r.map(b => b.titulo), vazios, consultas: consultas.length };
}
const skills = [...new Set(base.filter(b => ids.includes(b.id)).flatMap(b => b.skills_relacionadas))];
const impacto = [];
for (const skill of skills) {
  const antes = await consultar(base, { skills: [skill], idade: 4, limite: 200 });
  const depois = await consultar(hipotetico, { skills: [skill], idade: 4, limite: 200 });
  assert.ok(!depois.ids.some(id => ids.includes(id)));
  assert.deepEqual(new Set(depois.ids), new Set(antes.ids.filter(id => !ids.includes(id))));
  impacto.push({ skill, antes: antes.ids.length, depois: depois.ids.length,
    catalogoAtivoAntes: snapshot.bps.filter(b => b.status === 'ativo' && b.skills_relacionadas.includes(skill)).length,
    catalogoAtivoDepois: snapshot.bps.filter(b => b.status === 'ativo' && b.skills_relacionadas.includes(skill) && !ids.includes(b.id)).length });
}
const corpus = ler('outputs/g04-mercado-20261123/baseline.json').resultados;
const resultados = [];
for (const c of corpus) {
  const params = { skills: c.skills, idade: c.idade, relato: c.relato, limite: 2 };
  const antes = await consultar(base, params), depois = await consultar(hipotetico, params);
  assert.ok(!depois.ids.some(id => ids.includes(id)));
  // Positivos independentes e vazios do mercado não devem regredir pela proposta.
  const afetado = antes.ids.some(id => ids.includes(id));
  if (!afetado) assert.deepEqual(depois.ids, antes.ids, `Mudança indireta em ${c.id}`);
  resultados.push({ id: c.id, relato: c.relato, antes, hipoteseQuarentena: depois, exigeRevisaoSemanticaDaAlternativa: afetado });
}
const pasta = 'outputs/g01-quarentena-20261123'; mkdirSync(pasta, { recursive: true });
const r = { veredito: 'PASSOU COM RESSALVAS', escopo: 'contrafactual local de status; não é decisão aplicada, aprovação editorial ou prova de produção',
  alteracoesAplicadasAoBanco: false, alteracoesAplicadasAoSnapshot: false, overridesSomenteEmMemoria: ids,
  recuperadorSha256: hash(readFileSync('apps/web/src/lib/conhecimento/recuperar.ts')),
  rankingSha256: hash(readFileSync('apps/web/src/lib/conhecimento/aderencia.ts')),
  propostaSha256: hash(readFileSync('docs/documentos-ayla/g04-mercado-quarentena-PROPOSTA-2026-11-23.json')),
  impacto, resultados, limites: ['contagem não mede cobertura ou substituição científica', 'alternativas dos dois temas afetados precisam revisão; não homologa outro material', 'rascunhos dos livros somente ativos na fixture isolada como no baseline'] };
writeFileSync(`${pasta}/avaliacao.json`, JSON.stringify(r, null, 2));
console.log(JSON.stringify({ veredito: r.veredito, impacto, casos: resultados.length, alternativas: resultados.filter(x => x.exigeRevisaoSemanticaDaAlternativa).map(x => ({ id: x.id, selecao: x.hipoteseQuarentena.titulos })) }));
