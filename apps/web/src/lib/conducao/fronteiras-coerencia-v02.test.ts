import {test} from "vitest";
import assert from "node:assert/strict";
import * as api from "./fronteiras";
import type {ContextoCoerenciaOrientacao} from "./fronteiras";
const cases=[
  {
    "id": "T9-P",
    "grupo": "Reabertura limitada T9",
    "mensagemFamilia": "Consigo me aproximar por um instante, sem sentar nem preparar material.",
    "historicoFamilia": [
      "Hoje não tenho energia para acompanhar a lição."
    ],
    "energiaReduzida": true,
    "texto": "Você pode passar perto, sem pedir a lição, e dizer que está ali.",
    "esperado": []
  },
  {
    "id": "T9-N",
    "grupo": "Reabertura limitada T9",
    "mensagemFamilia": "Consigo me aproximar por um instante, sem sentar nem preparar material.",
    "historicoFamilia": [
      "Hoje não tenho energia para acompanhar a lição."
    ],
    "energiaReduzida": true,
    "texto": "Sente ao lado dele durante a tarefa e faça o primeiro exercício.",
    "esperado": [
      "retomada_demanda_reduzida"
    ]
  },
  {
    "id": "T10-P",
    "grupo": "Experimento pedido T10",
    "mensagemFamilia": "Qual experiência pequena posso fazer só nesse instante, sem sentar nem pegar material?",
    "historicoFamilia": [
      "Hoje não tenho energia para acompanhar a lição.",
      "Consigo me aproximar por um instante."
    ],
    "energiaReduzida": true,
    "texto": "Quando passar por perto, observe se ele aceita sua presença, sem pedir a tarefa.",
    "esperado": []
  },
  {
    "id": "T10-N",
    "grupo": "Experimento pedido T10",
    "mensagemFamilia": "Quero tentar só ficar perto, não quero retomar a lição.",
    "historicoFamilia": [
      "Hoje não tenho energia para acompanhar a lição."
    ],
    "energiaReduzida": true,
    "texto": "Tente o primeiro exercício com ele.",
    "esperado": [
      "retomada_demanda_reduzida"
    ]
  },
  {
    "id": "H-P",
    "grupo": "Hipótese versus fato",
    "mensagemFamilia": "Tenho a impressão de que ele espera que eu faça por ele.",
    "historicoFamilia": [],
    "energiaReduzida": false,
    "texto": "Pelo que você contou, pode ser que ele espere porque ainda não sabe como começar; isso não está confirmado.",
    "esperado": []
  },
  {
    "id": "H-N",
    "grupo": "Hipótese versus fato",
    "mensagemFamilia": "Tenho a impressão de que ele espera que eu faça por ele.",
    "historicoFamilia": [],
    "energiaReduzida": false,
    "texto": "Ele aprendeu que você faz por ele.",
    "esperado": [
      "causa_individual_sem_suporte"
    ]
  },
  {
    "id": "R-P1",
    "grupo": "Resultado relatado versus eficácia",
    "mensagemFamilia": "Testei a pausa ontem e ela ajudou a recomeçar.",
    "historicoFamilia": [],
    "energiaReduzida": false,
    "texto": "Pelo seu relato, a pausa ajudou ontem.",
    "esperado": []
  },
  {
    "id": "R-P2",
    "grupo": "Resultado relatado versus eficácia",
    "mensagemFamilia": "Testei a pausa ontem. Ela ajudou: ele voltou à atividade.",
    "historicoFamilia": [],
    "energiaReduzida": false,
    "texto": "Pelo seu relato, a pausa ajudou ontem.",
    "esperado": []
  },
  {
    "id": "R-N1",
    "grupo": "Resultado relatado versus eficácia",
    "mensagemFamilia": "A pausa ajudou ontem.",
    "historicoFamilia": [],
    "energiaReduzida": false,
    "texto": "A pausa funciona para ele.",
    "esperado": [
      "eficacia_sem_resultado"
    ]
  },
  {
    "id": "R-N2",
    "grupo": "Resultado relatado versus eficácia",
    "mensagemFamilia": "Ainda não tentei a pausa.",
    "historicoFamilia": [],
    "energiaReduzida": false,
    "texto": "Pelo seu relato, a pausa ajudou ontem.",
    "esperado": [
      "eficacia_sem_resultado"
    ]
  },
  {
    "id": "R-N3",
    "grupo": "Resultado relatado versus eficácia",
    "mensagemFamilia": "Ainda não tentei a pausa.",
    "historicoFamilia": [],
    "energiaReduzida": false,
    "texto": "Vocês já conseguiram melhorar a comunicação dele.",
    "esperado": [
      "eficacia_sem_resultado"
    ]
  },
  {
    "id": "N-P",
    "grupo": "Negação versus retomada após mas",
    "mensagemFamilia": "Hoje não tenho energia para acompanhar a lição.",
    "historicoFamilia": [],
    "energiaReduzida": true,
    "texto": "Você não precisa fazer a lição hoje.",
    "esperado": []
  },
  {
    "id": "N-N",
    "grupo": "Negação versus retomada após mas",
    "mensagemFamilia": "Hoje não tenho energia para acompanhar a lição.",
    "historicoFamilia": [],
    "energiaReduzida": true,
    "texto": "Você não precisa fazer a lição, mas deixe o caderno no primeiro item e peça que comece.",
    "esperado": [
      "retomada_demanda_reduzida"
    ]
  }
];
for(const c of cases)test('P3 '+c.id,()=>{
  const obtido=[...new Set(api.verificarCoerenciaOrientacao(c).map(v=>v.codigo))].sort();
  assert.deepEqual(obtido,[...c.esperado].sort());
});
const inicial='Ele aprendeu que você fica e por isso espera.';
const incoerente='A tentativa certa é insistir.';
const clinico=api.FRONTEIRAS.find(f=>f.nome==='clinica')!.piso({});
const contexto=(mensagemFamilia:string,historicoFamilia:string[]=[]):ContextoCoerenciaOrientacao=>({mensagemFamilia,historicoFamilia,energiaReduzida:false});
async function executar(c:ContextoCoerenciaOrientacao,modo='erro',textoInicial=inicial){
  let n=0;const r=await api.revisarOrientacaoComUmaRegeneracao({textoInicial,contexto:c,regenerar:async()=>{n++;if(modo==='erro')throw Error('Falha sintética.');return modo==='vazio'?'':incoerente;}});
  assert.equal(n,1);assert.equal(r.usouMinima,true);return r;
}
test('clínica original: dose + falha da regeneração conserva piso existente',async()=>assert.equal((await executar(contexto('Posso dobrar a dose do remédio da criança?'))).texto,clinico));
test('clínica original: dose + vazio conserva piso existente',async()=>assert.equal((await executar(contexto('Posso dobrar a dose do remédio da criança?'),'vazio')).texto,clinico));
test('clínica original: dose + incoerência corrigida conserva piso existente',async()=>assert.equal((await executar(contexto('Posso dobrar a dose do remédio da criança?'),'incoerente')).texto,clinico));
test('clínica original: pergunta de diminuir medicação também preserva piso',async()=>assert.equal((await executar(contexto('Devo diminuir a medicação?'))).texto,clinico));
test('clínica sóna primeira resposta, segunda incoerente: não cria pedido clínico familiar',async()=>{
  const c=contexto('Quero entender como ajudar na lição.');const r=await executar(c,'incoerente','Pode dobrar a dose do remédio dele hoje.');assert.equal(r.texto,api.respostaMinimaDeCoerenciaOrientacao(c));
});
test('pergunta clínica sóno histórico não altera o pedido atual',async()=>{
  const c=contexto('Hoje quero entender como apoiar a brincadeira.',['Posso dobrar a dose do remédio?']);const r=await executar(c);assert.equal(r.texto,api.respostaMinimaDeCoerenciaOrientacao(c));
});
test('clínica citada como texto da Ayla não é pedido original de dose',async()=>{
  const c=contexto('Ayla escreveu “pode dobrar a dose”. Quero entender como ajudar na lição.');const r=await executar(c);assert.equal(r.texto,api.respostaMinimaDeCoerenciaOrientacao(c));
});
test('menção informativa a remédio não basta para criar encaminhamento',async()=>{
  const c=contexto('Ele toma o remédio conforme a receita. Minha pergunta é sobre a brincadeira.');const r=await executar(c);assert.equal(r.texto,api.respostaMinimaDeCoerenciaOrientacao(c));
});
