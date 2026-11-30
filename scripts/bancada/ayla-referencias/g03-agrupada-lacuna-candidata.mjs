// Proposta isolada da instrução de lacuna; não altera seleção, envelope ou app.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import ts from "typescript";
const origem="apps/web/src/lib/ayla/lacuna-decisiva.ts";
const destino="docs/documentos-ayla/bloco-lacuna-AGRUPADA-CANDIDATO-2026-11-23.ts";
const pasta="outputs/ayla-g03-agrupada-20261123",h=v=>createHash("sha256").update(v).digest("hex");
assert.ok(!existsSync(destino),"Preservar candidata anterior");
const bytes=readFileSync(origem),fonte=bytes.toString("utf8");
const ast=ts.createSourceFile(origem,fonte,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS);
const funcoes=ast.statements.filter(s=>ts.isFunctionDeclaration(s)&&s.name?.text==="blocoDaLacuna");assert.equal(funcoes.length,1);
const fn=funcoes[0],base=fonte.slice(fn.getStart(ast),fn.end);
assert.ok(base.includes("Nunca pergunte mais de uma coisa."));
const candidato='export function blocoDaLacuna(d: DecisaoDeLacuna): string {\n  if (!d.escolhida) return "";\n  return `<lacuna_decisiva>Pista automática a conferir neste tema: **${d.escolhida.label}**. Pode já estar respondida no Perfil ou no histórico; não é ordem de perguntar, quota de perguntas ou lista completa do que importa. Use a condução do Core para decidir se investigar, agrupar lacunas pertinentes ou orientar com o que já se sabe.</lacuna_decisiva>`;\n}';
writeFileSync(destino,candidato+"\n");
const depois=fonte.slice(0,fn.getStart(ast))+candidato+fonte.slice(fn.end);
assert.equal(depois.replace(candidato,base),fonte);
assert.equal(h(readFileSync(origem)),h(bytes));
const evidencia={criadoEm:new Date().toISOString(),estado:"PROPOSTA DE INSTRUÇÃO LOCAL; NÃO APLICADA",origem,fonteSha256:h(bytes),destino,
  trechoBaseSha256:h(base),trechoCandidatoSha256:h(candidato),fonteVirtualSha256:h(depois),conteudoBase:base,conteudoCandidato:candidato,
  alcance:"Somente texto de blocoDaLacuna. Mantidos: retorno vazio sem escolhida; label; seleção de lacuna; todos os outros exports; envelope/campos; guardas/mini; escritores. Nenhuma capacidade nova de rastrear grupo é presumida.",
  motivo:"Retirar ordem de uma só pergunta e de plano no mesmo turno retrospectivo, mantendo a pista sem segundo dono para condução.",alterouFonte:false,publicacaoAutorizada:false};
writeFileSync(`${pasta}/lacuna-candidata.json`,JSON.stringify(evidencia,null,2));
console.log(JSON.stringify({origem,destino,fonteSha256:evidencia.fonteSha256,trechoBaseSha256:evidencia.trechoBaseSha256,trechoCandidatoSha256:evidencia.trechoCandidatoSha256,alterouFonte:false}));
