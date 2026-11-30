# G04 — consulta por canal e controle de aprovação editorial

23/11/2026. Execução local sem rede. Responsável: agente principal/integrador.
Escopo: INVESTIGAR e preparar provas, sem alterar código funcional ou produção.

**Veredito do controle editorial: FALHOU em bancada. G04 não está encerrado.**
Os testes confirmam seleção/inclusão de uma unidade nos pedidos ao provider,
mas reproduzem uma incompatibilidade com o requisito atual: o piloto Web
também torna elegíveis registros em `rascunho`. Não foi comprovado que esse
rollout está ligado em produção ou que uma família tenha recebido conteúdo
sem aprovação. O novo lote continua local e não pode ser disponibilizado até
o controle de aprovação passar em todos os caminhos.

## Evidência executada

`scripts/bancada/ayla-referencias/consulta-canais.test.mts`, usando configuração
isolada `vitest-curadoria.config.mts`. Comando na raiz:

```text
node node_modules/vitest/vitest.mjs run --config scripts/bancada/ayla-referencias/vitest-curadoria.config.mts --reporter=json --outputFile=outputs/ayla-g04-canais-20261123/vitest.json
```

Resultado final: **20 testes passaram**, incluindo reproduções que esperam observar
a falha do controle. Teste de diagnóstico verde não significa controle editorial
aprovado. `outputs/ayla-g04-canais-20261123/provas.json` registra os cenários,
consultas, IDs, hashes do pedido e conteúdo da fixture. Os dois testes do
duplo de consulta (`node --test scripts/bancada/ayla-referencias/bp-memory.test.mjs`)
também passaram. Foi acrescentado apenas suporte a igualdade nesse duplo,
necessário para a leitura auxiliar antiga da Web; o recuperador não mudou.

O primeiro ensaio da bancada procurava o nome somente no `system` e falhou nos
casos Web. A inspeção confirmou que a Web envia o contexto em `messages`.
A bancada foi corrigida para verificar o pedido completo; resultado inicial
preservado em `vitest-inicial.json`. Isso não foi tratado como defeito do
produto. `pnpm exec` iniciou resolução desnecessária de dependências e foi
interrompido; a execução final usou o Vitest já instalado, sem rede.

## Alcance por canal

| Canal | Caminho realmente exercitado | Controlado / não comprovado |
|---|---|---|
| Web | POST da rota `/api/conversar/stream` → engine → contexto → recuperador → prompt → chamada ao provider → resposta e persistência em memória | Autenticação/autorização, Supabase e modelo são duplos. Uma skill sintética evita roteamento semântico; classificador degrada para seu fallback sem rede. Não prova RLS, classificação real, entrega no navegador ou produção |
| WhatsApp | `responderExperimental` → contexto → recuperador → montagem → chamada ao provider → texto | Classificação fornecida, Core de teste e banco/modelo controlados. Não exercita webhook, debounce, orquestrador completo ou transporte WhatsApp |

Nos dois caminhos foi usado o mesmo recuperador de produção, não uma segunda
biblioteca. A unidade L02 C01 tem o mesmo ID para `comunicacao` e `imitacao`.
O arquivo do lote continua `rascunho`; somente a fixture em memória muda de
status para testar cada condição. Não há importação nem escrita no banco real.

| Condição | Web padrão | Produtor WhatsApp |
|---|---|---|
| Unidade ativa, skill/idade pertinentes | Incluída no pedido | Incluída no pedido |
| Mesma unidade pela segunda skill | Mesmo ID incluído | Mesmo ID incluído |
| Rascunho | Excluído | Excluído |
| Arquivada | Excluída | Excluída |
| Tema sem relação | Excluída | Excluída |
| Público adulto, recorte infantil | Excluído | Excluído |
| Snapshot de nova revisão | Novo conteúdo chega; antigo não chega | Novo conteúdo chega; antigo não chega |
| Snapshot de retirada | Não chega | Não chega |
| Consulta falha | Unidade não é inventada | Unidade não é inventada |

