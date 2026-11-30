# PEND-268 — custo do simulador no Admin

## FATO

O produtor usa feature exata ayla_simulador e registra canal demo para origem simulador. O classificador de leitura do Admin testava canal demo antes dessa feature, levando a linha para Ayla · demo apesar de fonte Simulador.

Correção mínima: somente lib/analytics/uso-custos-admin.ts dá prioridade à feature exata ayla_simulador. Produtor, voz, Core, flags, dados, histórico persistido e contratos de canal continuam intactos. Nenhuma escrita em banco ou alteração de billing/Stripe foi executada.

Oráculos fixados antes: feature exata vence canal demo ou web; demonstração real permanece demo; demo_simulador preserva seu produto demo e origem simulada; recurso desconhecido sem rastro permanece Outros recursos / Origem sem confirmação. O agrupamento preserva oito chamadas, todos os tokens e US$ 0,0232 na fixture fictícia QA-GROK-20261130, sem modificar suas linhas.

Antes: três falhas e três passes nos seis contrastes. Depois: 28/28 testes em quatro arquivos (contrastes, uso-admin, custos-preview e logar-origem). Typecheck e lint focal passaram. Build Next local não foi repetido para esta alteração pura de classificação; o build do novo deployment Preview precisa confirmar a versão final. Não houve nova suíte ampla nem teste com modelo real.

## INFERÊNCIA

A mudança corrige o recurso identificado pela feature exata sem transformar metadados de canal em outra origem. Não comprova saneamento de todos os registros antigos ou de features desconhecidas. A inferência preexistente de fonte por texto contendo simulador não foi ampliada nem alterada nesta fatia.

## PROPOSTA / volta

Retestar /admin/uso-api no novo Preview, conferindo a linha Ayla · simulador com as mesmas chamadas, tokens e custo que estavam na linha incorreta. Nenhum registro deve ser migrado. Para desfazer apenas esta fatia, voltar ao código e27b0175; não há SQL ou dados a restaurar. A volta geral combinada de produção em 5a9bc579 continua sob o coordenador.

Veredito local: PASSOU. Publicação em produção: não executada, depende do reteste do Preview e do sim da Karina. PEND-268 é mantida pelo coordenador; esta frente não editou o arquivo oficial de pendências.
