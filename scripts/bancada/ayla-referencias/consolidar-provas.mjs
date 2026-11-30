import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { conhecimentoProposto } from "../pos-conhecimento/conhecimento-proposto.mjs";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const out = resolve(root, "outputs/ayla-referencias-piloto");
const ler = n => JSON.parse(readFileSync(resolve(out, `${n}.json`), "utf8"));
const hash = s => createHash("sha256").update(s).digest("hex");
const base = ler("baseline"), candidata = ler("candidata");
const pacote = readFileSync(resolve(root, "docs/documentos-ayla/referencias-piloto-2026-11-23.json"), "utf8");
const diff = execFileSync("git", ["diff", "HEAD", "--", "apps/web/src"], { cwd: root, encoding: "utf8" });
assert.equal(candidata.diffSha, hash(diff), "A rodada não representa o código local atual");
assert.equal(candidata.pacoteUnidadesSha, hash(pacote), "Pacote editorial mudou depois da rodada");
assert.ok(!candidata.bloqueios.length && candidata.resultados.every(r => !r.erro), "Rodada incompleta");
const pares = base.resultados.map(a => {
  const b = candidata.resultados.find(b => b.id === a.id);
  assert.ok(b, `Caso sem par: ${a.id}`);
  return { caso: a.id, antesMs: a.ms, depoisMs: b.ms, antesChars: a.texto.length, depoisChars: b.texto.length,
    chamadasAntes: base.chamadas.filter(c => c.caso === a.id).length,
    chamadasDepois: candidata.chamadas.filter(c => c.caso === b.id).length };
});
const mediana = xs => { const s = [...xs].sort((a,b) => a-b); return (s[Math.floor((s.length-1)/2)] + s[Math.ceil((s.length-1)/2)]) / 2; };
const comparacao = { pares, n: pares.length, p50AntesMs: mediana(pares.map(p => p.antesMs)), p50DepoisMs: mediana(pares.map(p => p.depoisMs)),
  limite: "Uma geração por caso em cada versão, coleta em momentos diferentes, sem transporte ou escrita real. Não comprova equivalência de latência ou P95. Mudanças de nome e marca temporal do contexto fazem parte da candidata.",
  coreSha: candidata.coreSha, diffSha: candidata.diffSha, pacoteSha: candidata.pacoteUnidadesSha };
writeFileSync(resolve(out, "comparacao.json"), JSON.stringify(comparacao, null, 2));
const snap = JSON.parse(readFileSync(resolve(root, "tmp/ayla-referencias-snapshot.json"), "utf8"));
const pos = conhecimentoProposto.map(p => {
  const atual = snap.bps.find(b => b.id === p.id);
  return { id: p.id, titulo: p.titulo, statusNoSnapshot: atual?.status ?? "ausente", versao: atual?.versao,
    versaoConversaIgualCuradoria: atual?.versao_conversa === p.versao_conversa,
    origemDocumentada: "docs/auditorias/pos-conhecimento-ab-2026-09-24.md",
    injetadaNoBaseline: base.resultados.filter(r => r.injetadas.some(b => b.id === p.id)).map(r => r.id),
    injetadaNaCandidata: candidata.resultados.filter(r => r.injetadas.some(b => b.id === p.id)).map(r => r.id),
    ressalva: "Presença no pedido não comprova aplicação semântica nem identidade do banco efetivo da Vercel; não representa o corpus integral da pós." };
});
writeFileSync(resolve(out, "pos-consulta.json"), JSON.stringify({ snapshotEm: snap.criadoEm, registros: pos }, null, 2));
const titulos = { cuidador_autocritica: "Autocrítica e descanso", mercado_agora: "Choro depois do mercado", mercado_proxima: "Preparar a próxima ida", mercado_nao_ajudou: "Quando o aviso não ajudou", fala_primeira: "Primeiro pedido sobre poucas palavras", fala_aprofundar: "Aprofundar a brincadeira", fala_retorno: "Quando a brincadeira não funcionou" };
const blocos = candidata.resultados.map(r => `## ${titulos[r.id] ?? r.id}\n\n**Mensagem da mãe:** ${r.mensagem}\n\n**Resposta gerada pela candidata:**\n\n${r.texto}\n\nReferências incluídas no pedido: ${r.injetadas.map(b => b.titulo).join("; ") || "nenhuma BP"}.\n`);
const md = `# Simulações da candidata da Ayla\n\nData: 23/11/2026. Prévia técnica para revisão, sem ativação em produção.\n\nRespostas reais da bancada com o decisor e o gerador oficiais e modelo real. Perfis, histórico e mensagens inteiramente fictícios. Os casos de mercado e fala usam perfis independentes de Mila, de quatro anos; não representam uma única criança mudando de condição. Estes testes não comprovam gravação do Perfil, feedback salvo ou entrega de materiais.\n\nO texto abaixo foi preservado como saiu do modelo. É material para examinar, não aprovação automática de G03 ou G08. A revisão de estilo da Karina e os testes de integração permanecem pendentes.\n\n${blocos.join("\n")}\n## Pontos para a revisão\n\nAvaliar utilidade e profundidade, acolhimento, personalização, um tema por vez, viabilidade do que fazer e dos cuidados e qualidade do fechamento. A candidata ainda precisa demonstrar checagem de utilidade sem pergunta automática, linguagem de hipótese consistente e continuidade com ações executadas. Nota ou sugestão registrada nesta conversa não é prova de feedback salvo pelo produto.\n`;
writeFileSync(resolve(out, "SIMULACOES.md"), md);
console.log(JSON.stringify({ casos: candidata.resultados.length, ...comparacao, posAtivas: pos.filter(p => p.statusNoSnapshot === "ativo").length }));
