// Extrai uma proposta de literal; nunca grava o módulo funcional.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const origem="apps/web/src/lib/conducao/formas.ts";
const destino="docs/documentos-ayla/formato-whatsapp-AGRUPADA-CANDIDATO-2026-11-23.md";
const pasta="outputs/ayla-g03-agrupada-20261123",h=v=>createHash("sha256").update(v).digest("hex");
assert.ok(!existsSync(destino),"Preservar proposta anterior");
const bytes=readFileSync(origem),fonte=bytes.toString("utf8").replaceAll("\r\n","\n");
const base=fonte.match(/export const FORMATO_WHATSAPP = `([\s\S]*?)`;/)?.[1];assert.ok(base);
const linha="- No máximo UMA pergunta por vez, apenas quando ela ajudar a avançar; não encerre obrigatoriamente com pergunta.\n";
const fragmento=" nem faça bullet único";
assert.equal(base.split(linha).length,2);assert.equal(base.split(fragmento).length,2);
const candidato=base.replace(linha,"").replace(fragmento,"");
assert.ok(candidato.includes("RESPIRO VISUAL OBRIGATÓRIO"));
assert.ok(candidato.includes("Não prometa artefato nem informação salva sem confirmação do sistema."));
writeFileSync(destino,candidato+"\n");
assert.equal(h(readFileSync(origem)),h(bytes));
const evidencia={criadoEm:new Date().toISOString(),estado:"PROPOSTA LOCAL PARA BANCADA; NÃO APLICADA AO MÓDULO",origem,fonteSha256:h(bytes),destino,
  formatoBaseSha256:h(base),formatoCandidatoSha256:h(candidato),arquivoCandidatoSha256:h(readFileSync(destino)),
  conteudoBase:base,conteudoCandidato:candidato,remocoes:[linha.trimEnd(),fragmento],
  preservacao:"Todo o restante do literal é idêntico; sem regra paralela nova de decisão. A condução pertence à candidata Core §§4/8; formato mantém sintaxe, respiro, idioma e ausência de falso salvamento.",
  alterouFonte:false,publicacaoAutorizada:false};
writeFileSync(`${pasta}/formato-canal-candidato.json`,JSON.stringify(evidencia,null,2));
console.log(JSON.stringify({destino,fonteSha256:evidencia.fonteSha256,baseSha256:evidencia.formatoBaseSha256,candidatoSha256:evidencia.formatoCandidatoSha256,alterouFonte:false}));
