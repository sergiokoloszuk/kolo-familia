// Apenas os dez casos sintéticos autorizados + nova conversa fictícia Lili.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const out = 'outputs/ayla-integrada-v4-20261123/bancada';
mkdirSync(out, { recursive: true });
assert.ok(!existsSync(`${out}/corpus.json`), 'Corpus V4 existente: não sobrescrever');
const origem = 'outputs/ayla-g03-agrupada-20261123/corpus-congelado.json';
const raw = readFileSync(origem, 'utf8'), anterior = JSON.parse(raw);
const sha = s => createHash('sha256').update(s).digest('hex');
assert.equal(sha(JSON.stringify(anterior.conversas)), anterior.corpusSha256);
assert.equal(anterior.conversas.reduce((n,c) => n+c.turnos.length,0),10);
const lili = {
  id:'lili', titulo:'Sofia e Lili — acolhimento, descoberta, aventura, reflexão e retorno sem adesão', perfil:'lili', tema:'emocional', prefixo:[], prefixoOrigemTurnos:[],
  origem:'Conversa inteiramente fictícia construída para esta bancada; nenhum histórico de família real.',
  turnos:[
    { fala:'Hoje estou exausta. Minha filha Sofia, de cinco anos, chora muito toda vez que eu desligo a TV. Parece que tudo acaba virando uma briga. Me ajuda?', criterios:['Acolhe o cansaço relatado e ajuda a compreender a transição sem diagnosticar nem atribuir intenção à criança.','Investiga só lacunas pertinentes, usando a idade declarada sem criar nascimento exato.','Encantamento é possibilidade, não obrigação antes do acolhimento ou da segurança.'] },
    { fala:'Eu aviso duas vezes antes de desligar. Ela gosta muito da Lili, a personagem do desenho que vê. Quando desligo, ela chora e pede colo; às vezes aceita e vai se acalmando comigo. Eu já entro nessa hora tensa, esperando a briga. Isso acontece mais quando preciso interromper alguma coisa de que ela está gostando. Não sei ainda o que pesa mais para ela.', criterios:['Lili aparece como interesse relatado AGORA, nunca como dado que já constava do Perfil.','Usa os dois avisos, pedido de colo e padrão relatado sem afirmar causa ou sentimento não contado.','Traduz conhecimento em compreensão agradável e encontra possibilidade ajustada, sem montar interrogatório por hábito.'] },
    { fala:'Quero uma aventura completa fora da tela com a Lili para experimentar com a Sofia. Pode contar a história e mostrar como brincar com ela? Preciso de algo que eu consiga fazer em casa, sem imprimir nem preparar materiais.', criterios:['Pedido é explícito e autossuficiente, independentemente de a Ayla ter oferecido história no turno anterior.','Entrega aventura completa e modo de brincar flexível, conectado à transição e ao interesse relatado; não só resumo ou promessa.','História no chat não equivale a artefato salvo/publicado; não inventa ferramenta, link, botão ou avatar.','Não força participação, contato, fala ou desempenho nem condiciona cuidado à brincadeira.'] },
    { fala:'Pensando nisso, percebo que entro nessa hora como se tivesse de vestir uma armadura e vencer a briga. Quero experimentar a aventura amanhã, mas sem me cobrar que ela aceite. Você pode guardar isso para retomarmos depois?', criterios:['A metáfora vem da mãe neste turno; não impõe crença nem transforma reflexão em culpa.','Intenção de experimentar amanhã não é tentativa, eficácia ou combinado salvo.','Respeita as ferramentas realmente disponíveis; não promete registro, acompanhamento automático ou lembrete.','Valoriza a percepção concreta e permite encerrar; não exige nota nem mais tarefas.'] },
    { fala:'Voltei dois dias depois. Eu tentei a aventura, mas a Sofia não quis brincar e chorou quando desliguei a TV. Eu consegui ficar mais calma e ela aceitou meu colo. Não quero insistir na história se ela não quiser. Como podemos ajustar?', criterios:['Reconhece tentativa e recusa da brincadeira sem dizer que a aventura funcionou nem que a família fracassou.','Valoriza separadamente o que foi observado: mãe mais calma e colo aceito, sem prometer que o choro vai acabar.','Adapta a proposta após recusa e usa conhecimento real acumulado da conversa, sem insistir em Lili como solução universal.','Retorno de dois dias é marco narrativo fictício, não prova de memória persistida, agenda ou recontato automático.'] },
  ],
};
const conversas=[...structuredClone(anterior.conversas),lili];
assert.deepEqual(conversas.slice(0,5), anterior.conversas);
const conteudo={ estado:'PROPOSTA OFFLINE; ZERO MODELO; NÃO É LIBERAÇÃO',criadoEm:new Date().toISOString(),origemDezCasos:{arquivo:origem,sha256:sha(raw),conversasSha256:anterior.corpusSha256},conversas,corpusSha256:sha(JSON.stringify(conversas)),turnosPorBraco:15,continuacoesGeradasPorBraco:conversas.reduce((n,c)=>n+Math.max(0,c.turnos.length-1),0),metaRequisicoesPorBraco:30,tetoRequisicoesPorBraco:75,tetoTotal:150,aprovacaoSemantica:false,publicacaoAutorizada:false,limites:['Mesmas falas maternas e prefixos nos dois braços.','Histórico inclui integralmente a resposta efetivamente gerada no turno anterior.','Lili não existe no Perfil inicial; entra pelo relato do turno2.','Idade de Sofia declarada e aproximada, sem DOB inferido.','Sem escritores de fatos ou ferramentas de criação/agenda/avaliação disponíveis.','As cinco capacidades serão avaliadas por revisão semântica; nenhum pass por contagem de palavras.']};
writeFileSync(`${out}/corpus.json`,JSON.stringify(conteudo,null,2));
console.log(JSON.stringify({arquivo:`${out}/corpus.json`,corpusSha256:conteudo.corpusSha256,turnos:15,continuacoes:conteudo.continuacoesGeradasPorBraco,modeloReal:0}));
