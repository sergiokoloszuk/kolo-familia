# HANDOFF CODEX — ROTINA VISUAL REATIVA + CONTINUIDADE + PLANO

> Você nunca viu este repositório. As seções 1 a 3 existem para te orientar do
> zero; a partir da 4 começa o problema a resolver.
>
> Tudo aqui foi **verificado no repositório e no banco de produção** em
> 07/09/2026. Caminhos, nomes de função, colunas e valores são reais. Onde não
> há prova, está escrito **HIPÓTESE**.

---

## 1. O QUE É O KOLO FAMÍLIA

Produto para **famílias atípicas** (crianças com autismo, TDAH, atrasos de
desenvolvimento). Entrega estratégia para o dia a dia por **dois canais**:

- **WhatsApp** — uma assistente chamada **Ayla** conversa com a mãe/responsável.
  É o canal principal e é onde está o problema deste handoff.
- **App web (PWA)** — Next.js, onde a família vê perfil da criança, rotinas,
  planos, relatórios.

Dois artefatos importam aqui:

- **Rotina Visual** — um quadro com a sequência do dia em **cartões
  ilustrados** (imagens geradas por IA), para a criança antecipar o que vem.
  Ex.: `Brincadeira -> Banho -> Almoço -> Shopping`.
- **Plano Estratégico** — um PDF com orientações sobre um desafio específico
  ("lidar com frustração"), entregue como follow-up da conversa.

**São coisas diferentes.** Este handoff existe, em parte, porque um pediu e o
outro chegou.

### Vocabulário do domínio (o código é todo em português)

| Termo | Significa |
|---|---|
| **família** / `family_account_id` | a conta. Uma família tem uma ou mais crianças |
| **membro atípico** / `membros_atipicos` | a criança. `membro_atipico_id` |
| **Ayla** | a assistente de IA que conversa no WhatsApp |
| **turno** | uma mensagem da mãe + a resposta da Ayla |
| **reativo** | a Ayla respondendo a quem escreveu (≠ **proativa**, que ela inicia por cron) |
| **condutor / conduzir** | o fluxo que guia a montagem de um artefato |
| **etapas / tarefas** | os passos da rotina (`rotina_tarefas`) |
| **tema** | o estilo visual dos cartões ("princesas", "dinossauros") — **não** é o assunto da conversa |
| **cartões / cards** | as imagens geradas para cada etapa |
| **ponte** | mecanismo que entrega um artefato como follow-up depois da resposta |
| **Kolo Vivo / perfil vivo** | o perfil acumulado da criança (`perfil_vivo_membro`) |
| **BP** | "boa prática", conteúdo da base de conhecimento |
| **pendência / PEND-XXX** | item aberto rastreado em `docs/PENDENCIAS.md` |

---

## 2. COMO O REPOSITÓRIO ESTÁ ORGANIZADO

Monorepo npm workspaces. Node >= 20.9.

```
.
├── apps/web/                  <- TODO o produto vive aqui (Next.js 16, App Router)
│   ├── src/app/               <- rotas (páginas e API)
│   │   ├── api/ayla/webhook/  <- ENTRADA do WhatsApp
│   │   ├── api/ayla/cron/     <- jobs (proativa, reconciliador)
│   │   ├── api/ludico/gerar-rotina/  <- geração dos cartões
│   │   ├── (app)/ludico/rotinas/     <- telas de rotina no app web
│   │   └── admin/             <- painel interno
│   ├── src/lib/               <- a lógica de verdade
│   │   ├── ayla/              <- 139 arquivos: orquestrador, rotina, plano, ponte
│   │   ├── conducao/          <- decisão do turno, estado, continuidade (camada nova)
│   │   ├── ludico/            <- geração de rotina/imagem/PDF
│   │   ├── imagem/            <- upload e URL das imagens
│   │   ├── conhecimento/      <- recuperação de boas práticas
│   │   └── auth/              <- links de acesso (/auth/wa)
│   └── AGENTS.md              <- particularidades desta versão do Next
├── packages/shared/           <- tipos comuns (enxuto)
├── supabase/migrations/       <- 0001..0084 (idempotentes)
├── docs/                      <- protocolos, pendências, specs
└── scripts/bancada/           <- bancadas de avaliação da IA (não é produção)
```

**Onde procurar cada coisa, por categoria:**

