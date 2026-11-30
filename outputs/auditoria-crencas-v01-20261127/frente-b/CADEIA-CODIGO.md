# Cadeia local das crenças nas Boas Práticas — 28/11/2026

**AUDITORIA SOMENTE LEITURA.** Checkout NEW: `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família`. Caminhos abaixo são relativos a `apps/web/src/` nessa raiz. As linhas indicam o código lido, não o runtime publicado. Não foram consultados banco, variáveis, famílias, provedores ou produção. Nenhum teste de modelo executado.

## Identidades e condição de chegada

COM03→`552e5358-4eb6-4823-979b-f71014f6aec0` e COM17→`c33b7a5f-0d4d-4cce-8efb-3a721ca1a170` são **correspondências textuais candidatas**, por frases exclusivas no snapshot editorial histórico. Os códigos COM03/17 não são campos do contrato recuperado. Não se comprovou aqui que esses registros existem hoje no banco nem o texto/revisão ativo. O mapa editorial anterior preserva essa ressalva.

Se uma dessas BPs existir na fonte consultada, passar pelos filtros e for selecionada, sua crença adulta pode chegar ao prompt pelos caminhos abaixo. Não existe prioridade por esses UUIDs ou por uma crença do usuário: o código não os força.

## Recuperação compartilhada: campos, filtros e perda possível

|Etapa|Evidência código:linha|Comportamento lido|
|---|---|---|
|Contrato de saída|`lib/conhecimento/recuperar.ts:35–52`|ID, título, versão de conversa, indicação, erros, passos, atividades e `crenca_adulto`. Não há crença da criança/adolescente nem campos de situação, evidência da hipótese, versão/status/hash da BP no retorno.|
|Contrato do banco|`lib/conhecimento/recuperar.ts:55–69`|`crencas_adulto` é `unknown`; só texto válido será projetado. Não há campo infantil nesse tipo. Não é auditoria exaustiva de todas as tabelas da plataforma.|
|Porta vazia|`lib/conhecimento/recuperar.ts:173–175,188–196`|Sem skills/tags úteis não consulta. Nomes só `[a-z0-9_]`,2–40 caracteres; no máximo12 tags na cláusula OR.|
|Primeira consulta|`lib/conhecimento/recuperar.ts:221–240`|Tabela `boas_praticas`; status padrão ativo ou os status passados pelo caller; skills OU tags, peso descendente, teto200 linhas. Projeta título, textos, indicação, passos, skills, tags, peso e idade. **Crenças, erros e atividades não participam dessa seleção/ranking.**|
|Idade|`lib/conhecimento/recuperar.ts:112–121,246–248`|Sem restrição ou sem idade, permite; com idade conhecida respeita min/max. Não confere adequação do corpo do texto à idade indicada.|
|Prioridade/ranking|`lib/conhecimento/recuperar.ts:252–283`|Prioriza skill principal. Só chama `ordenarPorAderencia` quando `relato` não vazio; oferece ao ranking título, versão conversacional/curta, indicação, passos e tags. Não passa crenças adultas/infantis.|
|Limite final|`lib/conhecimento/recuperar.ts:285–286`|Corta em `limite`, padrão3; vazio retorna vazio.|
|Detalhe|`lib/conhecimento/recuperar.ts:295–305`|Segunda consulta só dos IDs escolhidos: `id, erros_comuns, atividades_praticas, crencas_adulto`. Não reprojeta status/versão/hash; erro retornado não é conferido nessa segunda consulta.|
|Projeção|`lib/conhecimento/recuperar.ts:307–320`|`versao_conversa` ou fallback curto; indicação; normaliza listas; `crencas_adulto` texto→`crenca_adulto` singular, vazio/incompatível→null. Se detalhe falha/omite ID, continua com núcleo e sem crença/erros/atividades. Não há validação de revisão entre fases nesse código.|
|Serialização|`lib/conhecimento/recuperar.ts:349–381`|Bloco `<repertorio_kolo>`, título/texto e rótulos QUANDO SERVE/EVITE/DÁ PRA FAZER/ATIVIDADES/CRENÇA A DESFAZER. Crença não vazia entra em l365. Sem BPs retorna string vazia.|

O cabeçalho l373 manda ignorar entrada inadequada. L377 define crença como o que o adulto *provavelmente pensa*, proíbe acusá-lo/corrigi-lo e manda usar apenas como orientação de linguagem. Essa é uma proteção de prompt, **não comprovação de que a família pensa aquilo**. L376 diz que atividades são “já validadas”; essa frase não constitui aprovação editorial/científica real. Esses dois limites precisam permanecer visíveis na avaliação A/B.

