import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {beforeEach,describe,expect,it,vi} from 'vitest';
import {BancoMemoria} from '@/lib/ayla/__harness/banco-memoria';

// Harness de handlers e snapshots cliente, sem DOM/hidratação ou banco externo.
const h=vi.hoisted(()=>({slots:[] as unknown[],cursor:0,pendentes:[] as Promise<unknown>[],
  refresh:vi.fn(),push:vi.fn(),replace:vi.fn(),pathname:'/ludico/rotinas',criar:vi.fn(),selecionar:vi.fn(),
  db:null as unknown as BancoMemoria,ativa:'qa-a'}));
vi.mock('react',async()=>{const real=await vi.importActual<typeof import('react')>('react');return {...real,
  useState:(initial:unknown)=>{const i=h.cursor++;if(!(i in h.slots))h.slots[i]=typeof initial==='function'?(initial as ()=>unknown)():initial;return[h.slots[i],(value:unknown)=>{h.slots[i]=typeof value==='function'?(value as (v:unknown)=>unknown)(h.slots[i]):value;}];},
  useMemo:(fn:()=>unknown)=>fn(),useRef:()=>({current:null}),useEffect:()=>{},
  useTransition:()=>[false,(fn:()=>Promise<unknown>)=>{h.pendentes.push(fn());}],
  useSyncExternalStore:(_subscribe:unknown,getSnapshot:()=>unknown)=>getSnapshot(),
};});
vi.mock('next/navigation',()=>({useRouter:()=>({refresh:h.refresh,push:h.push,replace:h.replace}),usePathname:()=>h.pathname}));
vi.mock('@/app/(app)/crianca-actions',()=>({selecionarCriancaAtiva:h.selecionar}));
vi.mock('@/app/(app)/ludico/rotinas/actions',()=>({criarRotinaVisual:h.criar}));
vi.mock('@/lib/auth/require-user',()=>({loadFamilyContext:async()=>({supabase:h.db.cliente(),family:{id:'qa-family'}})}));
vi.mock('@/lib/crianca-ativa',()=>({resolverCriancaAtivaId:async()=>h.ativa}));
vi.mock('@/lib/ludico/interesses',async()=>({...await vi.importActual<object>('@/lib/ludico/interesses'),interessesDaCrianca:async()=>[],avatarDaCrianca:async()=>null}));
vi.mock('@/components/video-guia',()=>({VideoAjuda:()=>null}));
import {CriarRotinaVisual} from '@/app/(app)/ludico/rotinas/criar-rotina-visual';
import {SeletorCrianca} from '@/app/(app)/seletor-crianca';
import RotinasPage from '@/app/(app)/ludico/rotinas/page';
import {cancelarTrocaCrianca,confirmarCookieDaTroca,confirmarTelaDaCrianca,escopoDasCriancas,iniciarTrocaCrianca,useTrocaCrianca} from '@/app/(app)/crianca-em-troca';
import {ConteudoDaCrianca} from '@/app/(app)/ludico/rotinas/conteudo-crianca';
import DetalheDaRotina from '@/app/(app)/ludico/rotinas/[id]/layout';

type Node={type?:unknown;props?:Record<string,unknown>};
function all(v:unknown):Node[]{if(!v||typeof v!=='object')return[];if(Array.isArray(v))return v.flatMap(all);const n=v as Node;return[n,...all(n.props?.children)];}
function form(){h.cursor=0;return CriarRotinaVisual({membroId:'qa-a',nomeMembro:'Criança A',interesses:[],temAvatar:false});}
function input(tree:unknown,i=0){return all(tree).find(n=>n.props?.id===`rv-passo-${i}`)!;}
const passos=Array.from({length:11},(_,i)=>`Etapa fictícia ${i+1}`);
function colar(tree:unknown,texto:string,index=0){const field=input(tree,index),p=field.props!;const preventDefault=vi.fn();const ev={clipboardData:{getData:()=>texto},preventDefault,currentTarget:{value:p.value,selectionStart:0,selectionEnd:String(p.value).length}};
  if(typeof p.onPaste==='function')(p.onPaste as (e:unknown)=>void)(ev);
  // Comportamento padrão do input de texto: tira quebras e aplica maxlength.
  if(!preventDefault.mock.calls.length)(p.onChange as (e:unknown)=>void)({target:{value:texto.replace(/[\r\n]/g,'').slice(0,Number(p.maxLength))}});
  return preventDefault;
}
async function gerar(){const t=form();
 const b=all(t).filter(n=>n.type==='button').at(-1)!;(b.props!.onClick as ()=>void)();await Promise.all(h.pendentes);return h.criar.mock.calls.at(-1)?.[0];}
