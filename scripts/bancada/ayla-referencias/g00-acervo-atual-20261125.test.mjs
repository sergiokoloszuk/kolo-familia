// Somente fixtures editoriais sintéticas/mocks. Importar não chama main/env/rede.
import test from "node:test";
import assert from "node:assert/strict";
import { carregarExpectativas, compararLinhas, consultarEditorial, interpretarArgs,
  prepararExpectativas, sha256, validarDestino } from "./g00-acervo-atual-20261125.mjs";

const origem = "https://api-supabase.fixture.easypanel.host";
function fixture() {
  const fontes = ["REF L01", "REF L02", "REF L03", ...Array(4).fill("REF P01-A/B")];
  const linhas = fontes.map((_, i) => ({ id: `aaaaaaaa-aaaa-4aaa-8aaa-${String(i).padStart(12, "0")}`,
    titulo: `TEXTO_EDITORIAL_PRIVADO_${i}`, status: i < 3 ? "rascunho" : "ativo",
    ...(i >= 3 ? { versao: 2 } : {}), versao_conversa: `CONTEUDO_NAO_PUBLICAR_${i}`,
    quando_usar: `INDICACAO_NAO_PUBLICAR_${i}`, skills_relacionadas: ["comunicacao"] }));
  const catalogo = { unidades: linhas.map((l, i) => ({ id: l.id, fonte: fontes[i],
    versaoConteudoSha256: sha256(l.versao_conversa), estado: i < 3 ? "teste_local" : "snapshot_anterior",
    aprovacaoHumana: "pendente" })) };
  return { catalogo, pilotos: linhas.slice(0, 3), snapshot: { bps: linhas.slice(3) }, linhas };
}
const expectativas = () => { const f = fixture(); return prepararExpectativas(f.catalogo, f.pilotos, f.snapshot); };

test("origem auto-hospedada HTTPS aceita somente confirmação exata", () => {
  assert.equal(validarDestino(origem, origem + "/"), origem);
  for (const base of ["http://fixture.example", "https://localhost", "https://127.0.0.1", "https://[::1]",
    "https://user:segredo@fixture.example", "https://fixture.example/caminho", "https://fixture.example?x=1",
    "https://fixture.example#x", "https://fixture.example:8443", "https://fixture.internal"]) {
    assert.throws(() => validarDestino(base, base), /origem_duvidosa/);
  }
  assert.throws(() => validarDestino(origem, "https://outro.example"), /origem_divergente/);
  assert.throws(() => validarDestino(undefined, origem), /configuracao_ausente/);
  assert.throws(() => validarDestino(origem, undefined), /origem_nao_confirmada/);
});

test("argumentos só origem confirmada e nome novo, sem path traversal", () => {
  assert.deepEqual(interpretarArgs([`--origem-confirmada=${origem}`, "--saida=tentativa-01.json"]),
    { origemConfirmada: origem, nome: "tentativa-01.json" });
  for (const nome of ["../antigo.json", "C:\\segredo.json", "sub/arquivo.json", "sub\\arquivo.json", "x.txt"]) {
    assert.throws(() => interpretarArgs([`--origem-confirmada=${origem}`, `--saida=${nome}`]), /saida_invalida/);
  }
  assert.throws(() => interpretarArgs(["--saida=a.json", "--saida=b.json"]), /argumentos_invalidos/);
  assert.throws(() => interpretarArgs([`--origem-confirmada=${origem}`, "--saida=a.json", "--apply"]), /argumentos_invalidos/);
});

test("catálogo real7 ponteiros confere hashes locais sem rede", () => {
  const locais = carregarExpectativas();
  assert.equal(locais.expectativas.length, 7);
  assert.equal(locais.expectativas.filter(e => e.fonte === "REF P01-A/B").length, 4);
  assert.equal(locais.arquivos.length, 3);
});

test("catálogo/baseline inválidos são rejeitados antes de rede", () => {
  const f = fixture();
  f.catalogo.unidades[0].versaoConteudoSha256 = "0".repeat(64);
  assert.throws(() => prepararExpectativas(f.catalogo, f.pilotos, f.snapshot), /hash_catalogo_divergente/);
  const outro = fixture(); outro.catalogo.unidades.pop();
  assert.throws(() => prepararExpectativas(outro.catalogo, outro.pilotos, outro.snapshot), /catalogo_fora_do_escopo/);
});

