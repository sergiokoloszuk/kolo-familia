// Verificação offline das evidências G00; não consulta nem altera produção.
import assert from "node:assert/strict";
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { resolve, dirname } from "node:path";
const pasta = "outputs/ayla-g00-20261123";
const ler = nome => JSON.parse(readFileSync(`${pasta}/${nome}`, "utf8"));
const dados = ler("coleta.json"), fontes = ler("manifesto-fontes.json"), memoria = ler("diagnostico-memoria-head.json");
const hash = texto => createHash("sha256").update(texto).digest("hex");
assert.ok(dados.requisicoes.every(r => r.metodo === "GET" && r.status === 200));
assert.ok(Object.values(dados.consultas).every(c => c.completo === true));
assert.ok(dados.health.every(h => h.deploy.commit === fontes.sha && h.http === 200 && h.ok));
assert.equal(memoria.sha, fontes.sha);
assert.equal(memoria.casos.nomeCurto.aceitoPeloFiltroGenerico, false);
assert.ok(memoria.casos.temporalidade.perdeuMarca && memoria.casos.listaAdicional.perdeuAnterior);
for (const f of fontes.arquivos) assert.equal(hash(execFileSync("git", ["show", `${fontes.sha}:${f.path}`])), f.sha256);
assert.equal(hash(execFileSync("git", ["diff", "HEAD", "--", "apps/web/src"])), fontes.diffFuncionalLocalSha256);

// Recalcular os percentis diretamente dos registros, sem a função da coleta.
for (const m of dados.metricas) {
  const inicio = Date.parse(dados.janela.fim) - m.dias * 86400000;
  const dentro = r => Date.parse(r.created_at) >= inicio && Date.parse(r.created_at) <= Date.parse(dados.janela.fim);
  const wa = dados.evidenciasTecnicas.turnos.filter(dentro);
  const web = dados.evidenciasTecnicas.api.filter(r => dentro(r) && r.feature === "conversa_web");
  for (const [eventos, campo, metrica] of [[wa, "primeira_ms", m.whatsapp.primeiraAceitacao],
    [wa.filter(r => r.sha === fontes.sha), "primeira_ms", m.whatsapp.shaAtualPrimeiraAceitacao],
    [web, "ms", m.web.geracaoProvider]]) {
    // Projeções JSON via PostgREST ->> preservam duração como string numérica.
    const valores = eventos.map(r => r[campo]).filter(v => v !== null && v !== undefined && v !== "")
      .map(Number).filter(v => Number.isFinite(v) && v >= 0).sort((a,b) => a-b);
    assert.equal(eventos.length, metrica.n);
    assert.equal(valores.length, metrica.comTempo);
    assert.equal(eventos.length - valores.length, metrica.semTempo);
    for (const [p, nome] of [[0.5, "p50_ms"], [0.95, "p95_ms"]]) assert.equal(valores[Math.ceil(valores.length*p)-1] ?? null, metrica[nome]);
  }
}
const skillRepo = "docs/skills/ayla-curar-referencias/SKILL.md";
const skillInstalada = "C:/Users/karin/.codex/skills/ayla-curar-referencias/SKILL.md";
assert.equal(hash(readFileSync(skillRepo)), hash(readFileSync(skillInstalada)));
const documentos = ["docs/AYLA-REFERENCIA-E-MISSOES-2026-11-23.md", "docs/specs/ayla-conversa-referencias-SPEC.md",
  "docs/analises/AYLA-G00-RASTREABILIDADE-E-LATENCIA-2026-11-23.md", "docs/analises/AYLA-BIBLIOTECA-EXPANSAO-2026-11-23.md"];
for (const d of documentos) {
  const texto = readFileSync(d, "utf8");
  for (const [,url] of texto.matchAll(/\]\(([^)]+)\)/g)) {
    if (/^(?:https?:|#)/.test(url)) continue;
    assert.ok(existsSync(resolve(dirname(d), url.split("#")[0])), `Link ausente: ${d} → ${url}`);
  }
}
const resultado = {status:"PASSOU", escopo:"verificação offline dos artefatos; não fecha G00 nem comprova runtime",
  sha:fontes.sha, fontesConferidas:fontes.arquivos.length, requisicoesSomenteGET:dados.requisicoes.length,
  janelasRecalculadas:dados.metricas.length, memoriaSintetica:true, diffFuncionalPreservado:true,
  skillInstaladaIgualVersionada:true, skillSha256:hash(readFileSync(skillRepo)), documentosComLinksConferidos:documentos.length};
writeFileSync(`${pasta}/verificacao-offline.json`, JSON.stringify(resultado,null,2));
console.log(JSON.stringify(resultado));