## Web: contexto USER, não bloco SYSTEM

1. `lib/ia/engine.ts:109–123` roteia skills e chama `buildContext`, passando relato. Em `lib/ia/context.ts:154` piloto exige rollout **e** relato não vazio.
2. `lib/ia/context.ts:334–365` chama o recuperador com skills/tags/idade. Fora do piloto: sem relato para ranking, apenas ativo, limite padrão3. No piloto: relato, **ativo+rascunho**, limite2 (l342/349/361). O corpo contradiz o comentário `ParamsRecuperar` l153 que diz que nenhum caminho do produto passa status; vale o corpo, não o comentário.
3. Há ainda uma consulta ampla ativa top20 em `lib/ia/context.ts:225–230`; ela não contém crenças e não substitui a recuperação compartilhada. A BP final devolvida em `ctx.boasPraticas` é a obtida pelo recuperador, como l334 e retorno l426 mostram.
4. `lib/ia/prompt.ts:466–467` chama `blocoBoasPraticas` e o agrega ao contexto textual. `assemblePrompt` l529 monta esse contexto; l582–586 o coloca na última mensagem **role user**, antes do pedido.
5. `lib/ia/engine.ts:146–156` devolve system/messages ao caller. `/app/api/conversar/stream/route.ts:78` prepara e l130 passa as mensagens a `gerarConversacional`. Nesse caminho atual o provider é quem recebe o pedido montado; envio só é uma possibilidade do código, não prova executada nesta auditoria.
6. `respondAsOutputType` também usa o mesmo contexto/montador (`lib/ia/engine.ts:314,388–400`), mas isso não prova todos os geradores de histórias/rotina/avatar. O escopo desta leitura é conversa e consumidor direto do engine.

## WhatsApp oficial, nome histórico experimental

1. O orquestrador avalia `ehFamiliaExperimental` em `lib/ayla/orchestrator.ts:4205`, chama `responderExperimental` em l4293 e pode cair no Legacy se não obtiver resposta (l5063/5070). O predicado `lib/ayla/experimental.ts:236–246` depende de configuração/allowlist, não lida nesta missão. Percentuais e alegações de produção nos comentários não foram revalidados.
2. `lib/ayla/experimental.ts:1015–1017` zera skills no pós-trial; portanto não recupera BPs naquele modo. Com skills: l1098–1107 chama o recuperador após resolver contexto, com relato atual, idade do foco, **limite2** e sem override de status (logo ativo). Sem skill: array vazio.
3. L1152 monta o bloco. L1334–1439 define a geração real: `gerarConversacional`, core resolvido l1363, capacidade/contexto/jornada, repertório l1401; mensagem da família vai como USER l1438. Portanto, neste canal a BP vai em **SYSTEM**. Provider/modelo são escolhidos l1321–1322; não se inferiu a configuração remota.
4. `lib/ayla/experimental-prompt.ts:1–4` é uma exportação de `nucleoConducao()`, não um segundo recuperador ou montador de BP. Seu uso é indireto como fallback do Core em `lib/ayla/documentos.ts:67–68`. O resolvedor lê documentos ativos em l100–107, cache local60s l87 e aceita override de rascunho l128–134. A geração usa o `core.conteudo` resolvido, não presume que esse fallback foi o Core efetivamente usado.
5. Métricas `bpRecuperadas/bpInjetadas/bpChars` em `lib/ayla/experimental.ts:1638–1640` contam presença/tamanho; não provam uso semântico da crença na resposta nem a versão exata do conteúdo.

## Legacy WhatsApp ainda alcançável no código

`lib/ayla/orchestrator.ts:5327–5342` recupera e monta o mesmo bloco. Fora do piloto: ativo, sem relato, padrão3; no piloto: ativo+rascunho, relato e2. L5379/5408 passa o bloco a `enviarRespostaEmChunks`; essa função chama `gerarRespostaAyla` l5601.

`lib/ayla/responder.ts:572–573` agrega o repertório às linhas do contexto. L791 as une em `textoUser`; l814–819 envia a `gerarConversacional` em **USER**, com teto de saída900. Não há nova interpretação/contrato infantil nessa travessia. A auditoria não percorreu transportes nem disparou mensagem.

## O que falta para crenças possíveis da criança

