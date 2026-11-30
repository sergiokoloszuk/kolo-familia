# Avatar: idade ausente; Histórias: diagnóstico separado

Branch: `codex/dashboard-demo-20261201`. HEAD observado: `dc9c41d9276f17820665c184b866e277f520d953`, com outros WIP de frentes independentes. Data: 29/11/2026.

## Veredito

**Avatar: PASSOU COM RESSALVAS, somente local.** O rótulo `null anos` foi reproduzido e corrigido nas duas páginas. **Histórias: BLOQUEADO quanto ao diagnóstico da sessão relatada**, pois só recebemos a frase “Avatar continua null anos, e por isso Histórias segue travada”, sem URL/ID/erro ou estágio do bloqueio. Não há evidência de relação causal entre os dois sintomas.

## FATO — causa e correção do Avatar

- `apps/web/src/app/(app)/configuracoes/avatar/page.tsx:32` não selecionava `idade` e a linha original 87 interpolava diretamente o resultado nullable de `idadeAnos`.
- `apps/web/src/app/(app)/configuracoes/avatar/[id]/page.tsx:32` tinha a mesma leitura incompleta; a linha original 96 interpolava `idadeAnos(null)` no subtítulo.
- O campo `idade` já existe no esquema: `supabase/migrations/0001_init.sql:56`; a migração `0023_data_nascimento.sql` acrescenta nascimento e torna idade opcional. Não foi feita migração nem escrita.
- A correção seleciona o campo existente; nascimento válido continua prioritário; se faltar/inválido, aceita apenas idade registrada numérica inteira de 0 a 120. Quando não há nenhuma, omite a idade do subtítulo. Não cria nascimento a partir da idade e não recalcula uma precisão inexistente.
- O formulário de criação recebe o mesmo fallback. A descrição visual de um avatar já criado continua preservada no formulário de edição; ela não é transformada em dado do membro.
- Filtros por família, por membro e por ativo, carregamento de intenções e assinatura privada de imagens não foram alterados.

## FATO — testes antes e depois

`FREEZE-ANTES.json` registra hashes dos dois arquivos antes do patch, do teste e da configuração. `INDEX-ANTES.snapshot` e `DETAIL-ANTES.snapshot` preservam os arquivos. Os 12 oráculos não foram alterados depois do baseline.

| Prova | Antes | Depois |
|---|---:|---:|
| Duas páginas reais renderizadas com DB em memória: nascimento prioritário, idade registrada, idade ausente, zero, data inválida, idade inválida | 2/12 | 12/12 |
| Caminho real `criarHistoria`, sem rede, com dependências simuladas | não é comparação de patch de Histórias | 3/3 |
| Consolidado local | — | 15/15 |
| ESLint focal dos dois arquivos funcionais | — | exit 0 |
| `git diff --check` focal | — | exit 0 |

Resultados brutos: `ANTES.json`, `DEPOIS.json`, `DEPOIS-COM-HISTORIAS.json`. Configuração e testes: `vitest.config.mts`, `avatar-idade.test.tsx`, `historias-diagnostico.test.tsx`.

O primeiro comando de lint apontou para um caminho de ferramenta inexistente em `apps/web/node_modules`; foi reexecutado com a ferramenta instalada na raiz, via `../../node_modules/eslint/bin/eslint.js`, e passou. Não houve instalação ou mudança de dependências.

## FATO — o que Histórias faz hoje

- Formulário: `historias/criar/criar-form.tsx:77` aguarda `criarHistoria`, trata `{ok:false}` e navega para o ID quando confirma a criação.
- Escrita: `historias/actions.ts:98` exige permissão; `:129` só impede personagem “avatar” sem imagem. Personagem fictício não exige avatar.
- `historias/actions.ts:180` monta `membroSnap` com idade nullable. `lib/historias/gerar.ts:60` omite idade ausente na descrição da pessoa; não exige nascimento para gerar roteiro.
- `historias/actions.ts:224` agenda geração com `after()`, separada da resposta inicial. O teste H01 comprovou que, com serviços simulados funcionando, idade null permite criação e finalização de uma história fictícia sem avatar.
- H02 comprovou que ausência de permissão continua impedindo a inserção. Nenhuma permissão foi relaxada.
- H03 provocou falha no gerador simulado: a criação inicial retorna o ID e o trabalho de background muda o estado para erro. Isso demonstra um caminho de erro, sem provar qual foi o erro do Preview.
- `historias/[id]/page.tsx:10` possui limite de cinco minutos; enquanto `gerando`, o poller chama refresh a cada cinco segundos. Isso não é prova de que o background foi executado no deployment relatado.

## INFERÊNCIA — riscos de Histórias que não são causa comprovada

1. `createServiceRoleClient()` está antes do `try` do background (`historias/actions.ts:225`); se a construção do cliente lançar, aquele `catch` não registra o erro na história.
2. A recuperação por timeout em `historias/[id]/page.tsx:37` faz `.update()` sem conferir `error`/retorno antes de mudar o estado local. Isso não garante que o status foi persistido.
3. O formulário não trata uma rejeição de transporte da server action com mensagem local própria; apenas o retorno normal `{ok:false}`.

Esses pontos não foram alterados. Faltam evidências da sessão para escolher a correção mínima certa; não são justificativa para trocar credenciais, dados ou controles de acesso.

## PROPOSTA — próxima prova objetiva para Histórias

O integrador deve identificar, no Preview fictício, em qual ponto a sessão parou: submissão sem ID; resposta com erro; ID criado e `gerando`; roteiro iniciado; ilustração; persistência final; ou leitura. Registrar status HTTP e erro técnico sanitizado, ID de QA, timestamps e status do artefato, sem segredos. Só então confrontar com o rastro do background.

## Limites e reversão

Não foram chamados modelo, rede, banco, `.env`, `/api/health` ou produção. As histórias e pessoas dos testes são fictícias; os providers e o banco são duplos locais. As provas não incluem autenticação real, RLS real, geração de imagens ou interação humana no Preview. Não foi feito build amplo nem regressão completa, pois o escopo foi o defeito do subtítulo. Nenhum gate foi encerrado.

Reverter somente os hunks dos dois arquivos listados abaixo restaura o comportamento anterior; snapshots e hashes permitem conferência. Não reverter a árvore completa, que contém trabalho de outras frentes.

Arquivos funcionais modificados nesta fatia:

1. `apps/web/src/app/(app)/configuracoes/avatar/page.tsx`
2. `apps/web/src/app/(app)/configuracoes/avatar/[id]/page.tsx`

Demais arquivos desta fatia ficam exclusivamente em `outputs/avatar-historias-20261129/`. Nenhum arquivo de Histórias, Stripe, billing, Home, Core, banco ou configuração de produção foi modificado. Nenhum commit, push ou deploy. PEND não foi editada: integrador responsável por conciliar os riscos com PEND-216/PEND-218 e registrar novos IDs se necessários.
