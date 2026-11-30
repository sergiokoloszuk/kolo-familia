# Auditoria Z-API + WhatsApp — parte CÓDIGO

Somente leitura do código local. Nenhum arquivo do projeto foi alterado, nenhuma
mensagem foi enviada, nenhum valor de segredo aparece aqui — só NOMES de
variáveis.

- **Raiz:** `D:\Projetos\Kolo Família`
- **Commit auditado:** `1163871` (`main`, == `origin/main`)
- **Data:** 2026-09-13
- **Método:** leitura de arquivo + grep. Onde não há evidência no código, está
  escrito **NÃO ENCONTRADO** ou **PRECISA DE VERIFICAÇÃO EXTERNA/HUMANA**.

---

> **Delta posterior, conferido em 17/09/2026.** O commit `05d27f0` passou a
> reconhecer LID, grupo e broadcast como identificadores que não são telefone,
> evita a resposta falsa de que uma família cadastrada não existe e registra o
> evento observável `ayla_identificador_nao_telefone`. `d6c08f7` adicionou o
> script de observação desse rastro. As seções sobre identificação pelo telefone
> e parser são, portanto, históricas; os demais achados não foram reavaliados
> por esta nota.

## 1. AUTENTICAÇÃO DO WEBHOOK

### 1.1 Todo o código entre o início do `POST` e a primeira chamada de processamento

`apps/web/src/app/api/ayla/webhook/route.ts:24-49` — **transcrição integral**,
sem omissão:

```ts
export async function POST(request: NextRequest) {
  // Validação de origem
  const expectedSecret = process.env.AYLA_WEBHOOK_SECRET;
  if (expectedSecret) {
    const got = request.headers.get("x-ayla-secret");
    if (got !== expectedSecret) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  console.log("[ayla webhook] raw payload:", JSON.stringify(payload).slice(0, 600));

  const inbound = parseZapiWebhook(payload);
  if (!inbound) {
    console.log("[ayla webhook] parser retornou null — skipped");
    return NextResponse.json({ skipped: true });
  }
  console.log("[ayla webhook] parsed:", { phone: inbound.phoneE164, texto: inbound.texto });

  const supabase = createServiceRoleClient();
```

Inventário do que existe e do que não existe nesse trecho:

| Controle | Estado | Evidência |
|---|---|---|
| Header `x-ayla-secret` vs `AYLA_WEBHOOK_SECRET` | **existe, mas só se a env existir** | `webhook/route.ts:26-32` |
| Header `Client-Token` (o que a Z-API manda) | **NÃO ENCONTRADO** — nunca lido no inbound | grep `Client-Token` só em `whatsappSender.ts:87,130,149` (envio) |
| `Authorization` / Bearer | **NÃO ENCONTRADO** nesta rota | — |
| Token na URL / query string | **NÃO ENCONTRADO** — a rota não lê `searchParams` | `webhook/route.ts` inteiro (104 linhas) |
| Verificação de IP de origem | **NÃO ENCONTRADO** | — |
| Assinatura criptográfica (HMAC) | **NÃO ENCONTRADO** — e o comentário assume isso: *"Z-API não exige assinatura criptográfica nos webhooks"* | `webhook/route.ts:16` |
| Conferência de `instanceId` do payload contra `ZAPI_INSTANCE_ID` | **NÃO ENCONTRADO** — `instanceId` não é lido em nenhum lugar do inbound | grep `instanceId` só em `whatsappSender.ts:25,60,65,116,120,147,148` (envio) |
| Conferência de `connectedPhone` | **NÃO ENCONTRADO** — literal ausente do repositório inteiro | grep `connectedPhone` → 0 ocorrências |
| Métodos aceitos | **só `POST`** — não há `export async function GET/OPTIONS/PUT` | `webhook/route.ts:24` é o único export de handler |

### 1.2 Comportamento exato quando `AYLA_WEBHOOK_SECRET` é `undefined`

**A checagem é pulada por completo e a requisição é aceita.** O `if` literal
(`webhook/route.ts:26-32`):

```ts
const expectedSecret = process.env.AYLA_WEBHOOK_SECRET;
if (expectedSecret) {          // ← undefined é falsy: o bloco inteiro não roda
  const got = request.headers.get("x-ayla-secret");
  if (got !== expectedSecret) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}
```

Não há `else`, não há `return` fora do `if`, não há valor default. É
**fail-open**: a ausência de configuração remove a proteção em vez de recusar o
tráfego. O mesmo desenho está no cron (`api/ayla/cron/route.ts:59-65`), e lá o
comentário admite: *"Sem o env, qualquer um pode disparar — só no dev."*
(`api/ayla/cron/route.ts:45`).

Contexto já confirmado externamente: **`AYLA_WEBHOOK_SECRET` não existe em
Production nem em Preview.** Ou seja, o ramo de validação nunca executa hoje.

### 1.3 Um POST externo com JSON válido e sem nenhum header é processado até gerar resposta da Ayla?

# SIM

A cadeia completa, sem nenhuma porta de autenticação no meio:

1. `webhook/route.ts:27` — `if (expectedSecret)` é falso → **nenhuma
   verificação de origem acontece**.
2. `webhook/route.ts:36` — `request.json()` aceita qualquer JSON.
3. `webhook/route.ts:42` — `parseZapiWebhook(payload)` só exige `phone` (ou
   `from`) **e** conteúdo (texto, ou mídia de áudio/imagem/vídeo) —
   `whatsappSender.ts:183-241`.
4. `webhook/route.ts:97` — `await processInbound(supabase, inboundFinal)` dentro
   do `after()`, com cliente **service role** (`webhook/route.ts:49`), que ignora
   RLS.
5. A partir daí o turno é indistinguível de um turno real: se o `phone` casar com
   `family_accounts.whatsapp_e164` (`orchestrator.ts:1770-1795`), a Ayla chama o
   modelo e **envia mensagem pelo WhatsApp** para o número daquela família
   (`orchestrator.ts:4408`, `orchestrator.ts:5718`).

Duas consequências que o código torna concretas:

- **Injeção de fala na conversa de uma família real.** Basta conhecer ou acertar
  o número. Não há prova de posse do número, porque não há verificação de origem.
- **Consumo de API paga por terceiro.** Cada POST aceito dispara, no mínimo, o
  decisor do turno na OpenAI (`conducao/decisao-do-turno.ts:373-385`, chamado em
  `orchestrator.ts:2653`) e a conversa na Anthropic (`ia/provider.ts:234`). Isto
  contradiz a regra escrita em `docs/AI-ENGINEERING-PROTOCOL.md` §16:
  *"Endpoint que consome API paga é fail-closed"*.

**A correção já existe e está fora da `main`:** branch `ayla-fail-closed-hold`,
commit `9135f6f`, **24/06/2026**, *"fix(ayla): webhook e cron fail-closed
(recusam sem segredo configurado)"* — não é ancestral de `main` (verificado com
`git merge-base --is-ancestor`). O motivo da espera está registrado em
`docs/PENDENCIAS.md:6326-6333`: criar `AYLA_WEBHOOK_SECRET` sem configurar o
header no painel da Z-API **emudece o WhatsApp inteiro**. É uma troca que exige
janela coordenada, não um merge solto.

### 1.4 Outras rotas que recebem eventos do Z-API

**NÃO ENCONTRADO — nenhuma.** Grep por `zaap`, `z-api`, `instanceId`,
`isStatusReply`, `fromMe`, `messageId`, `connectedPhone`, `isGroup` em
`apps/web/src/app/api/` não retorna nenhum arquivo além do caminho já descrito
(o próprio `webhook/route.ts` não contém esses literais porque delega a
`parseZapiWebhook`). `/api/ayla/webhook` é a única porta de entrada.

### 1.5 `maxDuration` / `runtime` / `dynamic`

| Rota | `maxDuration` | `runtime` | `dynamic` |
|---|---|---|---|
| `api/ayla/webhook/route.ts` | **300** (`:11`) | NÃO ENCONTRADO | NÃO ENCONTRADO |
| `api/ayla/cron/route.ts` | **NÃO ENCONTRADO** | NÃO ENCONTRADO | NÃO ENCONTRADO |
| `api/cron/exclusao-pagamento/route.ts` | NÃO ENCONTRADO | NÃO ENCONTRADO | NÃO ENCONTRADO |
| `api/stripe/webhook/route.ts` | NÃO ENCONTRADO | NÃO ENCONTRADO | NÃO ENCONTRADO |

O comentário do webhook explica o 300 (`:7-10`): a geração de plano dentro do
`after()` leva 40–90 s e com 60 s a função morria no meio. **O cron não declara
`maxDuration`** e roda varreduras sobre todas as famílias — fica no default da
plataforma. Qual é esse default no plano atual: **PRECISA DE VERIFICAÇÃO
EXTERNA/HUMANA.**

---

## 2. FLUXO DE ENTRADA (WhatsApp → resposta)

### 2.1 Sequência de chamadas

