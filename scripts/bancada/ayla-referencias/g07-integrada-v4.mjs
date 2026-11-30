import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, relative } from "node:path";
import { spawnSync, execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const raiz = process.cwd(), app = resolve(raiz, "apps/web");
const arg = nome => process.argv.find(a => a.startsWith(nome + "="))?.slice(nome.length + 1);
const etapa = arg("--etapa") ?? "congelar", pacote = arg("--pacote") ?? "01";
assert.match(pacote, /^\d{2}$/); assert.ok(["congelar", "regressao", "tipos", "lint", "build"].includes(etapa));
const out = resolve(raiz, `outputs/ayla-integrada-v4-20261123/pacote-${pacote}`);
mkdirSync(out, { recursive: true });
const h = x => createHash("sha256").update(x).digest("hex");
const listar = (dir, testes) => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory()
  ? listar(resolve(dir, e.name), testes) : /\.[cm]?[jt]sx?$|\.json$/.test(e.name)
    && (testes || !/[.](test|spec)[.]/.test(e.name)) ? [resolve(dir, e.name)] : []);
const fontes = () => [...listar(resolve(app, "src"), false), ...listar(resolve(raiz, "packages/shared/src"), false)].sort()
  .map(p => ({ path: relative(raiz, p).replaceAll("\\", "/"), sha256: h(readFileSync(p)) }));
const configPaths = ["package.json", "package-lock.json", "apps/web/package.json", "packages/shared/package.json",
  "apps/web/vitest.config.ts", "apps/web/tsconfig.json", "apps/web/next.config.ts", "apps/web/eslint.config.mjs",
  "scripts/bancada/ayla-referencias/g07-integrada-v4.mjs", "scripts/bancada/ayla-referencias/g07-v4-reporter.mjs",
  "scripts/bancada/ayla-referencias/g07-c2-rede.mjs", "supabase/migrations/20261123170000_identidade_proveniencia.sql"];
const verificar = () => [...listar(resolve(app, "src"), true).filter(p => /[.](test|spec)[.]/.test(p)),
  ...configPaths.map(p => resolve(raiz, p))].sort().map(p => ({ path: relative(raiz, p).replaceAll("\\", "/"), sha256: h(readFileSync(p)) }));
const atual = fontes(), checks = verificar(), freezePath = resolve(out, "freeze.json");
const codigoSha256 = h(JSON.stringify(atual)), verificacaoSha256 = h(JSON.stringify(checks));
if (etapa === "congelar") {
  assert.ok(!existsSync(freezePath), "Freeze existente; alterar pacote após qualquer correção");
  writeFileSync(freezePath, JSON.stringify({ criadoEm: new Date().toISOString(), codigoSha256, verificacaoSha256,
    fontes: atual, verificacao: checks, node: process.version, exclusoesRegressao: [
      { path: "src/lib/ia/provider.test.ts", motivo: "Testes de contrato do provider externo, fora da prova offline" },
      { path: "src/lib/ayla/experimental-contexto.test.ts", motivo: "Fixture declarada como cópia de Perfis QA; condições de uso não comprovadas nesta rodada" },
    ], limite: "Congelamento técnico por hashes; não contém cópia de mensagens/Perfis ou autorização de dados reais" }, null, 2), { flag: "wx" });
  console.log(JSON.stringify({ etapa, codigoSha256, verificacaoSha256, fontes: atual.length, arquivosVerificacao: checks.length }));
  process.exit(0);
}
const freeze = JSON.parse(readFileSync(freezePath, "utf8"));
assert.equal(codigoSha256, freeze.codigoSha256, "App mudou; novo pacote e testes afetados obrigatórios");
assert.equal(verificacaoSha256, freeze.verificacaoSha256, "Teste/configuração mudou; novo pacote obrigatório");
const execPath = resolve(out, `${etapa}-execucao.json`);
assert.ok(!existsSync(execPath), "Preservar tentativa anterior; abrir outro pacote após investigar");
const env = {};
for (const k of ["PATH", "PATHEXT", "SYSTEMROOT", "WINDIR", "COMSPEC", "TEMP", "TMP", "USERPROFILE", "HOMEDRIVE", "HOMEPATH", "LOCALAPPDATA", "APPDATA"])
  if (process.env[k]) env[k] = process.env[k];
Object.assign(env, { NODE_ENV: etapa === "build" ? "production" : "test", NEXT_TELEMETRY_DISABLED: "1",
  NEXT_PUBLIC_SUPABASE_URL: "https://supabase.invalid", NEXT_PUBLIC_SUPABASE_ANON_KEY: "chave-ficticia",
  SUPABASE_SERVICE_ROLE_KEY: "service-role-ficticia", ANTHROPIC_API_KEY: "anthropic-ficticia",
  OPENAI_API_KEY: "openai-ficticia", STRIPE_SECRET_KEY: "sk_test_ficticio", STRIPE_WEBHOOK_SECRET: "whsec_ficticio",
  NEXT_PUBLIC_APP_URL: "http://localhost:3000" });
