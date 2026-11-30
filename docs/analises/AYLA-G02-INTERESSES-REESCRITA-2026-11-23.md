# G02 — leitor de interesses e reescrita não aplicada

23/11/2026. Frente B. Baseline, proposta e correção mínima local autorizada, após congelamento do lote de adaptações. A reabertura funcional limitou-se a `interesses.ts` e seu teste. Nenhum módulo do reducer ou novo writer foi alterado.

**Veredito: PASSOU COM RESSALVAS LOCALMENTE, sem fechamento de G02.** O leitor anterior falhou: o reducer preservava o registro com `reescrita_aplicada=false`, mas o leitor ignorava o sinal quando a fonte continuava dentro de 90 dias. A correção passa 23/23 testes específicos e o replay das três mesmas contraprovas congeladas. Produção não foi alterada ou verificada.

## Baseline independente

`g02-c2-interesses-reescrita-baseline.config.mts` / `.test.mts` executam o reducer real e o leitor real, com fontes familiares fictícias e datas explícitas. Sem banco, rede, LLM ou produção. As unidades são construídas pelo reducer com origem/citação válidas; o teste não injeta manualmente a flag.

`outputs/g02-c2-interesses-reescrita-20261123/baseline.json` preserva estado canônico, leitura e hashes. `vitest-baseline.json` registra quatro diagnósticos:

| Caso | Resultado |
|---|---|
| `como_e` / coleção `temas` | Fonte de 10/11 chega depois de fonte de 20/11. Reducer marca false, mas leitor oferece os dois como atuais em 23/11. |
| `gostos.hiperfocos` automático | Mesmo defeito, sem depender da coleção manual. |
| `gostos.nao_gosta` | Negativa não aplicada é oferecida como nova evitação. |
| Controle legítimo | Reescrita true com fonte posterior substitui normalmente; adições com null continuam qualificadas. |

As três primeiras reproduzem falhas; passar o teste diagnóstico não homologa o comportamento. Ambas as datas têm menos de 90 dias: a proteção por idade do relato não basta. O hash pré-correção do leitor continua `9b6eb8ed739cbc8c92b2f5814020c7eba21d7d245ff7d2cab1303b0f313fd170`, correspondente ao pacote anterior congelado.

## Correção mínima autorizada

1. Em `lib/kolo-vivo/interesses.ts`, tratar **somente false explícito** como registro de atualização não aplicada, antes da qualificação como atual/evitação. Deslocar para `semConfirmacao`, com motivo próprio, sem alterar natureza, certeza, ID, fonte, data, confirmação ou observação.
2. Preservar retirada explícita e estado substituído como dimensões anteriores. Não chamar false de histórico pela idade do dado, nem inventar `evitar` operacional.
3. O texto de contexto deve identificar esse motivo como atualização não aplicada automaticamente, sem listá-lo entre interesses atuais ou novas evitações. Preservar o orçamento textual existente; não acrescentar consulta nem modelo.
4. Adicionar contraprovas aos testes do helper para coleção e subcampo automático, origem/data intactas, negativa não promovida, e controles true/null/legado. O reducer e seus autores permanecem intocados.

Escopo funcional executado: somente `apps/web/src/lib/kolo-vivo/interesses.ts` e `interesses.test.ts`. A condição false desloca o item para `semConfirmacao` com `motivo=reescrita_nao_aplicada`; o rótulo português indica atualização não aplicada automaticamente, sem uso como preferência atual ou nova evitação. IDs, fonte, data, natureza, certeza e estado não são alterados. Retirada/substituição explícita e histórico declarado mantêm suas dimensões anteriores. true e null preservam a leitura legítima.

`vitest-depois.json` registra **23/23** no helper. `g02-c2-interesses-reescrita-replay.test.mts` reutiliza diretamente os envelopes JSON congelados do baseline: não recria os fatos nem troca a fonte/data para facilitar o teste. `vitest-replay-depois.json` registra **3/3** das mesmas contraprovas e `depois-replay.json` preserva as leituras novas. Essas condições são relacionadas aos casos do helper; não somar como amostras independentes. ESLint dos dois arquivos e diff-check passaram. Não foi rodada regressão ampla/TypeScript global WIP.

O manifesto do pacote anterior permanece como fotografia histórica com seus hashes originais. A nova entrega tem baseline e hashes próprios, aguardando revisão central. Não se presume que a existência dos arquivos prove seu carregamento no runtime.

Nenhuma produção, publicação, ficha de pendência ou pacote de adaptações foi alterado nesta etapa. A compatibilidade de todos os consumidores, os demais writers legados e a aprovação do G02 continuam com a integração central. Este trabalho não impede uma prévia G08 com limites explícitos, nem a transforma em aprovação de produção.
