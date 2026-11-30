// Sonda sem alteração de duração: registra timers e sua origem, sem dados de família.
import "./g07-c2-rede.mjs";
const original=globalThis.setTimeout;let sequencia=0;
globalThis.setTimeout=function(callback,ms,...args){
 const id=++sequencia,inicio=Date.now(),stack=new Error().stack??"",anotar=ms>=1000&&/src[\\/]lib[\\/]ayla|orchestrator|lote-inbound/.test(stack);
 if(anotar)console.error(JSON.stringify({sonda:"timer-criado",pid:process.pid,id,ms,em:inicio,origem:stack.split("\n").slice(2,6)}));
 return original(function(...cbargs){
  if(anotar)console.error(JSON.stringify({sonda:"timer-disparou",pid:process.pid,id,ms,decorrido:Date.now()-inicio}));
  return callback(...cbargs);
 },ms,...args);
};
