# G07 — diagnóstico dos três STACK_TRACE_ERROR

23/11/2026. **PASSOU COM RESSALVAS**, restrito à correção das fixtures e ao
reteste local dos 20 casos destes três arquivos. Não fecha G07, G02 ou G08.
Nenhum código funcional, configuração de produção ou transporte foi alterado.
A/B continua sem execução nesta rodada, aguardando os quatro checks V2 centrais.

## Reprodução preservada

O relatório amplo original permanece em
`outputs/ayla-g07-c2-20261123/regressao.json`. Os três casos designados foram
extraídos, os testes originais arquivados e a reprodução direta gravada em
`outputs/ayla-g07-stack-20261123/`, sem sobrescrever a ampla ou tentativas.

| Caso | Ampla V1 | Reprodução direta, sem alteração | Reteste final |
|---|---:|---:|---:|
| aprendizado-aguardado: dois turnos | falhou, 30.019 ms | falhou, 30.011 ms | passou, 20.032 ms |
| checkin-caminho-real: segundo relato/upsert | falhou, 30.013 ms | falhou, 30.011 ms | passou, 20.160 ms |
| lacuna-integracao-e2e: T1→T5 | falhou, 5.244 ms | passou, 4.252 ms | passou, 208 ms |

`STACK_TRACE_ERROR` sozinho não permitia classificar a causa. A duração coincidia
com o teto dos testes, mas isso era apenas uma pista. As sondas de timers e fetch
demonstraram as esperas antes da proposta de alteração.

## Causa demonstrada

Os dois primeiros arquivos usavam o lote real, que preserva 10 segundos de
silêncio por turno. Isso é comportamento deliberado do produto e permaneceu
intacto. Porém, algumas fábricas internas não usavam o BancoMemoria do cenário:

- `getSystemPrompt` construía service role para consultar `ai_prompts`. Com as
  credenciais fictícias e o bloqueador de rede da verificação, o PostgREST
  efetuava retries de 1 + 2 + 4 segundos por consulta. A sonda mostrou a cadeia
  `parseInbound → getSystemPrompt → createServiceRoleClient → /rest/v1/ai_prompts`.
- A telemetria também tentava `POST /rest/v1/eventos_app` fora do banco simulado.
- O classificador de área e a extração auxiliar usam
  `@/lib/ia/anthropic`, além do cliente `./anthropic` já controlado nas fixtures.
  A chave fictícia permitia construir o SDK real; o preload bloqueava a chamada,
  mas seus retries ainda consumiam tempo. Não houve chamada paga ou destino
  externo alcançado.

A instrumentação não reduziu as esperas: registrou os timers originais. Um
primeiro turno terminou em 18.587 ms; dois turnos sequenciais cruzavam os 30 s.
O teste de lacunas já mockava o lote, mas ainda deixava escapar o SDK auxiliar.
Por isso a passagem isolada em 4.252 ms não bastava para classificá-lo apenas
como instabilidade de carga.

## Alteração limitada às fixtures

Nos três testes, `createServiceRoleClient` passou a devolver o BancoMemoria do
cenário atual, falhando se o mundo estiver ausente. Os loaders de prompts,
validação e persistência continuam reais, com as mesmas fontes e regras.

O SDK auxiliar recebeu respostas explícitas de cenário. Em checkin, o
classificador real recebe JSON de área de autonomia, preservando texto; o parser
continua produzindo a conquista `escovou os dentes sozinha` e depois o novo
relato. As asserções positivas de INSERT, conteúdo do UPSERT, data local e
isolamento continuam lendo o banco efetivamente escrito pelo fluxo real.

Nos cenários de sombra sem fato e de lacuna com Perfil deliberadamente estático,
o SDK auxiliar decide não propor conhecimento. Isso é uma decisão controlada e
declarada da fixture, não um fallback por falta de fonte. Extração, consulta aos
inbounds persistidos e guardas continuam reais. Após cada teste, fora dos catches
da aplicação, verificam-se o contrato recebido pelo SDK e a presença de texto
persistido no pedido. Uma chamada com outro contrato reprova.

Acrescentou-se também uma asserção de **zero chamadas a fetch** por caso. Ela
detectou as duas fronteiras auxiliares ainda não controladas no primeiro
reteste: `depois.json` preserva 18/20, com falhas novas de 3 e 9 tentativas
externas bloqueadas. Essas evidências não foram apagadas para mostrar somente
o resultado verde.

Nenhum teste, asserção original, timeout ou espera de produto foi removido ou
elevado. O parser principal e `persistirRegistro` não foram mockados. Alterações
nos três arquivos: blocos de infraestrutura/SDK controlados, novas guardas e
importação dos hooks necessários. Nenhuma mudança funcional é necessária para
resolver estes três timeouts de bancada.

## Resultado e limites

`final.json`: **20 casos, 20 passaram, zero falhas**. `final-execucao.json`
confirma hashes iguais dos três testes antes/depois da execução. Lint dos três
arquivos: saída 0. `git diff --check`: saída 0. Tipos/build/regressão ampla V2
pertencem à integração central e não são presumidos por esta passagem.

A ordem envio → parser, o await do aprendizado, a proteção diante de erro e a
separação entre turnos permanecem exercitados. O arquivo de aprendizado mede
esse ciclo e os cenários de sombra; não prova sozinho incorporação semântica de
conhecimento. O teste de lacuna mantém o Perfil sem crescimento por desenho e
não deve ser citado como prova de aprendizado autônomo. O teste de checkin
continua provando escrita/leitura de uma conquista concreta, sem demonstrar
que o checkin alimenta o próximo contexto do modelo. A limitação antiga de
leitura do checkin permanece expressamente presa pelo teste estático.

As durações são de bancada com modelos e transportes controlados. Não são
baseline de produção, primeira resposta útil no aparelho, P95 operacional ou
qualidade da conversa.

**Confirmado em produção:** nada novo. **Somente local:** causa dos timeouts,
controle das fronteiras de teste e passagem dos mesmos 20 casos. **Pendente:**
integração central V2, quatro checks, novo freeze e release A/B. O manifesto
funcional V1 não foi renomeado como V2; alterações funcionais de root/C exigem
novo manifesto. Nenhuma publicação foi liberada.

## Arquivos e conferência

- Testes alterados: `apps/web/src/lib/ayla/aprendizado-aguardado.test.ts`,
  `checkin-caminho-real.test.ts`, `lacuna-integracao-e2e.test.ts`.
- Reprodutor: `scripts/bancada/ayla-referencias/g07-stack-investigar.mjs`.
- Sondas: `g07-stack-tempos.mjs`, `g07-stack-rede-sonda.mjs`.
- Evidências: `falhas-ampla.json`, `baseline.json`, `instrumentado.json`,
  `rede.json`, `depois.json`, `depois-checkin.json`, `final.json`, seus arquivos
  `*-execucao.json` e os três originais `.antes`.
- Nenhuma PEND foi editada por esta frente; atualização oficial fica com o
  integrador. A prova local não autoriza baixa de pendência operacional.