| Preciso de... | Vá para |
|---|---|
| como a mensagem do WhatsApp entra | `apps/web/src/app/api/ayla/webhook/route.ts` |
| o cérebro que decide o turno inteiro | `apps/web/src/lib/ayla/orchestrator.ts` (5392 l.) |
| tudo de Rotina Visual no WhatsApp | `apps/web/src/lib/ayla/rotina-guiada.ts` (2567 l.) |
| tudo de Plano | `orchestrator.ts` (`ponteDePlano`) + `lib/ayla/ponte.ts` + `lib/ayla/prontidao-plano.ts` |
| geração das imagens | `app/api/ludico/gerar-rotina/route.ts` + `lib/ludico/gerar.ts` + `lib/imagem/generate.ts` |
| jobs e reconciliação | `app/api/ayla/cron/route.ts` + `lib/ayla/rotina-reconciliacao.ts` |
| comportamento esperado da feature | `docs/specs/rotina-visual.md` |
| o que já se sabe estar quebrado | `docs/PENDENCIAS.md` (fonte oficial) |

### Rodar e testar

```bash
npm install                       # na raiz
cd apps/web
npx tsc --noEmit                  # typecheck
npx vitest run                    # suíte: 3424 passando, 7 skipped, 172 arquivos
npx vitest run src/lib/ayla/rotina-proposta.test.ts   # um arquivo só
npm run build                     # usa --webpack de propósito (Turbopack quebra no Windows)
```

`git config core.autocrlf false` é obrigatório: vários testes leem o próprio
código-fonte e casam com `\n`.

### Três convenções deste repositório que mudam como você lê o código

1. **Os comentários carregam incidentes reais, com data e nome de família.**
   Quando um comentário diz "caso Matheo, 11/08/2026", ele está prendendo uma
   decisão que custou um bug em produção. **Leia antes de reverter.**
2. **Muitos testes leem o próprio fonte** (`readFileSync` + regex) para prender
   decisões estruturais. Se um quebrar, o comentário dele explica o porquê.
3. **Nome e comentário não são evidência** (§1 do protocolo). Este handoff
   documenta pelo menos um caso em que o comentário diz ter corrigido algo que a
   linha abaixo dele não corrige (seção 6.5).

### Leitura obrigatória antes de alterar qualquer coisa

- `AGENTS.md` (raiz) — resumo das regras
- `docs/AI-ENGINEERING-PROTOCOL.md` — **fonte única** de como trabalhar aqui
- `docs/FEATURE-DELIVERY-PROTOCOL.md` — vale porque esta mudança altera o que a
  família percebe
- `docs/PENDENCIAS.md` — consultar antes, e no fim dizer quais PEND foram
  criadas/atualizadas/concluídas

A ordem de trabalho é **INVESTIGAR -> BASELINE -> CAUSA RAIZ -> PROPOR ->
IMPLEMENTAR -> TESTAR -> VALIDAR**, e a ordem de preferência de solução é
**remover -> simplificar -> consolidar -> restaurar -> religar -> corrigir ->
só então acrescentar**.

---

## 3. O PROBLEMA, EM UMA FRASE

Uma família pediu a Rotina Visual com todas as letras em 07/09/2026. A Ayla
começou a montar, inventou etapas de um "passeio de barco" que não foram
mencionadas, foi corrigida, pediu desculpa, repetiu a sequência certa — e
**nunca entregou os cartões**. Em vez disso, entregou um Plano Estratégico.

A linha da rotina **está no banco até agora**, parada, com as etapas erradas.

---

## 4. ABRA NESTA ORDEM

| # | Arquivo | Por quê |
|---|---|---|
| 1 | `apps/web/src/lib/ayla/rotina-guiada.ts` | O fluxo inteiro da rotina reativa. Comece por `propostaPendente` (l.169), `rotinaConversaPendente` (l.210), `ehAceitePuro` (l.810), `lerTemaEscolhido` (l.867), `conduzirRotina` (l.1188), `dispararGeracao` (l.671) |
| 2 | `apps/web/src/lib/ayla/orchestrator.ts` | **Só estas regiões:** l.2558–2640 (decisão do turno), l.2694–2710 (porta `rotina_ver`), l.2774–2800 (`rotina_editar`), l.2947–3005 (`rotina_criar`/`organizacao` + atribuição do `tipo`), l.3173–3215 (ponte do Plano), l.3745–3785 (`ponteDePlano`) |
| 3 | `apps/web/src/lib/ayla/rotina-fala-coerente.ts` (89 l.) | Contrato entre a FALA e o estado real. Pequeno e central |
| 4 | `apps/web/src/lib/ayla/rotina-reconciliacao.ts` (328 l.) | Reconciliador. **Já homologado — é fronteira, não causa** |
| 5 | `apps/web/src/lib/ayla/ponte.ts` (`montarPonteWhatsApp`, l.232) | Onde o Plano nasce de fato |
| 6 | `apps/web/src/lib/ayla/prontidao-plano.ts` | Gates criados após o incidente de 05/09 |
| 7 | `apps/web/src/app/api/ludico/gerar-rotina/route.ts` | Geração de arte. Fail-closed por `KOLO_GERACAO_SECRET` |
| 8 | `apps/web/src/app/api/ayla/cron/route.ts` l.288–330 | Reconciliador de órfãs |
| 9 | `apps/web/src/lib/conducao/estado-do-turno.ts` (317 l.) | `apurarEstadoDoTurno`, `blocoDeEstado` |
| 10 | `apps/web/src/app/api/ayla/webhook/route.ts` (104 l.) | Porta de entrada |