test("GET único restrito aos7 IDs, sem redirect/POST/outro endpoint", async () => {
  const e = expectativas(); let chamadas = 0;
  const resultado = await consultarEditorial({ base: origem, chave: "CHAVE_FICTICIA", origemConfirmada: origem, expectativas: e,
    fetchImpl: async (url, init) => {
      chamadas++;
      assert.equal(url.origin, origem); assert.equal(url.pathname, "/rest/v1/boas_praticas");
      assert.equal(url.searchParams.get("id"), `in.(${e.map(x => x.id).join(",")})`);
      assert.equal(url.searchParams.has("status"), false);
      assert.equal(init.method, "GET"); assert.equal(init.redirect, "error"); assert.ok(init.signal instanceof AbortSignal);
      return new Response(JSON.stringify(fixture().linhas), { status: 200 });
    } });
  assert.equal(chamadas, 1); assert.equal(resultado.nGets, 1); assert.equal(resultado.nEscritasRemotas, 0);
  assert.equal(resultado.unidades.length, 7);
  const json = JSON.stringify(resultado);
  for (const proibido of ["CHAVE_FICTICIA", "TEXTO_EDITORIAL_PRIVADO", "CONTEUDO_NAO_PUBLICAR", "INDICACAO_NAO_PUBLICAR", "Bearer"]) {
    assert.equal(json.includes(proibido), false);
  }
});

test("ausente, rascunho, versão desconhecida e divergência ficam distintos", () => {
  const f = fixture(); const atual = structuredClone(f.linhas.slice(1));
  atual[0].status = "ativo"; atual[0].versao = 1; atual[0].titulo = "Outro título";
  const r = compararLinhas(expectativas(), atual);
  assert.equal(r[0].existeNoBancoConsultado, false);
  assert.equal(r[1].status, "ativo"); assert.equal(r[1].campos.status.igual, false);
  assert.equal(r[1].campos.versao.igual, null); assert.ok(r[1].camposSemBaseline.includes("versao"));
  assert.equal(r[2].status, "rascunho"); assert.equal(r[2].elegivelPorStatusApenas, false);
  assert.ok(r[1].camposDivergentes.includes("titulo"));
});

test("IDs extras/duplicados e resposta não-array não viram evidência", () => {
  const f = fixture();
  assert.throws(() => compararLinhas(expectativas(), [...f.linhas, f.linhas[0]]), /resposta_fora_do_escopo/);
  assert.throws(() => compararLinhas(expectativas(), [f.linhas[0], f.linhas[0]]), /ids_inesperados_ou_duplicados/);
  assert.throws(() => compararLinhas(expectativas(), [{ id: "OUTRO" }]), /ids_inesperados_ou_duplicados/);
  assert.throws(() => compararLinhas(expectativas(), {}), /resposta_fora_do_escopo/);
});

test("configuração ausente/origem divergente recusam sem chamar fetch", async () => {
  let chamadas = 0; const fetchImpl = async () => { chamadas++; throw new Error("nunca"); };
  for (const mudanca of [{ base: undefined }, { chave: undefined }, { origemConfirmada: "https://outro.example" }]) {
    await assert.rejects(consultarEditorial({ base: origem, chave: "CHAVE", origemConfirmada: origem, expectativas: expectativas(), fetchImpl, ...mudanca }));
  }
  assert.equal(chamadas, 0);
});

test("HTTP, redirect/rede e JSON falhos não expõem corpo/headers/segredo", async () => {
  const params = { base: origem, chave: "CHAVE", origemConfirmada: origem, expectativas: expectativas() };
  await assert.rejects(consultarEditorial({ ...params, fetchImpl: async () => new Response("SEGREDO_NO_CORPO", { status: 401 }) }), /^Error: http_401$/);
  await assert.rejects(consultarEditorial({ ...params, fetchImpl: async () => { throw new Error("SEGREDO_DE_REDE"); } }), /^Error: get_falhou_sem_detalhes_sensiveis$/);
  await assert.rejects(consultarEditorial({ ...params, fetchImpl: async () => new Response("SEGREDO_JSON") }), /^Error: json_invalido$/);
});
