# Revisão independente D — telemetria V4

23/11/2026. **Somente leitura**, sem código funcional, teste novo, rede, ambiente ou banco. Evidência de caso consultada: apenas `outputs/ayla-integrada-v4-20261123/root/metricas-corrigidas-v4.json`, sete cenários inteiramente fictícios. Leitura do teste não equivale a nova execução independente.

**Veredito: PASSOU COM RESSALVAS para a métrica devolvida pelo produtor; persistência operacional por tentativa NÃO comprovada.** Não é veredito de produção nem fechamento de G03/G07/G08.

## O que a correção prova no recorte sintético

Em `apps/web/src/lib/ayla/experimental.ts:1322`, `medirGeracao` soma cada invocação, duração e tokens conhecidos, registrando falha com tokens `null` e `tentativasSemUso`, sem inventar consumo zero para a tentativa. O retorno inclui `geracoes`, `motivoRegeneracao`, `motivoPiso` e flags (`:1727`). O helper de retentativa chama a função medida novamente (`:1502`); vazios, recuperação de envelope e regeneração passam pelo mesmo medidor (`:1511`, `:1521`, `:1581`).

A evidência fictícia2 contém duas gerações, tokens11+19 de entrada e7+13 de saída, motivo `diagnostico/afirma_condicao`, fala final aceita e somente os seus campos/ramos. A fictícia3 contém os mesmos tokens, motivo inicial diagnóstico e motivo de PISO clínico, sem campos/ramos rejeitados. A fictícia6 registra tentativa que lançou exceção com uso desconhecido; a7 registra falha da regeneração e PISO. A troca dos metadados pelo último envelope aceito e a limpeza no PISO estão no código (`:1595` e `:1621`). Não encontrei conteúdo da família nos novos campos de motivo, somente códigos/fronteira.

`geracoes[].resultado="retornou"` significa retorno do provider, não aprovação de segurança ou utilidade. Os agregados de tokens são **soma do uso conhecido**: com `tentativasSemUso>0`, o total operacional/custo completo permanece desconhecido. A contagem é de invocações do produtor, não de retries internos de SDK, classificador ou transporte WhatsApp.

## Para onde a métrica realmente vai no código

| Destino/caminho | O que chega | Limite comprovado em leitura |
|---|---|---|
| WA experimental normal (`orchestrator.ts:4647`) | `meta: {...exp.metrica}` integral | `enviarEPersistir` coloca em `ayla_send_log.payload.meta` (`:6956`), mas update/insert `:6963–6965` não conferem `error`/recibo. É intenção de persistência, sem garantia de escrita. |
| WA pós-trial (`:3048`) e história após objetivo (`:2311`) | A mesma métrica integral em `meta` | Mesma limitação da auditoria; sem prova de execução desses ramos. |
| Escolha de objetivo de história (`:4601–4609`) | Chama `publicarOfertaObjetivoHistoria` sem a métrica | Esse helper não recebe `meta`. No fallback texto há somente oferta/canal (`:7077`); não há prova de retenção das gerações nesse ramo de entrega. |
| `ayla_messages.metadata` | Estado de continuidade explícito, separado de `meta` | `registroDeEnvio(...params.metadataMensagem)` (`:6980`) não incorpora automaticamente a telemetria. Não afirmar que gerações estão no histórico da conversa. |
| `turno_externo`/`registrarLLM` (`:4348–4355`) | Uma chamada com tempo/tokens somados e `desfecho:"ok"` | Não leva número real de tentativas, array, motivos ou sinal de uso desconhecido. `turno-rastro.ts:129` apenas adiciona essa entrada; a persistência do rastro não recupera os campos ausentes. `ok` aqui não prova primeira tentativa saudável nem ausência de PISO. |
| `api_calls` (`experimental.ts:1698`) | Tokens conhecidos agregados, sem `meta` adicional | `billing/logar.ts` aceita meta e confere erro, mas o chamador não passa gerações/motivos/uso incompleto. Essa linha isolada pode ser confundida com custo completo. |
| Simulador Admin (`app/admin/inteligencia/actions.ts:149–163`) | Texto, contagem, tokens e tempos agregados | Não devolve ao cliente os novos detalhes por geração/motivo. A bancada própria preserva `respostaCompleta`/`metrica`, o que não prova suporte da UI Admin. |

O caminho de eventos registra motivo de regeneração/PISO (`experimental.ts:1567`, `:1606`), sem conteúdo. `logEvent` tenta persistir warn/error e `persistir:true`, porém `lib/log.ts:61–68` também não verifica o erro devolvido pelo insert. Isso não substitui recibo de auditoria. Nenhum dado real foi consultado para provar gravação.

Há ainda um limite de falha total: as métricas ficam locais ao produtor; se as tentativas principais falham ou o texto continua vazio, retorna `null` antes do retorno métrico (`:1528–1533`, `:1791–1798`). Os sete cenários cobrem retorno final, inclusive PISO; não provam retenção do lote sem resposta. Não confundir isso com a tentativa falha recuperada que já está corretamente representada.

## Proposta mínima ao integrador, sem implementação por D

Reutilizar a métrica como fonte única: carregar o resumo por tentativa/uso incompleto/motivos para o rastro existente (ou declarar sua entrada agregada como tal), sem somar duas vezes os mesmos tokens; transportar o mesmo envelope pela porta de objetivo; conferir e sinalizar a escrita de auditoria sem desfazer um envio já aceito. `api_calls.meta` já pode qualificar a soma como parcial quando houver uso desconhecido. Caso a garantia inclua falha total, capturar o lote também na saída de falha, sem conteúdo e sem novo armazenamento.

Não é necessário criar outra biblioteca, novo rastro de conteúdo ou teste de família real. Antes do freeze, testes de contrato com DB/transportes controlados podem conferir passagem do envelope e erro devolvido de insert, sem send real. Não foram adicionados nesta revisão para evitar alteração de escopo/código congelando. A integração deve decidir o recorte e registrar o que continua pendente. Nenhuma alegação sobre Web, persistência em produção, latência operacional ou custo completo decorre desta revisão.
