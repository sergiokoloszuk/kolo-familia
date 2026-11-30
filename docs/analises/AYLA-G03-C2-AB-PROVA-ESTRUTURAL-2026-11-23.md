# G03 — prova estrutural e operação do A/B após C2 V3

23/11/2026. **PASSOU**, exclusivamente para integridade/comparabilidade desta
bancada sintética. Não é aprovação da conversa, G03/G08, acervo ou produção.
A revisão semântica de B/C/root continua separada; esta frente não escreveu
`SIMULACOES.md` ou `revisao-semantica.json` nesta etapa.

`node scripts/bancada/ayla-referencias/g03-c2-comparar.mjs` terminou com saída 0.
Prova: `outputs/ayla-g03-c2-20261123/verificacao-comparativa.json`.
Detalhes objetivos e hashes: `metadados-operacionais.json`, na mesma pasta.

## Pacote comparável e respostas preservadas

- 32 respostas HTTP200: v1 e v2-r2, oito turnos/16 requests por braço.
- Modelo no pedido **e no payload HTTP retornado**: `gpt-5.6-luna` em todos os
  32 requests. O nome não foi presumido da configuração local.
- Código comum de 668 fontes:
  `fefa1a984480396409dff3f02a6570457836e272ee8d7b4184c3467e52420bd7`.
- Recuperador comum:
  `4fccf48cd5cfce8f73875c708e44afa83e7d8697442fa00e1fda0bddf41bd78b`.
- Mesmos corpus, fixtures declaradas, dependências, script e configuração.
  Core v1 e v2-r2 são a alteração editorial comparada. A resposta anterior real
  alimentou integralmente a continuação: seis transições por braço.
- Fontes atuais, snapshots completos e pedidos/respostas HTTP por hash foram
  conferidos. Os 273 arquivos de testes/configuração/migração do freeze central
  também continuam com os hashes publicados, sem modificação por esta frente.

Foram detectadas quatro inclusões de unidade no v1 (quatro revisões não
conferidas) e seis no v2-r2 (duas conferidas/quatro não conferidas). Inclusão não
é prova de uso semântico. Revisão técnica não certifica origem primária da pós
ou leitura integral de livro. A pertinência depende da revisão independente.

## Ocorrências de infraestrutura, fora da comparação

A primeira tentativa v1 no sandbox falhou com `TypeError/ENOTFOUND`, uma
tentativa de fetch e **nenhuma resposta HTTP**. Seu JSON foi preservado em
`v1/tentativa-sandbox-sem-http/simulacoes.json`. O fallback neutro dessa
tentativa não compõe os oito turnos comparados. Um comando inicial de
arquivamento falhou por parâmetro incompatível de `Split-Path`; o guard do
runner recusou sobrescrita antes de qualquer request. O arquivamento foi
corrigido e a mesma execução v1, escalada, concluiu 16 HTTP200.

Depois, a solicitação `require_escalated` de v2-r2 ficou sem retorno até ser
cancelada após **449,6 segundos**. Não retornou saída do runner, session_id,
confirmação de aprovação ou rejeição automática. A inspeção somente leitura
mostrou diretório/JSON r2 ausentes e nenhum processo Node visível. Root assumiu
então a **única execução restante**, nas mesmas condições, que concluiu oito
turnos/16 HTTP200. Não houve relançamento concorrente por esta frente. O
cancelamento da solicitação não é uma falha HTTP da API no braço r2, e não foi
observada rejeição de auto-review.

O orçamento comparado foi 32 requests HTTP bem-sucedidos. A tentativa DNS sem
HTTP fica contabilizada separadamente. Não houve nova chamada na conferência
estrutural; nada foi atribuído a uma regressão funcional por causa dessas
ocorrências de infraestrutura.

## Tokens e tempos, somente bancada

| Braço | Turnos | HTTP200 | Tokens HTTP entrada/saída, decisor + produtor | Tokens somente produtor entrada/saída | Soma dos turnos | Mediana observada |
|---|---:|---:|---|---|---:|---:|
| v1 | 8 | 16 | 107.546 / 4.631 | 89.537 / 3.467 | 64.688 ms | 7.971 ms |
| v2-r2 | 8 | 16 | 112.483 / 4.532 | 94.485 / 3.304 | 63.310 ms | 7.498 ms |

Os totais HTTP vêm de `usage` dos payloads brutos, não do nome do modelo ou de
estimativa. Tempos incluem banco em memória, decisor e produtor. São oito
observações por braço, uma por turno, com históricos que divergem pelas
respostas geradas; não isolam causalidade, custo em dinheiro ou efeito do Core.
**Não medem P95 operacional, primeira resposta útil/completa no aparelho,
transporte WhatsApp, system Web ou equivalência de latência em produção.**

**Confirmado em produção:** nada novo. **Somente local:** integridade,
comparabilidade e metadados acima. **Pendente:** pareceres semânticos,
consolidação central, avaliação de Karina e gates operacionais. Publicação,
migração, novos writers e nova rodada de API não estão autorizados por esta
prova. Nenhuma fonte de app/teste/configuração foi alterada por esta entrega.
