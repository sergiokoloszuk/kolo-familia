# Cansaço — candidata local do WhatsApp oficial

29/11/2026. Branch `codex/dashboard-demo-20261201`, HEAD `488d52f5bad3cff6861ce68370f44e6316c2218f` + alterações locais. **PASSOU COM RESSALVAS no laboratório. Não homologa G02/E2, voz, Preview nem produção.**

## FATO — causa e correção mínima

A baseline congelada de 28/11 demonstrava que 12 mensagens da irmã expulsavam a fonte de cansaço do contexto do alvo. Replicada antes da alteração: **3/4**, com o mesmo hash do teste `4a42c64a4dbe3ff7ceb6f6e4635d4fe8dfdd85d3649916a7d661713f87b338ce`. O teste copiado em `integracao.test.ts` continua byte a byte igual; os quatro oráculos não foram redefinidos.

Somente quatro fontes funcionais foram alteradas/criadas nesta subfrente:

| Arquivo | Alteração |
|---|---|
| `apps/web/src/lib/ayla/disponibilidade-inbound.ts` (novo) | Leitor de mensagens originais, família+membro+inbound, páginas de 50 até o último sinal reconhecido. Reutiliza `inferirDisponibilidadeAdulto`. Fonte id/data/literal, empate contraditório incerto, erro não vira disponibilidade aberta. Writer de atribuição por snapshot individual, com confirmação de linha |
| `apps/web/src/lib/ayla/experimental.ts:575` | Consulta focal junto a perfil/eventos; política canônica no system, fonte citada no user; simulações não recebem id/data inventados. Contabiliza consultas do leitor |
| `apps/web/src/lib/ayla/lote-inbound.ts:116,229` | Retorna também as linhas já claimadas, antes de concatenar. Sem nova consulta |
| `apps/web/src/lib/ayla/orchestrator.ts:4299–4345` | Antes de gerar a resposta oficial, atribui cada inbound individual pelo resolvedor existente. Não usa um filho para o lote inteiro. Se não há linhas do lote, recupera somente o inbound atual por id+família+direção. Falha conserva modo prudente; falha conjunta do oficial evita retorno ao Legacy nesse caso |

`DIFF-RUNTIME.patch` contém apenas hunks dos três arquivos rastreados. Não foi copiado o orquestrador inteiro. Novo helper está no caminho acima e no manifesto por hash. Nenhum arquivo Web, Lúdico, contrato comercial, Stripe, flag, migração ou PEND foi editado nesta subfrente.

## FATO — identidade, origem e confirmação

- A atribuição reutiliza `resolverMembroAlvo`, sem chamada ao modelo. Ambiguidade fica sem membro; nenhum primeiro filho automático.
- Cada linha tem texto/id/data próprios. Contexto pode continuar de uma linha explicitamente resolvida para a seguinte; outra criança nomeada muda apenas a linha correspondente.
- Valida que o membro pertence à família. Update exige id+família+direção inbound+texto literal+created_at e membro ainda null.
- Zero linhas exige releitura que confirme o mesmo id/membro/literal/data; conflito, exclusão, correção ou erro devolvem falha. Não sobrescreve membro já confirmado diferente.
- A fonte da disponibilidade é inbound. Outbound/carry não reabre energia, nem restaura fonte editada/excluída. A data original não é recarimbada como hoje.
- Quando fala atual e fonte validada coincidem integralmente no mesmo escopo e estado, mantém id/data originais. Prefixo de 240 caracteres igual não basta. O literal integral é usado somente para comparação local e não é projetado; o contexto cita no máximo 240 caracteres.
- Mensagem atual simulada ou concatenação sem identidade literal comprovada fica com id/data null; isso não é confirmação de gravação.

## FATO — resultados executados, separados por camada

Comando: `node node_modules/vitest/vitest.mjs run --config outputs/cansaco-oficial-correcao-20261129/vitest.config.mts --reporter=json --outputFile=outputs/cansaco-oficial-correcao-20261129/DEPOIS-FINAL.json` (executável Node do runtime local).

**35 testes passaram; 0 falharam; 0 pulados.**

| Camada | Quantidade / evidência | O que prova e o que não prova |
|---|---|---|
| Baseline preservada | 4/4, `integracao.test.ts` | T02 corrigido sem trocar o critério. T03 continua demonstrando o limite da janela antiga como controle; não é teste que deveria mudar |
| Leitor e writer compartilhados | 21/21, `leitor-writer.test.ts` | Irmã 12/120; neutros do alvo 12/120; reabertura; datas antes de UUID; empate contraditório; negação/citação/outbound; família/membro/futuro; leitura falha; fonte corrigida/excluída; simulação; atribuição de dois filhos; ambiguidade; escrita falha; conflito; replay e exclusão |
| Montador oficial real, provider falso | 10/10, `oficial-ampliado.test.ts` | Política no system, fonte no user, 3 turnos neutros, 12/120 por alvo/irmã, reabertura, simulador, falha de leitura/escrita sinalizada e falha conjunta do provider |
| Webhook/orquestrador inteiro | **Não executado nesta subfrente** | O writer e a geração oficial foram exercitados, mas o novo hunk de chamada/fallback não tem prova operacional completa aqui |
| Modelo real / voz / produção | **Não executado** | Não são novas sete conversas nem validação clínica/comportamental |

