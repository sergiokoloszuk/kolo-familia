# G02 — revisão do Diário: origem autenticada e replay conferido

23/11/2026. Correção local autorizada após a revisão independente da entrega
de 33 testes. **A entrega anterior não provava origem RAW dos diários antigos.**
O schema não distingue app original de app já polido, e o status aprovado na
fila também não comprova contribuição no Perfil. Essas lacunas foram corrigidas
na candidata; nenhum gate foi encerrado nem produção acessada.

## Origem certificada, sem novo armazenamento

`origem-diario.ts` exporta `ReciboOrigemDiario = {versao:1,capturadoEm,assinatura}`.
O HMAC-SHA256 usa o segredo servidor já existente SUPABASE_SERVICE_ROLE_KEY,
propósito `kolo.diario.raw.v1` e uma tupla estável com família, membro, ID do
diário, data do episódio, conquista, desafio, observação, possível gatilho
e instante de captura. A comparação usa `auth/segredo.segredoConfere`.
Nenhuma chave foi lida de arquivo ou exibida nesta execução; os testes usam
apenas segredo fictício em ambiente temporário e o restauram no fim.

`registrarDia` continua autenticando/validando alvo e preservando RAW. A mesma
escrita devolve ID e campos persistidos; a ação confere correspondência com o
relato submetido **antes de assinar**. Não há query serial nova para a prova.
A captura é datada no servidor; o navegador não escolhe esse instante.

O retorno agora é `{diarioId,provaOrigem?,avisoPerfil?}`. Sem segredo disponível
o diário continua salvo, mas não há certificado nem oferta automática de Perfil;
os dois consumidores mostram aviso específico sem cancelar o registro.

O proponente aceita IDs e certificado; relê o diário autorizado, origem app,
e valida MAC contra o conteúdo/escopo persistidos antes de criar fonte familiar
ou chamar o extrator existente. Fonte `diarios:<uuid>`, papel família, `em`
igual a **capturadoEm autenticado**, distinto de created_at antigo e da data
do episódio. A extração continua estrita e a classificação de áreas não
substitui texto original.

O certificado é guardado em `origem_detalhe.prova_fonte` da fila já existente,
via API `provaFonte` do helper central. Na confirmação a prova vem dessa
releitura de servidor; a action não aceita substituição pelo navegador.
Todos os itens e seus certificados são conferidos antes de qualquer aplicação.
Não há coluna, tabela, configuração, chamada de modelo ou biblioteca nova.

Diário histórico sem certificado permanece com origem original **desconhecida**
para este uso: o fluxo não o transforma em RAW nem em fato familiar. O texto
perdido pelo polimento não foi reconstruído. Reenviar um relato explicitamente
pela ação autenticada é uma nova captura, não prova retroativa da versão antiga.
Rotação/ausência do segredo invalida certificados anteriores: falha fechada
para Perfil, preservando o diário. Não foi criada política de expiração silenciosa.

## Recibo canônico e recusa de ressurreição

`recibo-conhecimento.ts::conferirReciboContribuicao` é um helper **puro**,
compartilhável entre canais de entrada. Reutiliza C.lerDominioConhecimento e
projetarValorContribuicao; não implementa outro schema, hash ou escritor.
Confere operação estável, contribuição vigente, frame, fonte/citação e valor,
sem qualquer retirada total ou parcial. Não exige qualificações antigas iguais
quando a guarda atual ficou mais conservadora.

Para propostas já aprovadas, a confirmação lê uma vez o Perfil autorizado e
confere esse recibo para todo o lote antes de chamar qualquer escritor. Perfil
sumido, contribuição retirada/substituída, item retirado parcialmente ou erro
de leitura causam falha **sem recriar a contribuição**. Status da fila sozinho
não basta.

Propostas pendentes usam a API canônica de quatro argumentos e operação estável
por ID. Retorno sem_mudanca sem IDs falha fechado. Replays com IDs recebem uma
leitura de verificação por lote antes da conclusão da fila. O resultado separa
`count` de novas aplicações e `jaRegistrados` conferidos; a UI distingue
“Guardado” de “Já estava guardado”, sem anunciar uma nova gravação inexistente.

## Evidência e limites

A evidência completa anterior (33 testes, scripts, quatro fontes e resultados)
está preservada em `outputs/ayla-g02-diario-mac-20261123/anterior33/`.
Os resultados novos ficam em `vitest.json`, `execucao.json` e `validacao.json`
da pasta MAC, sem sobrescrever os resultados anteriores.

**48/48 testes locais, zero falhas:** 28 de ações/helpers e 20 dos dois
componentes reais com hooks/actions controlados. Cobrem os 33 casos anteriores
adaptados à prova, mais forja, chave incorreta, conteúdo/escopo/data/captura
alterados, origem legada sem prova, falta de segredo, query com erro, metadata
da fila adulterada, prova do browser recusada, fila aprovada sem Perfil,
retirada/substituição/parcial e mensagens distintas de replay.

```powershell
node node_modules/vitest/vitest.mjs run --config scripts/bancada/ayla-referencias/g02-diario-correcao.config.mts --reporter=json --outputFile=outputs/ayla-g02-diario-mac-20261123/vitest.json
```

Banco em memória não exerce RLS/Postgres/concorrência real. Testes de componentes
executam estado/callbacks com hooks controlados; não são DOM nem navegador.
Não há promessa de atomicidade entre check-in/diário ou de todo o lote de
propostas. Progresso parcial continua sendo comunicado e retry não duplica.
O Core v2-r2 permanece preparado sem chamadas novas de modelo.

| Critério | Estado |
|---|---|
| Confirmado em produção | Nada novo; sem acesso/alteração |
| Somente desenvolvimento | Certificado, fonte estrita, replay canônico, 48 testes e checks locais registrados |
| Pendente | Revisão independente da revisão MAC, integração completa, provas reais de banco/runtime e revisão da conversa |
| Próxima fase | Revisão/integração local; publicação e fechamento G02 não liberados |

Arquivos funcionais próprios: os três do Diário, `confirmar-diario.ts`, novos
`origem-diario.ts` e `recibo-conhecimento.ts`. O helper propostas-web foi
adaptado pelo integrador; não foi editado por esta frente. Nenhuma ficha PEND
foi alterada/baixada por este agente; o integrador reconcilia G02/PEND-254.
