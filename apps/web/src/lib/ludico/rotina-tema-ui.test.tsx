import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import {describe,expect,it,vi} from 'vitest';
vi.mock('next/navigation',()=>({useRouter:()=>({push:vi.fn(),refresh:vi.fn()})}));
vi.mock('@/app/(app)/ludico/rotinas/actions',()=>({adicionarTarefa:vi.fn(),adicionarVariasTarefas:vi.fn(),criarRotinaDia:vi.fn(),definirModoExibicao:vi.fn(),excluirRotina:vi.fn(),editarTarefa:vi.fn(),excluirTarefa:vi.fn(),gerarCardsVisuais:vi.fn(),renomearRotina:vi.fn(),reordenarTarefas:vi.fn(),repetirTarefaEmDias:vi.fn(),registrarResultadoRotina:vi.fn(),resetarRotina:vi.fn(),toggleTarefa:vi.fn()}));
import {RotinaEditor} from '@/app/(app)/ludico/rotinas/[id]/rotina-editor';
const props={rotinaId:'00000000-0000-4000-8000-000000000511',membroAtipicoId:'00000000-0000-4000-8000-000000000512',diaSemana:null,nomeInicial:'QA',modoInicial:'cartoes' as const,nomeMembro:'QA',avatares:[],tema:null as string|null,historia:null,cardsStatus:'nenhum' as const,resultadoInicial:null,tarefasIniciais:[{id:'00000000-0000-4000-8000-000000000513',texto:'Guardar',icone:null,hora:null,concluida:false,nomeTematico:null,imagemUrl:null}]};
describe('tema sugerido visível, sem geração automática',()=>{
 it('sem tema e sem avatar oferece sugestão genérica editável',()=>{const html=renderToStaticMarkup(React.createElement(RotinaEditor,props));expect(html).toContain('value="dia a dia"');expect(html).not.toMatch(/disabled=""[^>]*>[^<]*Gerar cartões/);});
 it('tema salvo tem prioridade sobre a sugestão genérica',()=>{const html=renderToStaticMarkup(React.createElement(RotinaEditor,{...props,tema:'dinossauros'}));expect(html).toContain('value="dinossauros"');});
 it('tema apenas em branco também recebe sugestão',()=>{const html=renderToStaticMarkup(React.createElement(RotinaEditor,{...props,tema:'   '}));expect(html).toContain('value="dia a dia"');});
});
