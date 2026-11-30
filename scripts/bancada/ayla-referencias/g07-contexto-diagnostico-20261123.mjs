import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const base = "outputs/ayla-g07-c2-20261123/";
const fontes = JSON.parse(readFileSync(base + "fontes-conteudo.json", "utf8"));
const regressao = JSON.parse(readFileSync(base + "regressao.json", "utf8"));
const paths = ["apps/web/src/lib/ayla/experimental-contexto.ts", "apps/web/src/lib/kolo-vivo/contexto-conhecimento.ts", "apps/web/src/lib/identidade/proveniencia.ts"];
const trechos = ["export const TETO_CONTEXTO_BASE", "export function pareceInformacao", "const identidadeQualificada", "while (bloco.length >", "export function blocoDaFamilia", "if (!Object.hasOwn(json, \"conhecimento\"))", "export function formatarIdentidadeParaContexto"];
const hash = s => createHash("sha256").update(s).digest("hex");
const fontesAnalisadas = paths.map(path => {
  const f = fontes.find(x => x.path === path);
  const linhas = f.conteudo.split("\n");
  return { path, shaV1: f.sha256, shaAtualLeitura: hash(readFileSync(path)), trechos: trechos.flatMap(t => {
    const i = linhas.findIndex(l => l.includes(t));
    return i < 0 ? [] : [{ linhaV1: i + 1, codigoV1: linhas.slice(i, i + 9).join("\n") }];
  }) };
});
const falhas = regressao.testResults.flatMap(s => s.assertionResults.filter(t => t.status === "failed" && /12 domínios|placeholder/.test(t.fullName)).map(t => ({ path: s.name, titulo: t.fullName, falhas: t.failureMessages })));
const nome = 'Nome no cadastro: "Léo" (origem desconhecida; precisão desconhecida).';
const nascimento = "Nascimento no cadastro: 2019-01-01; origem/precisão não comprovadas. Não deduzir aniversário ou idade exata de estimativa/legado.";
const aviso = "Registros sem fonte identificada têm origem desconhecida.";
const resultado = {
  modo: "SOMENTE LEITURA: extracao do baseline V1; nao reexecucao de app/modelo/teste",
  totalAmplaV1: regressao.numTotalTests, falhasAmplaV1: regressao.numFailedTests,
  fontesAnalisadas, falhas,
  analiseLiteral: {
    qualificadoresIdentidadeLegadaLeo: { nomeChars: nome.length, nascimentoChars: nascimento.length, avisoChars: aviso.length, totalComQuebrasEntreTres: [nome, nascimento, aviso].join("\n").length, limiteBloco: 1200 },
    placeholder: { original: "aaaa", aposQualificadorLegado: "[Registro anterior; origem e data da informação desconhecidas] aaaa", causa: "V1 contextoConhecimento retorna texto legado qualificado; ?? curto-circuita achatar original. Assim o filtro de repeticao nunca recebe aaaa nesta porta." },
    limites: ["Comprimentos sao dos literais reconstruidos para a fixture legada, nao medicao do bloco completo.", "Data das fixtures afeta marca de antiguidade; nao confundir fixture com dado de producao.", "Codigo atual pode ja conter correcao root/C; nao sobrepor a fotografia V1 nem declarar V2 aprovada."]
  }
};
writeFileSync("outputs/ayla-g07-c2-20261123/g07-contexto-diagnostico.json", JSON.stringify(resultado, null, 2) + "\n");
console.log(JSON.stringify({ falhas: falhas.map(f => f.titulo), fontes: fontesAnalisadas.map(f => ({ path: f.path, shaV1: f.shaV1, shaAtualLeitura: f.shaAtualLeitura })), analiseLiteral: resultado.analiseLiteral.qualificadoresIdentidadeLegadaLeo }, null, 2));