const criancas=[{id:'qa-a',nome:'Criança A'},{id:'qa-b',nome:'Criança B'}];
function selecionar(id:string,variant:'screen'|'sidebar'='screen'){h.slots=[true];h.cursor=0;const tree=SeletorCrianca({criancas,ativaId:h.ativa,variant});const option=all(tree).find(n=>n.props?.role==='option'&&String(renderToStaticMarkup(n as React.ReactElement)).includes(id==='qa-a'?'Criança A':'Criança B'))!;(option.props!.onClick as ()=>void)();}
async function pagina(){h.slots=[];h.cursor=0;return renderToStaticMarkup(await RotinasPage());}

beforeEach(()=>{cancelarTrocaCrianca(useTrocaCrianca().versao,'qa-a');h.slots=[];h.cursor=0;h.pendentes=[];h.ativa='qa-a';h.refresh.mockReset();h.push.mockReset();h.criar.mockReset().mockResolvedValue({ok:true,rotinaId:'qa-rotina-a'});h.selecionar.mockReset().mockImplementation(()=>new Promise(()=>{}));h.db=new BancoMemoria();
 h.db.semear('membros_atipicos',criancas.map(c=>({...c,family_account_id:'qa-family',ativo:true,data_nascimento:null})));
 h.db.semear('rotinas',[{id:'qa-rotina-a',nome:'ROTINA_PRIVADA_A',membro_atipico_id:'qa-a',family_account_id:'qa-family',dia_semana:null},{id:'qa-rotina-b',nome:'ROTINA_PRIVADA_B',membro_atipico_id:'qa-b',family_account_id:'qa-family',dia_semana:null}]);
 h.db.semear('rotina_tarefas',[]);vi.stubGlobal('fetch',vi.fn(()=>{throw Error('REDE_PROIBIDA');}));});

describe('regressões reportadas no Preview',()=>{
 it('oculta o detalhe imediatamente e sai para a lista após gravar a criança escolhida',async()=>{
   h.pathname='/ludico/rotinas/01234567-89ab-4cde-8123-456789abcdef';
   let gravou!:()=>void;
   h.selecionar.mockImplementation(()=>new Promise<void>(resolve=>{gravou=resolve;}));
   const detalhe=()=>{h.cursor=0;return renderToStaticMarkup(DetalheDaRotina({children:'Rotina A'}));};
   try {
     expect(detalhe()).toContain('Rotina A');
     const estadoDetalhe=h.slots;
     selecionar('qa-b','sidebar');
     h.slots=estadoDetalhe;
     expect(detalhe()).not.toContain('Rotina A');
     expect(h.replace).not.toHaveBeenCalled();
     gravou();
     await Promise.all(h.pendentes);
     expect(h.replace).toHaveBeenCalledWith('/ludico/rotinas');
     confirmarTelaDaCrianca(escopoDasCriancas(criancas.map(c=>c.id)),'qa-b');
     expect(detalhe()).toContain('Carregando');
   } finally {
     h.pathname='/ludico/rotinas';
     h.replace.mockClear();
   }
 });
 it('colar onze linhas no primeiro campo envia onze etapas, não uma linha truncada',async()=>{colar(form(),passos.join('\n'));const enviado=await gerar();expect(enviado.passos).toEqual(passos);});
 it('enquanto troca A por B, o payload ainda de A não mostra sua lista nem seu formulário',async()=>{selecionar('qa-b');const html=await pagina();expect(html).not.toContain('ROTINA_PRIVADA_A');expect(html).not.toContain('id="rv-passo-0"');expect(html).toContain('Carregando');});
});

describe('colagem preserva o que a família escreveu',()=>{
 it('preserva onze etapas com CRLF e mais de 120 caracteres totais',async()=>{colar(form(),passos.join('\r\n'));expect((await gerar()).passos).toEqual(passos);});
 it('remove apenas a numeração pelo parser já existente',async()=>{colar(form(),passos.map((p,i)=>`${i+1}. ${p}`).join('\n'));expect((await gerar()).passos).toEqual(passos);});
 it('mantém os campos posteriores já preenchidos',async()=>{const t=form();(input(t,1).props!.onChange as (e:unknown)=>void)({target:{value:'Passo posterior'}});colar(form(),'Primeiro\nSegundo');expect((await gerar()).passos).toEqual(['Primeiro','Segundo','Passo posterior']);});
 it('respeita o trecho selecionado, preservando prefixo e sufixo',async()=>{const t=form();(input(t).props!.onChange as (e:unknown)=>void)({target:{value:'Antes X Depois'}});const p=input(form()).props!;const ev={clipboardData:{getData:()=> 'Um\nDois'},preventDefault:vi.fn(),currentTarget:{value:p.value,selectionStart:6,selectionEnd:7}};(p.onPaste as (e:unknown)=>void)(ev);expect(ev.preventDefault).toHaveBeenCalledOnce();expect((await gerar()).passos).toEqual(['Antes Um','Dois Depois']);});
 it('mantém a lista por vírgulas já anunciada na interface',async()=>{colar(form(),'Café, Escola, Banho');expect((await gerar()).passos).toEqual(['Café','Escola','Banho']);});
 it('uma única linha continua usando a edição nativa do input',async()=>{const impedido=colar(form(),'Etapa única');expect(impedido).not.toHaveBeenCalled();expect((await gerar()).passos).toEqual(['Etapa única']);});
 it('não gera nada só por colar etapas',()=>{colar(form(),passos.join('\n'));expect(h.criar).not.toHaveBeenCalled();expect(h.push).not.toHaveBeenCalled();});
});

