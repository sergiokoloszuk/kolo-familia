/** Integridade da especificação da Missão 1. Sem rede, geração, envio ou escrita. */
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const registryUrl = new URL("../../../docs/analises/AYLA-CONVERSA-CONTINUA-CONTRATOS.json", import.meta.url);
const planUrl = new URL("../../../docs/AYLA-CONVERSA-CONTINUA-PLANO-EXECUCAO.md", import.meta.url);
export const SKILLS = ["emocional", "comunicacao", "socializacao", "foco", "autonomia", "aprendizado", "imitacao", "meu_bem_estar", "motor", "nutricional", "rotina", "sensorial", "sono"];
export const readRegistry = () => JSON.parse(readFileSync(registryUrl, "utf8"));

export function validateRegistry(data, plan = readFileSync(planUrl, "utf8")) {
  const errors = [];
  const check = (condition, message) => { if (!condition) errors.push(message); };
  const text = (value) => typeof value === "string" && value.trim().length > 0;
  const list = (value) => Array.isArray(value) && value.length > 0 && value.every(text);
  const unique = (rows, key, label) => {
    const ids = rows.map((r) => r[key]);
    check(ids.every(text) && new Set(ids).size === ids.length, `${label}: IDs ausentes/duplicados`);
    return new Set(ids);
  };
  check(data.schemaVersion === 1, "schemaVersion não suportada");
  check(data.scope === "contrato-editorial-e-fixtures-sinteticas", "Escopo diferente de especificação sintética");
  check(data.runtimeActive === false && data.productionValidated === false, "Especificação não pode alegar ativação/produção");
  for (const key of ["artifacts", "references", "contracts", "cases", "skillGuides"]) {
    if (!Array.isArray(data[key])) return [...errors, `${key}: lista ausente`];
  }
  const artifacts = unique(data.artifacts, "id", "artefatos");
  const references = unique(data.references, "id", "referências");
  const contracts = unique(data.contracts, "id", "contratos");
  unique(data.cases, "id", "casos");
  const skills = unique(data.skillGuides, "skill", "skills");
  check(skills.size === SKILLS.length && SKILLS.every((s) => skills.has(s)), "Mapa não cobre exatamente as 13 skills");
  for (const a of data.artifacts) {
    check(a.runtimeActive === false, `${a.id}: artefato não pode ser ativo`);
    check(text(a.title) && text(a.readStatus), `${a.id}: identificação/leitura ausente`);
    if (a.path) check(/^[a-f0-9]{64}$/.test(a.sha256 ?? ""), `${a.id}: SHA256 local inválido`);
    else check(text(a.driveId) && Number.isFinite(Date.parse(a.modifiedTime)) && a.sizeBytes > 0 && text(a.hashLimitation), `${a.id}: versão Drive incompleta`);
  }
  for (const r of data.references) {
    check(list(r.artifactIds) && r.artifactIds.every((id) => artifacts.has(id)), `${r.id}: artefato inexistente`);
    check(text(r.locator) && list(r.originalLocators), `${r.id}: localizador ausente`);
    check(text(r.principle) && text(r.editorialContribution) && list(r.limits), `${r.id}: princípio/adaptação/limites incompletos`);
    check(typeof r.originalsRechecked === "boolean" && r.runtimeActive === false, `${r.id}: estado de leitura/ativação inválido`);
  }
  for (const c of data.contracts) {
    check(plan.includes(`**${c.ownerItem} `), `${c.id}: item responsável não existe no plano`);
    check(list(c.implementationItems) && c.implementationItems.every((id) => plan.includes(`**${id} `)), `${c.id}: implementação sem item no plano`);
    check(list(c.pendencias) && c.pendencias.every((p) => /^PEND-\d{3}$/.test(p)), `${c.id}: pendências inválidas`);
    check(list(c.requirements) && list(c.rejected) && text(c.approval), `${c.id}: contrato/contraexemplo/estado incompleto`);
    check(list(c.releaseGates) && c.releaseGates.includes("G4") && c.releaseGates.includes("G5"), `${c.id}: prova/liberação ausentes`);
  }
  for (const c of data.cases) {
    check(text(c.input) && list(c.expected) && text(c.negativeVariant), `${c.id}: fixture sem entrada/expectativa/negativo`);
    check(list(c.contracts) && c.contracts.every((id) => contracts.has(id)), `${c.id}: contrato inexistente`);
    check(Array.isArray(c.references) && c.references.every((id) => references.has(id)), `${c.id}: referência inexistente`);
    check(c.state === "fixture-nao-executada", `${c.id}: fixture não é resultado de teste da Ayla`);
  }
  for (const g of data.skillGuides) {
    check(artifacts.has(g.artifactId) && text(g.locator), `${g.skill}: origem ausente`);
    check(g.runtimeActive === false && g.status === "mapa-de-leitura-candidato", `${g.skill}: mapa não é recuperação ativa`);
    check(text(g.readFor) && text(g.limit) && text(g.activeBpMatch) && text(g.proof), `${g.skill}: finalidade/limite/prova ausente`);
    check(Array.isArray(g.entryFichas) && g.entryFichas.length > 0, `${g.skill}: sem ficha de entrada`);
    for (const f of g.entryFichas ?? []) check(text(f.id) && text(f.title) && text(f.need) && list(f.sourceIds) && list(f.curationDeliveries), `${g.skill}/${f.id}: ficha incompleta`);
  }
  check(data.retrievalPolicy?.status === "especificacao-nao-ligada-ao-runtime", "Política de leitura não pode alegar runtime");
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const data = readRegistry();
  const errors = validateRegistry(data);
  console.log(JSON.stringify({ scope: "integridade-da-especificacao-nao-qualidade-da-Ayla", artifacts: data.artifacts.length, references: data.references.length, contracts: data.contracts.length, fixtures: data.cases.length, skills: data.skillGuides.length, errors }, null, 2));
  process.exitCode = errors.length ? 1 : 0;
}