**Não leia `orchestrator.ts` inteiro** — 5392 linhas. As regiões acima cobrem
tudo o que esta frente toca.

---

## 5. ARQUITETURA COMPROVADA

### 5.1 Entrada

```
Z-API -> POST /api/ayla/webhook   (apps/web/src/app/api/ayla/webhook/route.ts)
  · valida x-ayla-secret SE AYLA_WEBHOOK_SECRET existir (senão passa direto)
  · parseZapiWebhook(payload) -> null  =>  { skipped: true }
  · áudio sem texto -> transcreverAudio (Whisper)
  · responde 200 IMEDIATO e processa em after()     <- ver HIPÓTESE H2
  -> processInbound(supabase, inboundFinal)          <- ÚNICO chamador
```

`processInbound` é a única porta para o decisor. Confirme você mesmo:

```bash
grep -rn "processInbound(" apps/web/src --include=*.ts | grep -v test
# devolve UMA linha: webhook/route.ts:97
```

### 5.2 Decisão do turno — camada nova, NÃO MEXER

`apps/web/src/lib/conducao/decisao-do-turno.ts`, função `decidirTurno()` (l.161).
Contrato `DecisaoDoTurno` (l.48): `intencao`, `tema`, `aceite`, `skills`,
`pedidoExplicito`, `continuacao`, `necessidadeConhecimento`, `temaConhecimento`.

Contexto que você precisa ter: até 06/09/2026 quem classificava o turno era um
modelo menor (Haiku). Desde então quem decide é o mesmo modelo que responde
(GPT), e a decisão passou a carregar **`pedidoExplicito`** — a distinção entre
*falar sobre* rotina e *pedir* uma rotina. Isso foi medido com 360 turnos e
publicado em produção. **Está fora do escopo desta frente.**

Se `decidirTurno` falhar, cai no **neutro** (l.80: `intencao:"outro"`,
`pedidoExplicito:false`) — nunca volta ao Haiku. Cada chamada vira linha em
`api_calls` com `feature:"decisao_turno"`.

`pedidoExplicito` é lido em `orchestrator.ts:2623` e usado em **cinco lugares**:

```
l.2697  (intent === "rotina_ver"    && pedidoExplicito) || pedeRotinaDeUmDia(texto)
l.2777   intent === "rotina_editar" && pedidoExplicito && atoSobreArtefato(texto) === "editar"
l.2955  (intent === "rotina_criar"  && pedidoExplicito)
l.2960  (intent === "organizacao"   && pedidoExplicito)
l.3199  (intent === "plano"         && pedidoExplicito) || Boolean(tema)    <- ver 6.5
```

### 5.3 Fluxo ponta a ponta da ROTINA VISUAL

