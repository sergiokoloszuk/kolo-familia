# Rotina Visual — colagem e troca de criança

29/11/2026 · branch `codex/dashboard-demo-20261201` · base `36a4ba969b06df0954cc657c50e3ea7cbf0a4d76`.

**PASSOU COM RESSALVAS localmente. Preview ainda não retestado por este agente.** Nenhum commit, push ou deployment realizado.

## FATO — baseline e causa

Foram congelados hashes e dois casos antes da edição (`BASELINE.json`, `ANTES.json`): **0/2**.

1. O campo de etapa é `<input>` de uma linha, com `maxLength={120}`. A separação estava apenas no `onChange`; o navegador remove quebras e aplica o limite antes desse handler. O parser existente sabe separar linhas, mas recebe uma string já sanitizada/truncada. No teste, 11 linhas viraram um único item. A reprodução local simula explicitamente a sanitização padrão do input; não é execução de navegador.
2. A consulta do servidor já filtra a lista pela criança ativa. Porém, a troca do cookie e o `router.refresh()` conservam a árvore anterior até receber o novo payload. Sem barreira de transição, a lista de A continua renderizada durante a troca para B. O formulário também não possuía chave por membro, permitindo reaproveitamento de estado local. O teste usa os handlers reais do seletor, action fictícia pendente e resposta antiga da página; antes do patch, expôs `ROTINA_PRIVADA_A` e o formulário de A.

O relato humano do Preview é a evidência visual recebida. Estes testes reproduzem os mecanismos locais; não substituem reteste humano, hidratação ou captura de frames.

## FATO — alteração mínima

| Arquivo | Alteração |
|---|---|
| `apps/web/src/app/(app)/ludico/rotinas/criar-rotina-visual.tsx:215` | Intercepta apenas clipboard que produz mais de uma etapa; lê texto original antes da sanitização e reutiliza `escrever`/`passosDoTexto`. Preserva prefixo/sufixo selecionados e campos posteriores. Uma linha continua com edição nativa. |
| `apps/web/src/app/(app)/seletor-crianca.tsx:35` | Publica intenção efêmera antes da action, impede operações concorrentes e só confirma após cookie e props correspondentes. Trata exceção da action ou do refresh síncrono com erro visível. Vale para o seletor da página e da sidebar. |
| `apps/web/src/app/(app)/crianca-em-troca.ts` — novo | Coordenação efêmera da transição via `useSyncExternalStore`, por conjunto de IDs de crianças; sem armazenamento, banco ou identidade nova. Mantém o último destino para rejeitar payload atrasado. Versão impede cancelamento antigo de desfazer seleção recente. |
| `apps/web/src/app/(app)/ludico/rotinas/conteudo-crianca.tsx` — novo | Exibe carregamento/recarregar enquanto o payload pertence a outra criança. Não apresenta formulário nem lista anterior sob a seleção nova. |
| `apps/web/src/app/(app)/ludico/rotinas/page.tsx:116` | Aplica a barreira ao formulário, lista e atalho semanal; adiciona `key={ativaId}` ao formulário para separar edições entre membros. |

Não foram alteradas consultas, RLS, identidade persistida, ações de gravação, geração, editor da rotina, rotas de WhatsApp, Core, flags, Stripe ou banco. O bloqueio visual complementa os filtros existentes; não é mecanismo de autorização.

## FATO — testes

- Dois casos originais: **2/2** após o patch; oráculos preservados.
- Suite focal completa: **19/19**, incluindo LF/CRLF, 11 linhas com tamanho total acima de 120, numeração, vírgulas, seleção parcial, preservação de campos posteriores, linha única e ausência de geração automática.
- Transição: sidebar e página, confirmação após cookie/payload, falha da action, falha síncrona de refresh, operação concorrente, A→B→A, resposta atrasada, cancelamento antigo, conjunto de crianças distinto e chave de formulário por membro.
- Regressões existentes: **73/73**, em `rotina-visual.test.ts` e `rotina-isolamento-4a1.test.ts`.
- Typecheck: `tsc -p apps/web/tsconfig.json --noEmit --incremental false`, saída **0**.
- `git diff --check`: saída **0**.
- Lint: quatro arquivos sem mensagens. O formulário mantém **um erro e um aviso herdados**, comprovados via `git show HEAD` enviado ao lint por stdin: `@next/next/no-html-link-for-pages` no link de avatar (antes linha 306; depois 317) e `@typescript-eslint/no-unused-vars` em `EXEMPLO_CURTO` (linha 43). Nenhuma nova ocorrência. Não foi desabilitada regra nem ampliado o escopo para corrigir esses itens.

Evidências: `ANTES.json`, `DEPOIS-INICIAL.json`, `DEPOIS.json`, `REGRESSAO.json`, `LINT-BASELINE.json`, `LINT.json`, `VERIFICACAO.json`, `regressao.test.tsx` e `vitest.config.mts`. O primeiro comando de lint partiu da raiz e não encontrou configuração; foi reexecutado no diretório correto `apps/web`. Nenhuma configuração foi alterada.

## INFERÊNCIA — riscos e limitações

O formulário anterior é desmontado ao iniciar uma troca de membro, inclusive se essa troca falhar; texto não enviado desse formulário pode precisar ser digitado novamente. Essa separação impede submeter o rascunho de um membro ao outro. Não afeta rotinas já salvas ou o editor existente.

`router.refresh()` não devolve promessa de sucesso. Exceção síncrona é tratada; falha assíncrona sem props novas mantém a barreira e oferece Recarregar. O patch não inventa confirmação nem libera dados antigos por timeout.

A suite é de handlers e snapshots cliente, com hooks controlados e banco em memória. Não comprova scheduler real, hidratação ou ausência visual de flash em todos os frames. Não houve modelo, acesso a `.env`, rede, banco real ou navegador nesta entrega. Onze etapas enviadas não provam onze imagens geradas.

## PROPOSTA — aceite no Preview e reversão

Integrador deve repetir no Preview autorizado: colar 11 linhas, conferir as 11 etapas antes de gerar, alternar entre duas crianças pela página e sidebar com rede lenta e retornar à primeira. Nenhum título da lista anterior deve aparecer sob o novo contexto; a seleção e o carregamento precisam permanecer coerentes. Testar também uma falha de troca sem falso sucesso. Geração de imagens fica sob autorização e evidências próprias da outra frente.

Rollback: retirar exclusivamente os deltas destes três arquivos existentes e os dois novos componentes/módulos. Não reverter o working tree inteiro: `docs/PENDENCIAS.md` e outros outputs têm trabalho de outras frentes. Não há migração ou dado persistido a desfazer.

PEND-004 consultada; nenhuma ficha alterada por este subagente, conforme reserva. Integrador deve registrar a correção local e manter validação operacional pendente. Nenhum gate encerrado e nada comprovado novo em produção.
