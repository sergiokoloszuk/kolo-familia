# G04 — correção local do ranking de mercado e pacote editorial pendente

23/11/2026. Implementação local autorizada após revisão central do [baseline e proposta](AYLA-G04-MERCADO-2026-11-23.md). Sem rede, LLM nova, banco real, alteração de Core, skills, writers/C2, UI ou produção.

## O que mudou e por quê

`apps/web/src/lib/conhecimento/aderencia.ts` agora compara raízes normalizadas de palavras comuns dos dois lados, em vez de aceitar qualquer palavra que comece pelo radical. Compra não casa com compreender. Prefixos ficam restritos às famílias editoriais explícitas; expansão inversa de prefixo foi removida, impedindo cheio→cheiro. As modalidades sensoriais som/ruído, textura/toque e cheiro não são equivalentes apenas por compartilhar o domínio.

Termos genéricos de pedido/circunstância, como durante/minutos/precisa/ajustar/apoiar, não sustentam a convergência de uma indicação clínica. Início de tarefa exige sinal de tarefa/participação e não é inferido de “começou a chorar/falar”. Condições explicitamente negadas em construções cobertas deixam de reforçar a fonte dessas condições; “não fala” e “não consegue começar a tarefa” permanecem queixas consultáveis. Trata-se de regra determinística limitada, não compreensão universal de negação, ironia, citação ou sujeito.

Cada campo é tokenizado e normalizado uma vez antes de comparar termos, evitando repetir esse trabalho a cada termo. Não foram adicionados parâmetros de contexto, IDs de unidades no algoritmo, biblioteca, modelo, round-trip ou log de conteúdo. `recuperar.ts` permanece byte a byte com hash `65ff3268d9788e3bbdc1a25e46b9eebee2f20b54d204d4135b3bdd871bb7bce5`. Contratos de array retornado, revisão/hash e `aoAbster`/`aoFalhar` foram preservados.

## Resultado no corpus, antes de qualquer intervenção editorial

O artefato final é [depois-codigo-v3.json](../../outputs/g04-mercado-20261123/depois-codigo-v3.json). `depois-codigo.json` e `depois-codigo-v2.json` preservam tentativas intermediárias; não são a versão de entrega. A primeira tentativa ainda permitiu unidade de auto-observação no contraste de fila, corrigida antes da versão final. Não ocultar essa substituição temporária de falso positivo.

| Cena | Antes | Depois final |
| --- | --- | --- |
| Mercado2 v1/v2 | Tarefa34p + quietude24p. | Vazio com `sem_pertinencia`; mesmas101 candidatas antes da idade/39 elegíveis. Não completa top2. |
| Mercado4 v1/v2 | Tarefa34p + exploração sensorial32p. | Vazio com `sem_pertinencia`; mesmas114 candidatas/43 elegíveis. Não troca por outra fonte. |
| Fila explicitamente sem recusa de tarefa | Tarefa56p + desistência após falha35p. | Vazio com `sem_pertinencia`. |
| Recusa real de tarefa | Tarefa86p. | Mesma unidade,71p. |
| Quietude livre e exploração de materiais reais | Unidades desses temas selecionadas. | Seleção temática preservada,110p/113p; a qualidade editorial continua pendente. |
| Poucas palavras | L02 C01,176p. | Mesma unidade,176p. |
| Pedido genérico | Vazio. | Vazio. |

O contraste curto de fila mantém a unidade genérica de conexão na crise que já vinha no baseline (12p), sem introduzir fonte nova. É um limite: a seleção não prova referência específica para espera nem adequação clínica da unidade. Não foi “corrigida” silenciosamente por remoção editorial. A aceitação deste pacote de código cobre os quatro falsos positivos reproduzidos e os contrastes exercitados; não homologa todo o corpus.

As candidaturas SQL e seus textos/status são iguais aos do baseline. Não houve aplicação em memória da proposta de arquivamento, além do estado de teste dos três rascunhos que a fixture D já declarava desde o início. Quando a seleção é vazia só há a primeira consulta; quando há seleção, permanecem as duas consultas atuais. A comparação é sintética e não mede P50/P95 de Web/WhatsApp ou custo real de banco/modelo.

