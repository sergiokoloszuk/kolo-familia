// GET com projeção de campos técnicos. Não consulta texto, família ou membro.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!base || !key) throw new Error("Configuração ausente");
const fim = new Date();
const inicio = new Date(fim.getTime()-7*86400000);
const campos = "created_at,sha:payload->>sha,saida:payload->>saida,tipo:payload->>tipo_mensagem,primeira_ms:payload->ms_ate_primeira_resposta,apos_ms:payload->ms_apos_primeira_resposta,decisor_ms:payload->ms->decisor,geracao_ms:payload->ms->geracao_resposta,debounce_ms:payload->ms->debounce_deliberado,desconhecido_pct:payload->detalhes->percentual_nao_medido_primeira_resposta";
const linhas = [];
let completo = false;
for (let offset=0;offset<10000;offset+=1000) {
  const url = new URL(`${base}/rest/v1/eventos_app`);
  url.search = new URLSearchParams({select:campos,kind:"eq.turno_externo",created_at:`gte.${inicio.toISOString()}`,order:"created_at.desc",limit:"1000",offset:String(offset)}).toString();
  const r = await fetch(url,{headers:{apikey:key,Authorization:`Bearer ${key}`}});
  if (!r.ok) throw new Error(`Consulta técnica HTTP ${r.status}`);
  const pagina = await r.json(); linhas.push(...pagina);
  if(pagina.length<1000){completo=true;break;}
}
const numero = v => v!==null && v!=="" && Number.isFinite(Number(v)) ? Number(v) : null;
const percentil = (v,p) => v.length ? v.slice().sort((a,b)=>a-b)[Math.max(0,Math.ceil(v.length*p)-1)] : null;
const agrupar = (lista,campo) => Object.fromEntries([...new Set(lista.map(l=>l[campo]??"sem_valor"))].map(k=>[k,lista.filter(l=>(l[campo]??"sem_valor")===k).length]));
const metricas = lista => {
 const v=lista.map(l=>numero(l.primeira_ms)).filter(v=>v!==null && v>=0);
 return {eventos:lista.length,comTempo:v.length,semTempo:lista.length-v.length,p50_ms:percentil(v,.5),p95_ms:percentil(v,.95),max_ms:v.length?Math.max(...v):null};
};
const saida = {coletadoEm:fim.toISOString(),janela:{inicio:inicio.toISOString(),fim:fim.toISOString()},bancoHost:new URL(base).hostname,completo,
 limite:"projeção de telemetria do banco configurado; vínculo com runtime a confirmar; aceita pelo provedor não significa leitura no aparelho",
 geral:metricas(linhas),porSaida:Object.fromEntries([...new Set(linhas.map(l=>l.saida??"sem_valor"))].map(s=>[s,metricas(linhas.filter(l=>(l.saida??"sem_valor")===s))])),porSha:agrupar(linhas,"sha"),porTipo:agrupar(linhas,"tipo"),linhas};
const out=resolve("outputs/ayla-referencias-piloto");mkdirSync(out,{recursive:true});writeFileSync(resolve(out,"latencia-producao.json"),JSON.stringify(saida,null,2));
console.log(JSON.stringify({...saida,linhas:undefined}));
