// G00: leitura de metadados da instância, nunca envia mensagem ou muda webhook.
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
const hash = s => createHash("sha256").update(s).digest("hex");
const id = process.env.ZAPI_INSTANCE_ID, token = process.env.ZAPI_TOKEN, client = process.env.ZAPI_CLIENT_TOKEN;
const resultado = {coletadoEm:new Date().toISOString(), metodo:"GET", host:"api.z-api.io", operacao:"instance/me",
  referencia:"https://developer.z-api.io/instance/me", origemCredencial:"configuração local já disponível; não comprova associação ao número de produção",
  configuracaoDisponivel:!!(id&&token&&client)};
function destino(valor) {
  if (!valor) return {configurado:false};
  try {
    const u = new URL(valor);
    const pathPublico = /^\/api\/ayla\/(webhook|status|delivery)\/?$/.test(u.pathname);
    return {configurado:true, protocolo:u.protocol, host:u.hostname,
      pathname:pathPublico?u.pathname:undefined, pathnameSha256:hash(u.pathname),
      pareceIntermediarioN8n:/\/webhook(?:-test)?\//.test(u.pathname), temQuery:!!u.search};
  } catch { return {configurado:true,urlValida:false}; }
}
if (resultado.configuracaoDisponivel) {
  try {
    const r = await fetch(`https://api.z-api.io/instances/${encodeURIComponent(id)}/token/${encodeURIComponent(token)}/me`,
      {method:"GET",headers:{"Client-Token":client},redirect:"manual",signal:AbortSignal.timeout(20000)});
    resultado.http = r.status;
    if (r.ok) {
      const d = await r.json();
      resultado.instanciaIdSha256 = hash(String(id));
      resultado.idCorrespondente = d.id === id;
      resultado.conectada = typeof d.connected === "boolean" ? d.connected : null;
      resultado.recebimento = destino(d.receivedCallbackUrl);
      resultado.entrega = destino(d.deliveryCallbackUrl);
      resultado.statusMensagem = destino(d.messageStatusCallbackUrl);
      if (["kolo-familia-web.vercel.app", "app.kolofamilia.com.br"].includes(resultado.recebimento.host)) {
        const h = await fetch(`https://${resultado.recebimento.host}/api/health?g00=${Date.now()}`,
          {method:"GET",redirect:"manual",signal:AbortSignal.timeout(20000),headers:{"Cache-Control":"no-cache"}});
        const hj = h.ok ? await h.json() : {};
        resultado.healthDestino = {metodo:"GET",host:resultado.recebimento.host,http:h.status,observadoEm:new Date().toISOString(),
          deploy:hj.deploy,ok:hj.ok,dbOk:hj.db?.ok,flags:hj.flags,
          limite:"Health do destino confirma declaração do deploy; não lê env server-side, pedido real nem associa o número empresarial à instância consultada."};
      }
    }
  } catch (e) { resultado.falha = {tipo:e.name, causa:e.cause?.code ?? null}; }
}
mkdirSync("outputs/ayla-g00-20261123",{recursive:true});
writeFileSync("outputs/ayla-g00-20261123/destino-whatsapp.json",JSON.stringify(resultado,null,2));
console.log(JSON.stringify(resultado));
