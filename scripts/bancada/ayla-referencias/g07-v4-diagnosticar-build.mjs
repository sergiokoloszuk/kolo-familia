import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";

// Reproduz somente o build com credenciais fictícias. Não imprime logs brutos.
const raiz = process.cwd(), env = {};
for (const k of ["PATH", "PATHEXT", "SYSTEMROOT", "WINDIR", "COMSPEC", "TEMP", "TMP", "USERPROFILE", "HOMEDRIVE", "HOMEPATH", "LOCALAPPDATA", "APPDATA"])
  if (process.env[k]) env[k] = process.env[k];
Object.assign(env, { NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1",
  NEXT_PUBLIC_SUPABASE_URL: "https://supabase.invalid", NEXT_PUBLIC_SUPABASE_ANON_KEY: "chave-ficticia",
  SUPABASE_SERVICE_ROLE_KEY: "service-role-ficticia", ANTHROPIC_API_KEY: "anthropic-ficticia",
  OPENAI_API_KEY: "openai-ficticia", STRIPE_SECRET_KEY: "sk_test_ficticio", STRIPE_WEBHOOK_SECRET: "whsec_ficticio",
  NEXT_PUBLIC_APP_URL: "http://localhost:3000", AYLA_QA_FONTES_BUILD: "1",
  NODE_OPTIONS: `--import=${pathToFileURL(resolve(raiz, "scripts/bancada/ayla-referencias/g07-c2-rede.mjs")).href}` });
const r = spawnSync(process.execPath, ["--use-system-ca", resolve(raiz, "node_modules/next/dist/bin/next"), "build", "--webpack"],
  { cwd: resolve(raiz, "apps/web"), env, encoding: "utf8", timeout: 900000, maxBuffer: 32 * 1024 * 1024 });
const s = (r.stdout ?? "") + "\n" + (r.stderr ?? "");
const categorias = ["Failed to compile", "Failed to fetch", "next/font", "Module not found", "Type error", "HTTP externo bloqueado", "Rede externa bloqueada", "CERT_", "UNABLE_", "SELF_SIGNED", "EPERM", "EACCES", "heap out of memory", "Cannot find module", "Build failed", "not a valid Win32", "Unable to acquire lock", "lock at"]
  .filter(x => s.toLowerCase().includes(x.toLowerCase()));
const resultado = { code: r.status, erroSistema: r.error?.code ?? null, categorias,
  codigos: [...new Set(s.match(/\b(?:TS\d{4}|EACCES|EPERM|ENOENT|ENOTFOUND|CERT_[A-Z_]+|UNABLE_[A-Z_]+|SELF_SIGNED_CERT_IN_CHAIN)\b/g) ?? [])],
  stdoutSha256: createHash("sha256").update(r.stdout ?? "").digest("hex"),
  stderrSha256: createHash("sha256").update(r.stderr ?? "").digest("hex"),
  brutoArmazenado: false, ambiente: "Somente build; credenciais fictícias; bloqueio externo salvo fontes Google públicas" };
writeFileSync(resolve(raiz, "outputs/ayla-integrada-v4-20261123/root/build-diagnostico.json"), JSON.stringify(resultado, null, 2), { flag: "wx" });
console.log(JSON.stringify(resultado));
process.exitCode = r.status ?? 1;
