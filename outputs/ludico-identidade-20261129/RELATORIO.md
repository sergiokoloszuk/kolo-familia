# Rotina Visual — identidade do personagem

29/11/2026 · branch `codex/dashboard-demo-20261201` · base `36a4ba969b06df0954cc657c50e3ea7cbf0a4d76` + diff local.

**Veredito: PASSOU COM RESSALVAS no laboratório.** Não comprova aparência de novas imagens do modelo real nem corrige imagens já salvas.

## FATO

O integrador transmitiu relato de auditoria do Preview: 11 cartões foram gerados/salvos e uma criança fictícia de cinco anos apareceu como menina. Também confirmou que esse cadastro não informa gênero e que a idade é aproximada. **Esta subfrente não acessou o Preview, não examinou seus registros/imagens e não executou modelo real.** Não deduziu gênero pelo nome.

No código da base:

- `apps/web/src/lib/ludico/gerar.ts:53` tinha como único exemplo de descrição de mascote uma princesa de vestido lilás e cabelo cacheado. Outro trecho repetia a princesa, sem condicionar claramente o exemplo a uma escolha específica da família.
- `gerarRoteiroRotina` recebe tema, idade, nome da rotina, atividades e a opção avatar; não recebe aparência confirmada. Um título contendo nome não é fonte de gênero ou aparência.
- `apps/web/src/lib/ludico/rotina-cards.ts:137–139` valida criança/família lendo id. Não foi alterado; ausência de gênero não é convite para completar esse campo.
- Em `gerar.ts`, sem referência visual, a descrição do mascote retornada pelo modelo alimenta uma nova imagem. Com referência, o ilustrador a preserva. Essa decisão explica por que uma descrição inventada pode ser propagada a todos os cartões, mas não confirma qual caminho foi usado naquele incidente.

## INFERÊNCIA

O exemplo feminino fixo e a falta de uma regra explícita para tema genérico são causas plausíveis de viés no roteiro. **Não é possível afirmar que foram a causa específica da imagem relatada no Preview**, sem conferir a entrada real da geração, o modo avatar/mascote e a referência efetivamente selecionada. Um avatar previamente incorreto também continuaria a ser preservado pelo caminho com referência.

Não há fundamento para resolver o relato desenhando automaticamente um menino. A informação disponível não confirma isso.

## Correção local aplicada

**Somente `apps/web/src/lib/ludico/gerar.ts` mudou funcionalmente.**

1. Exemplo principal passou a mascote ficcional não humano, sem inventar aparência da criança.
2. Sem avatar e com tema genérico reconhecido, o personagem novo é um pequeno robô, explicitamente mascote não humano e sem gênero atribuído. Não representa uma aparência presumida da criança. O campo de mascote retornado pelo modelo é normalizado para esse caso.
3. Tema específico legítimo permanece livre: uma princesa escolhida pela família continua permitida como personagem ficcional. Não define gênero da criança. Esse controle positivo foi mantido também na regressão existente.
4. Com avatar, o roteiro usa “a própria criança”; prompts preservam a identidade da referência, sem completar traços por nome, idade ou interesse.
5. Tema, título, atividades, descrição do mascote e cena passaram a JSON de dados, com política fixa separada. Não são promovidos a instrução do provedor. Não houve mudança no gerador central ou nos modelos.
6. Referências, cenas e imagens existentes continuam preservadas nos retries. A correção de prompt não redesenha automaticamente um cartão já pronto.

Lista fechada de temas genéricos: vazio, “dia a dia”, “do dia a dia”, “cotidiano”, “rotina do dia a dia”, “sem tema”, “neutro”, com normalização de espaço/caixa/acento. Texto não reconhecido não é silenciosamente substituído por outro tema.

Nenhuma mudança em Perfil, gênero, idade, avatar cadastrado, actions/API, UI, listagem, títulos, banco/esquema, skills, Core, Stripe, flags ou produção. Sem chamadas adicionais ao modelo, à imagem, ao Storage ou ao banco.

## Testes executados

| Rodada | Resultado | Evidência |
|---|---|---|
| Focal antes de alterar | 2 passaram / 9 falharam / 0 pulados | `ANTES.json`, `identidade.test.ts` |
| Focal final, mesmos 11 oráculos | **11/11** | `DEPOIS-FINAL.json` |
| Regressão existente inicial | 93 passaram / 1 falhou | `REGRESSAO.json` |
| Regressão existente após preservar tema específico | **94/94** | `REGRESSAO-FINAL.json` |

A falha da regressão inicial exigia preservar a possibilidade de princesa no tema escolhido. **O teste não foi reescrito.** O contraste foi restaurado uma vez, condicionado explicitamente à escolha de princesas pela família; o default genérico permanece neutro.

Casos focais: exemplo fixo removido; nome e idade sem inferência de gênero; ausência de avatar/tema específico; avatar como referência; tema princesas aceito; dados com comandos serializados; descrição humana inventada não utilizada para novo mascote genérico; identidade da referência; arte salva sem regeneração.

Provider textual, imagem e Storage são falsos; `fetch` bloqueia rede. Os testes exercitam os construtores reais de prompt, normalização e ilustrador com duplos. **Não provam imunidade absoluta a prompt injection**, qualidade visual do modelo, fidelidade de um desenho real ou funcionamento em produção. JSON reduz ambiguidade entre dado e instrução; não constitui uma barreira completa a um modelo que ignore a política.

Comandos e configurações estão nos arquivos `vitest.config.mts` e `vitest.regressao.config.mts` desta pasta. A regressão cobre `rotina-cards.test.ts`, `gerar-persistencia.test.ts` e `rotina-visual.test.ts`, todos sem alteração de seus oráculos.

## Limitações e próxima prova

- **Imagens antigas:** continuarão iguais. É necessário escolher uma nova geração de modo explícito; retry que preserva arte pronta não a corrige. Nenhuma limpeza/exclusão automática foi feita.
- **Avatares antigos:** a referência existente continua autoridade visual, mesmo que tenha sido escolhida ou criada incorretamente. Não alterar avatar com base em inferência sobre o nome.
- **Títulos e textos legados:** não são renomeados nem recalculados nesta fatia.
- **Novos desenhos:** exigem avaliação visual no Preview autorizado. Confirmar modo e referência antes de chamar o resultado “corrigido”.
- **Latência/tokens:** não houve medição real. Quantidade de chamadas permanece a mesma no código; texto dos prompts mudou. Não prometer mesma latência ou qualidade com base nos testes falsos.

O integrador executa typecheck/lint/build e decide a integração; resultados não são presumidos aqui. Rollback local: reverter somente o diff de `gerar.ts`; não há migração nem alteração de dados para desfazer.

PEND: nenhuma ficha criada/editada/encerrada nesta subfrente. O integrador concilia o achado com PEND-004 e o relatório do Preview. Nenhum gate foi encerrado por este laboratório.
