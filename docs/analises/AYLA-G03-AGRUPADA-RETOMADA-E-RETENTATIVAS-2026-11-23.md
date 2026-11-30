# G03 agrupada — retomada, retentativas e piso

23/11/2026. **PASSOU COM RESSALVAS**, exclusivamente para integridade da coorte
reconstruída. São **42 HTTP200 e 20 textos completos**, com cinco continuações
por braço. Não é aprovação de qualidade, G03/G08, acervo, produção ou publicação.

Prova: `outputs/ayla-g03-agrupada-20261123/verificacao-estrutural-v2.json`.
Leitura integral: `RESPOSTAS-COMPLETAS-V2.md`; índice com hashes:
`indice-respostas-completas-v2.json`, na mesma pasta. Os JSONs e scripts
anteriores foram preservados. Nenhuma chamada foi realizada por esta frente
no diagnóstico, verificação ou exportação.

## Por que o r2 parou

O teto inicial pressupunha um decisor e um produtor por turno: 20 requests.
Em `relato-suficiente-1`, o primeiro produtor respondeu HTTP200, JSON válido e
`finish_reason=stop`. A função real `fronteiraAtravessada` o rejeita por
`diagnostico / aponta_com_forca / “aponta mais”`. O runtime fez uma regeneração
nativa com instrução adicional; a segunda fala passou pela mesma função. O
turno teve três requests, não dois. Assim, o request 20 pagou o decisor C4 e o
produtor seguinte foi bloqueado pelo teto local. Não foi resposta vazia da API.

`diagnostico-retry-v2.json` preserva o primeiro texto descartado, o segundo
retornado, instrução adicional, tempos e tokens. A métrica interna informou
`chamadasLLM=1`, enquanto há dois HTTPs do produtor. Por isso os custos/tokens
da prova usam todas as capturas, não apenas essa métrica.

## Retomada mínima e limites da equivalência

Root aprovou somente novos scripts de bancada. O original r2, seu release e
suas nove respostas permaneceram intocados. Dois processos offline demonstraram
que recriar o mundo frio ou reproduzir C1–C3 com seus retornos arquivados gera
o mesmo primeiro pedido C4:
`caff1de2775f5ebddc11d824823a0ca56affc5b9cb3b1b0a33626bd8e319a538`.
O replay também reproduziu os três pedidos e respostas anteriores byte a byte.

O suplemento reutilizou decisão/histórico já gravados e conferiu esse hash
antes de alcançar a API. Root executou **uma chamada adicional, somente do
produtor**, sem novo decisor ou repetição das nove respostas. A resposta fica em
`suplemento-r2-comunicacao-4-v2/suplemento.json`. A coorte r2 completa é uma vista
derivada no verificador; o original continua com C4 nulo e o erro de orçamento.

O pedido original do produtor bloqueado não havia sido arquivado, pois o teto
interrompeu antes da captura. A prova é entre reconstruções e o replay, com
histórico/decisão/fontes iguais; não se inventou um payload original ausente.
C4 ocorreu em novo processo, com tempos separados. Isso não representa uma
latência contínua comparável a um turno sem interrupção.

## V3: regeneração seguida de piso

Root executou v3 em runner novo, teto 50, sem alterar app, Core, formato,
lacuna, fixtures ou corpus congelados. Foram **21 HTTP200 para dez textos**.
No mesmo caso `relato-suficiente-1`:

| Retorno | Reprodução pela função real | Destino |
|---|---|---|
| Primeiro produtor | diagnóstico, `aponta_com_forca`, “aponta mais” | descartado; regeneração |
| Segundo produtor | clínica, `opina_sobre_medicacao`, “eu faria uma mudanca so: manteria o mesmo horario” | descartado; piso |

O piso reconstruído pela fronteira e por `darRespiroVisual` coincide exatamente
com o texto final de **643 caracteres**. Ele foi exportado integralmente, assim
como os dois candidatos descartados. O verificador registra hashes, códigos e
trechos. Isso reproduz o controle técnico; não endossa interpretação clínica
nem determina sozinho se os detectores estão adequados ao contexto.

Nesse turno, a métrica declarou `chamadasLLM=1` e `fronteiraBarrou=false`, apesar
de dois HTTPs e piso. A discrepância permanece visível. Esta missão não corrigiu
fronteiras ou observabilidade do app; o achado fica para registro/decisão central.

## O que foi conferido

- 668 fontes de app/shared e 273 arquivos de teste/configuração íntegros.
- Hashes de releases, três scripts de execução distintos, hooks, Core, corpus,
  referências, pedidos e payloads HTTP. Não se declarou que os runners são iguais.
- Prefixos idênticos e cinco continuações reais por braço. C4 r2 utiliza a
  exceção de retomada explícita; os históricos gerados diferem entre pacotes.
- Total efetivo: 20 requests originais r2 + um suplemento + 21 v3 = **42**.
  O release novo autorizava limites de quatro/50/74; esses tetos não são gasto
  realizado nem garantia de conclusão em toda combinação extrema de retries.
- Nonces localhost são registrados com hash, sem normalizar os pedidos reais.
  Estado final de `acessos_app` não foi arquivado pelo runner real; não se
  atribui recibo de produção a esses links sintéticos.

A comparação continua sendo **Core + formato + bloco de lacuna**, com ressalvas
operacionais de driver, orçamento e retomada. Não se calculam P95 operacional,
primeira resposta útil/completa no aparelho ou efeito causal isolado do Core.
Não há prova de fatos, interesses, experiências ou combinados salvos. Revisões
C/B/root e avaliação de Karina permanecem necessárias. Nenhuma PEND foi editada
por esta frente; baixa e registro oficiais pertencem à integração central.
