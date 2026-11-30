import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

const pasta = "outputs/g02-c2-preferencias-20261123";
const ler = nome => JSON.parse(readFileSync(`${pasta}/${nome}`, "utf8"));
const sha256 = path => createHash("sha256").update(readFileSync(path)).digest("hex");
const baseline = ler("baseline-v2.json"), historiaAntes = ler("baseline-historia-leitor-v2.json"), historiaDepois = ler("historia-leitor-depois.json");
assert.equal(baseline.provas.length, 9);
assert.equal(sha256(`${pasta}/baseline-v2.json`), "c56383ee39f2b618979fbe2bad58d5748905323164a1996bd331055eea3316c2");
assert.equal(historiaAntes.provas.length, 1);
assert.ok(JSON.stringify(historiaAntes).includes("Temas que ama: trens, dinossauros, animais, foguetes"));
assert.equal(historiaDepois.rede, false); assert.equal(historiaDepois.llm, false); assert.equal(historiaDepois.imagem, false);
assert.ok(!JSON.stringify(historiaDepois).includes("Temas que ama"));
const parcial = historiaDepois.provas.find(p => p.caso === "exclusao_por_item_tambem_no_resumo");
assert.ok(parcial, "Contraprova da leitura por item não executada.");
assert.ok(!JSON.stringify(parcial).includes("] trens; bola"), "Resumo reintroduziu item retirado como gosto atual.");
const testes = ["vitest-c2-entrega.json"].map(arquivo => {
  const r = ler(arquivo); assert.equal(r.numFailedTests, 0); assert.equal(r.numPassedTests, r.numTotalTests); assert.ok(r.numTotalTests > 0);
  return { arquivo: `${pasta}/${arquivo}`, total: r.numTotalTests, passaram: r.numPassedTests, falharam: r.numFailedTests };
});
const fontes = [
  "apps/web/src/app/(app)/configuracoes/preferencias/actions.ts",
  "apps/web/src/app/(app)/historias/actions.ts",
  "apps/web/src/lib/ludico/interesses.ts",
  "apps/web/src/lib/kolo-vivo/interesses.ts",
  "apps/web/src/lib/kolo-vivo/interesses.test.ts",
  "apps/web/src/lib/kolo-vivo/preferencias-actions.test.ts",
  "apps/web/src/lib/kolo-vivo/historias-interesses.test.ts",
  "docs/analises/AYLA-G02-PREFERENCIAS-BASELINE-PROPOSTA-2026-11-23.md",
  "docs/analises/AYLA-G02-PREFERENCIAS-CORRECAO-LOCAL-2026-11-23.md",
  "scripts/bancada/ayla-referencias/g02-c2-preferencias-baseline.config.mts",
  "scripts/bancada/ayla-referencias/g02-c2-preferencias-baseline.test.mts",
  "scripts/bancada/ayla-referencias/g02-c2-historia-leitor-baseline.config.mts",
  "scripts/bancada/ayla-referencias/g02-c2-historia-leitor-baseline.test.mts",
  "scripts/bancada/ayla-referencias/g02-c2-preferencias-verificar.mjs",
];
const dependencias = ["apps/web/src/lib/kolo-vivo/conhecimento.ts", "apps/web/src/lib/kolo-vivo/incorporar.ts", "apps/web/src/lib/kolo-vivo/contexto-conhecimento.ts", "apps/web/src/lib/conhecimento/fato.ts"];
const artefatos = readdirSync(pasta).filter(n => n !== "verificacao-entrega.json").map(n => `${pasta}/${n}`);
for (const path of [...fontes, ...dependencias, ...artefatos]) assert.ok(existsSync(path), path);
const resultado = {
  estado: "PASSOU COM RESSALVAS LOCALMENTE — G02 aberto; sem prova de runtime/produção",
  rede: false, producaoAlterada: false, modeloChamado: false, imagemGerada: false,
  testes, contagem: "Freeze da frente baseado na suíte específica e lint. Relatórios amplos no checkout WIP são históricos, não validação integrada central; nunca somar como amostras independentes.",
  fontes: fontes.map(path => ({ path, sha256: sha256(path) })),
  dependenciasDeOutrasFrentes: dependencias.map(path => ({ path, sha256: sha256(path) })),
  artefatos: artefatos.map(path => ({ path, sha256: sha256(path) })),
  limites: ["Banco/auth/provider controlados; não prova RLS ou persistência real.", "Pedido montado não prova resposta gerada ou adesão do modelo.", "Latência de Web/WhatsApp permanece com G00/G07.", "Revisão central, consumidores completos e simulações/gates antes de publicar."],
};
writeFileSync(`${pasta}/verificacao-entrega.json`, JSON.stringify(resultado, null, 2) + "\n");
console.log(JSON.stringify({ estado: resultado.estado, testes, fontes: fontes.length, dependencias: dependencias.length, artefatos: artefatos.length }, null, 2));