env.NODE_OPTIONS = `--import=${pathToFileURL(resolve(raiz, "scripts/bancada/ayla-referencias/g07-c2-rede.mjs")).href}`;
let args;
if (etapa === "regressao") {
  args = [resolve(raiz, "node_modules/vitest/vitest.mjs"), "run", "--maxWorkers=2",
    ...freeze.exclusoesRegressao.flatMap(e => ["--exclude", e.path]),
    "--reporter", resolve(raiz, "scripts/bancada/ayla-referencias/g07-v4-reporter.mjs"),
    `--outputFile=${resolve(out, "regressao-minimizada.json")}`];
} else if (etapa === "tipos") {
  args = [resolve(raiz, "node_modules/typescript/bin/tsc"), "--noEmit", "--incremental", "false", "--pretty", "false"];
} else if (etapa === "lint") {
  const tracked = execFileSync("git", ["diff", "--name-only", "--", "apps/web/src"], { encoding: "utf8" }).trim().split(/\r?\n/);
  const novos = execFileSync("git", ["ls-files", "--others", "--exclude-standard", "--", "apps/web/src"], { encoding: "utf8" }).trim().split(/\r?\n/);
  args = [resolve(raiz, "node_modules/eslint/bin/eslint.js"), ...[...new Set([...tracked, ...novos])]
    .filter(p => /\.tsx?$/.test(p)).map(p => resolve(raiz, p)), "--format", "json"];
} else {
  env.AYLA_QA_FONTES_BUILD = "1";
  args = ["--use-system-ca", resolve(raiz, "node_modules/next/dist/bin/next"), "build", "--webpack"];
}
const inicio = new Date().toISOString();
const r = spawnSync(process.execPath, args, { cwd: app, env, encoding: "utf8", timeout: 900000, maxBuffer: 32 * 1024 * 1024 });
const resultado = { etapa, inicio, fim: new Date().toISOString(), code: r.status, sinal: r.signal,
  erroSistema: r.error?.code ?? null, codigoSha256, verificacaoSha256,
  fontesImutaveis: h(JSON.stringify(fontes())) === codigoSha256,
  verificacaoImutavel: h(JSON.stringify(verificar())) === verificacaoSha256,
  stdoutSha256: h(r.stdout ?? ""), stderrSha256: h(r.stderr ?? ""), saidaBrutaArmazenada: false,
  ambiente: "Credenciais fictícias; rede externa bloqueada (build: somente GET público de fontes Google); sem dados de famílias" };
if (etapa === "tipos") resultado.diagnosticos = [...(r.stdout ?? "").matchAll(/^(.+?)\((\d+),(\d+)\): error (TS\d+)/gm)]
  .map(m => ({ arquivo: m[1], linha: Number(m[2]), coluna: Number(m[3]), codigo: m[4] }));
if (etapa === "lint") {
  try { resultado.lint = JSON.parse(r.stdout).filter(a => a.errorCount || a.warningCount).map(a => ({
    arquivo: relative(raiz, a.filePath), erros: a.errorCount, avisos: a.warningCount,
    mensagens: a.messages.map(m => ({ regra: m.ruleId, severidade: m.severity, linha: m.line, coluna: m.column })) })); }
  catch { resultado.lintLegivel = false; }
}
if (etapa === "build") {
  const saida = (r.stdout ?? "") + "\n" + (r.stderr ?? "");
  resultado.build = { compilou: /Compiled successfully|Compiled with warnings/.test(r.stdout ?? ""),
    concluiu: r.status === 0, redeSomenteFontes: true, naoComprovaRuntime: true,
    codigos: [...new Set(saida.match(/\b(?:TS\d{4}|EACCES|EPERM|ENOENT|ENOTFOUND|CERT_[A-Z_]+|UNABLE_[A-Z_]+|SELF_SIGNED_CERT_IN_CHAIN)\b/g) ?? [])],
    categorias: ["Failed to compile", "Failed to fetch", "next/font", "Module not found", "Type error", "HTTP externo bloqueado", "Rede externa bloqueada", "heap out of memory", "Build failed"]
      .filter(x => saida.toLowerCase().includes(x.toLowerCase())) };
}
writeFileSync(execPath, JSON.stringify(resultado, null, 2), { flag: "wx" });
console.log(JSON.stringify({ etapa, code: r.status, fontesImutaveis: resultado.fontesImutaveis,
  verificacaoImutavel: resultado.verificacaoImutavel, erroSistema: resultado.erroSistema }));
assert.ok(resultado.fontesImutaveis && resultado.verificacaoImutavel, "Estado mudou durante a etapa");
process.exitCode = r.status ?? 1;
