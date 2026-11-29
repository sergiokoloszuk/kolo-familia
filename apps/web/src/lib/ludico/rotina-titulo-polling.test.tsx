import {describe,expect,it,vi} from 'vitest';
vi.mock('next/navigation',()=>({useRouter:()=>({push:vi.fn(),refresh:vi.fn()})}));
vi.mock('@/app/(app)/ludico/rotinas/actions',()=>({adicionarTarefa:vi.fn(),adicionarVariasTarefas:vi.fn(),criarRotinaDia:vi.fn(),definirModoExibicao:vi.fn(),excluirRotina:vi.fn(),editarTarefa:vi.fn(),excluirTarefa:vi.fn(),gerarCardsVisuais:vi.fn(),renomearRotina:vi.fn(),reordenarTarefas:vi.fn(),repetirTarefaEmDias:vi.fn(),registrarResultadoRotina:vi.fn(),resetarRotina:vi.fn(),toggleTarefa:vi.fn()}));
import {atualizarMidiasDosCartoes} from '@/app/(app)/ludico/rotinas/[id]/rotina-editor';
const antiga={id:'qa-etapa-01',texto:'Tomar café',icone:null,hora:'08:00',concluida:false,nomeTematico:'CAFÉ DA MANHÃ',imagemUrl:'qa/assinatura-antiga.jpg'};
describe('contraste congelado entre título confirmado e polling',()=>{
 it('TP01: refresh atrasado não restaura título derivado de texto antigo após edição confirmada',()=>{
  const editada={...antiga,texto:'Buscar o pijama',nomeTematico:null};
  const [r]=atualizarMidiasDosCartoes([editada],[antiga]);
  expect(r.nomeTematico).toBeNull();expect(r.texto).toBe('Buscar o pijama');
 });
 it('TP02: texto igual recebe título derivado novo e assinatura renovada',()=>{
  const [r]=atualizarMidiasDosCartoes([{...antiga,nomeTematico:null}],[{...antiga,imagemUrl:'qa/assinatura-renovada.jpg'}]);
  expect(r.nomeTematico).toBe('CAFÉ DA MANHÃ');expect(r.imagemUrl).toBe('qa/assinatura-renovada.jpg');
 });
 it('TP03: texto diferente mantém título local nulo mas renova somente o acesso da imagem',()=>{
  const [r]=atualizarMidiasDosCartoes([{...antiga,texto:'Buscar o pijama',nomeTematico:null,concluida:true}],[{...antiga,imagemUrl:'qa/assinatura-renovada.jpg'}]);
  expect(r.nomeTematico).toBeNull();expect(r.imagemUrl).toBe('qa/assinatura-renovada.jpg');expect(r.concluida).toBe(true);expect(r.hora).toBe('08:00');
 });
});
