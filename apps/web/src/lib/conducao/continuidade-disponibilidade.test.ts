import { test } from "vitest";
import assert from "node:assert/strict";
import { inferirDisponibilidadeAdulto as inferirReal, blocoDisponibilidadeAdulto as blocoReal } from "./continuidade";
type Params = Parameters<typeof inferirReal>[0];
const inferir=(params:{mensagem:string;papelMensagem?:Params["papelMensagem"]|undefined;anterior?:unknown})=>inferirReal({papelMensagem:"familia",...params} as Params);
const reduzida=()=>inferir({mensagem:"Não tenho energia para a lição."});
const bloco=(e:Parameters<typeof blocoReal>[0])=>blocoReal(e);

for(const mensagem of ['Não tenho energia.','Hoje não tenho energia para a lição.','Ainda parece difícil.','Perco a paciência.','Estou sem energia.','Eu estou exausta.']){
  test('redução explícita: '+mensagem,()=>{const e=inferir({mensagem});assert.equal(e.status,'reduzida');assert.equal(e.origem,'familia');assert.equal(e.mudancaNesteTurno,'reduziu');assert.ok(e.fraseOrigem);});
}
test('persiste três turnos sem a mãe reabrir e sem renovar frase de origem',()=>{
  let e=reduzida();const origem=e.fraseOrigem;
  for(const mensagem of ['Ela quer desenhar.','Ficamos juntas no sofá.','E como eu posso entender melhor isso?']){e=inferir({mensagem,anterior:e});assert.equal(e.status,'reduzida');assert.equal(e.fraseOrigem,origem);assert.equal(e.mudancaNesteTurno,null);}
});
test('persiste além do terceiro turno: não há expiração automática',()=>{let e=reduzida();for(let i=0;i<6;i++)e=inferir({mensagem:'Obrigada.',anterior:e});assert.equal(e.status,'reduzida');});
for(const mensagem of ['Pode voltar à lição.','Agora quero tentar.','Tenho energia.','Agora tenho energia para tentar.']){
  test('reabertura afirmativa: '+mensagem,()=>{const e=inferir({mensagem,anterior:reduzida()});assert.equal(e.status,'aberta');assert.equal(e.origem,'familia');assert.equal(e.mudancaNesteTurno,'reabriu');assert.ok(e.fraseOrigem);assert.equal(bloco(e),'');});
}
for(const mensagem of ['Não quero tentar.','Ainda não tenho energia.','Não pode voltar à lição.','Você pode voltar à lição?','Tenho energia?','Agora quero tentar?','Talvez agora eu queira tentar.','Se eu tiver energia, posso tentar depois.','Ele me abraçou e nós sorrimos.','Pensei em fazer uma brincadeira.','E se eu tentar a lição?','A Ayla falou: agora quero tentar.','Você disse "agora quero tentar".','Meu filho disse: tenho energia.','Eu não disse que tenho energia.']){
  test('não reabre: '+mensagem,()=>{const e=inferir({mensagem,anterior:reduzida()});assert.equal(e.status,'reduzida');assert.equal(e.mudancaNesteTurno,null);});
}
for(const mensagem of ['Minha filha está sem energia.','Meu filho não tem energia.','Ela disse: não tenho energia.','Não perco a paciência.','Você acha que não tenho energia?','Talvez eu esteja sem energia.']){
  test('não reduz por relato de criança/terceiro, negação ou hipótese: '+mensagem,()=>assert.equal(inferir({mensagem}).status,'aberta'));
}
test('fala Ayla não cria redução nem reabertura',()=>{assert.equal(inferir({mensagem:'Não tenho energia.',papelMensagem:'ayla'}).status,'aberta');assert.equal(inferir({mensagem:'Tenho energia.',papelMensagem:'ayla',anterior:reduzida()}).status,'reduzida');});
test('origem ausente/desconhecida não factualiza disponibilidade',()=>{assert.equal(inferir({mensagem:'Não tenho energia.',papelMensagem:undefined}).status,'aberta');assert.equal(inferir({mensagem:'Tenho energia.',papelMensagem:'desconhecido',anterior:reduzida()}).status,'reduzida');});
test('sinal de vínculo não é reabertura nem tentativa concluída',()=>{const e=inferir({mensagem:'Ela pegou minha mão e ficamos pertinho.',anterior:reduzida()});assert.equal(e.status,'reduzida');assert.ok(!Object.keys(e).some(k=>/tentativa|resultado|conquista/.test(k)));});
test('querer tentar reabre capacidade sem registrar tentativa ou resultado',()=>{const e=inferir({mensagem:'Agora quero tentar.',anterior:reduzida()});assert.equal(e.status,'aberta');assert.ok(!Object.keys(e).some(k=>/tentativa|resultado|conquista/.test(k)));});
test('perco a paciência só representa capacidade e não classifica suicídio/risco',()=>{const e=inferir({mensagem:'Perco a paciência.'});assert.equal(e.status,'reduzida');assert.deepEqual(Object.keys(e).sort(),['fraseOrigem','mudancaNesteTurno','origem','status']);assert.doesNotMatch(bloco(e),/suic[ií]dio|CVV|192|188/);});
test('padrão aberto não afirma energia que não foi relatada',()=>{const e=inferir({mensagem:'Bom dia.'});assert.deepEqual(e,{status:'aberta',fraseOrigem:null,origem:null,mudancaNesteTurno:null});assert.equal(bloco(e),'');});
test('metadata anterior é preservada sem mutação e mudança não se repete',()=>{const e=Object.freeze(reduzida());const n=inferir({mensagem:'Obrigada.',anterior:e});assert.equal(n.status,'reduzida');assert.notEqual(n,e);assert.equal(n.mudancaNesteTurno,null);assert.equal(e.mudancaNesteTurno,'reduziu');});
test('metadata de origem Ayla não vale como redução familiar',()=>{const e=inferir({mensagem:'Bom dia.',anterior:{status:'reduzida',fraseOrigem:'Você não tem energia.',origem:'ayla',mudancaNesteTurno:null}});assert.equal(e.status,'aberta');assert.equal(e.origem,null);});
test('bloco reduzido curto orienta sem receitar fala/atividade e sem inferir tentativa',()=>{const t=bloco(reduzida());assert.ok(t.length<750);assert.match(t,/reduzida/);assert.match(t,/reabr/i);assert.match(t,/tentativa|experimentad/);assert.doesNotMatch(t,/diga exatamente|repita esta frase|fa[cç]a uma brincadeira/i);});
test('negação final mantém restrição quando há sinais incompatíveis',()=>{const e=inferir({mensagem:'Agora quero tentar, mas ainda parece difícil.',anterior:reduzida()});assert.equal(e.status,'reduzida');});
test('reabertura final explícita vence restrição anterior no mesmo turno',()=>{const e=inferir({mensagem:'Ainda parece difícil, mas agora quero tentar.',anterior:reduzida()});assert.equal(e.status,'aberta');});