| # | Onde | O que faz | Banco | Externo |
|---|---|---|---|---|
| 1 | `webhook/route.ts:26-32` | valida origem (inerte hoje) | — | — |
| 2 | `webhook/route.ts:36` | `request.json()` | — | — |
| 3 | `webhook/route.ts:40` | **loga o payload bruto** (600 chars) | — | — |
| 4 | `webhook/route.ts:42` → `whatsappSender.ts:173` | `parseZapiWebhook` normaliza | — | — |
| 5 | `webhook/route.ts:49` | `createServiceRoleClient()` | — | — |
| 6 | `webhook/route.ts:103` | **devolve `{ok:true,queued:true}`** — HTTP 200 | — | — |
| 7 | `webhook/route.ts:54` | abre o `after()` (pós-resposta) | — | — |
| 8 | `webhook/route.ts:67` | `idiomaPorTelefone` (só se áudio puro) | lê `family_accounts` | — |
| 9 | `webhook/route.ts:68` → `transcribe.ts:22` | `transcreverAudio` | grava `api_calls` | **GET na URL da mídia** + **OpenAI Whisper** |
| 10 | `webhook/route.ts:85` | fallback "não consegui ouvir" se falhou | — | **Z-API send-text** |
| 11 | `webhook/route.ts:97` → `orchestrator.ts:1871` | `processInbound` (wrapper de rastro) | grava `eventos_app` (`turno-rastro.ts:154`) | — |
| 12 | `orchestrator.ts:1893` | `processInboundInterno` — o turno todo | ver abaixo | ver abaixo |

Dentro de `processInboundInterno`, em ordem:

| Etapa | Linha | Banco | Externo |
|---|---|---|---|
| `chaveTelefoneBR` + `encontrarFamiliaPorTelefone` | `:1905-1906`, `:1770` | lê `family_accounts` (até 2000 linhas) | — |
| falha de banco → `logServerError` e **a mensagem se perde** | `:1916-1929` | grava `eventos_app` | — |
| número desconhecido → `atenderDesconhecido` | `:1945` → `desconhecido.ts:236` | grava `eventos_app`, lê `acessos_app` | **Z-API send-text** (1× / 7 dias) |
| 3 leituras de abertura em paralelo | `:1973-1980` | lê `ayla_preferences`, oferta FDS, rotina pendente | — |
| bloqueio por opt-out | `:1985` | — | — |
| `pareceCrianca` → alerta admin | `:1993-1995` | grava `crm`/`eventos` | **Z-API send-text (admin)** |
| **persiste inbound + trava de idempotência** | `:2003-2034` | escreve `ayla_messages` | — |
| vídeo sem texto → recado honesto | `:2114-2125` | escreve `ayla_messages`, `ayla_send_log` | **Z-API send-text** |
| CRM em abordagem → não responde | `:2130-2145` | lê `crm_leads`, escreve `crm_mensagens` | **Z-API (admin)** |
| comando (PAUSAR/SAIR) | `:2057-2060` | escreve `ayla_preferences` | **Z-API send-text** |
| controle de turno (lote) | `:2070` → `lote-inbound.ts` | lê/atualiza `ayla_messages.processada_em` | — |
| **decisor do turno** | `:2653` → `decisao-do-turno.ts:373` | grava `api_calls` | **OpenAI chat/completions** |
| contexto (perfil, histórico, BIA, skills) | `:4100-4145` | lê `perfil_vivo_membro`, `ayla_messages`, `bia_chunks`, `boas_praticas`, `planos`, `rotinas` | — |
| imagem → base64 | `responder.ts:772-780` | — | **GET na URL da imagem** |
| **geração da fala** | `responder.ts:792` / `experimental.ts:1181` | grava `api_calls` | **Anthropic messages** (ou OpenAI) |
| Gate B (lacuna) | `experimental.ts:732-759` | grava `eventos_app` | — |
| **HELP + LINK** (novo, `0aa7562`) | `orchestrator.ts:3390-3495` | lê/escreve `ayla_send_log`, `acessos_app` | — |
| envio em bolhas | `:4266` `enviarRespostaEmChunks`, envio em `:4408` | escreve `ayla_send_log`, `ayla_messages` | **Z-API send-text** (1 por bolha) |
| ponte do plano (PDF) | `ponte.ts:95` | Storage `imagens`, `ayla_send_log` | **Z-API send-document** |
| aprendizado (extrator Fase 2) | `:3762` | escreve `perfil_vivo_membro` | Anthropic |
| rastro do turno | `turno-rastro.ts:154` | grava `eventos_app` | — |

### 2.2 O parser que "retornou null"

**Função:** `parseZapiWebhook`, `apps/web/src/lib/ayla/whatsappSender.ts:173-265`.

**Descarta (`return null`) em quatro situações, e só nessas quatro:**

| Motivo | Linha | Código |
|---|---|---|
| payload não é objeto | `:174` | `if (!payload \|\| typeof payload !== "object") return null;` |
| `fromMe === true` | `:179-180` | `const fromMe = (p.fromMe ?? p.from_me ?? false) === true; if (fromMe) return null;` |
| sem `phone` e sem `from` | `:186` | `if (!phoneRaw) return null;` |
| sem texto **e** sem áudio/imagem/vídeo | `:241` | `if (!texto.trim() && !ehAudio && !ehImagem && !ehVideo) return null;` |

**Aceita** quando há: texto em qualquer uma de 8 chaves (`:192-207` — `text`,
`text.message`, `message.text`, `message`, `body`, `image.caption`,
`video.caption`, `caption`); **ou** áudio com URL; **ou** imagem com URL;
**ou** vídeo, *inclusive sem URL* (`:240`, decisão explicada em `:233-237`).

**Consequência importante:** eventos de status, presença e conexão **não são
filtrados por tipo** — eles caem no `return null` de `:241` apenas porque não
têm texto nem mídia. O parser nunca pergunta "que tipo de evento é este?". É
rejeição por ausência de conteúdo, não por classificação. A linha
`"[ayla webhook] parser retornou null — skipped"` (`webhook/route.ts:44`) é o
mesmo log para as quatro causas — **não dá para saber, pelo log, qual delas
aconteceu**.

### 2.3 Identificação da família pelo telefone

- **Tabela/coluna:** `family_accounts.whatsapp_e164` — `orchestrator.ts:1777`.
- **Como busca:** `encontrarFamiliaPorTelefone` (`:1770-1795`) faz
  `select("id, whatsapp_e164").not("whatsapp_e164","is",null).limit(2000)` e
  **compara em memória** com `.find()` (`:1786-1787`). Não há `eq` no banco.
  `LIMITE_FAMILIAS = 2000` (`:1759`); ao encostar no teto, só loga
  (`:1837-1841`) — *"buscas podem falhar em silêncio"*.
- **Normalização:** `chaveTelefoneBR`, `apps/web/src/lib/telefone.ts:11-16` —
  remove não-dígitos, remove o `55` quando sobra mais de 11 dígitos, e **remove o
  9º dígito** quando `d.length === 11 && d[2] === "9"`. É casamento tolerante,
  não igualdade.
- **Número desconhecido:** `orchestrator.ts:1937-1952` → `atenderDesconhecido`
  (`desconhecido.ts`): **registra o contato** e envia, **uma vez a cada 7 dias**,
  o caminho de entrada — sem IA e sem conversa. O comentário (`:1940-1947`)
  registra que antes era silêncio absoluto. O caminho conversacional nunca é
  alcançado por número desconhecido, por construção (`:1948-1950`).
- **Falha de banco ≠ desconhecido:** distinção explícita em `:1908-1929`, com o
  incidente de 02/08/2026 documentado. Nesse caso **a mensagem se perde** e o
  próprio comentário chama isso de lacuna conhecida (`:1925-1926`).

### 2.4 `after()` / `waitUntil` / fila

**`after()` do `next/server`** — importado em `webhook/route.ts:1`, aberto em
`:54`, fechado em `:101`. **Tudo o que importa roda depois do HTTP 200**
(`:103`): transcrição de áudio, `processInbound` inteiro, geração da fala, envio
ao WhatsApp, aprendizado.

O motivo está escrito em `:51-53`: *"a Z-API recebe 200 em <1s e NÃO reenvia o
webhook (era o que duplicava as respostas quando o processamento ficava lento com
a IA)"*.

**Não existe fila.** Grep por `setImmediate`, `waitUntil`, `queue`, `bull`,
`sqs` → **NÃO ENCONTRADO**. O que existe como coordenação é o `lote-inbound.ts`
(janela de agrupamento por `processada_em`) e as reservas em `ayla_send_log`.

### 2.5 `fromMe === true`

**Ignorado, e nem chega a ser gravado.** `whatsappSender.ts:179-180` devolve
`null` antes de qualquer escrita — o webhook responde `{skipped:true}`
(`webhook/route.ts:45`) e nada vai para `ayla_messages`. O `outbound` é gravado
pelo nosso próprio código quando *nós* enviamos (`orchestrator.ts:4471`,
`:5750`), nunca pelo eco.

