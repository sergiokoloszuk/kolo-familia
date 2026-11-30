import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const pasta="outputs/g02-c2-adaptacoes-20261123";
const ler=nome=>JSON.parse(readFileSync(`${pasta}/${nome}`,"utf8"));
const sha256=path=>createHash("sha256").update(readFileSync(path)).digest("hex");
assert.equal(ler("baseline-negativos.json").provas.length,8);
assert.equal(ler("vitest-baseline-negativos.json").numFailedTests,0);
const antes=ler("recusa-replay-contraprova.json");
assert.equal(antes.producao,false);assert.equal(antes.resultado.estado,"aplicada");
assert.equal(ler("vitest-recusa-replay-contraprova.json").numFailedTests,1);
assert.equal(ler("vitest-recusa-replay-depois.json").numFailedTests,0);
assert.equal(ler("vitest-recusa-replay-depois.json").numPassedTests,1);
assert.equal(ler("horario-recuperacao-baseline.json").preferencia.horario_preferido_inicio,"10:00");
const testes=ler("vitest-entrega.json");
assert.equal(testes.numTotalTests,39);assert.equal(testes.numPassedTests,39);assert.equal(testes.numFailedTests,0);
const fontes=[
 "apps/web/src/lib/regras/adaptacoes.ts",
 "apps/web/src/app/(app)/configuracoes/regras/actions.ts",
 "apps/web/src/lib/regras/adaptacoes-conhecimento.test.ts",
 "scripts/bancada/ayla-referencias/g02-c2-adaptacoes-baseline.config.mts",
 "scripts/bancada/ayla-referencias/g02-c2-adaptacoes-baseline.test.mts",
 "scripts/bancada/ayla-referencias/g02-c2-adaptacoes-verificar.mjs",
 "docs/analises/AYLA-G02-ADAPTACOES-CORRECAO-LOCAL-2026-11-23.md",
];
const dependencias=["apps/web/src/lib/kolo-vivo/conhecimento.ts","apps/web/src/lib/kolo-vivo/incorporar.ts","apps/web/src/lib/conhecimento/fato.ts","apps/web/src/lib/auth/current-family.ts","apps/web/src/lib/auth/require-user.ts"];
const resultado={
 estado:"PASSOU COM RESSALVAS LOCALMENTE; pacote B de adaptacoes congelado para revisao central",gateG02:"ABERTO",
 producao:false,rede:false,modeloReal:false,
 testes:{arquivo:`${pasta}/vitest-entrega.json`,total:39,passaram:39,falharam:0},
 contagem:"Contraprova depois e casos de C sao subconjuntos/validacoes relacionadas, nao somar como amostras independentes.",
 lint:{exitCode:0,escopo:"tres arquivos funcionais/teste proprios"},diffCheck:{exitCode:0},
 typecheck:"Central pendente; nao executado nesta etapa",regressaoAmpla:"Nao executada nesta etapa",
 fontes:fontes.map(path=>({path,sha256:sha256(path)})),
 dependenciasDeOutrasFrentes:dependencias.map(path=>({path,sha256:sha256(path)})),
 artefatos:readdirSync(pasta).filter(n=>n!=="verificacao-entrega.json").map(n=>({path:`${pasta}/${n}`,sha256:sha256(`${pasta}/${n}`)})),
 ressalvas:["Banco/auth controlados, sem RLS/trigger/constraints reais.","Sem transacao atomica Perfil/estado/auditoria.","Rollback ao reversor destrutivo legado tecnicamente vetado.","UI e transporte de erros parciais ainda sem prova humana/operacional.","Nenhuma policy/admin bypass, migracao, mensagem ou publicacao."],
};
writeFileSync(`${pasta}/verificacao-entrega.json`,JSON.stringify(resultado,null,2)+"\n");
console.log(JSON.stringify({estado:resultado.estado,testes:resultado.testes,fontes:resultado.fontes,manifestoSha256:sha256(`${pasta}/verificacao-entrega.json`)},null,2));
