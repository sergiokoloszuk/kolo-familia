// Default offline. Execução paga só com --executar e evidência editorial recente.
// Nenhuma env de DB/transporte é passada ao processo filho; stdout dele não é exposto.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const args = process.argv.slice(2);
const get = nome => args.find(a => a.startsWith(nome + "="))?.slice(nome.length + 1);
const executar = args.includes("--executar");
const nome = get("--saida") ?? `offline-${new Date().toISOString().replace(/[^0-9]/g, "")}`;
try {
  if (args.some(a => a !== "--executar" && a !== "--offline" && !a.startsWith("--saida=") && !a.startsWith("--evidencia-acervo=")) || (executar && args.includes("--offline"))) throw Error("argumentos_invalidos");
  if (!/^[a-z0-9][a-z0-9_-]{0,80}$/i.test(nome)) throw Error("nome_saida_invalido");
  const destino = resolve(raiz, "outputs/ayla-publicacao-20261125/prova-ia", nome);
  let evidencia = null;
  if (executar) {
    const caminho = get("--evidencia-acervo");
    if (!caminho || !/^outputs\/ayla-publicacao-20261125\/[a-z0-9][a-z0-9._-]*\.json$/i.test(caminho)) throw Error("evidencia_editorial_restrita_obrigatoria");
    evidencia = JSON.parse(readFileSync(resolve(raiz, caminho), "utf8"));
    const unidade = evidencia.unidades?.find(u => u.id === "e1e083df-15ea-4297-9652-69530f8780e7");
    if (evidencia.leituraOk !== true || evidencia.nEscritasRemotas !== 0 || unidade?.status !== "ativo" || unidade.conversaIgualAoCatalogo !== true) throw Error("evidencia_editorial_incompativel");
    if (!/^2026-11-25T/.test(evidencia.coletadoEm ?? "")) throw Error("evidencia_fora_da_data_desta_prova");
    const providerWeb = process.env.IA_PROVIDER === "openai" ? "openai" : "anthropic";
    if (!process.env.OPENAI_API_KEY || (providerWeb === "anthropic" && !process.env.ANTHROPIC_API_KEY)) throw Error("credencial_provider_ausente_nenhuma_api");
  }
  mkdirSync(resolve(raiz, "outputs/ayla-publicacao-20261125/prova-ia"), { recursive: true });
  mkdirSync(destino); // sem recursive: uma tentativa existente nunca é reusada
  const env = {};
  for (const chave of ["PATH", "PATHEXT", "SYSTEMROOT", "WINDIR", "COMSPEC", "TEMP", "TMP", "USERPROFILE", "HOMEDRIVE", "HOMEPATH", "NODE_EXTRA_CA_CERTS", "NODE_USE_SYSTEM_CA", "SSL_CERT_FILE", "SSL_CERT_DIR", "IA_PROVIDER", "OPENAI_MODEL_PRINCIPAL", "ANTHROPIC_MODEL_PRINCIPAL"]) {
    if (process.env[chave] !== undefined) env[chave] = process.env[chave];
  }
  // Lista de famílias não atravessa a fronteira. No modo openai_teste, a
  // identidade inventada está fora da allowlist e o seletor usa Anthropic.
  if (executar) {
    env.OPENAI_API_KEY = process.env.OPENAI_API_KEY;
    if (process.env.ANTHROPIC_API_KEY) env.ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
  }
  env.AYLA_PROVA_FONTES_EXECUTAR = executar ? "1" : "0";
  // Vitest cria um worker separado: a opção da CLI do processo pai pode não
  // ser herdada. Usar a mesma confiança do sistema também nesse worker.
  env.NODE_USE_SYSTEM_CA = "1";
  env.AYLA_PROVA_FONTES_SAIDA = destino;
  env.AYLA_PROVA_FONTES_EVIDENCIA = evidencia ? JSON.stringify({ coletadoEm: evidencia.coletadoEm,
    unidade: evidencia.unidades.find(u => u.id === "e1e083df-15ea-4297-9652-69530f8780e7") }) : "";
  const resultado = spawnSync(process.execPath, ["--use-system-ca", resolve(raiz, "node_modules/vitest/vitest.mjs"), "run", "--config",
    resolve(raiz, "scripts/bancada/ayla-referencias/prova-ia-fontes-20261125.config.mts")], {
    cwd: raiz, env, encoding: "utf8", timeout: 360_000, maxBuffer: 2_000_000, windowsHide: true,
  });
  const codigo = resultado.status ?? 1;
  // Não despejar stdout/stderr de SDK/test runner, que podem conter erros externos.
  writeFileSync(resolve(destino, "execucao.json"), JSON.stringify({ executar, exitCode: codigo,
    sinal: resultado.signal ?? null, erroProcesso: Boolean(resultado.error),
    stdoutNaoPublicado: true, stderrNaoPublicado: true, nEscritasRemotasAutorizadas: 0,
    limite: "Exit0 offline não prova modelo real; exit0 real não é aprovação semântica/produção." }, null, 2), { flag: "wx" });
  console.log(JSON.stringify({ modo: executar ? "modelo-real-ficticio" : "offline-controlado", exitCode: codigo,
    saida: relative(raiz, destino).replaceAll("\\", "/"), apiExecutadaPeloWrapper: false }));
  process.exitCode = codigo;
} catch {
  console.error("Preparação recusada: conferir argumentos, saída nova, evidência de hoje e credenciais requeridas. Nenhum detalhe sensível foi impresso.");
  process.exitCode = 1;
}
