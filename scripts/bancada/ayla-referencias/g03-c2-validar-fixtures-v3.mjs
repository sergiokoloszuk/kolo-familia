// Prévia offline, nunca chama provider nem lê env/produção.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { registerHooks } from "node:module";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { inicializarFixtureDeclarada, VERDADES_FIXTURE } from "./g03-c2-fixtures.mjs";
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "../../.."), src = resolve(raiz, "apps/web/src");
globalThis.fetch = async () => { throw new Error("Rede proibida na preparação"); };
registerHooks({ resolve(s,c,n) {
  if (s.startsWith("@/")) return n(pathToFileURL(resolve(src, `${s.slice(2)}.ts`)).href,c);
  if (s.startsWith(".") && !/\.[a-z]+$/.test(s)) { try { return n(`${s}.ts`,c); } catch {} }
  return n(s,c);
} });
const mod = p => import(pathToFileURL(resolve(src,p)).href);
const [{montarMundo},{reduzirContribuicoes},{lerIdadeIdentidade},{lerInteressesPerfil}] = await Promise.all([
  mod("lib/ayla/__harness/cenario.ts"),mod("lib/kolo-vivo/conhecimento.ts"),mod("lib/identidade/proveniencia.ts"),mod("lib/kolo-vivo/interesses.ts"),
]);
const h = v => createHash("sha256").update(v).digest("hex"), resultados = [];
for (const perfil of ["mercado","fala"]) {
  const mundo = montarMundo({nomeMae:"Ana",criancas:[{nome:"Mila",nascimento:"2022-06-10",genero:"feminino"}]});
  const fixture = inicializarFixtureDeclarada(mundo,perfil,{reduzirContribuicoes,lerIdadeIdentidade,lerInteressesPerfil});
  assert.equal(fixture.idade.anosExatos,4); resultados.push(fixture);
}
const pasta = resolve(raiz,"outputs/ayla-g03-c2-20261123"); mkdirSync(pasta,{recursive:true});
const corpus = JSON.parse(readFileSync(resolve(raiz,"outputs/ayla-g03-hipoteses-20261123/corpus-congelado.json"),"utf8"));
const antigo = JSON.parse(readFileSync(resolve(raiz,"outputs/ayla-g03-carga-20261123/preparacao.json"),"utf8"));
assert.equal(h(JSON.stringify(corpus.conversas)),h(JSON.stringify(antigo.conversas)));
writeFileSync(resolve(pasta,"fixtures-verificadas-v3.json"),JSON.stringify({estado:"PREPARADO OFFLINE; ZERO MODELO",verdadesFicticias:VERDADES_FIXTURE,
  verdadesSha256:h(JSON.stringify(VERDADES_FIXTURE)),corpusSha256:h(JSON.stringify(corpus.conversas)),resultados,limiteTotalChamadasPlanejado:32,chamadasExecutadas:0},null,2));
console.log(JSON.stringify({estado:"PREPARADO OFFLINE; ZERO MODELO",perfis:resultados.map(r=>({perfil:r.perfilNome,idadeDeclarada:r.idade.anosExatos,interesses:r.interesses.atuaisConfirmados.map(i=>i.valor)})),corpusSha256:h(JSON.stringify(corpus.conversas))}));
