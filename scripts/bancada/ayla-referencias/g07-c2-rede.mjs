// Preload de verificação: credenciais fictícias e destinos externos bloqueados.
import http from "node:http";
import https from "node:https";
import { syncBuiltinESMExports } from "node:module";
function permitido(entrada, metodo = "GET") {
  let host;
  try { host = typeof entrada === "string" || entrada instanceof URL ? new URL(entrada).hostname : entrada?.hostname ?? entrada?.host; } catch { return false; }
  if (["localhost", "127.0.0.1", "::1", "[::1]"].includes(host)) return true;
  return process.env.AYLA_QA_FONTES_BUILD === "1" && metodo === "GET" && ["fonts.googleapis.com", "fonts.gstatic.com"].includes(host);
}
const fetchOriginal = globalThis.fetch;
globalThis.fetch = (entrada, opcoes) => {
  const url = entrada instanceof Request ? entrada.url : entrada;
  if (!permitido(url, opcoes?.method ?? (entrada instanceof Request ? entrada.method : "GET"))) return Promise.reject(Error("Rede externa bloqueada na verificação C2"));
  return fetchOriginal(entrada, opcoes);
};
for (const modulo of [http, https]) {
  const requestOriginal = modulo.request;
  modulo.request = function(entrada, ...args) {
    if (!permitido(entrada, entrada?.method ?? "GET")) throw Error("HTTP externo bloqueado na verificação C2");
    return requestOriginal.call(this, entrada, ...args);
  };
  const getOriginal = modulo.get;
  modulo.get = function(entrada, ...args) {
    if (!permitido(entrada)) throw Error("HTTP externo bloqueado na verificação C2");
    return getOriginal.call(this, entrada, ...args);
  };
}
syncBuiltinESMExports();