const escopo=escopoDasCriancas(criancas.map(c=>c.id));
describe('barreira entre crianças e confirmação do refresh',()=>{
 it('a seleção pela sidebar também esconde o conteúdo anterior',async()=>{selecionar('qa-b','sidebar');const html=await pagina();expect(html).not.toContain('ROTINA_PRIVADA_A');expect(html).toContain('Carregando');});
 it('só confirma a troca depois de a seleção ser gravada e o payload correto chegar',async()=>{h.selecionar.mockResolvedValue(undefined);selecionar('qa-b');confirmarTelaDaCrianca(escopo,'qa-b');expect(useTrocaCrianca().pendente).toBe(true);await Promise.all(h.pendentes);expect(useTrocaCrianca().pendente).toBe(true);h.ativa='qa-b';confirmarTelaDaCrianca(escopo,'qa-b');expect(useTrocaCrianca().pendente).toBe(false);const html=await pagina();expect(html).toContain('ROTINA_PRIVADA_B');expect(html).not.toContain('ROTINA_PRIVADA_A');});
 it('falha da gravação restaura a seleção anterior e informa o erro',async()=>{h.selecionar.mockRejectedValue(Error('QA_COOKIE_NEGADO'));selecionar('qa-b');await Promise.all(h.pendentes);expect(h.refresh).not.toHaveBeenCalled();expect(h.slots).toContain('Não foi possível trocar agora. Tente novamente.');expect(useTrocaCrianca().pendente).toBe(false);const html=await pagina();expect(html).toContain('ROTINA_PRIVADA_A');expect(html).not.toContain('ROTINA_PRIVADA_B');});
 it('falha síncrona do refresh não libera conteúdo sob a seleção errada',async()=>{h.selecionar.mockResolvedValue(undefined);h.refresh.mockImplementation(()=>{throw Error('QA_REFRESH_NEGADO');});selecionar('qa-b');await Promise.all(h.pendentes);expect(h.slots).toContain('Não foi possível trocar agora. Tente novamente.');expect(useTrocaCrianca().destinoId).toBe('qa-a');const html=await pagina();expect(html).toContain('ROTINA_PRIVADA_A');expect(html).not.toContain('ROTINA_PRIVADA_B');});
 it('a segunda seleção concorrente não cria corrida de cookies',()=>{selecionar('qa-b','sidebar');selecionar('qa-b');expect(h.selecionar).toHaveBeenCalledTimes(1);});
 it('A→B→A não reapresenta a lista de B por payload atrasado',async()=>{h.selecionar.mockResolvedValue(undefined);selecionar('qa-b');await Promise.all(h.pendentes);h.ativa='qa-b';confirmarTelaDaCrianca(escopo,'qa-b');selecionar('qa-a');expect(await pagina()).not.toContain('ROTINA_PRIVADA_B');await Promise.all(h.pendentes);h.ativa='qa-a';confirmarTelaDaCrianca(escopo,'qa-a');expect(await pagina()).toContain('ROTINA_PRIVADA_A');h.ativa='qa-b';const atrasado=await pagina();expect(atrasado).not.toContain('ROTINA_PRIVADA_B');expect(atrasado).toContain('Carregando');});
 it('falha atrasada de uma operação não desfaz a seleção mais recente',()=>{const primeira=iniciarTrocaCrianca(escopo,'qa-b')!;confirmarCookieDaTroca(primeira);confirmarTelaDaCrianca(escopo,'qa-b');const segunda=iniciarTrocaCrianca(escopo,'qa-a')!;cancelarTrocaCrianca(primeira,'qa-b');expect(useTrocaCrianca().versao).toBe(segunda);expect(useTrocaCrianca().destinoId).toBe('qa-a');});
 it('uma seleção efêmera de outro conjunto de crianças não bloqueia esta família',()=>{selecionar('qa-b');const html=renderToStaticMarkup(<ConteudoDaCrianca membroId="qa-c" criancasIds={['qa-c','qa-d']}>Conteúdo fictício C</ConteudoDaCrianca>);expect(html).toBe('Conteúdo fictício C');});
 it('uma troca pendente de outro conjunto não impede a seleção nesta família',()=>{selecionar('qa-b');expect(iniciarTrocaCrianca(escopoDasCriancas(['qa-c','qa-d']),'qa-d')).not.toBeNull();});
 it('o formulário é remontado por membro, sem reaproveitar edição da outra criança',async()=>{h.ativa='qa-b';const tree=await RotinasPage();const formElement=all(tree).find(n=>n.type===CriarRotinaVisual) as Node & {key:string};expect(formElement.key).toBe('qa-b');expect(formElement.props!.membroId).toBe('qa-b');});
});