## Regressões e validações executadas

| Prova | Resultado observado | Limite |
| --- | --- | --- |
| Testes diretos `aderencia.test.ts` e `recuperar.test.ts` | **77/77**, [vitest-diretos.json](../../outputs/g04-mercado-20261123/vitest-diretos.json). | Incluem positivos/negativos e revisão/fallback/abstenção; não são77 famílias nem chamadas reais. |
| Corpus anterior da primeira correção | **7/7 seleções exatas preservadas**, [regressao-anterior.json](../../outputs/g04-mercado-20261123/regressao-anterior.json). | C2/C3/C4 de comunicação, hostilidade, transição, poucas palavras e pedido genérico; mesma fixture. |
| Corpus mercado | **4/4 replays +7 contrastes** registrados no depois final. | Não somar versões com enunciados iguais como amostras independentes. |
| TypeScript | `node node_modules/typescript/bin/tsc --noEmit --incremental false --project apps/web/tsconfig.json`: **saída0**, executado separadamente. | Fotografia do checkout compartilhado naquele instante; integração central continua necessária. |
| ESLint dos três arquivos editados | **Saída0, zero erros, três warnings** de `_versao` não usado nos testes de revisão anteriores. | Não ampliar o diff para limpeza sem relação com o defeito. |
| Suíte completa `src/lib/conhecimento` | **205/206; uma falha**, [vitest-conhecimento-final.json](../../outputs/g04-mercado-20261123/vitest-conhecimento-final.json). | Falha em `extrair.test.ts:299`, guarda literal do import antigo em `conversar/actions.ts`, alterado pela frente C2. Não editar teste de outra frente nem declarar a suíte verde. Os77 diretos são subconjunto, não acréscimo a206. |

Comandos dos testes Vitest foram executados em `apps/web`, usando `node ../../node_modules/vitest/vitest.mjs run ... --reporter=json --outputFile=...`. Replays usaram Node com `--experimental-transform-types`, sem `--env-file`. Baseline original e simulações D foram preservados por hash. O integrador deve revisar diffs e reexecutar consumidores/canais sobre a integração atual antes de congelar nova candidata.

## Quarentena editorial proposta — separada do código

[g04-mercado-quarentena-PROPOSTA-2026-11-23.json](../documentos-ayla/g04-mercado-quarentena-PROPOSTA-2026-11-23.json) é um lote local **por ponteiro**, sem texto de unidade duplicado. Para BP-FOC-04 e BP-SEN-05, identifica ID/versão/status/hash antes e propõe apenas `status: arquivado`, um valor existente. Aprovação humana está pendente; nenhum banco, snapshot ou fixture foi modificado. A validação exige conferir novamente a revisão antes de qualquer aplicação; não fornece recibo de aprovação nem executor automático.

Motivos: condições/tempos de descanso precisam de conferência da fonte; texto de bebês/exploração diverge de público/metadados do segundo registro. Arquivar é proposta de indisponibilidade durante revisão, preservando ID/fonte/revisões; não é correção factual do material. Reativar exige curadoria humana e rastreabilidade da revisão pelo mecanismo editorial existente, cuja suficiência operacional pertence a G01/PEND-100. Os hashes de PDF dessas duas unidades não estão comprovados neste pacote.

BP-TRA-11 mantém uso legítimo; não é proposta de retirada por ter aparecido indevidamente no mercado. A bibliografia capturada registra Siegel/Bryson e a fixture D usa etiqueta “pós — BP derivada”: o lote explicita a conciliação pendente sem alterar a origem original ou afirmar leitura direta da pós.

## Veredito e dependências

**PASSOU COM RESSALVAS — correção local dos defeitos reproduzidos.** Falta integração central, resolver a guarda de teste afetada pela C2, nova revisão das respostas e aprovação da Karina. G04 permanece aberto. Sem prova ou publicação em produção e sem baixa de PENDENCIAS nesta frente.

Não confundir abstenção correta com biblioteca completa, ranking com curadoria, status com aprovação, hash com uso semântico ou redução de consultas com prova de latência. Aplicação futura de qualquer override editorial deve ser declarada no artefato da bancada correspondente.