Os cenários de versão/retirada trocam fotografias do banco fictício; **não são
teste de escrita Admin, histórico imutável, cache compartilhado ou edição
concorrente**. Não encerram o E2E da PEND-100. O modelo devolve texto fixo;
esses testes não avaliam o uso semântico da referência na resposta.

Fonte, versão e hash são associados pela bancada. O contrato atual de
`BoaPraticaRecuperada` e o rastro persistido não transportam toda essa
proveniência. O teste não se faz passar por observabilidade já existente no
produto. Na Web o conteúdo foi encontrado em `messages`; no experimental
WhatsApp, em `system`. A prova deve sempre examinar o pedido inteiro.

## Causa, impacto e gravidade do controle editorial

**Causa:** `lib/ia/context.ts::buildContext` passa
`statusAceitos: piloto ? ["ativo", "rascunho"] : undefined` ao recuperador.
`pilotoQuatroA`, em `lib/conducao/piloto.ts`, é um rollout de contexto/ranking;
não é uma aprovação de material por fonte/unidade. O recuperador respeita os
status recebidos. O comportamento foi intencional no piloto anterior para
testar rascunhos; não atende ao contrato atual de aprovação antes da
disponibilização à Ayla.

**Condições:** `KOLO_PILOTO_4A=on` alcança todas as famílias; `teste` alcança
as da allowlist; ausente/off não ativa. O health não revela esse estado.
Não há evidência nesta missão para afirmar que `on` ou `teste` estejam ativos
no serviço publicado. A reprodução local usa `on` e mostra a inclusão.

**Impacto:** inserir um material como rascunho no banco compartilhado não seria
isolamento suficiente para garantir revisão antes de uso em todos os ramos.
O padrão Web e o produtor WhatsApp passaram na exclusão de rascunhos; a falha
foi reproduzida no ramo piloto Web examinado. Uma revisão independente do
agente B localizou também `orchestrator.ts:5328`, que passa os mesmos dois
status no piloto do caminho antigo WhatsApp, inclusive alcançável após
fallback do experimental. Falta reprodução comportamental desse ramo; não foi
demonstrada sua execução em produção. Não tratar o problema como exclusivo da
Web nem considerar suficiente mudar somente `context.ts`. Inventariar também
artefatos/apoios e demais consumidores antes da correção.

Os testes existentes `piloto.test.ts` prendem deliberadamente esse comportamento
anterior nos dois canais. Corrigi-lo exige atualizar o contrato e testes
afetados, preservando ranking, BASE2 e Perfil consultável. Não implica desligar
o piloto inteiro ou descartar suas melhorias. A revisão independente não
encontrou falso positivo que invalide a reprodução Web, mas manteve todos os
limites do duplo e da ausência de prova operacional.

Além disso, `saveBoaPratica` edita a mesma linha e incrementa sua versão sem
uma transição editorial separada. `ativo` é um filtro útil, mas não demonstra
sozinho quem aprovou o conteúdo daquela revisão. A aprovação deve se vincular
à versão/hash efetivamente disponibilizada; não presumir falta ou existência
de revisão humana só pelo estado atual da linha.

**Gravidade: P1, bloqueante de disponibilização no escopo G04/PEND-100.**
Há caminho reproduzível que viola a aprovação editorial quando habilitado.
Não é classificado como incidente ativo P0: falta prova de rollout/exposição
em produção. Registro proposto para as fichas existentes PEND-100 e PEND-254;
a prioridade do controle não equivale a declarar o fluxo inteiro entregue.

## Correção necessária e ordem segura

1. Manter o novo lote fora do banco compartilhado e impedir a passagem de G04
   enquanto o controle falhar. Esta contenção foi aplicada à execução da missão;
   não é alegação de uma trava nova implementada no produto.
