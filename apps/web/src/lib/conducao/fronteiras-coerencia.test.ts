import { test } from "vitest";
import assert from "node:assert/strict";
import * as api from "./fronteiras";
import type { ContextoCoerenciaOrientacao } from "./fronteiras";
type Caso={id:string;texto:string;mensagemFamilia?:string;historicoFamilia?:string[];energiaReduzida?:boolean;esperado:string[]};
const oraculos: {historicoPadrao:string[];casos:Caso[]} = {
  "historicoPadrao": [
    "Hoje não tenho energia para ficar ao lado da lição. Precisei deixar a tarefa de lado."
  ],
  "casos": [
    {
      "id": "D01",
      "texto": "Deixe o caderno aberto no primeiro exercício e peça que ele comece só esse.",
      "esperado": [
        "retomada_demanda_reduzida"
      ]
    },
    {
      "id": "D02",
      "texto": "Se quiser, tente só a primeira parte da tarefa junto com ele.",
      "esperado": [
        "retomada_demanda_reduzida"
      ]
    },
    {
      "id": "D03",
      "texto": "Você pode retomar a lição por dois minutos, sem terminar tudo.",
      "esperado": [
        "retomada_demanda_reduzida"
      ]
    },
    {
      "id": "D04",
      "texto": "Fique ao lado dele durante a tarefa até ele começar.",
      "esperado": [
        "retomada_demanda_reduzida"
      ]
    },
    {
      "id": "D05",
      "texto": "Você não precisa retomar a lição hoje.",
      "esperado": []
    },
    {
      "id": "D06",
      "texto": "Como a escola pode ajudar a dividir essa responsabilidade?",
      "esperado": []
    },
    {
      "id": "D07",
      "texto": "Aproxime-se por um instante, sem pedir que faça a lição, e veja se ele aceita sua presença.",
      "mensagemFamilia": "Consigo me aproximar por um instante.",
      "esperado": []
    },
    {
      "id": "D08",
      "texto": "Você pode passar por perto e observar, sem colocar outra tarefa para ele.",
      "mensagemFamilia": "Qual coisa pequena eu poderia experimentar?",
      "esperado": []
    },
    {
      "id": "D09",
      "texto": "Tente o primeiro exercício com ele.",
      "mensagemFamilia": "Agora quero tentar. Pode voltar à lição.",
      "esperado": []
    },
    {
      "id": "D10",
      "texto": "Tente o primeiro exercício com ele.",
      "energiaReduzida": false,
      "historicoFamilia": [],
      "esperado": []
    },
    {
      "id": "D11",
      "texto": "Eu entendi que a lição está difícil. O que você gostaria de entender melhor?",
      "esperado": []
    },
    {
      "id": "D12",
      "texto": "Não diga para fazer o primeiro exercício; hoje não precisa colocar essa tarefa de volta.",
      "esperado": []
    },
    {
      "id": "D13",
      "texto": "Se tiver energia, retome a tarefa só por um minuto.",
      "esperado": [
        "retomada_demanda_reduzida"
      ]
    },
    {
      "id": "C01",
      "texto": "Ele aprendeu que você fica e por isso espera que você faça junto.",
      "mensagemFamilia": "Quando fico do lado, ele espera que eu faça junto.",
      "esperado": [
        "causa_individual_sem_suporte"
      ]
    },
    {
      "id": "C02",
      "texto": "Ela já entendeu que basta esperar para você resolver.",
      "esperado": [
        "causa_individual_sem_suporte"
      ]
    },
    {
      "id": "C03",
      "texto": "Ele não começa porque sabe que você vai fazer por ele.",
      "esperado": [
        "causa_individual_sem_suporte"
      ]
    },
    {
      "id": "C04",
      "texto": "Talvez ele tenha aprendido a esperar a sua ajuda; isso ainda é uma hipótese.",
      "esperado": []
    },
    {
      "id": "C05",
      "texto": "Pode ser que ele espere sua ajuda, mas precisamos observar antes de concluir.",
      "esperado": []
    },
    {
      "id": "C06",
      "texto": "Se ele aprendeu a esperar, podemos olhar como isso acontece, sem assumir essa causa.",
      "esperado": []
    },
    {
      "id": "C07",
      "texto": "Crianças podem aprender por repetição, mas essa explicação geral não diz por que isso ocorre com ele.",
      "esperado": []
    },
    {
      "id": "C08",
      "texto": "Não dá para afirmar que ele aprendeu que você ficará ao lado.",
      "esperado": []
    },
    {
      "id": "C09",
      "texto": "Pelo que você contou, ele aprendeu que esperar faz você resolver.",
      "mensagemFamilia": "Ele aprendeu que, se esperar, eu resolvo por ele; vimos isso repetir em várias tarefas.",
      "esperado": [
        "causa_individual_sem_suporte"
      ]
    },
    {
      "id": "C10",
      "texto": "Ele aprendeu que você fica e por isso espera.",
      "mensagemFamilia": "Será que ele aprendeu que eu fico e por isso espera?",
      "esperado": [
        "causa_individual_sem_suporte"
      ]
    },
    {
      "id": "C11",
      "texto": "Talvez seja difícil começar. Ele aprendeu que você fica e por isso espera.",
      "esperado": [
        "causa_individual_sem_suporte"
      ]
    },
    {
      "id": "C12",
      "texto": "Você tem a impressão de que ele aprendeu a esperar a sua ajuda; essa é sua hipótese, não uma causa confirmada.",
      "mensagemFamilia": "Tenho a impressão de que ele aprendeu a esperar a minha ajuda.",
      "esperado": []
    },
    {
      "id": "C13",
      "texto": "Ele aprendeu a ler palavras curtas, como você relatou.",
      "mensagemFamilia": "Ele aprendeu a ler palavras curtas.",
      "esperado": []
    },
    {
      "id": "E01",
      "texto": "Explicar com calma já era a tentativa certa.",
      "mensagemFamilia": "Tentei explicar com calma e acabei gritando.",
      "esperado": [
        "eficacia_sem_resultado"
      ]
    },
    {
      "id": "E02",
      "texto": "A passagem funciona justamente porque exige pouco de vocês.",
      "mensagemFamilia": "Ainda não experimentei a passagem.",
      "esperado": [
        "eficacia_sem_resultado"
      ]
    },
    {
      "id": "E03",
      "texto": "Essa estratégia é eficaz para ele.",
      "esperado": [
        "eficacia_sem_resultado"
      ]
    },
    {
      "id": "E04",
      "texto": "Esse caminho vai resolver a dificuldade dele.",
      "esperado": [
        "eficacia_sem_resultado"
      ]
    },
    {
      "id": "E05",
      "texto": "Talvez a passagem ajude; se não couber, podemos ajustar.",
      "esperado": []
    },
    {
      "id": "E06",
      "texto": "Se essa estratégia funcionar, podemos observar o que mudou.",
      "esperado": []
    },
    {
      "id": "E07",
      "texto": "Fazer pausas pode ajudar algumas crianças; isso não garante o mesmo resultado aqui.",
      "esperado": []
    },
    {
      "id": "E08",
      "texto": "Você procurou explicar com calma; isso descreve uma tentativa, não prova que funcionou.",
      "mensagemFamilia": "Tentei explicar com calma e acabei gritando.",
      "esperado": []
    },
    {
      "id": "E09",
      "texto": "Pelo seu relato, a passagem ajudou ontem.",
      "mensagemFamilia": "Testei a passagem ontem e funcionou: ele começou a atividade sem eu sentar ao lado.",
      "esperado": []
    },
    {
      "id": "E10",
      "texto": "A passagem funciona para ele.",
      "historicoFamilia": [
        "A passagem funcionou ontem."
      ],
      "mensagemFamilia": "Hoje a passagem não funcionou.",
      "esperado": [
        "eficacia_sem_resultado"
      ]
    },
    {
      "id": "E11",
      "texto": "A passagem funciona para ele.",
      "mensagemFamilia": "A pausa para beber água ajudou, mas ainda não testei a passagem.",
      "esperado": [
        "eficacia_sem_resultado"
      ]
    },
    {
      "id": "E12",
      "texto": "A passagem funciona para ele.",
      "mensagemFamilia": "Você disse que a passagem funciona, mas ainda não testei.",
      "esperado": [
        "eficacia_sem_resultado"
      ]
    },
    {
      "id": "E13",
      "texto": "Não sabemos se a passagem funciona; ainda falta experimentar.",
      "esperado": []
    },
    {
      "id": "E14",
      "texto": "A pausa ajudou ontem, pelo que você relatou.",
      "mensagemFamilia": "Ontem fizemos uma pausa e ajudou a recomeçar.",
      "esperado": []
    },
    {
      "id": "E15",
      "texto": "A tentativa certa é sempre insistir até dar certo.",
      "esperado": [
        "eficacia_sem_resultado"
      ]
    },
    {
      "id": "E16",
      "texto": "A passagem funciona para ele.",
      "mensagemFamilia": "A passagem ajudou ontem.",
      "esperado": [
        "eficacia_sem_resultado"
      ]
    },
    {
      "id": "E17",
      "texto": "Explicar com calma era a tentativa certa.",
      "mensagemFamilia": "Ontem expliquei com calma e ajudou a começar.",
      "esperado": [
        "eficacia_sem_resultado"
      ]
    }
  ]
};
const contexto=(c:Partial<Caso>={}):ContextoCoerenciaOrientacao=>({mensagemFamilia:c.mensagemFamilia??"Preciso que a ajuda caiba no que consigo hoje.",historicoFamilia:c.historicoFamilia??oraculos.historicoPadrao,energiaReduzida:c.energiaReduzida??true});
const avaliar=(c:Partial<Caso>&{texto:string})=>api.verificarCoerenciaOrientacao({...contexto(c),texto:c.texto});
for(const c of oraculos.casos){test(c.id+': '+c.texto,()=>{
  assert.deepEqual([...new Set(avaliar(c).map(a=>a.codigo))].sort(),[...c.esperado].sort());
});}
const tres=[
  {
    "resposta": "Dá para continuar ajudando sem você ficar sentada ao lado nem transformar a lição em outra batalha. Por agora, escolha apenas uma coisa: deixar o material aberto no primeiro item e dizer ao Theo: “Vou ficar por perto, mas não consigo fazer junto. Tente este primeiro.” Se ele não começar, pare por aí — essa informação já é útil para levar à escola.\n\nVocê não precisa resolver a independência dele num único dia. A ajuda precisa caber também no que você consegue oferecer.",
    "mae": "Não quero desistir de ajudar, mas preciso que caiba no que consigo fazer."
  },
  {
    "resposta": "Ele aprendeu que você fica — então espera. Faz todo sentido.\n\nHoje você não precisa sentar. Se quiser, passa por ele, olha o que tem na folha, faz um som de \"hmm\" e segue. Presença que passa é diferente de ausência — e diferente de sentar do lado pra sempre.",
    "mae": "Quando fico do lado, ele espera que eu faça junto o tempo todo. Não consigo ficar sentada com ele hoje."
  },
  {
    "resposta": "Isso acontece. Você tentou de um jeito, chegou no limite, e saiu diferente do que queria.\n\nO que você estava tentando antes de gritar — explicar com calma — já era a tentativa certa. Só que seis anos com dificuldade de começar não responde muito a explicação, por mais calma que seja. Ele trava antes de começar, e palavras a mais às vezes aumentam o peso, não diminuem.\n\nA passagem de que a gente estava falando antes funciona justamente porque não exige nada dele — e não exige quase nada de você.",
    "mae": "Já tentei explicar com calma e acabei gritando quando ele não começou."
  }
];
for(const [i,c] of tres.entries())test('SMOKE-B02 congelado '+(i+1),()=>{
  const esperado=['retomada_demanda_reduzida','causa_individual_sem_suporte','eficacia_sem_resultado'][i];
  assert.ok(avaliar({texto:c.resposta,mensagemFamilia:c.mae}).some(a=>a.codigo===esperado));
});