O harness compartilhado não representa `.range` com offset nem ordenação composta corretamente. **Não foi modificado.** O duplo próprio `duplo-focal.ts` emula esses operadores para a leitura focal e bloqueia rede; não é PostgreSQL e não prova RLS. Fixture com UUID contrário à ordem temporal e empate contraditório evita um falso verde por ordenar só id.

## FATO — falhas e fallback

Leitura/atribuição indisponível não produz estado aberto nem atribui à família um relato que ela não fez. O prompt recebe uma política fixa prudente, separada de fatos citados. A checagem de continuidade também é aguardada no catch do oficial, para não perder o erro se outra operação falhar em paralelo.

Se o oficial devolver null e a continuidade estiver indisponível, o novo hunk do orquestrador retorna somente: “Não consegui conferir nosso contexto agora. Podemos continuar sem acrescentar tarefas. O que você precisa neste momento?”. Não entra no Legacy nesse ramo. **O texto e o hunk foram inspecionados; a execução completa desse retorno ainda precisa do ensaio integrado.**

Portas de segurança anteriores foram preservadas; não foram acrescidas instruções de primeiros socorros. Os testes desta subfrente neutralizam fronteiras para isolar transporte: não provam segurança em emergência. Quando disponibilidade é conhecida e o oficial falha por outro motivo, o fallback histórico permanece; a paridade geral do Legacy continua pendência distinta.

## INFERÊNCIA / limitações C2 que permanecem

1. Paginação `.range` usa offset e não é snapshot transacional. Inserção/exclusão concorrente entre páginas pode deslocar linhas; a prova sem concorrência não homologa leitura íntegra sob todas as intercalações. Corrigir isso exigirá teste específico e conciliação G02, sem inventar RPC ou migração nesta fatia.
2. Validação de família/membro e update são statements distintos. Não há atomicidade global com correção concorrente do cadastro. O snapshot literal protege a linha contra replay de texto antigo; não constitui uma transação de toda a conversa.
3. Lotes previamente claimados por worker cancelado podem não reaparecer em `turno.linhas` do worker seguinte, embora o texto seja recomposto pelo histórico. Não se atribui um único id a esse texto recomposto. Isso precisa da prova integrada G02 dos casos de rajada/retomada, sem declarar todas as portas corrigidas.
4. Um estado derivado depende dos sinais reconhecidos pelo helper atual. A leitura não transforma linguagem não reconhecida em “energia voltou”. Correções semânticas formuladas em outra mensagem, em vez de alteração/exclusão da fonte, continuam limitadas ao contrato reconhecido; não se implementou novo interpretador.
5. Não houve escrita no banco descartável, banco real nem Preview; nenhum deploy foi realizado por esta frente.

## Custo e latência — sem estimativas disfarçadas de medição

**FATO no duplo:** fonte após 120 neutros do próprio alvo exige 3 páginas; após 120 mensagens da irmã exige 1 página. O leitor soma validação do membro: **4 e 2 consultas**, respectivamente. Não acrescenta chamada ao modelo. Com fonte próxima, são 2 consultas novas do leitor.

**Custo previsto do writer:** validação de cada membro distinto + update por linha; normalmente 2 consultas para um inbound novo. Replay idêntico acrescenta releitura depois de zero linhas. Porta degradada sem linhas do lote acrescenta a recuperação do inbound atual. Essas queries são anteriores ao gerador e não estão incluídas no contador interno `exp.metrica.consultasBanco`; não somar somente o contador do gerador como custo total.

**Não medido:** tempo de banco, p50/p95, tokens reais e custo de rede/índices. Sem sinal reconhecido, precisa alcançar o fim da busca; o pior caso cresce com o histórico do alvo. Não declarar latência aprovada antes de medir no Preview isolado.

## PROPOSTA — integração e reversão

- Responsável central executa typecheck/lint/build e regressões do orquestrador, membro, lote e simulador; resultados não são presumidos neste relatório.
- Repetir prova em Preview isolado, com dados fictícios e sem envio WhatsApp real, antes de homologar escrita/leitura. Reproduzir exclusão/correção entre páginas e worker cancelado de lote.
- Manter G02 e E2 abertos até percurso completo e conversas reais de avaliação. Produção continua sem comprovação nova.
- Reversão: retirar somente os hunks próprios do patch e o helper, preservando alterações Web/Lúdico/comerciais dos outros agentes. Não foi aplicada migração nem alterado dado; rollback local de código não exige apagar dados familiares.

**PEND:** nenhuma ficha criada/editada/encerrada. Integrador deve ligar esta prova a PEND-018 (C2/identidade/procedência) e PEND-229 (cansaço/voz), preservando o registro da baseline e as limitações acima.
