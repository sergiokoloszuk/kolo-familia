import "./g07-stack-tempos.mjs";
const original=globalThis.fetch;
globalThis.fetch=function(input,init){
 const url=new URL(input instanceof Request?input.url:input);
 console.error(JSON.stringify({sonda:"fetch-bloqueado-pelo-preload",host:url.hostname,path:url.pathname,metodo:init?.method??"GET",em:Date.now(),origem:new Error().stack?.split("\n").slice(2,14)}));
 return original(input,init);
};
