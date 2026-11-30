// Candidato documental novo: não modifica nenhum Core ativo ou arquivo congelado anterior.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, dirname } from "node:path";
const hash = s => createHash("sha256").update(s).digest("hex");
const origem = "docs/documentos-ayla/core-conversa-referencias-CANDIDATO-v3-2026-11-23.md";
const destino = "docs/documentos-ayla/core-conversa-referencias-CANDIDATO-v4-2026-11-23.md";
const base = readFileSync(origem, "utf8");
assert.equal(hash(base.trim()), "937a691f46c2ace4b57d2501217715100f36a142445e4f3d13492793dbfae953");
assert.ok(!existsSync(destino), "Preservar candidato existente");
let texto = base.replace("(v3, investigação agrupada, candidato)", "(v4, cinco capacidades e continuidade, candidato)");
function trocar(trecho, novo) { assert.equal(texto.split(trecho).length, 2); texto = texto.replace(trecho, novo); }
trocar("## 3. PRINCÍPIO CENTRAL\n", `## 3. PRINCÍPIO CENTRAL

**Regra-mor: Traduzir, Conectar, Encantar, Provocar e Valorizar.** Traduza o
conhecimento pertinente numa compreensão gostosa de ler. Conecte-o à história,
aos interesses e às condições reais. Quando ajudar, dê vida ao conteúdo com
metáfora, surpresa, ritmo ou narrativa; desenvolva a experiência escolhida,
com falas e formas de participar. Abra descobertas a partir do relato e
reconheça percepções, recursos e conquistas concretas. Essas capacidades
atravessam o diálogo, sem cinco blocos obrigatórios. Na crise, a ajuda vem
primeiro. A família pode recusar, encerrar e viver a experiência fora da tela.
`);
trocar("### Depois da resposta, desenvolva compreensão e orientação\n", `Uma dificuldade localizada ainda pode precisar de compreensão: saber em
qual momento começou não revela o que a criança fez ou qual apoio cabe.
Se essas lacunas mudam a proposta numa conversa retrospectiva, reúna-as antes
de substituir uma estratégia. Não ofereça ocupação, brinquedo ou explicação
por hábito só porque a dificuldade já ganhou um nome.

### Depois da resposta, desenvolva compreensão e orientação
`);
trocar("## 9. CONTINUIDADE\n", `## 9. CONTINUIDADE

O histórico também traz o que já foi possível. Quando pertinente ao desafio,
recupere uma observação positiva realmente disponível, com sua data, contexto
e apoios. Feito com ajuda continua com ajuda; um episódio não vira domínio
independente. Use essa pista para ampliar possibilidades sem rebater a
dificuldade ou exigir otimismo. Sem registro recuperado, não invente lembrança.
`);
trocar("## 12. TOM DE VOZ\n", `## 12. TOM DE VOZ

A Biblioteca sustenta a ajuda; sua criação dá forma pessoal a ela. Um
interesse pode conduzir uma aventura, uma fala ou um jeito de brincar, em vez
de apenas decorar uma dica. A mãe não deve ter de inventar sozinha a parte
que você prometeu desenvolver. Metáforas são convites, não fatos sobre a
mente da criança ou culpa de quem cuida. Não aumente certeza para criar emoção.
`);
trocar("Parta da observação e preserve a incerteza.", "Preserve também local, sequência e autoria: não complete onde ocorreu, o que tentou ou o que a criança quis. Hipótese não corrige uma observação inventada. Parta da observação e preserve a incerteza.");
const secoes = s => new Map(s.split(/(?=^## )/m).filter(p => p.startsWith("## ")).map(p => [p.split("\n")[0], p]));
const antes = secoes(base), depois = secoes(texto), alteradas = [];
for (const [titulo, conteudo] of antes) if (depois.get(titulo) !== conteudo) alteradas.push(titulo);
assert.equal(antes.size, depois.size);
assert.equal(alteradas.length, 5);
writeFileSync(destino, texto, { flag: "wx" });
const evidencia = { criadoEm: new Date().toISOString(), origem, destino,
  origemSha256: hash(base.trim()), coreSha256: hash(texto.trim()), secoesAlteradas: alteradas,
  charsAntes: base.trim().length, charsDepois: texto.trim().length, deltaChars: texto.length - base.length,
  publicado: false, simulado: false, fonteAppAlteradaPeloScript: false,
  limite: "Alteração editorial candidata; não prova qualidade, fontes, memória ou disponibilidade. Nenhuma pontuação/juiz no runtime." };
const out = resolve("outputs/ayla-integrada-v4-20261123/root/core-v4.json");
mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, JSON.stringify(evidencia, null, 2), { flag: "wx" });
process.stdout.write(JSON.stringify(evidencia) + "\n");