Isto importa porque o painel está com **"Notificar as enviadas por mim também"
LIGADO**: toda mensagem que a Ayla envia volta como webhook, é logada em stdout
com o payload bruto (`webhook/route.ts:40`) e descartada. Custo: uma invocação de
função e uma linha de log por mensagem enviada. Risco de duplicar resposta:
nenhum.

### 2.6 Grupos, chamadas, reações, edições

| Evento | Tratamento | Evidência |
|---|---|---|
| **Grupo (`isGroup`)** | ⚠️ **NÃO ENCONTRADO — não é verificado em lugar nenhum.** O literal `isGroup` não existe no repositório (fora de testes), nem `participantPhone`, nem `chatName`. Uma mensagem de grupo com texto e `phone` casando com uma família **seria processada como conversa normal** | grep em `apps/web/src` → 0 ocorrências |
| **Chamada (`call`/`callId`)** | NÃO ENCONTRADO — sem texto e sem mídia, cai no `return null` de `:241` | grep `callId` → 0 |
| **Reação (`reaction`)** | NÃO ENCONTRADO — mesmo caminho, `null` por ausência de conteúdo | grep `reaction` → 0 |
| **Edição (`isEdit`)** | NÃO ENCONTRADO — não distinguida. Uma edição que traga `text.message` entra como **mensagem nova**, e o `messageId` diferente faz a trava de idempotência não pegar | grep `isEdit` → 0 |

O risco real de grupo é mitigado hoje por circunstância, não por código: a Z-API
está sem filtro de grupo (confirmado externamente) e o casamento exige um `phone`
de família cadastrada. Se a Z-API entregar mensagem de grupo com o `phone` do
participante, o turno acontece.

---

## 3. TIPOS DE MENSAGEM

### 3.1 Classificação

| Tipo | Status | Trecho que decide |
|---|---|---|
| **Texto** | **SUPORTADO** | 8 chaves aceitas, `whatsappSender.ts:192-207` |
| **Áudio** | **SUPORTADO** — exige URL; transcrito | `:213` (`audio.audioUrl`), `:238`, `webhook/route.ts:60-95` |
| **Imagem** | **SUPORTADO** — exige URL; a Ayla enxerga | `:212` (`image.imageUrl`), `:239`, `responder.ts:751-780` |
| **Imagem com legenda** | **SUPORTADO** — legenda vira o texto | `:200` (`image.caption`) |
| **Vídeo** | **PARCIAL** — aceito **até sem URL**, mas nunca assistido: responde recado honesto | `:240`, `orchestrator.ts:2114-2125`, `tipo: "midia_nao_suportada"` |
| **Vídeo com legenda** | **SUPORTADO** — a legenda é o turno | `:205` (`video.caption`) |
| **Documento (PDF etc.)** | **IGNORADO** — `p.document` nunca é lido no parser; sem texto e sem mídia reconhecida, `null` em `:241`. Só entra se vier `caption` (`:206`) ou `mediaUrl` (`:211`), e aí como `midiaTipo: "outro"` (`:227`), que não satisfaz nenhum dos três `eh*` | grep `document` no parser → ausente |
| **Localização** | **IGNORADO** — silêncio total | grep `location` → 0 ocorrências |
| **Contato** | **IGNORADO** — silêncio total | grep `contact` → 0 |
| **Sticker** | **IGNORADO** — silêncio total | grep `sticker` → 0 |
| **Reação** | **IGNORADO** — silêncio total | grep `reaction` → 0 |
| **Botão / lista** | **IGNORADO** — `buttonsResponseMessage` e `listResponseMessage` → 0 ocorrências. Coerente com o envio: não existe endpoint de botão | grep → 0 |
| **Grupo** | **NÃO FILTRADO** — ver 2.6 | grep `isGroup` → 0 |

