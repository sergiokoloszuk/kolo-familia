# Frente A — veredito objetivo do Lúdico

29/11/2026 · branch `codex/dashboard-demo-20261201` · Preview de referência `5bafbefe8f2e840caee1110b54f6dc8bb78e5080` · base main local auditada `37d61eabceb63b1abddf834792aa7c7818f3e88f`.

**BLOQUEADO para recomendar liberação técnica integral e encerrar PEND-004.** A correção visual/funcional tem um pacote isolado, mas a corrida de persistência anteriormente registrada continua reproduzível. A avaliação humana de Grok desta versão também estava em andamento quando esta leitura começou. Esta entrega não altera a versão que ele está avaliando.

## FATO — prova atual, sem regressão ampla substituindo o bloqueio

Reexecutei o negativo existente, sem modificá-lo, contra os arquivos do commit 5baf. `REPRODUCAO-5BAF.json`: **26 testes; 25 aprovados, uma falha, zero pulados**. Os 25 controles vêm da fixture importada. O caso que falha é o mesmo de 28/11: geração nova entre a leitura da versão da rotina e o UPDATE do cartão.

Antes e agora, o teste injeta V2 exatamente antes da escrita do cartão de V1. O worker antigo detecta V2 na próxima conferência e aborta, mas pelo menos uma imagem antiga já entrou. Não se mediu frequência em produção; não houve consulta a banco real, modelo, Storage ou Preview nesta retomada.

Pontos do código atual:

- `apps/web/src/lib/ludico/rotina-cards.ts:146`: `conferirGeracao` lê ID, família, membro, tema, status e versão da linha pai.
- `rotina-cards.ts:232`: `alterarTarefa` faz essa conferência e depois executa UPDATE separado em `rotina_tarefas`, condicionado ao snapshot da tarefa.
- `rotina-cards.ts:255`: a fila serializa callbacks somente daquela execução local.
- `rotina-cards.ts:297–316`: releitura e marcação global `pronto` também são passos distintos; o aceite já documentado I12 precisa continuar explícito.

O CAS de reserva já existente impede dois inícios comuns vencerem a mesma revisão. Ele não mantém um lock do pai entre o SELECT e o PATCH de outra tabela. O schema versionado de `0039_rotinas.sql` tem versão temporal no pai, mas não uma revisão de geração no cartão. Não foi identificada operação transacional reutilizável no caminho Lúdico que faça essa conferência e a escrita juntas. O catálogo e o contrato anteriores permanecem em `outputs/ludico-concorrencia-20261128/`; não foram reescritos.

## PROPOSTA — uma ação mínima

**Preservar o pipeline atual e substituir somente a persistência de tarefa por uma operação atômica no banco**, reaproveitando os mesmos parâmetros, snapshot, vínculo e versão já conferidos pelo integrador.

A operação, ainda inexistente neste caminho, deve bloquear a rotina, conferir família/membro/status/versão, conferir o snapshot da tarefa e aplicar o patch antes de concluir a mesma transação. Sem chamar gerador ou Storage dentro da transação. Sem novo acervo, fila, worker ou tabela. O contrato sugerido anterior (`persistir_cartao_rotina_v1`) continua sendo apenas uma proposta, não uma função disponível.

| Arquivo/parte futura | Menor alteração necessária |
|---|---|
| `apps/web/src/lib/ludico/rotina-cards.ts`, função interna `alterarTarefa` | Chamar a operação atômica no lugar de SELECT+UPDATE independentes; preservar parâmetros, callbacks, snapshots e confirmação do retorno. Nunca cair no UPDATE vulnerável se a operação atômica faltar/falhar. |
| Migração específica, com nome/sequência definidos somente após revisão | Criar a função e suas permissões mínimas. Nenhum arquivo SQL foi escrito ou aplicado nesta rodada. Criar função é alteração de banco mesmo sem novas colunas. |
| Teste do integrador + teste de integração Postgres controlado | Preservar o negativo atual e seus positivos; acrescentar a barreira transacional real nas duas ordens. |
| Web/API/WhatsApp que já convergem no integrador | Não duplicar lógica nos chamadores; reaproveitar o mesmo ponto de persistência. |

**Não demonstrei solução suficiente sem alteração de banco.** Outra releitura, uma fila em memória ou bloqueio de botão podem reduzir a janela, mas não fecham o intervalo entre duas operações REST em instâncias diferentes. Não é correto convertê-los em um teste verde que alegue atomicidade. Reverter depois da gravação também permitiria leitura transitória de imagem indevida e criaria outra corrida.

## Dependências e aceite — delimitados

