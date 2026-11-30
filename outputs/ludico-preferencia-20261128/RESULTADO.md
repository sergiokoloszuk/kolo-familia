# Rascunho da Rotina — correção local do lint herdado

28/11/2026. Somente o arquivo `apps/web/src/app/(app)/ludico/rotinas/[id]/rotina-editor.tsx` foi alterado nesta retomada. Os demais arquivos funcionais e fichas de pendências são dos outros responsáveis e ficaram intocados. Nenhuma dependência nova, navegador, banco, rede, modelo, `.env`, Stripe, commit, push ou deploy foi utilizado.

**Veredito: PASSOU COM RESSALVAS.** Lint e testes locais passaram; hidratação e interação em navegador continuam sem prova nesta fatia.

## Baseline congelado

`rotina-editor-ANTES.tsx.snapshot` contém o conteúdo imediatamente anterior, que já incluía as alterações locais de cartões parciais. SHA-256: `8d02a1915c75043111ae4b499d17cc04d5fe4c6b69cf583ecb5c08d9288e9b5a`.

O lint reproduziu uma falha `react-hooks/set-state-in-effect`: `AddTarefa` lia localStorage e chamava `setVarios` sincronamente dentro de um efeito. Outro efeito persistia o campo inicialmente vazio. Resultado antes: exit 1, um erro, zero warnings. Evidência: `LINT-ANTES.txt`.

Os cinco testes SSR e os sete de sincronização existentes passaram antes da correção. A nova suíte possui 11 casos; o controle SSR passou antes, e dez casos não executavam o contrato proposto porque os helpers ainda não existiam. **Esses dez resultados não significam dez defeitos funcionais reproduzidos no rascunho antigo.** O defeito efetivamente reproduzido é a regra de lint; o efeito com escrita inicial também foi identificado por leitura do código.

## Diff mínimo no componente

- Mantido o armazenamento `localStorage`, chave `rotina-lista-${rotinaId}`, texto simples com quebras de linha e remoção quando o campo é esvaziado. Não foi criado armazenamento, formato JSON ou preferência nova.
- Os dois efeitos foram substituídos pelo `useSyncExternalStore` do React existente: snapshot do servidor vazio e leitura somente textual do rascunho no cliente.
- Edição local tem prioridade sobre snapshots recebidos, vinculada à chave da rotina. Trocar a chave não transfere texto da rotina anterior.
- Persistência ocorre na mudança do usuário ou ao limpar o campo após adicionar os passos. O componente não grava um vazio inicial antes de carregar o rascunho.
- Ausência, bloqueio ou erro de storage não impede digitar. O componente mantém o texto em estado local; sem storage disponível, essa edição não é prometida como recuperável depois de desmontar a tela.
- Evento de storage da chave correspondente pode atualizar o snapshot; ele não substitui texto já editado localmente.
- Nenhuma regra ESLint foi desabilitada. Não houve `queueMicrotask`, timeout ou efeito assíncrono usado apenas para esconder a mesma chamada de estado.

SHA-256 depois: `a6afbe36618a982df1cbccc9a826d0272927fe3c737105cb0dbdf2792d4436b7`. Diff específico desta retomada: `DIFF-APLICADO.patch`. Manifesto: `MANIFESTO.json`.

## Testes executados

| Conjunto | Antes | Depois |
|---|---|---|
| Cinco SSR do editor, oráculos preservados | 5/5 | 5/5 |
| Sete de sincronização/polling | 7/7 | 7/7 |
| Onze novos de rascunho | Um SSR passa; dez dependiam de helpers ainda ausentes | 11/11 |
| Lint do arquivo | Um erro, exit 1 | Zero erros/warnings, exit 0 |

Depois: **23/23 testes, zero reprovados ou pulados**. Arquivo dos cinco SSR continua com SHA-256 `60be0cd23052453b6b24e561ad743ba1ce4df3fd192a90d1fdbb26706974fba0`.

Os 11 casos novos verificam: texto persistido sem transformação ou escrita inicial; mudança do usuário na mesma chave; limpar apenas a chave atual; storage ausente; falha de leitura; falha de escrita preservando texto em edição; retorno não textual inválido; reabertura do contrato de rascunho na mesma chave; troca de rotina sem transferir a edição anterior; snapshot tardio sem apagar digitação; SSR real vazio sem ler/expor rascunho privado.

Reabertura e troca de chave são ensaios do contrato de estado/armazenamento com storage fictício. **Não simulam montagem/hidratação ou eventos de DOM num navegador.** SSR real foi executado com `react-dom/server`; isso comprova apenas a saída do servidor, sem exposição de rascunho nem escrita nessa renderização. Typecheck/build integrados e a prova de foco/digitação/saída/retomada no Preview ficam com o responsável central.

Resultados preservados: `TESTES-ANTES.json`, `TESTES-DEPOIS.json`, `LINT-ANTES.txt`, `LINT-DEPOIS.txt` e `MANIFESTO.json`.

## Reversão

Se for necessário desfazer só esta correção, aplicar o inverso de `DIFF-APLICADO.patch` ou os hunks do snapshot imediato, preservando a implementação de cartões parciais e o trabalho das demais frentes. Não apagar drafts, rotinas ou objetos. Nenhum rollback foi executado.