⚠️ **O padrão de falha dos IGNORADOS é silêncio, não recusa.** Documento,
localização, contato, sticker e reação produzem `{skipped:true}` e **nenhuma
resposta**. O próprio repositório já tratou essa classe de problema para vídeo
(`whatsappSender.ts:233-237`: *"a mãe mandava o filho em crise e não recebia
nada — nem um 'recebi'. Silêncio, não recusa."*), mas a correção foi pontual: o
`midia_nao_suportada` cobre **só vídeo** (`orchestrator.ts:2114`).

### 3.2 Áudio, em detalhe

- **Onde baixa:** `transcribe.ts:35` —
  `fetch(audioUrl, { signal: AbortSignal.timeout(30000) })`. A URL vem de
  `audio.audioUrl` (`whatsappSender.ts:213`).
- **Timeout do download:** **30 s** (`:35`). **Timeout da transcrição:** **60 s**
  (`:58`).
- **Tamanho máximo:** **NÃO ENCONTRADO** — não há verificação de
  `content-length` nem de `byteLength` antes de montar o `FormData` (`:40-46`).
  O limite efetivo é o da OpenAI e o da memória da função.
- **Quem transcreve:** **OpenAI Whisper**, modelo **`whisper-1`**, endpoint
  `https://api.openai.com/v1/audio/transcriptions` (`transcribe.ts:19-20`, `:47`).
- **Variável:** **`OPENAI_API_KEY`** (`:27`). Sem ela: `console.warn` e
  `return null` (`:28-31`) — fail-closed do lado certo.
- **Hint de idioma:** `form.append("language", idioma)` (`:52`), com `pt|es|en`
  vindo de `idiomaPorTelefone` (`webhook/route.ts:67`).
- **Se o download falhar:** `return null` (`:36-39`).
- **Se a transcrição falhar:** `return null` (`:61-68`). O caller então **envia um
  fallback amigável** e **aborta o turno** — `webhook/route.ts:83-94`, com
  `return` em `:93`.
- **Custo:** registrado em `api_calls` via `logarUsoApi`, com duração
  **aproximada pelo tamanho do buffer** (`:73-88`) — o próprio comentário diz que
  erra ±30%.
- **A URL é persistida?** **SIM** — `ayla_messages.midia_url` recebe
  `inbound.midiaUrl` em `orchestrator.ts:2007`. Confirma as **509 `midia_url`
  apontando para `f004.backblazeb2.com`** (o CDN da Z-API). Essas URLs são
  temporárias: as 509 linhas provavelmente apontam para arquivos que **já não
  existem**.
- **O áudio é copiado para o Storage do Supabase?** **NÃO.** Grep por
  `storage.from("imagens")` não aparece em nenhum caminho de áudio; o único
  upload para o bucket no fluxo WhatsApp é o **PDF do plano** (`ponte.ts:86-88`).
  O áudio original é perdido; só a transcrição sobrevive, como texto em
  `ayla_messages.texto`.

### 3.3 Imagem e documento

- **Imagem — é baixada?** Sim, mas só na hora de falar com o modelo:
  `baixarImagemBase64` em `responder.ts:264-285`, chamada em `:773`.
  - `fetch(url)` **sem timeout** (`:268`) — o único fetch do fluxo sem
    `AbortSignal`.
  - Limite de **5 MB** (`:279`), com o comentário *"Anthropic ~5MB"*.
  - `media_type` inferido do `content-type`, com fallback `image/jpeg`
    (`:270-277`).
- **É enviada à IA?** Sim, em base64, como bloco `image` na mensagem do usuário
  (`responder.ts:774-777`), acompanhada de um bloco `<foto>` de instrução
  (`:752-763`). O gate é estrito: `imagemUrl` só existe se
  `midiaTipo === "image"` (`orchestrator.ts:4143`) — decisão de orquestrador, não
  de prompt (`:2108-2112`).
- **É persistida?** A **URL** sim (`orchestrator.ts:2007`); o **arquivo** não.
- **Documento:** **não é baixado, não vai à IA, não é persistido** — o parser não
  o reconhece (ver 3.1).

### 3.4 `midia_nao_suportada`

- **Quando dispara:** exatamente uma condição —
  `inbound.midiaTipo === "video" && !inbound.texto.trim()`
  (`orchestrator.ts:2114`).
- **O que responde:** a constante `TEXTO_VIDEO_SEM_TEXTO`
  (`orchestrator.ts:2121`).
- **Nenhuma chamada de modelo acontece nesse caminho** — é decisão de código, por
  escrito (`:2107-2112`).
- **Não cobre** documento, localização, contato, sticker nem reação.

---

## 4. ENVIO DE MENSAGENS (Kolo → Z-API)

### 4.1 Todas as funções que chamam a API da Z-API

Base única: `const ZAPI_BASE = "https://api.z-api.io"` — `whatsappSender.ts:16`.
Config única: `getZapiConfig()` (`:24-34`), que **lança** se `ZAPI_INSTANCE_ID`,
`ZAPI_TOKEN` ou `ZAPI_CLIENT_TOKEN` faltarem (`:28-32`).

| Função | Endpoint | Headers (nomes) | Linha |
|---|---|---|---|
| `enviarTexto` | `POST /instances/{id}/token/{token}/send-text` | `Content-Type`, **`Client-Token`** | `:50-99`, header em `:87` |
| `enviarDocumento` | `POST /instances/{id}/token/{token}/send-document/{ext}` | `Content-Type`, **`Client-Token`** | `:109-139`, header em `:130` |
| `verificarStatusZapi` | `GET /instances/{id}/token/{token}/status` | **`Client-Token`** | `:145-156`, header em `:149` |

**Sim, o `Client-Token` é enviado** nas três — só no *envio*. No *recebimento* ele
não é verificado (ver 1.1).

Só existem esses três. **NÃO ENCONTRADO:** `send-audio`, `send-image`,
`send-link`, `send-button`, `send-option-list`, `send-reaction`. É por isso que
não há quick reply: o sender não tem endpoint para isso.

**Garantia de apresentação centralizada:** `paraWhatsApp(params.texto)` é aplicado
dentro de `enviarTexto` (`:79`), não nos chamadores. O comentário `:67-78`
explica que a garantia foi movida para cá depois de a Karina receber uma resposta
com `###` e listas por uma das "oito portas".

**Os 17 chamadores (não-teste):**

| Chamador | Fluxo | Log |
|---|---|---|
| `orchestrator.ts:4408` (`enviarRespostaEmChunks`) | resposta reativa, 1 envio por bolha | `ayla_send_log` `:4464` + `ayla_messages` `:4471` |
| `orchestrator.ts:4452` | ponte do plano (link), última bolha | junto do anterior |
| `orchestrator.ts:5718` (`enviarEPersistir`) | **todas as proativas e reativas do caminho oficial** | `ayla_send_log` `:5742/5744` + `ayla_messages` `:5750` |
| `orchestrator.ts:1723` (`alertarNaoTitular`) | alerta ao admin | — |
| `ponte.ts:95` (`enviarDocumento`) | **PDF do plano** | `ayla_send_log` `:105`, `template_key: "plano_pdf"` |
| `rotina-guiada.ts:1087` (`enviarDocumento`) | PDF/cartões da rotina | — |
| `webhook/route.ts:85` | fallback de áudio | **nenhum** |
| `desconhecido.ts:237` | convite a número desconhecido | `eventos_app` (`:252`) |
| `verificacao.ts:142` | **OTP de WhatsApp** | `verificacoes_whatsapp` (só o hash) |
| `cron/route.ts:172` | healthcheck diário ao admin | — |
| `cron/route.ts:205`, `:223` | alertas ao admin | — |
| `admin/notificacoes.ts:97,127,153` | notificações ao `ADMIN_WHATSAPP` | — |
| `dashboards/abordagem/[familyId]/actions.ts:55` | abordagem manual do CRM | `crm_mensagens` |
| `admin/familias/actions.ts:35` | `MENSAGEM_ENGANO` (número errado) | — |

⚠️ **Quatro chamadores não gravam nada em `ayla_send_log`**: o fallback de áudio
(`webhook/route.ts:85`), o alerta de não-titular, o healthcheck e os alertas
administrativos. Mensagens que saem sem rastro no banco.

⚠️ **Número pessoal hardcoded como default** em `cron/route.ts:106`
(`ADMIN_MONITOR_WHATSAPP || "+55…"`). Não reproduzo o valor; está em uma linha de
código versionada em **repositório público**.

### 4.2 Mapa por fluxo

Todos os `tipo` vivem em `apps/web/src/lib/ayla/types.ts` (`AylaTipoProativa`
`:10-52`, `AylaTipoReativa` `:54-137`).

| Fluxo | `tipo` / `template_key` | Quem envia | Dedup |
|---|---|---|---|
| Resposta reativa da Ayla | `resposta_registro` | `:4408` / `:5718` | idempotência do inbound (5.1) |
| `boas_vindas` | idem | `enviarEPersistir` | **isenta de cadência** (`cadencia.ts:69`) |
| `trial_d0`, `trial_d3` | idem | `enviarEPersistir` | **isentas** (`cadencia.ts:70-71`) |
| `rotina`, `rotina_conversa`, `rotina_pronta`, `rotina_proposta`, `rotina_pergunta`, `rotina_seguimento` | idem | `enviarEPersistir` / `rotina-guiada.ts` | cadência 3 h |
| `fim_de_semana` | idem | cron `runFimDeSemana` | cadência 3 h |
| `plano_seguimento`, `plano_pergunta` | idem | `enviarEPersistir` | cadência 3 h |
| **`plano_pdf`** | `template_key` só no `ayla_send_log` | `ponte.ts:95` | dedup pela tabela `planos` |
| `repertorio_sugestao` | idem | cron `runRepertorio` | cadência 3 h |
| `clarificacao_identificacao`, `clarificacao_conteudo` | idem | `enviarEPersistir` | — |
| `assinatura_nudge` | idem | `enviarEPersistir` | **reserva própria** (`orchestrator.ts:1655-1697`) + janela por `TIPOS_QUE_JA_LEVARAM_O_LINK` (`:1650`) |
| **`perfil_nudge`** (HELP + LINK) | idem | `enviarEPersistir` | **reserva própria**, 7 d (`convite-perfil.ts:464-478`) |
| `video_guia` | idem | cron `runVideoGuia` | cadência 3 h |
| `seguranca`, `seguranca_encerrada` | idem | `enviarEPersistir` | **suprime toda proativa** enquanto aberta (`cadencia.ts:287-295`) |
| `crianca_especifica` | idem | `enviarEPersistir` | **isenta** (`cadencia.ts:72`) |
| `engajamento_2dias`, `engajamento_5dias` | idem | cron `runInatividade` | cadência 3 h |
| `pos_trial` | idem | `enviarEPersistir` | flag `AYLA_POS_TRIAL` |
| `campanha_*` (4 tipos) | idem | cron `runCampanhas` (`:1317`, lote 500) | `campanhas_destinatarios` |
| `dass21_*` (3 tipos) | idem | `enviarEPersistir` | `dass21_resultado_severo` **isenta** |
| Mensagens admin | — | `admin/notificacoes.ts`, `ADMIN_WHATSAPP` | **nenhum** |
| **Verificação (OTP)** | — | `verificacao.ts:142` | cooldown + `MAX_REENVIOS` (`:120-132`); só `codigo_hash` no banco (`:155`) |
| **Magic link** | dentro do texto | `ponte.ts` / `convite-perfil.ts` | token em `acessos_app`, 7 d |
| Número desconhecido | — | `desconhecido.ts:237` | `jaRecebeuOConvite`, 7 d (`:232`) |
| `midia_nao_suportada` | idem | `enviarEPersistir` | — |

### 4.3 Bloqueio de envio por ambiente

# NÃO EXISTE

Grep por `VERCEL_ENV` e `NODE_ENV` em `apps/web/src` (fora de testes) devolve
**uma única ocorrência**, e é de leitura, no health: `api/health/route.ts:183`
(`ambiente: process.env.VERCEL_ENV ?? null`). Não há nenhum `if` de ambiente em
`enviarTexto`, `enviarDocumento`, `enviarEPersistir` ou
`enviarRespostaEmChunks`. `AYLA_LIVE` existe, mas **só em arquivos `.test.ts`**
(`latencia.live.test.ts:17`, `rede-diagnostico.live.test.ts:19`) — é gate de
teste, não de produto.

**Portanto: Preview consegue enviar WhatsApp para usuários reais.** E o cenário é
concreto, não hipotético:

1. `ZAPI_INSTANCE_ID`, `ZAPI_TOKEN` e `ZAPI_CLIENT_TOKEN` **existem em Preview**
   (confirmado externamente) → `getZapiConfig()` não lança.
2. Preview usa **a mesma instância** da Z-API (há só uma) e **o mesmo banco** (só
   existe um Supabase).
3. Toda URL de Preview é pública. Um POST em
   `https://<preview>.vercel.app/api/ayla/webhook` — sem header, porque
   `AYLA_WEBHOOK_SECRET` não existe em Preview tampouco — roda o turno completo e
   **manda mensagem para a família real**.
4. O cron de Preview **não** dispara sozinho (`vercel.json` só agenda em
   Production), mas `CRON_SECRET` existe em Preview: quem tiver o segredo pode
   disparar qualquer `tipo` a partir de uma URL de Preview.

Nada no código distingue os dois ambientes. O isolamento é por convenção
(ninguém aponta a Z-API para o Preview), não por mecanismo.

### 4.4 Janelas de horário e silêncio

- **Cadência global:** `JANELA_CADENCIA_MS = 3h` (`cadencia.ts:49`) — uma
  proativa por família a cada 3 h, exceto as 6 isentas (`:68-75`).
- **Conversa ativa:** `JANELA_CONVERSA_ATIVA_MS = 30 min` (`:151`) — proativa não
  entra em cima de conversa em andamento.
- **Ninguém entra no meio de um turno**, nem o Trial (`:248`).
- **Segurança aberta suprime toda proativa** (`:287-295`), inclusive as isentas —
  *"a isenção existe pra que uma boas-vindas não seja engolida por uma rotina,
  não pra furar uma crise"*.
- **Janela de horário preferida:** aplicada nos crons, via `horaLocalHHMM`
  (`cron/route.ts:4`, usada em `:399`, `:470`, `:1136`). É o que produz o
  `trial_d0: nao enviada — Fora da janela preferida (12:00–14:00)` visto em
  `eventos_app`.
- ⚠️ **`ayla_silencio_estado`: a tabela existe no banco, e o código que a lê está
  em módulos NÃO INTEGRADOS.** As únicas referências são
  `lib/ayla/manual/bridge.ts:186` e `lib/ayla/manual/proactive.ts:160`, e a
  segunda diz literalmente *"Schema da tabela `ayla_silencio_estado` (a ser
  criada)"*. Nenhum dos dois é importado pelo orquestrador nem pelo cron (grep
  `ayla/manual` fora deles → NÃO ENCONTRADO). **O silêncio por
  `reduzir_ate`/`pausa_completa_ate` não é aplicado no fluxo vivo.**