1. Autorizar separadamente o ajuste transacional e os testes em Postgres descartável. A autorização atual é somente leitura/proposta; ela não permite aplicar função no Preview ou na produção.
2. Com duas conexões e barreiras determinísticas, fazer V2 vencer antes da escrita de V1: **zero cartões e zero estados de V2 modificados pelo callback antigo**.
3. Inverter a ordem: a persistência de V1 já tem o lock; a troca de versão aguarda e não pode intercalar no meio da operação.
4. Preservar os 25 controles atuais: sucesso parcial, retry individual, imagem pronta, edição/exclusão, erro de escrita, identidade/família e catch antigo. Callback idêntico não duplica escrita nem gera outra imagem.
5. Provar revisão distinta para cada nova reserva; a ressalva ABA/timestamp já está no contrato anterior. Não alegar fencing completo somente porque o campo se chama `updated_at`.
6. Executar o controle I12 já previsto: edição entre conferência final e `pronto`. A RPC de cartão não fecha automaticamente a finalização global. Se esse controle falhar, delimitar a extensão transacional ao ponto comprovado; não criar antecipadamente outras entidades.
7. Retestar o pacote final no Preview e receber a avaliação humana e o sim de publicação. A candidata testada pelo Grok não pode ser trocada silenciosamente enquanto ele a avalia.

Isso é uma correção focal com dependência técnica concreta, não uma nova rodada de arquitetura. Sem a autorização da etapa transacional, o resultado objetivo é manter o bloqueio conhecido, em vez de declarar PEND-004 encerrada por testes felizes.

## INFERÊNCIA — risco de publicar o pacote atual

O risco demonstrado é de **integridade do artefato**: um slot pode receber imagem/cena da revisão antiga durante retry/troca de geração, mantendo uma mistura difícil de distinguir na retomada. A exceção posterior não desfaz o que já foi gravado. A frequência e o custo real não foram medidos.

Este teste não comprova vazamento entre famílias, alteração de Perfil ou problema de pagamento. Não deve ser descrito como tal. O pacote atual também não repara retroativamente imagens existentes. Publicá-lo sem fechar essa corrida seria aceitar conscientemente uma falha conhecida; esta auditoria não concede essa aceitação nem a recomenda como fechamento técnico.

## FATO — pacote isolado da voz

`outputs/ludico-liberacao-20261129/PACOTE-LUDICO-SOMENTE.json` e `LUDICO-SOMENTE.patch` continuam sendo a origem do pacote. Reconferência: **12 funcionais + 8 testes; 41 dependências locais declaradas inspecionadas; zero conflitos registrados**. Os hashes dos 12 funcionais coincidem entre manifesto, conteúdo do commit 5baf e checkout desta leitura (`VERIFICACAO.json`).

| Grupo | Arquivos funcionais incluídos |
|---|---|
| Entrada e troca de criança | `app/(app)/ludico/page.tsx`, `app/(app)/seletor-crianca.tsx`, `app/(app)/crianca-em-troca.ts` |
| Criação/lista de rotinas | `app/(app)/ludico/rotinas/page.tsx`, `criar-rotina-visual.tsx`, `conteudo-crianca.tsx` |
| Abrir/editar rotina | `app/(app)/ludico/rotinas/[id]/page.tsx`, `rotina-editor.tsx` |
| Entrada da geração | `app/(app)/ludico/rotinas/actions.ts`, `app/api/ludico/gerar-rotina/route.ts` |
| Geração e persistência | `lib/ludico/gerar.ts`, `lib/ludico/rotina-cards.ts` |

Todos os caminhos da tabela são relativos a `apps/web/src/`. O seletor é compartilhado na interface; a API de geração continua servindo os links/caminhos existentes. `gerar.ts` contém instruções do gerador de cenas/cartões, não o contrato de voz da conversa Ayla.

Estão fora do pacote: Core, `lib/ia/prompt.ts`, `lib/ia/context.ts`, `conversar/actions.ts`, `fontes-conversa.ts`, `diretrizes.ts`, stream de conversa, extrator, recuperador, mudanças de memória/voz/segurança, Stripe, banco/migrações e flags. A correção de Web/autoria em trabalho não é dependência para integrar este pacote Lúdico.

## Produção e entrega

Nenhuma prova nova de produção foi obtida por esta auditoria. O commit é referência da versão publicada no Preview conforme evidência do integrador; esta execução foi local. PEND-004 permanece **AGUARDANDO VALIDAÇÃO**, com bloqueio de concorrência aberto; não foi editada pelo subagente.

Foram criados somente esta nota, configuração de teste isolada, `REPRODUCAO-5BAF.json` e `VERIFICACAO.json` em `outputs/ludico-prontidao-final-20261129/`. Nenhum arquivo funcional/SQL, dado, flag ou serviço foi alterado. Nenhum commit, merge, push, deploy ou acesso a env foi realizado.