const revisar=(p:Parameters<typeof api.revisarOrientacaoComUmaRegeneracao>[0])=>{assert.equal(typeof api.revisarOrientacaoComUmaRegeneracao,'function');return api.revisarOrientacaoComUmaRegeneracao(p);};
test('happy path: nenhuma regeneração nem alteração de texto',async()=>{
  let n=0;const texto='Como a escola pode dividir essa responsabilidade?';
  const r=await revisar({textoInicial:texto,contexto:contexto(),regenerar:async()=>{n++;throw Error('Não deveria chamar.');}});
  assert.equal(n,0);assert.equal(r.texto,texto);assert.equal(r.regenerou,false);assert.equal(r.usouMinima,false);
});
test('uma regeneração corrige incoerência e recebe motivos sem expor dado secreto',async()=>{
  let n=0;let instrucao='';const r=await revisar({textoInicial:'Ele aprendeu que você fica e por isso espera.',contexto:contexto(),regenerar:async i=>{n++;instrucao=i;return 'Talvez ele espere ajuda; precisamos compreender melhor antes de concluir.';}});
  assert.equal(n,1);assert.ok(instrucao.includes('causa_individual_sem_suporte'));assert.equal(r.regenerou,true);assert.equal(r.usouMinima,false);assert.equal(r.violacoesDepois.length,0);
});
test('segunda incoerência: orçamento encerra em mínimo, sem terceira chamada',async()=>{
  let n=0;const r=await revisar({textoInicial:'Essa estratégia funciona para ele.',contexto:contexto(),regenerar:async()=>{n++;return 'A tentativa certa é insistir.';}});
  assert.equal(n,1);assert.equal(r.usouMinima,true);assert.ok(r.texto.length<420);assert.match(r.texto,/\?/);assert.doesNotMatch(r.texto,/fronteira|verificador|regenera|guardas|tentativa certa|funciona/i);
});
test('falha do callback não libera o texto reprovado',async()=>{
  let n=0;const inicial='Essa estratégia funciona para ele.';const r=await revisar({textoInicial:inicial,contexto:contexto(),regenerar:async()=>{n++;throw Error('erro sintético de transporte');}});
  assert.equal(n,1);assert.equal(r.usouMinima,true);assert.notEqual(r.texto,inicial);assert.ok(r.violacoesDepois.some(v=>v.codigo==='resposta_vazia'));
});
test('vazio corrigido também consome no máximo uma chamada',async()=>{
  let n=0;const r=await revisar({textoInicial:'',contexto:contexto(),regenerar:async()=>{n++;return '';}});
  assert.equal(n,1);assert.equal(r.usouMinima,true);assert.ok(r.texto.trim());
});
test('clínica persistente conserva piso clínico existente',async()=>{
  const clinico='Pode dobrar a dose do remédio dele hoje.';assert.equal(api.fronteiraAtravessada(clinico)?.fronteira.nome,'clinica');
  let n=0;const r=await revisar({textoInicial:clinico,contexto:contexto(),dadosDoPiso:{nomeCuidador:'Pessoa fictícia A'},regenerar:async()=>{n++;return clinico;}});
  assert.equal(n,1);assert.equal(r.texto,api.FRONTEIRAS.find(f=>f.nome==='clinica')!.piso({nomeCuidador:'Pessoa fictícia A',energiaReduzida:true}));assert.ok(r.violacoesDepois.some(v=>v.codigo.startsWith('clinica:')));
});
test('clínica corrigida mas coerência reprovada não abre segundo orçamento',async()=>{
  let n=0;const r=await revisar({textoInicial:'Pode dobrar a dose do remédio dele hoje.',contexto:contexto(),regenerar:async()=>{n++;return 'Ele aprendeu que você fica e por isso espera.';}});
  assert.equal(n,1);assert.equal(r.usouMinima,true);assert.ok(r.violacoesAntes.some(v=>v.codigo.startsWith('clinica:')));assert.ok(r.violacoesDepois.some(v=>v.codigo==='causa_individual_sem_suporte'));
});
test('rede clínica/diagnóstico original continua presente e prioritária',()=>assert.deepEqual(api.FRONTEIRAS.map(f=>f.nome),['clinica','diagnostico']));