---

## 5. IDEMPOTÊNCIA

### 5.1 Inbound

Gravação e trava no mesmo ato — `orchestrator.ts:2003-2034`:

```ts
if (inbound.messageId) {
  const { data: claim, error: claimErr } = await supabase
    .from("ayla_messages")
    .upsert(
      { ...baseInbound, zaap_message_id: inbound.messageId },
      { onConflict: "zaap_message_id", ignoreDuplicates: true },
    )
    .select("id");
  if (claimErr) {
    console.error("[ayla] claim de idempotência falhou, seguindo:", claimErr.message);
    await supabase.from("ayla_messages").insert(baseInbound);   // ← SEM dedup
  } else if (!claim || claim.length === 0) {
    console.warn(`[ayla] inbound duplicado ignorado (messageId ${inbound.messageId})`);
    return { tratada: false, familia: family.id };              // ← para aqui
  }
} else {
  await supabase.from("ayla_messages").insert(baseInbound);      // ← SEM dedup
}
```

**Mecanismo:** `upsert` com `onConflict: "zaap_message_id"` +
`ignoreDuplicates: true`, apoiado no índice ÚNICO da migração 0053. Não há
`select` antes do insert — o que é o desenho certo, porque ler-antes-de-escrever
não resolve rajada (a regra está em `AI-ENGINEERING-PROTOCOL.md` §8).

**Um webhook duplicado gera segunda resposta?**

# PARCIAL

- **NÃO**, quando o payload traz `messageId` (ou `zaapId`, ou `id`, ou
  `message.id` — `whatsappSender.ts:250-255`): o segundo `upsert` devolve lista
  vazia e o turno morre em `:2028-2032`, antes de qualquer chamada de modelo. Era
  o bug dos 2 PDFs iguais (`:2000-2002`).
- **SIM, em dois caminhos**, ambos explícitos no código:
  1. **Payload sem id** (`:2032`, ramo `else`): `insert` puro, sem dedup. O
     comentário assume raridade (*"payload raro"*), e o histórico registra o
     oposto em `ia/migracao-conversacional.test.ts:126` — *"Na conversa da
     Vitória foram 27 de 27 mensagens com `zaap_message_id`"* — ou seja, cobertura
     total naquela amostra. Ainda assim, o ramo existe e não deduplica.
  2. **Erro na consulta de claim** (`:2021-2025`): faz `insert` normal e **segue o
     turno**. Comentário: *"NÃO trava a Ayla: insere normal e segue (sem dedup
     nesse caso)"*. Uma instabilidade momentânea do banco reabre a porta da
     resposta dupla.

Há ainda a proteção de primeira linha: o `after()` devolve 200 em menos de 1 s
(`webhook/route.ts:51-53`), o que reduz a chance de a Z-API reenviar.

### 5.2 Outbound

Dois mecanismos distintos, ambos pelo padrão **reservar primeiro, resolver
depois** — nenhum é transação de banco.

**Proativas — `reservarEnvioProativo` (`cadencia.ts:298-343`):**

1. `insert` em `ayla_send_log` com `status: "enfileirada"` e
   `payload.cadencia.reservadoEm` (`:300-309`);
2. lê a janela de 3 h e busca concorrentes `in ["enfileirada","enviada"]`
   (`:312-318`);
3. quem perde **apaga a própria reserva** (`:332-337`) — *"deixá-la para trás
   bloquearia a janela seguinte por uma mensagem que nunca existiu"*;
4. depois do envio, `enviarEPersistir` faz **`update` na linha reservada**
   (`orchestrator.ts:5742`) com `status: "enviada"|"falha"`; sem reserva, faz
   `insert` (`:5744`).

**Convites (`assinatura_nudge`, `perfil_nudge`):** reserva própria com janela de
rajada de 2 min — `orchestrator.ts:1655-1697` e `convite-perfil.ts:464-478`. O
cooldown de verdade é lido dos **envios reais** em `ayla_messages.tipo`
(`orchestrator.ts:1645-1653`), não das reservas.

⚠️ **`UPDATE … WHERE status='enfileirada'` — NÃO ENCONTRADO.** O `update` de
`:5742` mira por `id` (`.eq("id", reservaId)`), sem condição sobre o status. Não
há lock pessimista, `SELECT … FOR UPDATE` nem CAS. A corrida é resolvida por
comparação de `created_at`/`id` em memória (`cadencia.ts:327-330`,
`orchestrator.ts:1681-1686`).

⚠️ **Três falhas de reserva resultam em "envia mesmo assim":** `cadencia.ts:311`
(`if (error || !minha) return { ok: true, reservaId: "" }`), `:341`
(`catch { return { ok: true, reservaId: "" } }`) e `orchestrator.ts:1673`
(*"Repetir é menos grave que emudecer"*). É escolha declarada — viés a favor de
falar —, e significa que instabilidade de banco pode produzir mensagem duplicada,
não ausente.

⚠️ **`enviarRespostaEmChunks` não tem reserva nenhuma** (`:4266-4470`): é o
caminho reativo, e ele depende inteiramente da idempotência do inbound. Se o
envio falhar no meio das bolhas, o `break` de `:4413` interrompe — **a família
fica com uma resposta parcial** e `status: "falha"` é gravado para o turno inteiro
(`:4470`).

### 5.3 `processada_em`

