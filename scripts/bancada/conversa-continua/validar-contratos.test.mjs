import test from "node:test";
import assert from "node:assert/strict";
import { readRegistry, validateRegistry } from "./validar-contratos.mjs";

test("registro real íntegro, com 13 skills e sem aprovação automática", () => {
  assert.deepEqual(validateRegistry(readRegistry()), []);
});

test("decisões de 10/10: sem Plano, três links, vídeo na porta 4; sem falso aceite", () => {
  const r = readRegistry(), s = r.deliveryScope;
  assert.equal(s.actionPlanOffered, false);
  assert.equal(s.menuDoorsRenamed, false);
  assert.deepEqual(s.supportLinks.map(x => x.resource), ["Avatar", "Histórias", "Rotina"]);
  assert.ok(s.supportLinks.every(x => x.door === 3));
  assert.equal(s.video.door, 4);
  assert.equal(s.video.label, "Assistir ao vídeo");
  assert.equal(s.video.playbackValidated, false);
  assert.equal(s.gamesDeliveredInChat, 3);
  assert.equal(s.visualCardsBelongToRoutine, true);
  assert.equal(s.linkMeansArtifactReady, false);
  assert.equal(s.allDestinationsValidated, false);
  assert.equal(r.productionValidated, false);
});

const corruptions = [
  ["referência inventada", (r) => r.cases[0].references.push("R-INEXISTENTE"), /referência inexistente/],
  ["contrato inventado", (r) => r.cases[0].contracts.push("C-INEXISTENTE"), /contrato inexistente/],
  ["artefato inventado", (r) => r.references[0].artifactIds.push("DOT-INEXISTENTE"), /artefato inexistente/],
  ["ID duplicado", (r) => r.cases.push(structuredClone(r.cases[0])), /duplicados/],
  ["original sem página", (r) => r.references[0].originalLocators = [], /localizador ausente/],
  ["fonte sem distinguir adaptação", (r) => r.references[0].editorialContribution = "", /adaptação/],
  ["hash local inválido", (r) => r.artifacts[0].sha256 = "abc", /SHA256 local inválido/],
  ["Drive sem versão", (r) => r.artifacts[2].modifiedTime = "", /versão Drive incompleta/],
  ["skill omitida", (r) => r.skillGuides.pop(), /13 skills/],
  ["skill sem finalidade", (r) => r.skillGuides[0].readFor = "", /finalidade/],
  ["caso sem negativo", (r) => r.cases[0].negativeVariant = "", /negativo/],
  ["fixture falsamente executada", (r) => r.cases[0].state = "passou", /fixture não é resultado/],
  ["item do plano inexistente", (r) => r.contracts[0].ownerItem = "1.99", /item responsável/],
  ["implementação sem dono", (r) => r.contracts[0].implementationItems = ["9.99"], /implementação sem item/],
  ["portão removido", (r) => r.contracts[0].releaseGates = ["G3"], /prova\/liberação/],
  ["produção presumida", (r) => r.productionValidated = true, /alegar ativação/],
  ["skill falsamente ativada", (r) => r.skillGuides[0].runtimeActive = true, /mapa não é recuperação ativa/],
];
for (const [name, mutate, expected] of corruptions) {
  test(`rejeita ${name}`, () => {
    const registry = readRegistry();
    mutate(registry);
    assert.ok(validateRegistry(registry).some((e) => expected.test(e)));
  });
}
