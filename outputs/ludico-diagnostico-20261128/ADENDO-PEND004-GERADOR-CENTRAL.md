# Conciliação com o incidente anterior de geração — somente leitura

28/11/2026. Checkout `codex/dashboard-demo-20261201`, HEAD `488d52f5bad3cff6861ce68370f44e6316c2218f` + diff local.

## FATO — evidência histórica registrada

A ficha PEND-004 registra incidente de **16/11/2026** no qual o roteiro textual havia sido gerado, a rotina tinha zero cartões e o portão corretamente a deixou em erro. A mesma ficha registra avatar e Storage íntegros e um smoke sintético no endpoint `/v1/images/edits` com **400 `invalid_value`: modelo `gpt-image-1` inexistente**.

A PEND registra correção no gerador central, publicação pelo **PR #160**, squash `0ae4a8d`, deploy concluído e conferência histórica do SHA pelo health em 16/11. Isso é a evidência histórica da ficha; esta subfrente não refez consulta ao health nem verificou o runtime atual. A ficha conservou como pendência o reteste humano e a prova de imagens persistidas/visíveis na reabertura.

## FATO — código atual e relação com a main

Os arquivos abaixo estão byte a byte idênticos ao conteúdo da `main` referenciada nesta missão, SHA `37d61eabceb63b1abddf834792aa7c7818f3e88f`:

| Arquivo | SHA-256 atual e da main referenciada |
|---|---|
| `apps/web/src/lib/imagem/generate.ts` | `3495cea40e26f6ced02e4c558a00a354d4b9dad64369bd7dbce43e9520d4e7b4` |
| `apps/web/src/lib/imagem/models.ts` | `b07c80925c5be8139a2f8e9417bec73604eca51ba4248acef5e366b17163c23e` |

Nenhum dos dois foi alterado nesta frente.

- `models.ts:7–11`: cadeia padrão `gpt-image-2.5-sunburst → gpt-image-2.5-flare → gpt-image-2`.
- `models.ts:14/31`: `gpt-image-1` é excluído da cadeia mesmo se aparecer na configuração legada.
- `models.ts:20–34`: configuração pode antepor modelos; os padrões continuam anexados e duplicatas são removidas. Somente nomes de variáveis vistos no código: `OPENAI_IMAGE_MODELS`, `OPENAI_IMAGE_MODEL`. Nenhum valor foi lido.
- `generate.ts:37`: a cadeia vem do resolver central.
- `generate.ts:137–163`: itera os modelos e registra o realmente utilizado/tentado. Usado por geração em 234 e por edição com referência em 331.
- `models.ts:45–50`: fallback ocorre em modelo removido/indisponível, 429 ou 5xx. Moderação e contrato inválido não são contornados trocando de modelo.

A cadeia acima é a **padrão do código**. A ordem efetivamente usada em um deployment pode incluir configuração; não está comprovada por esta leitura e não deve ser tratada como dado de produção.

## INFERÊNCIA — relação com o incidente de 28/11

Uma falha de modelo/provider pode interromper a geração antes das falhas de persistência parcial encontradas agora. Porém, **não há evidência de que a ocorrência de 28/11 repita o modelo desligado de 16/11**: o código atual auditado já contém a correção e filtra aquele modelo.

Também não se pode concluir que o rollout publicado usa esses arquivos apenas por ancestralidade; foi feita comparação de conteúdo com a main referenciada, mas runtime publicado ainda precisa de evidência própria.

## PROPOSTA — próxima verificação autorizada no Preview

Correlacionar o turno fictício com os rastros existentes:

- `imagem_geracao_falhou` em `generate.ts:182`, com `feature`, `endpoint`, `status`, `code`, `request_id`, `modelos_tentados`;
- `imagem_modelo_fallback` em `generate.ts:206`, com `modelo_usado` e `modelos_tentados`;
- resultado do roteirista, upload no bucket privado, referências gravadas e assinatura na reabertura, sem exportar prompt, imagens ou dados familiares identificáveis.

Separar explicitamente a causa upstream comprovada daquela ocorrência das perdas de sucesso parcial e da recuperação de URL. Não alterar modelos/configurações por suposição. Esta conciliação não autoriza mudança no gerador central, ambiente, produção ou banco.
