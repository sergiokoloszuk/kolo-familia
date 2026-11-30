import test from "node:test";
import assert from "node:assert/strict";
import { avaliarFormato, FORMAT_CASES } from "./aceite-formato.mjs";

const sha = "25e8891daf1e0d5bd881512e6f128742fdcd0184";
const fixture = () => FORMAT_CASES.map((id) => ({ id, sha, bolhas: 1, sintaxeCrua: [], segundaPassagemIgual: true, tituloColado: false }));

test("aprova apenas o recorte medido, jamais o portão completo", () => {
  const result = avaliarFormato(fixture(), sha);
  assert.equal(result.veredito, "PASSOU");
  assert.equal(result.portaoCompletoAprovado, false);
  assert.equal(result.provasAindaNecessarias.length, 4);
});
for (const [name, mutate, expected] of [
  ["vazio", (r) => r.splice(0), "BLOQUEADO"],
  ["caso omitido", (r) => r.pop(), "BLOQUEADO"],
  ["caso duplicado", (r) => r[1] = { ...r[0] }, "BLOQUEADO"],
  ["SHA diferente", (r) => r[0].sha = "0".repeat(40), "BLOQUEADO"],
  ["medida ausente", (r) => delete r[0].bolhas, "BLOQUEADO"],
  ["falsa dispensa de uma bolha", (r) => { r[0].bolhas = 4; r[0].esperadoUmaBolha = false; r[0].falhaUmaBolha = false; }, "FALHOU"],
  ["marcação partida", (r) => r[2].sintaxeCrua = ["**"], "FALHOU"],
  ["título colado", (r) => r[3].tituloColado = true, "FALHOU"],
  ["normalização instável", (r) => r[4].segundaPassagemIgual = false, "FALHOU"],
]) test(`não libera ${name}`, () => {
  const rows = fixture(); mutate(rows);
  assert.equal(avaliarFormato(rows, sha).veredito, expected);
});
test("SHA ausente não permite aceite", () => assert.equal(avaliarFormato(fixture(), undefined).veredito, "BLOQUEADO"));
test("falha conhecida não desaparece quando também falta evidência", () => {
  const rows = fixture(); rows[0].bolhas = 4; rows.pop();
  const result = avaliarFormato(rows, sha);
  assert.equal(result.veredito, "FALHOU");
  assert.ok(result.faltantes.length);
});
