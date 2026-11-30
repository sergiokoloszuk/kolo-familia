import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
const a = JSON.parse(readFileSync("outputs/ayla-g03-agrupada-20261123/fontes-congeladas-conteudo.json", "utf8"));
const b = JSON.parse(readFileSync("outputs/ayla-integrada-v4-20261123/pacote-03/freeze.json", "utf8"));
const alteradas = b.fontes.filter(x => a.fontes.find(y => y.path === x.path)?.sha256 !== x.sha256).map(x => x.path);
const removidas = a.fontes.filter(x => !b.fontes.some(y => y.path === x.path)).map(x => x.path);
assert.deepEqual(removidas, []);
assert.deepEqual(alteradas, [
  "apps/web/src/lib/ayla/atribuir-membro-inbound.ts", "apps/web/src/lib/ayla/experimental.ts",
  "apps/web/src/lib/ayla/orchestrator.ts", "apps/web/src/lib/conducao/deteccao-clinica.ts",
  "apps/web/src/lib/conducao/deteccao-diagnostico.ts", "apps/web/src/lib/conducao/guardas-contexto-v4.fixtures.ts",
  "apps/web/src/lib/conhecimento/aderencia.ts",
]);
const r = { base: a.codigoSha256, codigo03: b.codigoSha256, alteradas, removidas,
  isolamentoConferido: true, limite: "Comparação dos manifestos de fontes app/shared; demais arquivos e produção não são atestados por este recorte" };
writeFileSync("outputs/ayla-integrada-v4-20261123/root/escopo-pacote03.json", JSON.stringify(r, null, 2), { flag: "wx" });
console.log(JSON.stringify(r));