2. Na fase de implementação, preferir restaurar elegibilidade apenas de
   conteúdo aprovado/ativo nos consumidores de família, inclusive piloto e
   fallback WhatsApp. Vincular a aprovação à revisão do conteúdo.
   Ranking e contexto do piloto não precisam depender de liberação de rascunho.
3. Conservar prévias com conteúdo não publicado somente em ambiente/fluxo de
   revisão isolado e autorizado; não usar rollout de família como aprovação.
   Reaproveitar a bancada existente, sem criar outro recuperador.
4. Testar Web/WhatsApp, piloto off/teste/on, autorizado/não autorizado, fonte
   nova, atualização/retirada, erro de leitura, cache e acesso indevido.
   Conferir que conteúdo ativo legítimo continua sendo recuperado.
5. Provar configuração real por canal, revisão da Karina e demais gates antes
   de qualquer publicação funcional. Nenhuma correção funcional foi aplicada
   nesta investigação, respeitando a instrução vigente.

**Próxima fase:** preparação e curadoria independentes liberadas. Disponibilizar
o lote, declarar G04 operacional ou publicar a conversa continuam impedidos.
Evidência de produção desta rodada limita-se ao relatório G00 e ao GET dos
metadados da instância; os resultados desta bancada são exclusivamente locais.

## Pertinência: inclusão no pedido não basta

A revisão independente de B leu o conteúdo das unidades do snapshot, não só
seus títulos, nos oito turnos gerados por D. Três seleções foram consideradas
pouco pertinentes e reproduzidas pelo integrador, com o mesmo recuperador e
competição entre o acervo capturado e o pacote local:

| Turno | Unidade pouco pertinente selecionada | Por que impede fechar pertinência |
|---|---|---|
| `comunicacao-2` | `2d2bc1f3-9fa1-4132-9eb1-caa2c46ff35c`, sobre a criança dizer “te odeio” | O pedido é exemplo de brincadeira para poucas palavras; não relata hostilidade verbal |
| `comunicacao-3` | `9ff42d78-b964-41a0-b1a7-6d6dc4b88e46`, sobre transição/fim de brincadeira | O pedido é entrar na brincadeira com trens; não relata dificuldade de encerramento |
| `comunicacao-4` | Mesma BP sobre “te odeio” | Relato de participação sem repetição, sem situação de hostilidade |

**Causa demonstrada no recorte:** aderência lexical pode somar palavras comuns
e aproximações de conceitos sem comprovar pertinência à situação. A BP de
hostilidade recebeu 30 pontos no replay de `comunicacao-2` por termos como
“você/quer/fala/ficar”, e 12 em `comunicacao-4`. A de transição recebeu 17 no
replay de `comunicacao-3`. O conjunto elegível é reordenado e cortado por
limite; não há validação semântica de que a situação específica da unidade
ocorreu. Relato/skill/idade corretos não tornam toda BP daquela skill adequada.
Isso não demonstra que o modelo aplicou a explicação inadequada: as respostas
examinadas não a repetiram explicitamente. Ainda assim, boa saída de superfície
não aprova a consulta.

As três contraprovas estão em `provas.json::pertinencia`, com termos, pontuação,
IDs e mensagens fictícias. O replay confirma presença no conjunto selecionado,
sem inferir ordem do inventário `fontesNoPedido`. Não alterou pesos, tags,
filtro ou conteúdo. Correção futura deve reaproveitar recuperação/ranking,
testar competição real e a possibilidade de não selecionar material quando
nenhuma unidade for pertinente, sem introduzir chamada de IA por turno só
para compensar o problema. Provar também que casos legítimos continuam entrando.

O rastro deve ligar fonte → unidade/revisão → pedido → resposta avaliada. A
bancada atual demonstra as etapas intermediárias e uma revisão semântica
limitada; o produto ainda precisa carregar proveniência completa e oferecer
prova operacional dos canais. PEND-106/PEND-100/PEND-254 permanecem abertas.
