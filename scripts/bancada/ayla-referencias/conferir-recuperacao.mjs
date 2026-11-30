// Verifica o pacote editorial no recuperador real, sem rede ou banco externo.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { registerHooks } from "node:module";
import { createHash } from "node:crypto";
import { consultaBp } from "./bp-memory.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
registerHooks({ resolve(spec, ctx, next) {
  if (spec.startsWith(".") && !/\.[a-z]+$/.test(spec)) return next(`${spec}.ts`, ctx);
  return next(spec, ctx);
} });
globalThis.fetch = async () => { throw new Error("Rede proibida nesta conferência"); };
const { recuperarBoasPraticas } = await import(pathToFileURL(resolve(root, "apps/web/src/lib/conhecimento/recuperar.ts")).href);
const pacote = readFileSync(resolve(root, "docs/documentos-ayla/referencias-piloto-2026-11-23.json"), "utf8");
const unidades = JSON.parse(pacote);
const snapshot = JSON.parse(readFileSync(resolve(root, "tmp/ayla-referencias-snapshot.json"), "utf8"));
const ids = Object.fromEntries(unidades.map(u => [u.curadoria.fonte, u.id]));
const casos = [
  { id: "rascunhos_fora_do_produto", skills: ["comunicacao", "meu_bem_estar"], idade: 4, relato: "Poucas palavras e exaustão", promover: false, rejeitar: Object.values(ids) },
  { id: "poucas_palavras", skills: ["comunicacao"], idade: 4, relato: "Quero ajuda porque fala poucas palavrinhas. Como posso ajudar mais?", incluir: [ids["REF L02"], ids["REF L03"]], rejeitar: [ids["REF L01"]] },
  { id: "autocritica_explicita", skills: ["meu_bem_estar"], idade: 4, relato: "Só posso descansar depois de acertar tudo. Essa cobrança me deixa frustrada.", incluir: [ids["REF L01"]], rejeitar: [ids["REF L02"], ids["REF L03"]] },
  { id: "tema_sem_relacao", skills: ["nutricional"], idade: 4, relato: "Quero organizar as refeições", rejeitar: Object.values(ids) },
  { id: "crise_da_crianca_nao_e_autocritica_do_adulto", skills: ["emocional", "rotina"], idade: 4, relato: "Avisei antes, mas não ajudou. Ela começou a chorar quando a fila parou.", rejeitar: [ids["REF L01"]] },
  { id: "brincadeira_infantil_fora_da_idade", skills: ["comunicacao"], idade: 35, relato: "Quero ajuda de comunicação no trabalho", rejeitar: [ids["REF L02"], ids["REF L03"]] },
];
const resultados = [];
for (const c of casos) {
  const linhas = [...snapshot.bps, ...unidades.map(u => ({ ...u, status: c.promover === false ? u.status : "ativo" }))];
  const consultas = [];
  const supabase = { from(tabela) { assert.equal(tabela, "boas_praticas"); return consultaBp(linhas, q => consultas.push(q)); } };
  const selecionadas = await recuperarBoasPraticas({ supabase, skills: c.skills, idade: c.idade, relato: c.relato, limite: 2 });
  const selecionados = selecionadas.map(u => u.id);
  const faltam = (c.incluir ?? []).filter(id => !selecionados.includes(id));
  const indevidos = (c.rejeitar ?? []).filter(id => selecionados.includes(id));
  resultados.push({ caso: c.id, passou: !faltam.length && !indevidos.length, selecionados, faltam, indevidos, consultas });
}
const prova = { pacoteSha256: createHash("sha256").update(pacote).digest("hex"), ambiente: "somente memória; zero rede; seleção não prova uso semântico", resultados };
writeFileSync(resolve(root, "outputs/ayla-referencias-piloto/recuperacao.json"), JSON.stringify(prova, null, 2));
console.log(JSON.stringify(resultados.map(({ caso, passou, faltam, indevidos }) => ({ caso, passou, faltam, indevidos }))));
assert.ok(resultados.every(r => r.passou), "Há falha de seleção editorial; consulte recuperacao.json");