Hoje o contrato trata somente `crencas_adulto` como texto interno; não distingue hipótese infantil, observação, sustentação, alternativa, exemplo, faixa editorial, consentimento nem fonte por crença. Os52 itens recebidos **não passaram a existir nesse contrato por serem arquivos Markdown**. Colocar tudo em `crencas_adulto` confundiria sujeito e estatuto; colar falas prontas em `versao_conversa` poderia converter hipótese em verdade e reintroduzir tarefa depois de recusa/cansaço.

## Menor prova A/B proposta, sem novo recuperador

**Não implementada nem executada.** Reutilizar o recuperador, o `blocoBoasPraticas` e os montadores acima, em bancada sintética isolada com fonte fixture identificada. Preservar o braço A byte a byte. No B, aplicar exclusivamente o delta editorial revisado dos campos existentes das mesmas BPs (COM03/17) à cópia em memória das linhas recuperáveis; preservar UUID/faixa/status/skills e não forçar seleção por ID. Se o recuperador não selecionar a unidade, registrar abstenção/não chegada e não contar como teste de uso.

Para avaliar hipóteses infantis antes de novo contrato: usar **recorte interno neutro revisado**, sem fala pronta e sem tarefa quando recusada, no texto consultável já existente da unidade pertinente (`versao_conversa`/`quando_usar`/`erros_comuns`). Declarar o overlay e hash; não chamar isso de incorporação geral das141 crenças nem solução de versionamento. Somente conteúdo revisado de um caso, ligado a um sujeito/contexto, pode entrar; não usar `crencas_adulto` como saco de crenças de todos os públicos. Se tal recorte não for aprovado, avaliar só correção adulta COM03/17 e deixar infantil como dependência editorial.

Capturar por braço/canal: args exatos, candidatas/selecionadas via funções reais, campos e hashes da fixture, bloco serializado, pedido real final e resposta integral; separar injeção de uso. Contrastes: mãe não pensa na crença; pedido gestual já claro; sem energia/ação recusada; reabertura limitada a proximidade; relato real de resultado específico versus eficácia inventada; idade conhecida/ausente e fonte fora de faixa. Não ativar rollout de rascunhos para executar bancada. Não acrescentar LLM classificador/judge ao caminho feliz. Sem medir não afirmar latência preservada: overlay muda tokens, ainda que não acrescente consulta ou chamada.

**Veredito: PASSOU COM RESSALVAS para o rastreio local de código.** G01/G04, aprovação editorial, recuperação real, uso semântico e produção não encerrados. Nenhuma mudança funcional, nova biblioteca, ID, skill, configuração ou consulta externa.

## Impressão de integridade do checkout lido

Branch `codex/ayla-b03-coerencia-20261127`; HEAD `d87e969a818a0b974f5783329eb7b22d17ea371f`. Hashes dos arquivos no fechamento documental, sem pressupor worktree limpo ou deploy:

- `lib/conhecimento/recuperar.ts`: `6ff661b2783a952471e28742124d212eef73d87291c9a9ed091813d1a7d21c81`
- `lib/ia/context.ts`: `1cc9b6c76aa6effdc517fd966cab46928c07d42e3d3537243ca9bcef8310a6cf`
- `lib/ia/prompt.ts`: `a63f87ffd6b2348e29bc823f4a21f8a6d2f29e633dfce7632234cf6c767a3a2c`
- `lib/ia/engine.ts`: `788eec280e35c26060d00c04540707e39980b6315fa182599319d4034040d8d4`
- `app/api/conversar/stream/route.ts`: `43c968f129275fb6e211e27ef0b5650075740c2b7af8da24bba50369bc77071d`
- `lib/ayla/experimental.ts`: `dcdeeb8662f5b7e5df5fc86a0b2c161a4436e97b7ab1d80080604833698f45c2`
- `lib/ayla/experimental-prompt.ts`: `4eac2d54de5cf3dc7de3a09b6502a2588b08a843f19ca83777105543ca503de5`
- `lib/ayla/documentos.ts`: `f25ef242c231bf3ddc716a5caed856bae004a8cc05ed7e99c4c1c54d33690ec0`
- `lib/ayla/orchestrator.ts`: `5dc921fc38d1a0f333f01f14b65cb604152256440c7c52b7f4cd84a74458a602`
- `lib/ayla/responder.ts`: `d3691e8118c39da3f66a0d9367ec599d1d3b01b94a813e25f4377350430c3194`
- `lib/conducao/piloto.ts`: `6e36f7fe3d91d940c36e7d1974ddeb5ce0c5e25ec34adb5bfb163ea1f5b9f5c7`