```
porta (orchestrator.ts l.2947-2963)
  entra se:  rotinaConversa                        <- continuação já em curso
          || (intent === "rotina_criar" && pedidoExplicito)
          || (intent === "organizacao"  && pedidoExplicito)
          || pedidoDeRotina = (pedeRotina || pediuRotinaExplicitamente)
                              && abreFluxoDeArtefato(atoSobreArtefato(texto))
   |
conduzirRotina(supabase, {familyId, membroAtipicoId, contexto, phoneE164})
   rotina-guiada.ts l.1188
   retorna { mensagem, pronto, aguardandoTema?, falaCorrigida?, proposta? } | null
   · INSERT em  rotinas         (nome, membro, cards_status)
   · INSERT em  rotina_tarefas  (texto, ordem, icone, hora)
   · lê o perfil da criança (perfil_vivo_membro.categorias_extras) para montar contexto
   |
enviarEPersistir(...) escolhe o `tipo` da mensagem (orchestrator.ts l.2997):
      r.proposta?.length            -> "rotina_proposta"  + metadataMensagem:{proposta}
      r.pronto && !r.aguardandoTema -> "rotina_pronta"
      senão                         -> "rotina_conversa"
   |
quando existe tema:  dispararGeracao(rotinaId, tema)      rotina-guiada.ts l.671
   POST {NEXT_PUBLIC_APP_URL}/api/ludico/gerar-rotina   header x-ayla-secret
   FAIL-CLOSED: sem KOLO_GERACAO_SECRET -> return false, nenhum cartão sai
   |
/api/ludico/gerar-rotina/route.ts
   l.132  UPDATE rotinas SET tema, cards_status='gerando'    <- antes de responder
   after():  gerarRoteiroRotina() -> ilustrarCards()          lib/ludico/gerar.ts
             UPDATE rotina_tarefas SET nome_tematico, cena, imagem_url
   l.163  UPDATE rotinas SET historia, mascote_url, cards_status='pronto'
   l.167  catch -> cards_status='erro'
   |
imagens: bucket do Supabase Storage chamado "imagens"
   lib/imagem/generate.ts l.234 -> getPublicUrl  (NÃO é URL assinada neste caminho;
   o download() em lib/ludico/gerar.ts l.242 é fallback legado para valores fora do bucket)
   |
link entregue à família: lib/auth/acesso-link.ts
   criarLinkAcesso() l.69  ->  `${appUrl()}/auth/wa?k=<token>`  (l.89)
   resolverLinkAcesso() l.128 troca o token por sessão
```

**A máquina de estados real** é a coluna `rotinas.cards_status`. Os valores
possíveis estão declarados em `rotina-fala-coerente.ts:26`:

```
"nenhum" · "aguardando" · "gerando" · "pronto" · "erro"
```

`aguardando` significa: **o quadro foi montado e está esperando o tema**. É
exatamente o estado em que a rotina deste caso está presa até agora.

### 5.4 Onde vive o estado entre turnos — leia com atenção