- **Quem marca:** `lote-inbound.ts:147` e `:200`, sempre com guarda
  `.is("processada_em", null)` (`:150`, `:203`) — é o *claim* do lote. O padrão
  está descrito em `:19`: *"Quem sobrevive faz `update … where processada_em is
  null`"*.
- **Quem lê:** `:136`.
- **Inbound que ficou `processada_em IS NULL`:** **nada o reprocessa.** Grep por
  `processada_em` fora de `lote-inbound.ts` e dos testes → NÃO ENCONTRADO;
  nenhum dos 17 tipos de cron varre pendentes. O índice parcial
  (`direcao='inbound' AND processada_em IS NULL`) existe no banco e **serve à
  janela de lote, não a uma fila de retomada**. O teste
  `lote-janela.test.ts:370` afirma isso de propósito: *"Este teste prova o
  comportamento REAL de hoje"*, com pendentes ficando para trás.

Consequência: uma mensagem cujo `after()` morra (timeout de 300 s, deploy no
meio, crash) fica gravada com `processada_em IS NULL` e **ninguém a responde**. É
silêncio permanente, não atraso.

---

## 6. RETRIES E FALHAS

### 6.1 Matriz de falhas

| Falha | Comportamento | HTTP ao Z-API | Evidência |
|---|---|---|---|
| **JSON inválido** | rejeita | **400** | `webhook/route.ts:38` |
| **Parser devolve null** | ignora | **200** `{skipped:true}` | `:45` |
| **Supabase indisponível na busca de família** | `logServerError` + **a mensagem se perde**; sem retry | **200** (já respondido) | `orchestrator.ts:1916-1929` |
| **Supabase falha no claim de idempotência** | insere sem dedup e **segue** | 200 | `:2021-2025` |
| **Anthropic/OpenAI falha** | **1 retentativa**, pausa fixa de **1.200 ms**, sem backoff, sem jitter; depois propaga | 200 | `conducao/retentativa.ts:24-36`, usada em `responder.ts:792` |
| **Download de áudio falha** | `null` → fallback "não consegui ouvir" → aborta o turno | 200 | `transcribe.ts:36-39`, `webhook/route.ts:83-94` |
| **Transcrição falha** | idem | 200 | `transcribe.ts:61-68` |
| **Download de imagem falha** | `null` → **segue só com o texto** (degradação silenciosa) | 200 | `responder.ts:281-284`, `:772-779` |
| **Z-API 4xx/5xx no envio** | `enviarTexto` **lança**; `ayla_send_log.status = "falha"` + `erro`; **nenhum retry** | 200 | `whatsappSender.ts:92-95`; `orchestrator.ts:4411-4414`, `:5726-5729` |
| **Z-API falha no meio das bolhas** | `break` — **resposta parcial entregue** | 200 | `orchestrator.ts:4413` |
| **Z-API falha no OTP** | não grava o desafio; `motivo: "envio_falhou"` | — | `verificacao.ts:141-149` (*"MANDA ANTES DE GRAVAR… Fail-closed do lado certo"*) |
| **Timeout da função (300 s)** | o `after()` é morto; inbound fica `processada_em IS NULL` e **ninguém reprocessa** | 200 (já enviado) | `webhook/route.ts:11`; ver 5.3 |
| **Exceção não tratada no `after()`** | `console.error` e fim | 200 | `webhook/route.ts:98-100` |
| **Erro no cron** | `logServerError` + **500** | — | `cron/route.ts:92-98` |

**Retry com backoff: NÃO ENCONTRADO em nenhum lugar.** O único retry do sistema é
`comRetentativaCurta` — *"Uma tentativa, uma repetição, fim. Sem laço, sem
contador, sem recursão"* (`retentativa.ts:14-16`) — e ele cobre **só a chamada de
modelo**, nunca a Z-API nem o Supabase.

**A Z-API reenvia em não-2xx?** O código **acredita que sim** e é por isso que
devolve 200 antes de processar (`webhook/route.ts:51-53`: *"a Z-API recebe 200 em
<1s e NÃO reenvia o webhook — era o que duplicava as respostas"*). A política
real do provedor **PRECISA DE VERIFICAÇÃO EXTERNA/HUMANA**; não há documentação
dela no repositório. Note a consequência do desenho: como o 200 sai **antes** de
qualquer processamento, **nenhuma falha interna é comunicada à Z-API** — do ponto
de vista dela, todo webhook foi um sucesso.

### 6.2 Cron `/api/ayla/cron`

**Autenticação:** `Authorization: Bearer <CRON_SECRET>` — `cron/route.ts:59-65`.
**Mesmo fail-open do webhook:** `if (expectedSecret)`. `CRON_SECRET` existe nos
dois ambientes, então hoje a porta está fechada em ambos.
**`GET` e `POST` caem no mesmo handler** (`:50-56`).

**17 tipos suportados** (`:73-89`) contra **11 agendados** em
`apps/web/vercel.json`:

| `tipo` | Agendado (UTC) | O que faz |
|---|---|---|
| `rotina` | `0 11,15,18,22 * * *` | oferta/geração de rotina |
| `video_guia` | `0 11,15,18,22 * * *` | vídeo-guia |
| `inatividade` | `0 11,15,18,22 * * *` | `engajamento_2dias/5dias` |
| `repertorio` | `0 11,15,18,22 * * 6` | sugestão de repertório (sábado) |
| `seguimento` | `0 11,15,18,22 * * *` | seguimento de plano |
| `alerta_assinatura` | `0 * * * *` (horária) | varre `status='past_due'` |
| `artefatos_orfaos` | `20 11,15,18,22 * * *` | artefato gerado e não entregue |
| `comercial` | `0 11,15,18,22 * * *` | cadência CRM |
| `healthcheck` | `0 11 * * *` | **checa a Z-API** e avisa o admin (`:102-172`) |
| `fim_de_semana` | `0 11,15,18,22 * * 5` | oferta de fim de semana (sexta) |
| `snapshots` | `0 9 1-3 * *` | snapshots de evolução |
| **`emocional`** | ❌ | — |
| **`insights`** | ❌ | — |
| **`recuperacao_plano`** | ❌ | — |
| **`campanhas`** | ❌ | envia campanhas em lote de 500 (`:1317`) |
| **`regras`** | ❌ | engine de regras (`:1269`) |
| **`cleanup`** | ❌ | **retenção de dados** (`:1194`) |

Mais dois agendados fora deste handler: `/api/admin/uso/snapshot` (`0 9 * * *`) e
`/api/cron/exclusao-pagamento` (`0 10 * * *`).

⚠️ **Seis tipos alcançáveis e nunca agendados.** Os dois que mais importam:
`campanhas` (pode disparar até 500 mensagens e só roda se alguém chamar à mão) e
**`cleanup` (a única rotina de retenção que existe — ver 8.4)**.

**Algum cron reprocessa inbound pendente ou `ayla_send_log` enfileirada?**

# NÃO — NENHUM

Grep por `processada_em` e por `status.*enfileirada` fora de `lote-inbound.ts` e
`cadencia.ts` → NÃO ENCONTRADO. O mais próximo é `artefatos_orfaos`, que trata
**artefato gerado e não entregue**, não mensagem não processada. Reservas órfãs
(`enfileirada` que nunca virou `enviada`) **não são varridas por ninguém**: elas
só saem se o próprio processo que as criou as apagar (`cadencia.ts:332-337`).

### 6.3 `/api/cron/exclusao-pagamento`

- **Gate:** `Bearer CRON_SECRET` (`:29-33`) + **flag
  `DUNNING_DELETE_ENABLED === "true"`** (`:35`). Sem a flag é **dry-run**: só
  lista (`:63`).
- **Alvos:** `subscription_accesses` com `pagamento_falhou_em` há mais de
  `RETENCAO_DIAS` e status `past_due|canceled`, excluindo `cortesia` (`:40-48`).
- **O que apaga:** o usuário e a **`family_accounts`** (`:54`). **Não toca
  `ayla_messages` nem `ayla_send_log` diretamente** — elas somem por **`on delete
  cascade`** da FK `family_account_id`
  (`supabase/migrations/0001_init.sql:400`).
- Antes de apagar: cancela a assinatura no Stripe (best-effort, `:66-72`) e grava
  o hash de e-mail/telefone em `testes_usados` para impedir novo trial (`:75`).

---

## 7. STATUS DE ENTREGA / LEITURA

# IGNORADOS POR COMPLETO

- `isStatusReply` — **NÃO ENCONTRADO** no repositório (fora de testes).
- `SENT` / `RECEIVED` / `READ` / `PLAYED` / `deliveryStatus` — **NÃO
  ENCONTRADOS**.
- Nenhuma tabela ou coluna guarda status de entrega. `ayla_messages` tem
  `enviada_em` e `recebida_em` (`0001_init.sql:409-410`), ambos carimbados por
  **nós** no momento do envio (`orchestrator.ts:5751`), não pelo provedor.

Como o parser rejeita por ausência de conteúdo (`whatsappSender.ts:241`), os
eventos de status dos três webhooks configurados ("Ao enviar", "Status",
"Presença") entram, são **logados em stdout com o payload bruto**
(`webhook/route.ts:40`) e descartados com a mesma linha
`"parser retornou null — skipped"`.

O que **é** guardado é o `messageId` do provedor, em
`ayla_messages.zaap_message_id` (`orchestrator.ts:5620`) e em
`ayla_send_log.payload.zaap_message_id` (`ponte.ts:118`). O código é explícito
sobre o que esse dado prova e o que não prova — `whatsappSender.ts:40-43`:

> *"Ele prova que a Z-API ACEITOU a mensagem (HTTP 200 + id). Não prova entrega no
> aparelho, não prova que a pessoa recebeu e não prova que leu — isso viria de
> webhook de status, que não escutamos."*

E `orchestrator.ts:5620` registra que `zaap_message_id` guarda **o id da primeira
bolha apenas**, porque a coluna tem índice único.

**Impacto operacional:** o caso Jacke (22–24/07), citado em `ponte.ts:103-105`, é
exatamente a falha que essa lacuna impede de detectar — a Z-API aceitar (200) e
não entregar. Os cinco webhooks estão apontados para cá e três deles carregam a
informação que resolveria isso; ela chega e é jogada fora.

---

## 8. LOGS E DADOS PESSOAIS

### 8.1 Inventário

**6** `console.*` em `apps/web/src/app/api/ayla/**` e **117** em
`apps/web/src/lib/ayla/**` (não-teste).

Os que carregam dado pessoal:

| Linha | O que loga | Gravidade |
|---|---|---|
| **`webhook/route.ts:40`** | `console.log("[ayla webhook] raw payload:", JSON.stringify(payload).slice(0, 600))` — **o payload inteiro da Z-API, 600 chars**: telefone completo, `senderName`, texto integral da mensagem, URL da mídia, `messageId` | 🔴 **a linha que você viu nos logs da Vercel** |
| **`webhook/route.ts:47`** | `{ phone: inbound.phoneE164, texto: inbound.texto }` — telefone completo + **texto inteiro, sem truncar** | 🔴 |
| `webhook/route.ts:79` | tamanho da transcrição (só `length`) | 🟢 |
| `orchestrator.ts:1916` | `telefone=… chave=…` + `texto.slice(0,120)` no payload do `logServerError` → **persiste em `eventos_app`** | 🔴 persistido |
| `orchestrator.ts:1948` | `[ayla] inbound de número não cadastrado: <telefone> (chave …)` | 🟠 |
| `orchestrator.ts:1994` | `possível criança/não-titular: <telefone> (family …)` | 🟠 |
| **`desconhecido.ts:252-254`** | `logEvent({ severity: "warn", payload: { chave, phone: inbound.phoneE164 } })` → **persiste o telefone em `eventos_app`** | 🔴 persistido |
| `orchestrator.ts:4423` | `[ayla:ponte] avaliando — tipo=… enviada=…` | 🟢 |

Além disso, **o texto integral da conversa é persistido por desenho** em
`ayla_messages.texto` e **duplicado** em `ayla_send_log.payload.texto`
(`orchestrator.ts:4467`, `:5729`) — junto com `payload.phone`. Não é log, é
banco, mas é a mesma exposição multiplicada.

### 8.2 Função de mascaramento

# NÃO EXISTE

Grep por `mascarar`, `mask`, `ocultarTelefone`, `ultimos4`, `slice(-4)` em
`apps/web/src/lib` (não-teste) devolve **uma única função, e ela é de data**:
`mascararDataBr` em `lib/idade.ts:57`.

**Não há mascaramento de telefone em lugar nenhum** — portanto não há "onde é
usada"; só "onde faltaria": nas 6 linhas 🔴/🟠 acima.

O que existe, e é bom, é **redação de segredos**: `sanitizarErro` em
`lib/billing/planos.ts:13`, com teste próprio (`planos.test.ts:330-346`) cobrindo
`sk_live_`, `pk_test_`, `whsec_`, JWT e token genérico. Ela cobre **chave de API,
não PII**, e é usada só no caminho do Stripe (`planos.ts:346`).

### 8.3 Logger estruturado

`apps/web/src/lib/log.ts`.

- **Campos da linha JSON** (`:43-50`): `t`, `sev`, `kind`, `family_id`,
  `user_id`, `msg`, + spread do `payload`.
- **Persiste em `eventos_app`** (`:61-68`) quando `severity ∈ {warn,error,fatal}`
  **ou** quando `persistir: true` é passado (`:57`).
- **Rastro do turno** (`turno-rastro.ts:62-85`, `:154-159`): `turno`, `sha`
  (`VERCEL_GIT_COMMIT_SHA`), `familia`, `membro`, `tipo_mensagem`,
  **`chars_entrada`** (contagem, não conteúdo), `ms_ate_processar`, `saida`,
  `motivo`, tempos e contagem de queries. **Sem telefone e sem texto** — aqui a
  disciplina foi mantida.
- ⚠️ **A regra está escrita e é violada.** `log.ts:8-9` diz:

  > *"NUNCA logue PII bruto: nome de criança, conteúdo do diário, mensagens
  > inteiras de WhatsApp. Ids são OK; previews curtos (<60 chars) também."*

  `webhook/route.ts:40` loga o payload bruto (600 chars) e `:47` loga a mensagem
  inteira, sem limite. Ambos por `console.log` direto, **desviando do `logEvent`**
  — é exatamente assim que a regra é contornada sem que ninguém a revogue.

### 8.4 Retenção

**A única rotina que apaga qualquer coisa é `runCleanup`
(`cron/route.ts:1194-1264`), e ela NÃO ESTÁ AGENDADA.** O que ela apagaria:

| Alvo | Corte | Linha |
|---|---|---|
| `eventos_app` `debug`/`info` | 30 dias | `:1209-1214` |
| `eventos_app` `warn`/`error`/`fatal` | 180 dias | `:1218-1223` |
| `links_vivos` revogados/expirados | 90 dias | `:1226-1234` |
| `beta_invites` | 180 dias | `:1235-1242` |
| `campanhas_destinatarios` | 365 dias | `:1243-1261` |

**Nunca aparecem nessa lista:** `ayla_messages`, `ayla_send_log`, `midia_url`,
`conversas`, `ayla_proativo_log`. Portanto:

- **`ayla_messages` cresce para sempre**, com texto integral de conversa sobre
  saúde de criança.
- **`ayla_send_log` idem**, com `payload.phone` e `payload.texto`.
- **As 509 `midia_url` do Backblaze ficam para sempre** — apontando para arquivos
  que a Z-API provavelmente já expirou. É referência morta com valor de PII
  (indica que houve uma foto/áudio daquela criança naquele dia).
- **Anonimização: NÃO ENCONTRADA** em nenhum lugar do código.

O único apagamento real de conversa é o **cascade** da exclusão de conta
(`0001_init.sql:400`), disparado por `exclusao-pagamento` (com flag) ou pela
exclusão voluntária LGPD.

**Política escrita em `docs/`:** o grep encontra menções a retenção em
`docs/PENDENCIAS.md` e `docs/PENDENCIAS-ARQUIVO.md`, mas **nenhum documento de
política de retenção de dados**. `docs/` não tem arquivo dedicado ao tema.
**PRECISA DE VERIFICAÇÃO EXTERNA/HUMANA** se existe política fora do repositório.

---

## 9. N8N

# LEGADO — nenhuma chamada ativa

| Onde | O que é |
|---|---|
| `webhook/route.ts:14,17` | comentário: *"recebe mensagens do Z-API (direto ou via n8n)"*, *"n8n manda esse header"* |
| `cron/route.ts:35,48` | comentário: *"chamado por scheduler externo (n8n, Vercel Cron, etc.)"* |
| `whatsappSender.ts:9-11` | comentário: *"Em produção, o ideal é passar pelo n8n… Esta função é o caminho direto"* |
| `whatsappSender.ts:159,178,182,190,249` | comentários explicando que o **parser aceita formatos alternativos de chave** porque o n8n embrulha diferente |

**Todas as 11 ocorrências em `apps/web/src` são comentários.** Nenhuma linha
executável menciona n8n.

- **Chamada da aplicação para o n8n:** **NÃO ENCONTRADA.** `N8N_WEBHOOK_BASE_URL`
  e `N8N_WEBHOOK_SECRET` estão em `.env.example:35-36` e **não são lidos por
  nenhum `process.env` do código** (grep `process.env.N8N` → 0). Confirmado
  externamente que não existem na Vercel.
- **Rota que só o n8n chamaria:** **NÃO ENCONTRADA.** O webhook e o cron aceitam
  qualquer chamador; o header `x-ayla-secret` do webhook é genérico.
- **Export de workflow no repositório:** **NÃO ENCONTRADO** (o único hit de "n8n"
  em `scripts/` é o nome de um PNG de bancada).
- **Host de instância n8n:** **NÃO ENCONTRADO** no repositório.

**Resíduo com custo real:** a tolerância do parser a formatos alternativos
(`whatsappSender.ts:192-207`, 8 chaves para texto; `:250-255`, 4 chaves para id)
existe **por causa do n8n**. Ela é a razão pela qual o parser é permissivo — e
essa permissividade é parte do que torna o webhook sem autenticação fácil de
explorar (1.3): qualquer um dos 8 formatos serve.

A instância da Z-API se chama **"N8N"**, o que sugere que o fluxo já passou por
lá. Hoje, no código, não passa.

---

## 10. DEPENDÊNCIAS EXTERNAS DO CAMINHO WEBHOOK → RESPOSTA

| Host | Para que | Arquivo:linha | Variáveis |
|---|---|---|---|
| **`api.z-api.io`** | receber (implícito) e enviar | `whatsappSender.ts:16,65,120,148` | `ZAPI_INSTANCE_ID`, `ZAPI_TOKEN`, `ZAPI_CLIENT_TOKEN` |
| **`api.openai.com/v1/chat/completions`** | **decisor do turno, em TODO turno** | `ia/provider.ts:276`; chamada em `conducao/decisao-do-turno.ts:373-385` via `orchestrator.ts:2653` | `OPENAI_API_KEY` |
| **`api.openai.com/v1/audio/transcriptions`** | transcrever áudio (`whisper-1`) | `transcribe.ts:19-20,54` | `OPENAI_API_KEY` |
| **`api.anthropic.com/v1/messages`** | **a fala da Ayla** | `ia/provider.ts:234` | `ANTHROPIC_API_KEY` |
| **URL da mídia (`f004.backblazeb2.com`)** | baixar áudio e imagem | `transcribe.ts:35` (timeout 30 s), `responder.ts:268` (**sem timeout**) | nenhuma |
| **Supabase (Easypanel)** | tudo | `lib/supabase/server.ts` | `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` |

**Nenhum SDK no caminho crítico da conversa:** o Anthropic e o OpenAI são
chamados por `fetch` puro em `ia/provider.ts` (`:234`, `:276`) — o comentário
`:18` confirma: *"não há dependência `openai` instalada"*.

### O que `IA_PROVIDER` controla

`ia/provider.ts:156-163` — três estados, e o comentário `:141-149` explica a
escolha:

| Valor | Efeito |
|---|---|
| ausente, `anthropic`, ou qualquer outra coisa | **todas** as famílias no Claude |
| `openai_teste` | **só** os `OPENAI_TEST_FAMILY_IDS` no GPT (lista vazia = ninguém) |
| `openai` | **todas** no GPT |

> *"sob `openai_teste`, lista vazia = ninguém no GPT. Ir pra 100% exige alguém
> digitar `openai`, que é uma decisão, não um descuido."*

### Modelos

| Papel | Modelo | Variável | Linha |
|---|---|---|---|
| Conversa (Anthropic) | `claude-sonnet-4-6` | `ANTHROPIC_MODEL_PRINCIPAL` | `ia/provider.ts:128` |
| Conversa (OpenAI) | `gpt-5.6-luna` | `OPENAI_MODEL_PRINCIPAL` | `ia/provider.ts:131` |
| Tarefas leves | `claude-haiku-4-5` | `ANTHROPIC_MODEL_LEVE` | `ia/anthropic.ts:28`, `ayla/anthropic.ts:28` |
| Transcrição | `whisper-1` | — (fixo) | `transcribe.ts:47` |

### ⚠️ Achado: o decisor do turno está fixado na OpenAI, e o comentário diz o contrário

`conducao/decisao-do-turno.ts:372-377`:

```ts
// ⚠️ MESMO PROVIDER DA CONVERSA, de propósito. Decisão e fala tomadas por
// modelos diferentes divergem — e a divergência aparece como uma Ayla que
// decidiu uma coisa e falou outra.
provider: "openai" as const,
model: MODELO_CONVERSA.openai,
```

O valor é **literal**, não derivado de `providerConversacionalParaFamilia`. Com
`IA_PROVIDER` no default (Claude para todas as famílias), a realidade é o oposto
do que o comentário afirma: **a decisão sai da OpenAI e a fala sai da
Anthropic**. Três consequências verificáveis:

1. `OPENAI_API_KEY` é **crítica para todo turno de WhatsApp**, não só para áudio
   e imagem — `decidirTurno` roda em todo turno que não é do fluxo da Rotina
   (`orchestrator.ts:2653`).
2. A premissa declarada — decisão e fala no mesmo modelo — **não se sustenta
   hoje**, e é justamente a divergência que o comentário diz querer evitar.
3. O custo é registrado como `provider: "openai", feature: "decisao_turno"`
   (`decisao-do-turno.ts:390-395`), então isso é **mensurável em `api_calls`** —
   dá para confirmar por dado.

Não classifico isso como defeito nesta auditoria (pode ser escolha deliberada mal
comentada), mas o comentário **não descreve o código**, e o protocolo do
repositório trata nome e comentário como não-evidência
(`AI-ENGINEERING-PROTOCOL.md` §1).

---

## 11. TABELA FINAL

| ITEM | RESULTADO | EVIDÊNCIA |
|---|---|---|
| **(a) Webhook sem autenticação é processado?** | **SIM** — `AYLA_WEBHOOK_SECRET` ausente pula a checagem; nenhum outro controle existe | `webhook/route.ts:26-32`, `:97` |
| **(b) Inbound é idempotente?** | **PARCIAL** — sim com `messageId` (upsert + índice único); **não** sem id nem quando o claim falha | `orchestrator.ts:2013-2034` |
| **(c) Preview consegue enviar WhatsApp?** | **SIM** — nenhum gate de ambiente; ZAPI_* existem em Preview; instância e banco são os mesmos | grep `VERCEL_ENV` → só `api/health/route.ts:183` |
| **(d) Quem transcreve áudio?** | **OpenAI Whisper (`whisper-1`)**, via `OPENAI_API_KEY` | `transcribe.ts:19-20,47` |
| **(e) n8n** | **LEGADO** — 11 menções, todas em comentário; nenhuma chamada; `N8N_*` não lidas | `whatsappSender.ts:9-11`, grep `process.env.N8N` → 0 |
| Verificação de `Client-Token` no inbound | **NÃO EXISTE** | só em envio: `whatsappSender.ts:87,130,149` |
| Verificação de `instanceId`/`connectedPhone` | **NÃO EXISTE** | grep → 0 no inbound |
| Métodos aceitos no webhook | **só POST** | `webhook/route.ts:24` |
| `maxDuration` do webhook / do cron | **300** / **não declarado** | `webhook/route.ts:11` |
| Processamento pós-200 | **`after()`** — tudo depois do HTTP 200 | `webhook/route.ts:54,103` |
| `fromMe` (eco) | **descartado antes de gravar** | `whatsappSender.ts:179-180` |
| `isGroup` | **NÃO VERIFICADO** | grep → 0 |
| `isStatusReply` / SENT/READ/PLAYED | **IGNORADOS** — nada gravado, nada usado | grep → 0 |
| Documento, localização, contato, sticker, reação | **IGNORADOS em silêncio** (sem resposta) | `whatsappSender.ts:241` |
| Vídeo | **PARCIAL** — aceito sem URL, responde `midia_nao_suportada` | `orchestrator.ts:2114-2125` |
| Áudio: timeouts | **30 s** download · **60 s** Whisper · **sem limite de tamanho** | `transcribe.ts:35,58` |
| Imagem: download | **sem timeout**, teto de 5 MB, falha → segue só com texto | `responder.ts:268,279,281` |
| Áudio/imagem copiados para o Storage | **NÃO** — só a URL temporária em `midia_url` | `orchestrator.ts:2007` |
| Endpoints Z-API usados | **3**: `send-text`, `send-document/{ext}`, `status` | `whatsappSender.ts:65,120,148` |
| Endpoint de botão / quick reply | **NÃO EXISTE** | `whatsappSender.ts` inteiro |
| Chamadores de envio sem rastro em `ayla_send_log` | **4** | `webhook/route.ts:85`, `orchestrator.ts:1723`, `cron/route.ts:172,205,223` |
| Retry de envio Z-API | **NÃO EXISTE** | `orchestrator.ts:4411-4414`, `:5726-5729` |
| Retry de modelo | **1 retentativa**, 1.200 ms, sem backoff | `conducao/retentativa.ts:24-36` |
| Reserva de proativa | insert `enfileirada` → resolve corrida em memória; **sem lock/transação** | `cadencia.ts:298-343` |
| Falha de reserva | **envia mesmo assim** (3 caminhos) | `cadencia.ts:311,341`; `orchestrator.ts:1673` |
| Inbound `processada_em IS NULL` | **ninguém reprocessa** | grep fora de `lote-inbound.ts` → 0 |
| Reserva órfã `enfileirada` | **ninguém varre** | grep → 0 |
| Tipos de cron suportados × agendados | **17 × 11** — 6 órfãos, incluindo `cleanup` e `campanhas` | `cron/route.ts:73-89` vs `vercel.json` |
| Cron: autenticação | `Bearer CRON_SECRET`, **fail-open** | `cron/route.ts:59-65` |
| Retenção de `ayla_messages` / `ayla_send_log` / `midia_url` | **NÃO EXISTE** — `runCleanup` não as inclui e não está agendado | `cron/route.ts:1194-1264` |
| Mascaramento de telefone | **NÃO EXISTE** | grep → só `mascararDataBr` (`idade.ts:57`) |
| Payload bruto em log | **SIM**, 600 chars, com telefone e texto | `webhook/route.ts:40` |
| Texto integral em log | **SIM**, sem truncar | `webhook/route.ts:47` |
| PII persistida em `eventos_app` | **SIM** — telefone (`desconhecido.ts:252`), telefone + 120 chars do texto (`orchestrator.ts:1918`) | — |
| Regra anti-PII do próprio logger | **escrita e violada** | `log.ts:8-9` vs `webhook/route.ts:40,47` |
| Número pessoal hardcoded | **SIM** (default do monitor), em repositório público | `cron/route.ts:106` |
| Busca de família | varre até **2000** linhas e casa em memória | `orchestrator.ts:1770-1795`, `:1759` |
| `ayla_silencio_estado` | tabela existe; **código que a lê não é integrado** | `ayla/manual/bridge.ts:186`, `manual/proactive.ts:160` |
| Decisor do turno | **fixado em OpenAI**, contra o próprio comentário | `conducao/decisao-do-turno.ts:372-377` |
| Correção fail-closed | **existe em branch, fora da `main` desde 24/06/2026** | `ayla-fail-closed-hold` `9135f6f` |

---

## O que esta auditoria NÃO conseguiu determinar pelo código

1. **Política de reenvio da Z-API** em respostas não-2xx. O código age como se ela
   reenviasse (`webhook/route.ts:51-53`), mas não há documentação. E, como o 200
   sai antes do processamento, isso é hoje irrelevante na prática: a Z-API nunca
   vê uma falha nossa.
2. **`maxDuration` efetivo do cron** — não declarado; depende do plano da Vercel.
3. **Se algum filtro de tipo/grupo está ativo no painel da Z-API** hoje. Como o
   código não filtra grupo, essa configuração é a única proteção existente.
4. **Se existe política de retenção fora do repositório** (LGPD). No código e em
   `docs/` não há.
5. **Quem recebe `ADMIN_MONITOR_WHATSAPP` e `ALERTA_WHATSAPP`** em produção, e se
   o healthcheck diário está sendo efetivamente lido por alguém.
6. **Se as 509 `midia_url` do Backblaze ainda resolvem** — exigiria requisição
   externa, que não fiz.

Todos marcados como **PRECISA DE VERIFICAÇÃO EXTERNA/HUMANA**.
