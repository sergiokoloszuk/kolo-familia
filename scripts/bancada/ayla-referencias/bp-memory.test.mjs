import test from "node:test";
import assert from "node:assert/strict";
import { consultaBp } from "./bp-memory.mjs";
test("filtra habilidade ou tag antes de aplicar o limite por peso", async () => {
  const linhas = [
    { id:"errada", status:"ativo", peso_relevancia:100, skills_relacionadas:["motor"], tags:[] },
    { id:"certa", status:"ativo", peso_relevancia:5, skills_relacionadas:["comunicacao"], tags:[] },
    { id:"tag", status:"ativo", peso_relevancia:3, skills_relacionadas:[], tags:["gestos"] },
    { id:"inativa", status:"rascunho", peso_relevancia:200, skills_relacionadas:["comunicacao"], tags:[] },
  ];
  const r = await consultaBp(linhas).select("id").in("status",["ativo"]).or('skills_relacionadas.cs.["comunicacao"],tags.cs.["gestos"]').order("peso_relevancia",{ascending:false}).limit(2);
  assert.deepEqual(r.data.map(x=>x.id),["certa","tag"]);
});
test("segunda consulta detalha somente os IDs escolhidos e registra a consulta", async () => {
  const registros = [];
  const r = await consultaBp([{id:"a", erros_comuns:["x"]},{id:"b"}],x=>registros.push(x)).select("id, erros_comuns").in("id",["a"]);
  assert.deepEqual(r.data,[{id:"a",erros_comuns:["x"]}]);
  assert.deepEqual(registros[0].ids,["a"]);
});