**Não existe uma tabela de estado de conversa.** O estado é *inferido* das
mensagens já gravadas (`ayla_messages.tipo` + `.metadata`). Isso é decisão de
projeto, documentada em `rotina-guiada.ts` l.160-168 ("estado inferido do que
aconteceu, não uma máquina de estados paralela").

| Função | Onde | Regra exata |
|---|---|---|
| `propostaPendente` | rotina-guiada.ts l.169 | pega o último outbound com `tipo IN (rotina_proposta, rotina_conversa, rotina_pronta)` nas últimas **48h**; só devolve algo se ele for `rotina_proposta` **E** tiver `metadata.proposta` como array não vazio |
| `rotinaConversaPendente` | rotina-guiada.ts l.210 | pega o último outbound com `tipo IN (rotina_conversa, rotina_proposta)` em 48h; **devolve `null` se existir QUALQUER inbound depois dele** |

**A consequência não óbvia — e é o coração deste caso:** basta a mãe responder
uma vez para `rotinaConversaPendente` virar `null`. A conversa de rotina só
continua aberta se a Ayla **emitir outra mensagem com tipo de rotina**. Se o
turno seguinte for respondido pelo caminho conversacional comum
(`tipo:"resposta_registro"`), o fio da rotina **é cortado em silêncio**.

### 5.5 Fluxo ponta a ponta do PLANO

```
orchestrator.ts l.3186   if (resp.enviada)          <- DEPOIS de enviar a resposta comum
  -> ponteDePlano(supabase, {familyId, membroId, phone, mensagem, temDesafio, aoEntregar})
     orchestrator.ts l.3745
       querPlano = pedeUmPlano(mensagem)                          lib/ia/pedido-plano.ts:9
                || (ehAfirmacaoCurta(mensagem)
                    && ofertaDePlanoPendente(...))                orchestrator.ts:4741
       -> montarPonteWhatsApp(...) { forcar: querPlano, temDesafio }   lib/ayla/ponte.ts:232
            gates de prontidão:  lib/ayla/prontidao-plano.ts
               inboundsComSubstancia (l.105) · ultimaFalaEhConfirmacao · temaEcoaFalaCurta
            -> INSERT em `planos` (origem:"estrategias") + PDF + link /auth/wa
```

### 5.6 ONDE OS DOIS FLUXOS SE CRUZAM

Esta é a peça que explica por que um pedido de rotina terminou em plano. O
comentário em `orchestrator.ts` l.2984-2992 registra um incidente real de 03/08:

> `"rotina_pronta"`, NÃO `"resposta_registro"`. **A ponte do PLANO dispara em
> `resposta_registro`** — então a rotina ficar pronta ACIONAVA o gerador de
> plano. Caso real (03/08, 00:33): a mãe pediu a rotina da tarde, recebeu a
> rotina, e logo depois um PDF de PLANO.

Ou seja: **o `tipo` da mensagem é o que separa os dois fluxos.** Toda resposta
que sai como `resposta_registro` passa pela ponte do Plano. Toda resposta que
sai com tipo de rotina não passa — e mantém o fio da rotina aberto.

---

## 6. OS FATOS DO CASO (07/09/2026) — LIDOS DO BANCO DE PRODUÇÃO

Família `9c14b56b-32ca-4410-b830-09b16cc9a7a1` · criança **Manu**
`0eedfdae-5e66-4179-a103-944bb99f4e1b`.

### 6.1 Linha do tempo, com o `tipo` real de cada mensagem

```
12:54:36 [inbound ] tipo=null   "E hoje teremos Brincadeira Banho Almoço Shopping Monta a rotina visual"
12:55:08                        >>> INSERT rotinas ec61feee "Dia de shopping e passeio"
                                >>> INSERT rotina_tarefas x8  (JÁ COM AS 4 ETAPAS DE BARCO)
12:55:10 [outbound] tipo=rotina_conversa   metadata SEM a chave `proposta`
                    "Assim que eu tiver o tema, começo a preparar os cartões"
                    lista 1..8, sendo 4,5,6,7 = preparar / ir até / entrar / passeio de barco
                    propõe o tema "contos e princesas"
12:55:34 [inbound ] tipo=null   "Pode ser"          <- MESMO SEGUNDO
12:55:34 [inbound ] tipo=null   "Nao tem barco"     <- MESMO SEGUNDO
12:55:47 [inbound ] tipo=null   "Por que acha qje yem barco ? Falei shopping"
12:55:56 [outbound] tipo=resposta_registro   desculpa + sequência correta
12:56:06 [outbound] tipo=resposta_registro   desculpa QUASE IDÊNTICA (duplicada)
12:56:07 [inbound ] tipo=null   "Ok"
12:56:25 [outbound] tipo=resposta_registro   "Então fica: brincadeira -> banho -> almoço -> preparar para sair -> shopping"
12:57:17 [outbound] tipo=resposta_registro   "Montei um plano estratégico com atividades..." + link /auth/wa
```

### 6.2 O artefato existe e está preso

```
rotinas.id = ec61feee-24e8-421b-a827-136ba966ba1f
  nome          "Dia de shopping e passeio"
  cards_status  "aguardando"           <- ainda hoje
  tema           null
  historia       null
  updated_at     2026-09-07T12:55:09Z  <- nunca mais tocada
```

`rotina_tarefas` (8 linhas, `imagem_url` nulo em todas):

```
0  Brincadeira
1  Banho
2  Almoço
3  Preparar para o passeio de barco (colocar sapato, pegar pertences)   <- NÃO CORRIGIDA
4  Ir até o barco                                                        <- NÃO CORRIGIDA
5  Entrar no barco com calma                                             <- NÃO CORRIGIDA
6  Passeio de barco                                                      <- NÃO CORRIGIDA
7  Shopping
```

**A correção aconteceu só no texto.** A Ayla disse a sequência certa três vezes
e o artefato continua com barco. `rotina_tarefas` nunca foi atualizada.

### 6.3 De onde veio o "passeio de barco" — PROVADO, não é alucinação

Não presuma modelo, memória ou contexto contaminado. O dado está gravado. Em
`perfil_vivo_membro.categorias_extras` da Manu, chave `transicoes`:

```json
{"momento": "passeio de barco",
 "funcionou": null,
 "estrategia": "rotina visual para antecipar os passos e reduzir o medo",
 "merece_plano": false}
```

Esse fato nasceu de uma conversa real de **24/07/2026** — a família fez um
passeio de barco no mangue de Olinda e a Ayla montou uma rotina para ele (ver
`ayla_messages` daquele dia e a rotina `74ab9607`, cujo campo `historia`
menciona o barco). O perfil foi atualizado às **12:54:48**, 22 segundos antes da
resposta problemática.

Quem lê esse campo no fluxo da rotina é `rotina-guiada.ts` l.259-266
(`.from("perfil_vivo_membro").select("categorias_extras")`) — o mesmo módulo que
monta o contexto do condutor.

**Conclusão factual:** um fato guardado, correto e datado, cuja própria
`estrategia` diz literalmente *"rotina visual"*, foi injetado num pedido de
rotina visual de hoje e virou **etapa do dia de hoje**. O defeito não é memória
contaminada; é **um fato histórico usado como se fosse do dia corrente**.

### 6.4 Caso Mario (anterior, mesma forma)

Pedido de imagens/sequência -> Ayla monta a sequência -> pergunta se está correta
-> mãe responde "Sim" -> cartões nunca entregues -> depois a Ayla diz que não
consegue anexá-los. Mesma assinatura: **aceite curto não conclui a ação
iniciada**.

### 6.5 O gate do Plano — já registrado como PEND-169

`temDesafio` (orchestrator.ts l.3196-3199):

```js
(turnoClassificado.intencao === "plano" && pedidoExplicito) || Boolean(turnoClassificado.tema)
```

O `|| Boolean(tema)` é anterior à mudança de 06/09 e **não foi tocado**. Como
quase todo turno com assunto identificável produz `tema`, o ramo com
`pedidoExplicito` praticamente nunca decide: um Plano **pode** nascer sem pedido
explícito, e nasce. O comentário logo acima da linha diz que `Boolean(tema)` era
o problema — descrevendo uma correção que a linha abaixo dele não faz. É o §1 do
protocolo em ação: **nome e comentário não são evidência**.

Isso **não é regressão** (o conjunto novo é subconjunto do antigo), e já está
registrado. Não gaste tempo re-descobrindo.

---

## 7. DIAGNÓSTICO ENCADEADO (o que a evidência sustenta)

1. `conduzirRotina` gravou rotina + 8 tarefas e devolveu `aguardandoTema`, **sem
   `proposta`** — por isso a mensagem saiu como `rotina_conversa` e **sem
   `metadata.proposta`**. Logo `propostaPendente()` devolve `null`: as etapas
   propostas não existem como estado, só como texto na bolha.
2. "Pode ser" é o aceite do **tema proposto** ("contos e princesas"), mas
   `lerTemaEscolhido("Pode ser")` devolve `null` **de propósito** (l.884:
   *"CONCORDAR NÃO É ESCOLHER TEMA"*, endurecido em 17/08 depois de um caso
   anterior da própria Manu em que "Vamos tomar sorvete depois" virou tema dos
   cartões). **Não existe caminho ligando o aceite curto ao tema que a própria
   Ayla acabou de sugerir.** `tema` fica `null`, `dispararGeracao` nunca é
   chamado, `cards_status` fica `aguardando` para sempre.
3. A partir do primeiro inbound, `rotinaConversaPendente()` devolve `null`. As
   correções foram atendidas pelo caminho conversacional comum
   (`resposta_registro`), que **não reabre o fio da rotina** e **passa pela ponte
   do Plano**. Daí o Plano às 12:57:17.
4. A correção de conteúdo ("não tem barco") foi tratada como conversa, não como
   edição de artefato: `rotina_editar` exige
   `pedidoExplicito && atoSobreArtefato(texto) === "editar"`, e "Nao tem barco"
   não é reconhecido como ato de edição.

---

## 8. HIPÓTESES — não provadas, trate como tal

- **H1.** `conduzirRotina` não devolveu `proposta` porque o modelo não produziu
  o campo no contrato. *Não foi verificado o contrato de saída do modelo neste
  turno.* Conferir `CONTRATO_ROTINA` (rotina-guiada.ts l.446) e o parser.
- **H2.** As duas desculpas quase idênticas (12:55:56 e 12:56:06) vêm de **duas
  invocações concorrentes** de `processInbound`, porque "Pode ser" e "Nao tem
  barco" chegaram no mesmo segundo e o webhook responde 200 e processa em
  `after()` (route.ts l.52). *Plausível e coerente com o §8 do protocolo, mas
  não medido.* Sem lock, cada invocação lê o histórico antes de a outra escrever.
- **H3.** O Plano de 12:57:17 nasceu pelo ramo `Boolean(tema)` e não por
  `ehAfirmacaoCurta("Ok") && ofertaDePlanoPendente`. *As duas rotas são
  possíveis; `api_calls` não guarda a intenção, então não dá para separar sem
  instrumentar.* **PEND-040** já registra essa falta.
- **H4.** O reconciliador não resolveu `ec61feee` porque `resolverRotinaOrfa`
  classifica como `perguntar` (falta tema) e **não abre conversa**, por decisão
  explícita (cron/route.ts l.288-294). *Conferir em `eventos_app` se saiu
  `artefato_faltou_dado` para essa rotina.*

---

## 9. NÃO TOQUE

- **A camada de decisão do turno** (`lib/conducao/decisao-do-turno.ts` e os cinco
  usos de `pedidoExplicito`). Publicada e homologada em produção, com bancada de
  360 turnos. Reabrir isso é outra frente.
- **O reconciliador background** (`rotina-reconciliacao.ts`,
  `runArtefatosOrfaos` no cron). Homologado. É a rede de segurança, **não** a
  causa — e não deve virar remendo do caminho reativo.
- **`lerTemaEscolhido` não deve ser afrouxado.** Foi endurecido por um caso real.
  A correção certa é **ligar o aceite ao tema proposto**, não voltar a aceitar
  qualquer frase curta como tema.
- **Core da Ayla / Prompt Mestre / base da pós.** Fora do escopo.
- **`classificarIntencao`** — já está fora do caminho reativo; removê-lo é outra
  frente.

---

## 10. TESTES QUE PRECISAM CONTINUAR PASSANDO

Baseline: **3424 passando, 7 skipped, 172 arquivos** (`cd apps/web && npx vitest run`).

```
apps/web/src/lib/ayla/rotina-proposta.test.ts        <- proposta + metadata
apps/web/src/lib/ayla/rotina-confirmacao.test.ts     <- aceite/ajuste
apps/web/src/lib/ayla/rotina-contrato.test.ts        <- contrato do condutor
apps/web/src/lib/ayla/rotina-ciclo-e2e.test.ts       <- ciclo ponta a ponta
apps/web/src/lib/ayla/rotina-entrega.test.ts
apps/web/src/lib/ayla/rotina-fala-coerente.test.ts   <- fala x cards_status
apps/web/src/lib/ayla/rotina-alinhamento.test.ts
apps/web/src/lib/ayla/rotina-autoridade.test.ts
apps/web/src/lib/ayla/rotina-retomada.test.ts
apps/web/src/lib/ayla/rotina-reconciliacao.test.ts
apps/web/src/lib/ayla/tamanho-rotina.test.ts
apps/web/src/lib/ayla/escopo-rotina.test.ts          <- isolamento entre irmãos
apps/web/src/lib/ayla/incidentes-05-09.test.ts       <- gates do Plano (4 casos reais)
apps/web/src/lib/ayla/ponte-plano-caminho-novo.test.ts
apps/web/src/lib/ayla/entrega-plano.test.ts
apps/web/src/lib/ayla/plano-reoferta.test.ts
apps/web/src/lib/conducao/decisao-do-turno.test.ts   <- NÃO ALTERAR
apps/web/src/lib/conducao/estado-do-turno.test.ts
apps/web/src/lib/conducao/ato-artefato.test.ts
apps/web/src/lib/conducao/continuidade.test.ts
apps/web/src/lib/ludico/rotina-visual.test.ts
apps/web/src/lib/ludico/rotina-isolamento-4a1.test.ts
```

---

## 11. CRITÉRIOS DE CONCLUSÃO

1. Pedido explícito de rotina visual, com aceite curto do tema proposto,
   **termina em `cards_status='pronto'` e link entregue** — provado por execução,
   não por leitura.
2. Correção de conteúdo ("não tem barco") **altera `rotina_tarefas`**, não só o
   texto da bolha. Fala e artefato não podem divergir.
3. Fato histórico do perfil (`transicoes`) **não vira etapa do dia corrente** sem
   a família ter mencionado. Medir também o **falso negativo**: o perfil precisa
   continuar ajudando.
4. Conversa de rotina em curso **não perde o fio** quando a família corrige ou
   confirma; e enquanto ela estiver aberta, **o Plano não toma o turno**.
5. Dois inbounds no mesmo segundo produzem **uma** resposta coerente, não duas
   quase idênticas.
6. `npx tsc --noEmit` limpo · suíte completa verde · `npm run build` passa.
7. Nenhuma regressão nos cinco gates de `pedidoExplicito`.

---

## 12. MISSÃO SUGERIDA

**Modo: INVESTIGAR -> PROPOR. Não implementar antes de a proposta ser aprovada.**

1. Reproduza a linha do tempo da seção 6.1 num teste com banco em memória — o
   harness já existe: `apps/web/src/lib/ayla/__harness/cenario.ts`, função
   `montarMundo`. O teste deve **falhar hoje** nos pontos 1, 2 e 4 da seção 11.
2. Responda com evidência, não por leitura de nome de função:
   - `conduzirRotina` devolveu `proposta` neste turno? Se não, por quê? (H1)
   - Existe algum caminho ligando aceite curto ao tema **sugerido pela Ayla**?
   - Quem deveria ser o dono do tema pendente: `rotinas.tema`, o `tipo` da
     mensagem, ou `metadata`? Hoje há três mecanismos de estado convivendo.
   - O que corta o fio: `rotinaConversaPendente` devolver `null`, ou a resposta
     sair como `resposta_registro`? São coisas diferentes.
3. Proponha seguindo **remover -> simplificar -> consolidar -> restaurar ->
   religar -> corrigir -> só então acrescentar**. Há forte suspeita de estado
   duplicado; consolidar pode valer mais do que acrescentar uma flag.
4. Diga explicitamente o que **não** vai corrigir, e por quê.

---

## 13. COMANDOS DE BUSCA ÚTEIS

```bash
# estado entre turnos
grep -n "propostaPendente\|rotinaConversaPendente\|aguardandoTema\|cards_status" \
  apps/web/src/lib/ayla/rotina-guiada.ts

# quem decide o tipo da mensagem (é o que separa rotina de conversa comum)
grep -n "tipo:" apps/web/src/lib/ayla/orchestrator.ts | sed -n '1,60p'
grep -n "enviarEPersistir" apps/web/src/lib/ayla/orchestrator.ts | head -20

# os cinco gates de pedidoExplicito
grep -n "pedidoExplicito" apps/web/src/lib/ayla/orchestrator.ts

# ponte do plano
grep -n "ponteDePlano\|montarPonteWhatsApp\|temDesafio\|ehAfirmacaoCurta" \
  apps/web/src/lib/ayla/orchestrator.ts apps/web/src/lib/ayla/ponte.ts

# tabelas tocadas pelo fluxo da rotina
grep -o 'from("[a-z_]*")' apps/web/src/lib/ayla/rotina-guiada.ts | sort | uniq -c | sort -rn

# o perfil que injetou o "barco"
grep -n "perfil_vivo_membro\|categorias_extras\|transicoes" \
  apps/web/src/lib/ayla/rotina-guiada.ts apps/web/src/lib/ayla/experimental-contexto.ts

# geração e fail-closed
grep -n "KOLO_GERACAO_SECRET\|dispararGeracao\|cards_status" \
  apps/web/src/lib/ayla/rotina-guiada.ts apps/web/src/app/api/ludico/gerar-rotina/route.ts
```

---

## 14. TABELAS RELEVANTES (colunas reais, lidas do banco)

```
rotinas             id, family_account_id, membro_atipico_id, nome, ordem, tema,
                    historia, mascote_url, cards_status, created_at, updated_at,
                    modo_exibicao, dia_semana, resultado, resultado_nota,
                    resultado_em, seguimento_enviado_em

rotina_tarefas      id, rotina_id, texto, icone, nome_tematico, cena, imagem_url,
                    ordem, concluida, created_at, hora

planos              id, family_account_id, membro_atipico_id, conversa_id, titulo,
                    tema, secoes, origem, created_at, updated_at, resultado,
                    resultado_nota, resultado_em, seguimento_enviado_em

ayla_messages       direcao ("inbound" | "outbound"), texto, tipo, metadata,
                    membro_atipico_id, family_account_id, created_at
                    tipos observados em produção: rotina_conversa, rotina_proposta,
                    rotina_pronta, rotina, rotina_pergunta, resposta_registro,
                    plano_pergunta, plano_seguimento, clarificacao_identificacao,
                    entrada_guiada, boas_vindas, fim_de_semana,
                    repertorio_sugestao, null

perfil_vivo_membro  membro_atipico_id, family_account_id, essencial, como_e,
                    corpo_rotina, desafios_regulacao, sensorial, completude_pct,
                    created_at, updated_at,
                    categorias_extras (jsonb — contém a chave `transicoes`)

membros_atipicos    a criança: id, family_account_id, nome, data_nascimento, genero, ...

api_calls           family_account_id, provider, model, feature, input_tokens,
                    output_tokens, meta (jsonb: {ms, cache_read}), created_at
                    features: "decisao_turno" (atual), "classificar_intencao" (legado)

eventos_app         kind, severity, family_account_id, user_id, message, payload
                    kinds vistos: artefato_reconciliado, artefato_faltou_dado,
                    artefato_geracao_falhou, conhecimento_consultado,
                    trial_fechamento_tentativa

imagens             bucket do Supabase Storage ("imagens") — getPublicUrl
```

> **Sobre memória:** `lerHistoricoBruto` (orchestrator.ts ~l.5339) lê apenas
> **9 mensagens** (`ayla_messages`, order desc, limit 9). A memória de longo
> prazo **não vem daí** — vem de `perfil_vivo_membro` e de `conversas.titulo`
> (`carregarEstrategiasRecentes`, orchestrator.ts l.5210, limit 3). Foi por
> `perfil_vivo_membro` que o "barco" de julho chegou a setembro.
