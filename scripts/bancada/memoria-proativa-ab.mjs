/** Bancada sintética, sem WhatsApp ou escrita: prompt anterior × retomada recente. */
import { readFileSync } from 'node:fs';
const fonte=readFileSync('apps/web/src/lib/ayla/mensagemEspontanea.ts','utf8');
const system=fonte.split('const SYSTEM_PROMPT = `')[1]?.split('`;')[0];
if(!system) throw Error('SYSTEM_PROMPT não encontrado');
const anterior='Retome brevemente o que a família contou e pergunte como ficou ou como está se preparando. Se houver data futura no relato, não fale como se o evento já tivesse acontecido. Não mude para outro assunto do Perfil e não encaixe automaticamente um interesse antigo. Não pressuponha resultado, necessidade de ajuda ou sentimento. Uma mensagem curta, humana, uma pergunta; áudio é opção. Não ofereça Plano nem catálogo de recursos.';
const atual='Retome o fio sem recitar o relato nem começar por "você contou". Se o relato trouxer uma dificuldade concreta, ofereça UMA ajuda pequena e reversível ligada ao que aconteceu, com algo simples para observar; não se limite a "como está agora?". Se houver data futura, pergunte pela preparação sem falar como se o evento já tivesse acontecido. Se o relato for apenas uma correção de fato antigo ou evento encerrado, reconheça a atualização sem citar novamente o destino nem investigar o episódio; não trate o passado como agenda atual. Se a família relatou exaustão ou sofrimento, acolha sem pedir prestação de contas nem tratar como tarefa. Não mude para outro assunto do Perfil e não encaixe automaticamente um interesse antigo. Não pressuponha resultado, necessidade de ajuda ou sentimento. No máximo uma pergunta decisiva. Mencione áudio só se realmente reduzir esforço, não como fecho automático. Não ofereça Plano nem catálogo de recursos.';
const casos=[
  ['evento_futuro','Sérgio','André, adulto','O André vai apresentar uma palestra piloto no dia 7/10.'],
  ['mercado','Karina','Manu, 6 anos','Ontem no mercado a Manu correu quando aumentou o barulho.'],
  ['passado_corrigido','Karina','Manu, 6 anos','A viagem para Fortaleza já passou. Agora estamos em casa.'],
  ['desabafo','Paula','Lia, 8 anos','Estou exausta e não aguento mais esses dias difíceis.'],
];
const model=process.env.OPENAI_MODEL_PRINCIPAL||'gpt-5.6-luna';
for(const [id,cuidador,pessoa,relato] of casos){
  for(const [ramo,tarefa] of [['A',anterior],['B',atual]]){
    const user=`INTENÇÃO: retomar_recente\n\nCONTEXTO:\n- Quem recebe: ${cuidador}\n- Em foco: ${pessoa}\n- Relato recente da família: "${relato}"\n\nTAREFA:\n${tarefa}`;
    const t=Date.now();
    const res=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${process.env.OPENAI_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model,max_completion_tokens:600,reasoning_effort:'low',messages:[{role:'system',content:system},{role:'user',content:user}]}),signal:AbortSignal.timeout(60000)});
    const data=await res.json();
    if(!res.ok) throw Error(`${id}/${ramo}: HTTP ${res.status} ${data.error?.message??''}`);
    console.log(JSON.stringify({id,ramo,ms:Date.now()-t,text:data.choices?.[0]?.message?.content??'',tokens_in:data.usage?.prompt_tokens??null,tokens_out:data.usage?.completion_tokens??null}));
  }
}
