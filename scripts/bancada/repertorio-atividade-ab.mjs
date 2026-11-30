/** A/B somente leitura: mesmo Perfil sintético e decisão, com/sem BP candidata de brincar. Nada é publicado. */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { registerHooks } from 'node:module';
import { createClient } from '@supabase/supabase-js';

const web=resolve(process.cwd(),'apps/web');
registerHooks({resolve(specifier,context,nextResolve){
  if(specifier.startsWith('@/')) return nextResolve(pathToFileURL(resolve(web,'src',`${specifier.slice(2)}.ts`)).href,context);
  if(['next/headers','next/cache','server-only'].includes(specifier)) return {url:"data:text/javascript,export const cookies=()=>{throw Error('sem request')};export const headers=cookies;export const revalidatePath=()=>{};export const revalidateTag=()=>{};",shortCircuit:true};
  if(specifier.startsWith('.')&&!/\.[a-z]+$/i.test(specifier)&&context.parentURL?.includes('/apps/web/src/')) return nextResolve(`${specifier}.ts`,context);
  return nextResolve(specifier,context);
}});

const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
if(!url||!key) throw Error('variáveis do Supabase ausentes');
const origin=new URL(url).origin;
const realFetch=globalThis.fetch;
let ramoAtual='A';
const bpBrincar={
  id:'5a72b950-4210-4a31-8c32-aecb00e724e2',
  titulo:'Brincar junto: partir da ação da criança e acrescentar uma troca',
  versao_curta:'Escolha uma mecânica de brincar ainda não usada nesta conversa e adapte-a à idade, comunicação, interesses e sensibilidades da criança.',
  versao_conversa:'Se a família já recebeu ou tentou uma brincadeira, NÃO a reembale com outro nome: ofereça uma mecânica diferente. Use o interesse da criança para desenhar as ações, não só para decorar o título. Entregue uma única brincadeira executável: material, começo, turno do adulto, turno da criança, frase útil, o que observar e como facilitar. Sem exigir fala ou olhar.',
  quando_usar:'Pedido de brincadeira ou atividade compartilhada sem objetivo mais específico; não usar como receita de treino para toda criança.',
  passos_praticos:['Leia o histórico: uma atividade já sugerida ou testada não é novidade.','Escolha um mecanismo diferente entre busca de pistas, construção por turnos, faz-de-conta com papéis, imitação de ação ou desafio de classificação; adapte só uma pequena regra ao objetivo de hoje.','A troca pode ser gesto, movimento ou palavra; observe participação e ajuste a dificuldade.'],
  erros_comuns:['forçar contato visual ou fala','trocar toda a brincadeira da criança pelo plano do adulto','chamar apenas o interesse pelo nome sem mudar a mecânica'],
  atividades_praticas:['Busca de pistas: esconda 2 a 3 objetos de interesse, dê uma pista por vez e troquem quem esconde e quem encontra.','Construção por turnos: cada pessoa acrescenta uma peça e imita a ação da outra antes de variar.','Classificação divertida: separar objetos por uma regra visível, depois a criança muda a regra e o adulto acompanha.'],
  crencas_adulto:null,
  skills_relacionadas:['brincar'],tags:['brincadeira','atividade_compartilhada'],peso_relevancia:0.5,
  faixa_etaria_min:1,faixa_etaria_max:18,status:'ativo',
};
const idsDaQuery=(u)=>new Set(((u.searchParams.get('id')??'').match(/^in\.\((.*)\)$/)?.[1]??'').split(',').map(x=>x.replace(/^"|"$/g,'')).filter(Boolean));
globalThis.fetch=async(input,init={})=>{
  const u=new URL(typeof input==='string'?input:input instanceof URL?input.href:input.url);
  const method=(init.method??input?.method??'GET').toUpperCase();
  const banco=u.origin===origin;
  const modelo=u.origin==='https://api.openai.com'&&u.pathname==='/v1/chat/completions'&&method==='POST';
  if(!(banco&&method==='GET')&&!modelo) throw Error(`I/O proibido na bancada: ${method} ${u.origin}${u.pathname}`);
  const resposta=await realFetch(input,{...init,signal:init.signal??AbortSignal.timeout(60000)});
  if(!resposta.ok) throw Error(`HTTP ${resposta.status}: ${method} ${u.pathname}`);
  if(!(banco&&ramoAtual==='B'&&u.pathname==='/rest/v1/boas_praticas')) return resposta;
  const bruto=await resposta.json();
  if(!Array.isArray(bruto)) return resposta;
  const ranking=(u.searchParams.get('select')??'').includes('peso_relevancia');
  const detalhe=(u.searchParams.get('select')??'').includes('atividades_praticas');
  const incluir=(ranking&&(u.searchParams.get('or')??'').includes('skills_relacionadas.cs.["brincar"]'))||(detalhe&&idsDaQuery(u).has(bpBrincar.id));
  const rows=incluir?[...bruto,bpBrincar]:bruto;
  return new Response(JSON.stringify(rows),{status:resposta.status,statusText:resposta.statusText,headers:resposta.headers});
};
const modulo=(file)=>import(pathToFileURL(resolve(web,'src',file)).href);
const [{montarMundo},{decidirTurno},{responderExperimental},{carregarCatalogoSkills},{recuperarBoasPraticas}]=await Promise.all([
  modulo('lib/ayla/__harness/cenario.ts'),modulo('lib/conducao/decisao-do-turno.ts'),modulo('lib/ayla/experimental.ts'),modulo('lib/ayla/catalogo-skills.ts'),modulo('lib/conhecimento/recuperar.ts')
]);
const supabase=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const catalogo=await carregarCatalogoSkills(supabase);
if(catalogo.estado!=='ok') throw Error('catálogo indisponível');
const casos=[
  {id:'foco',fala:'Já fizemos o restaurante dos dinossauros. Me dê outra brincadeira para melhorar o foco da Manu.'},
  {id:'comunicacao',fala:'Já fizemos o restaurante dos dinossauros. Pode me sugerir outra brincadeira para a comunicação da Manu?'},
  {id:'generico',fala:'Já fizemos o restaurante dos dinossauros. Me sugira outra brincadeira para fazer com a Manu.'},
];
for(const caso of casos){
  const decisao=await decidirTurno({texto:caso.fala,blocoEstado:'<estado>Família sintética. Manu tem 6 anos.</estado>',catalogoSkills:catalogo.skills,catalogoDisponivel:true});
  if(decisao.origem!=='gpt') throw Error(`decisor não concluiu ${caso.id}: ${decisao.origem}`);
  for(const ramo of ['A','B']){
    ramoAtual=ramo;
    const mundo=montarMundo({nomeMae:'Karina',criancas:[{nome:'Manu',nascimento:'2020-01-01',genero:'feminino',sabe:{como_e:'Gosta de dinossauros e de brincar de cozinha. Comunica-se com palavras soltas e gestos. Sons altos a incomodam.'}}]});
    const memoria=mundo.db.cliente();
    const cliente={from(tabela){return ['ayla_documentos','boas_praticas'].includes(tabela)?supabase.from(tabela):memoria.from(tabela)}};
    // Candidata projetada SÓ na bancada; nunca liga a rota no produto.
    const skillProjetada=['brincar'];
    const d={...decisao,skills:ramo==='A'?[]:skillProjetada};
    const falhas=[];
    const resposta=await responderExperimental(cliente,{familyId:mundo.familyId,mensagem:caso.fala,origem:'simulador',turnosSimulados:[{quem:'ayla',texto:'Uma brincadeira é o restaurante dos dinossauros: Manu prepara um prato, você faz o pedido e vocês trocam de papéis.'}],turnoClassificado:d,onFalha:(motivo,detalhe)=>falhas.push({motivo,detalhe})});
    if(!resposta) throw Error(`${caso.id}/${ramo}: ${JSON.stringify(falhas)}`);
    const bps=await recuperarBoasPraticas({supabase,skills:d.skills,idade:6,limite:2,relato:caso.fala});
    console.log(JSON.stringify({caso:caso.id,ramo,skills:d.skills,bps:bps.map(bp=>({id:bp.id,titulo:bp.titulo})),resposta:resposta.texto,ms:resposta.metrica?.msTotal??null}));
  }
}
