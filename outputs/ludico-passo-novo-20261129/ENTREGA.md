# Rotina Visual — cartão para passo acrescentado depois de pronta

29/11/2026. Branch `codex/dashboard-demo-20261201`, HEAD investigado `dc9c41d9276f17820665c184b866e277f520d953`. **PASSOU COM RESSALVAS na prova local; validação humana/real no Preview pendente.**

## FATO — reprodução e causa

O passo novo é inserido por `adicionarTarefa` sem imagem, cena ou nome temático. Isso é correto: esses dados ainda não foram produzidos. O retry de `gerarCardsVisuais` recusava qualquer alvo sem cena, mesmo quando personagem e tema originais existiam. Uma segunda guarda em `gerarEConfirmarCardsRotina` exigia que todas as cenas já estivessem disponíveis. Assim o botão não conseguia completar justamente o novo passo.

Havia também um segundo caminho: “gerar faltantes” em rotina ainda marcada pronta não entrava como retomada e podia exigir tema novamente. A fixture reproduziu os dois chamadores e o bloqueio no pipeline antes da alteração.

## FATO — menor correção

Somente dois arquivos funcionais mudaram:

1. `apps/web/src/app/(app)/ludico/rotinas/actions.ts`: aceita alvo sem cena quando o tema e o personagem originais estão salvos; reconhece complementação parcial com o mesmo tema. Não lê o avatar atual para substituir a referência anterior e não reserva geração para um cartão que já tem imagem.
2. `apps/web/src/lib/ludico/rotina-cards.ts`: na retomada estrita, produz roteiro apenas para os alvos sem cena/nome, com as etapas reais e na ordem original. Mantém a história e o personagem já salvos, bem como cenas, nomes e imagens existentes. Depois usa o mesmo ilustrador com referência original e a mesma RPC de persistência/finalização. Repetir um cartão que já possui cena continua sem gerar roteiro novamente.

Não se cria um personagem substituto se falta a referência original: esse caso continua bloqueado com erro claro. Um roteiro que devolver etapa diferente continua rejeitado antes da ilustração. Campos vazios de cartões que já têm arte não autorizam regenerar essa arte.

Não alterei o editor, seletor, página de detalhe, barreira de troca de criança, gerador de imagens, Storage, SQL, esquema, migrações ou RPC. O botão individual existente é reaproveitado; não há geração automática silenciosa depois de adicionar um passo.

## FATO — provas executadas

| Rodada | Resultado | Evidência |
|---|---|---|
| Antes, mesmos 33 casos | 28 passaram / 5 falharam / 0 pulados | `ANTES.json` |
| Depois, mesmos 33 casos | **33 passaram / 0 falharam / 0 pulados** | `DEPOIS.json` |
| Regressão da persistência atômica | **40 passaram / 0 falharam / 0 pulados** | `RPC-REGRESSAO.json` |
| ESLint dos dois funcionais | exit 0, nenhum erro/aviso | comando executado nesta entrega |
| `git diff --check` dos dois funcionais | exit 0 | comando executado nesta entrega |

Os 33 casos incluem os **25 oráculos herdados, sem edição**, e oito novos: retry aceito para etapa sem cena com referência salva; geração dos faltantes sem novo tema; ausência de referência bloqueada; cartão pronto não é regenerado; pipeline cria só cena/imagem faltante; complemento geral preserva arte pronta; etapa divergente é rejeitada; ausência de personagem no pipeline permanece bloqueada. `pipeline.test.ts` importa a fixture existente, portanto os 25 testes registrados por esse módulo também são executados e estão incluídos no denominador, não somados de novo aos oito.

As provas usam dados fictícios e duplos do roteiro, ilustrador, Supabase e contrato RPC. Não provam qualidade visual da nova imagem nem transações de um Postgres real. Não houve imagem/modelo pago, rede, banco remoto ou dado familiar real. Typecheck/build ficam centralizados no integrador, sem execução paralela nesta frente.

## INFERÊNCIA — custo e risco

Um passo que ainda não tem cena passa a precisar de uma chamada de roteiro para essa lacuna e da ilustração correspondente; não prometo custo zero para produzir um recurso novo. Retentar apenas a imagem de uma cena já salva não adiciona essa chamada. No modo de complementação, o payload de roteiro contém somente as lacunas, não a sequência pronta inteira.

O retorno do modelo é conferido contra as atividades pedidas antes de persistir. Preservar o URL/referência e não substituir as imagens prontas é comprovado nos duplos; o estilo da nova imagem deve ser conferido no Preview com geração real autorizada. A finalização continua exigindo todas as imagens por meio da RPC existente.

## PROPOSTA — aceite no Preview e reversão

Após deployment autorizado: abrir uma rotina QA pronta, acrescentar um passo, gerar o novo cartão pelo botão individual, sair/reabrir e conferir que os URLs/nomes/imagens anteriores continuam iguais. Em seguida, conferir o novo cartão salvo, sem gerar a rotina inteira novamente. Isso ainda não foi executado online por esta frente.

Reversão mínima: inverter `DIFF.patch` somente nesses dois arquivos; nenhuma reversão de dados ou migração é necessária. Os snapshots anteriores estão em `actions-ANTES.ts.txt` e `rotina-cards-ANTES.ts.txt`.

Hashes finais:

- `rotina-cards.ts`: `6217d12bec290145ff14b17ae0e2bc9d1170377c201f23b00ea1609b4959873c`.
- `rotinas/actions.ts`: `c391964b62613500cefecc6d7cdd44e5eba47a29fabe4113b3c470e58f5758c8`.

`FREEZE.json` registra fontes e resultados; `congelar.mjs` apenas calcula hashes e lê relatórios locais. Nenhum commit/push/deploy foi feito por esta frente. PEND-004 e protocolos foram consultados; o integrador atualiza a ficha oficial. A continuidade de triagem WhatsApp foi pausada antes de qualquer nova alteração funcional, conforme a prioridade recebida.
