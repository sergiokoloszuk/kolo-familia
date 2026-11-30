# Auditoria OpenAI + Anthropic — parte CÓDIGO

Somente leitura. Nenhum arquivo do projeto alterado, **nenhuma chamada paga
executada**, nenhum valor de segredo transcrito — só NOMES de variáveis.

- **Raiz:** `D:\Projetos\Kolo Família`
- **Commit auditado:** `1163871` (`main` == `origin/main`)
- **Data:** 2026-09-13
- **Método:** leitura de arquivo, grep, `git log -S`, e **leitura da tabela
  `api_calls` em produção** (consulta `select`, sem efeito colateral e sem custo).
  Onde não há evidência: **NÃO ENCONTRADO** ou **PRECISA DE VERIFICAÇÃO
  EXTERNA/HUMANA**.

---

> **Delta posterior, conferido em 17/09/2026.** Este laudo permanece o baseline
> pré-DNA: o commit `c817c94` passou a injetar `BLOCO_DNA` (1.791 caracteres,
> MD5 `a6a53e7d425dff228ce5a33b5be9dba6`) entre o contexto da família e o
> repertório, fora do pós-Trial. Os demais achados deste laudo não foram
> reavaliados por esta nota; toda decisão nova deve conferir o código atual.

## ⚠️ CORREÇÃO DE UMA CONCLUSÃO ANTERIOR

No relatório `AUDITORIA_ZAPI_CODIGO_LOCAL.md` (§10) eu afirmei que **"a decisão
sai da OpenAI e a fala sai da Anthropic"**, e que o comentário de
`decisao-do-turno.ts:372` não descrevia o código. **Isso estava errado.**

Eu inferi o provider da conversa a partir do *default do código*
(`modoConversacional()` devolve `"anthropic"` quando `IA_PROVIDER` está ausente)
sem medir o valor efetivo em produção. Medido agora, em `api_calls`, últimos 14
dias:

| feature | provider | modelo | chamadas | famílias |
|---|---|---|---|---|
| `ayla_experimental` (a fala da Ayla) | **openai** | `gpt-5.6-luna` | **392** | **26** |
| `ayla_experimental` | anthropic | — | **0** | — |
| `decisao_turno` | **openai** | `gpt-5.6-luna` | 239 | — |

**Zero chamadas conversacionais na Anthropic em 14 dias, em 26 famílias
distintas.** O comentário estava certo e eu estava errado: decisão e fala rodam
no mesmo provider. `IA_PROVIDER` está em `"openai"` em produção — 26 famílias na
allowlist seria implausível, mas o valor exato da variável na Vercel
**PRECISA DE VERIFICAÇÃO EXTERNA/HUMANA**.

O que sobrevive daquele achado, e é real: **o literal `provider: "openai"` no
decisor não deriva de `providerConversacionalParaFamilia`**. Hoje coincide; se
alguém voltar `IA_PROVIDER` para `anthropic`, a fala vai para o Claude e o
decisor **fica na OpenAI**, quebrando em silêncio o invariante que o próprio
comentário declara. Ver §3 e §10.

---

## 1. INVENTÁRIO DE CHAMADAS DE IA

### 1.1 As duas portas de saída

| Porta | Onde | Como |
|---|---|---|
| **`gerarConversacional`** (fetch puro, 2 providers) | `ia/provider.ts:320-326` | `chamarAnthropic` (`:232`) → `api.anthropic.com/v1/messages`; `chamarOpenAI` (`:274`) → `api.openai.com/v1/chat/completions` |
| **SDK `@anthropic-ai/sdk`** (2 singletons distintos) | `ia/anthropic.ts:9` (`getAnthropicClient`) e `ayla/anthropic.ts:16` (`getAylaAnthropicClient`) | `client.messages.create()` / `.stream()` |

**Dois clientes Anthropic separados, deliberadamente.** `ayla/anthropic.ts:3-12`:
*"Reimplementa o singleton em vez de importar /lib/ia/anthropic — a Ayla é
produto separado por princípio (PRD §12.3)."* Modelos:

| Constante | Valor | Arquivo |
|---|---|---|
| `MODELS.principal` | `ANTHROPIC_MODEL_PRINCIPAL \|\| "claude-sonnet-4-6"` | `ia/anthropic.ts:27` |
| `MODELS.leve` | `ANTHROPIC_MODEL_LEVE \|\| "claude-haiku-4-5"` | `ia/anthropic.ts:28` |
| `AYLA_MODEL` | `ANTHROPIC_MODEL_LEVE \|\| "claude-haiku-4-5"` | `ayla/anthropic.ts:28` |
| `AYLA_MODEL_FALLBACK` | `ANTHROPIC_MODEL_PRINCIPAL \|\| "claude-sonnet-4-6"` | `ayla/anthropic.ts:34` |
| `MODELO_CONVERSA.anthropic` | `ANTHROPIC_MODEL_PRINCIPAL \|\| "claude-sonnet-4-6"` | `ia/provider.ts:128` |
| `MODELO_CONVERSA.openai` | `OPENAI_MODEL_PRINCIPAL \|\| "gpt-5.6-luna"` | `ia/provider.ts:131` |

Endpoints não-conversacionais:

| Endpoint | Onde | Modelo |
|---|---|---|
| `api.openai.com/v1/audio/transcriptions` | `ayla/transcribe.ts:19-20` | `whisper-1` (`:47`) |
| `api.openai.com/v1/images/generations` | `imagem/generate.ts:97` | `gpt-image-1` |
| `api.anthropic.com/v1/organizations/cost_report` | `api/admin/uso/snapshot/route.ts:63` | — (custo) |
| `api.openai.com/v1/organization/costs` | `api/admin/uso/snapshot/route.ts:129` | — (custo) |

**NÃO ENCONTRADO em `apps/`:** `v1/embeddings`, `v1/moderations`, `v1/responses`,
Gemini, Replicate, ElevenLabs, modelo local. (`ELEVENLABS_API_KEY` e
`REPLICATE_API_TOKEN` estão em `.env.example` e **não são lidos por nenhum
`process.env`**.)

### 1.2 Tabela mestra — 48 pontos de chamada em `apps/web/src`

`temperature` **não aparece uma única vez em todo `apps/web/src`** (grep → 0
ocorrências fora de testes). Todas as chamadas usam o default do provider.
`timeout` só existe em 5 lugares (§9.2) — **nenhum deles é uma chamada de
texto**.

Frequência = medida em `api_calls`, 14 dias (30/08 → 13/09).

| FEATURE | PROVIDER | MODELO | ARQUIVO:LINHA | TRIGGER | FREQ (14d) | TIMEOUT | RETRY | api_calls? |
|---|---|---|---|---|---|---|---|---|
| `ayla_experimental` (a fala) | **openai** | `gpt-5.6-luna` | `ayla/experimental.ts:1222-1256` (via `provider.ts:274`) | webhook | **392** | **nenhum** | `comRetentativaCurta` (1×) + 1 chance própria p/ envelope vazio → **máx. 3** | **sim** |
| `decisao_turno` | **openai** (literal) | `gpt-5.6-luna` | `conducao/decisao-do-turno.ts:372-385` | webhook, todo turno não-Rotina | **239** | **nenhum** | 1 repetição se saída sem `{}` (`:411-417`) | **sim** |
| `ayla_parser_pos` | anthropic | `claude-haiku-4-5` → escala p/ `sonnet` | `ayla/parser.ts:138-142` | pós-resposta | **321** (287 haiku + 34 sonnet) | **nenhum** | escalada de modelo | **sim** |
| `extrair_conhecimento` (Fase 2) | anthropic | `MODELS.principal` | `conhecimento/extrair.ts:305` | pós-resposta | **103** | **nenhum** | NÃO ENCONTRADO | **sim** |
| `ayla_audio` | openai | `whisper-1` | `ayla/transcribe.ts:54` | webhook (áudio) | **86** | **30 s + 60 s** | NÃO ENCONTRADO | **sim** |
| `ayla_dedup_diario` | anthropic | leve→principal | `ayla/dedup-diario.ts:99-102` | pós-resposta | **259** | **nenhum** | escalada | **sim** |
| `classificar_area_diario` | anthropic | `MODELS.leve` | `ia/classificar-area.ts:82` | registro diário | **178** | **nenhum** | NÃO ENCONTRADO | **sim** |
| `ayla_rotear_kv` | anthropic | leve→principal | `ayla/incorporar-subcampo.ts:78-81` | pós-resposta | **143** | **nenhum** | escalada | **sim** |
| `ayla_conflito_kv` | anthropic | leve→principal | `ayla/conflito-kolo-vivo.ts:72-75` | pós-resposta | **109** | **nenhum** | escalada | **sim** |
| `ayla_espontanea` | anthropic | `AYLA_MODEL` | `ayla/mensagemEspontanea.ts:593` | cron | **196** | **nenhum** | NÃO ENCONTRADO | **sim** |
| `classificar_intencao` | anthropic | `AYLA_MODEL` / `MODELS.leve` | `ayla/intent.ts:289`, `ia/intencao.ts:119` | **caminho legado** | **199** — **última em 2026-09-10** | **nenhum** | NÃO ENCONTRADO | **sim** |
| `rotina_card` | openai | `gpt-image-1` | `imagem/generate.ts:97` | rotina visual | **98** | **nenhum** | NÃO ENCONTRADO | **sim** |
| `rotina_mascote` | openai | `gpt-image-1` | idem | idem | **3** | **nenhum** | — | **sim** |
| `conversa_web` | openai | `gpt-5.6-luna` | `api/conversar/stream` | web | **32** | **nenhum** | — | **sim** |
| `evolucao_snapshot_mensal` | anthropic | `MODELS.leve` | `evolucao/snapshot.ts:201` | cron `snapshots` | **49** | **nenhum** | — | **sim** |
| `ayla_repertorio` | anthropic | `AYLA_MODEL_FALLBACK` | `ayla/repertorio.ts:69` | cron `repertorio` | **27** | **nenhum** | — | **sim** |
| `rotina_roteiro` | anthropic | `MODELS.principal` | `ludico/gerar.ts:109` | action | **18** | **nenhum** | — | **sim** |
| `ludico_rotina_ia` | anthropic | `MODELS.principal` | `ludico/rotina-ia.ts:32` | `/api/ludico/gerar-rotina` | **14** | **nenhum** | — | **sim** |
| `conversa_titulo` | anthropic | `MODELS.leve` | `ia/titulo.ts:34` | web | **9** | **nenhum** | — | **sim** |
| `ayla_dedup` | anthropic | `claude-haiku-4-5` | `ayla/dedup-kolo-vivo.ts:74` | pós-resposta | **1** | **nenhum** | escalada | **sim** |
| **segurança — `riscoEhAtual`** | anthropic | `AYLA_MODEL` | `ayla/estado-seguranca.ts:162` | turno em crise | **0 em 14 d** | **nenhum** | — | **NÃO ENCONTRADO** |
| **segurança — `segurancaFoiEncaminhada`** | anthropic | `AYLA_MODEL` | `ayla/estado-seguranca.ts:252` | idem | **0** | **nenhum** | — | **NÃO ENCONTRADO** |
| `eventos` (atribuição) | anthropic | `AYLA_MODEL` | `ayla/eventos.ts:131` | pós-resposta | 0 | **nenhum** | — | **NÃO ENCONTRADO** |
| `crianca_especifica` | anthropic | `AYLA_MODEL` | `ayla/crianca-especifica.ts:121` | webhook | 0 | **nenhum** | — | **NÃO ENCONTRADO** |
| `prontidao_rotina` | anthropic | `AYLA_MODEL` | `ayla/prontidao-rotina.ts:232` | webhook | 0 | **nenhum** | — | **NÃO ENCONTRADO** |
| `prontidao_plano` | anthropic | `MODELS.leve` | `ayla/prontidao-plano.ts:190` | webhook | 0 | **nenhum** | — | **NÃO ENCONTRADO** |
| **condutor da rotina (tools)** | anthropic | `AYLA_MODEL_FALLBACK` | `ayla/rotina-guiada.ts:2055` | fluxo Rotina | 0 | **nenhum** | — | **NÃO ENCONTRADO** |
| **editor da rotina (tools)** | anthropic | `AYLA_MODEL_FALLBACK` | `ayla/rotina-guiada.ts:3060` | fluxo Rotina | 0 | **nenhum** | — | **NÃO ENCONTRADO** |
| `traduzir` (proativa i18n) | anthropic | `AYLA_MODEL` | `ayla/traduzir.ts:27` | envio não-pt | 0 | **nenhum** | — | **NÃO ENCONTRADO** |
| `plano` (geração) | anthropic | `MODELS.principal` | `ia/plano.ts:188`, `:409`, `:460` | action/cron | 0 | **nenhum** | — | **NÃO ENCONTRADO** |
| `engine` (skills) | anthropic | `MODELS.principal` | `ia/engine.ts:373` | web | 0 | **nenhum** | — | **NÃO ENCONTRADO** |
| `router` | anthropic | leve→principal | `ia/router.ts:110-113` | web | 0 | **nenhum** | escalada | **NÃO ENCONTRADO** |
| `validator-ai` | anthropic | `MODELS.leve` | `ia/validator-ai.ts:112` | validação | 0 | **nenhum** | — | **NÃO ENCONTRADO** |
| `historias_roteiro` | anthropic | `MODELS.principal` | `historias/gerar.ts:76` | action | 0 | **nenhum** | — | **sim** |
| `desenho_analise` / `desenho_releitura` | anthropic | `MODELS.principal` | `ludico/desenho.ts:72`, `:187` | action | 0 | **nenhum** | — | **sim** |
| `meditacao_roteiro` / `_ajuste` / `_sugestoes` | anthropic | principal / leve | `ludico/meditacao.ts:96`, `:151`, `:195` | action | 0 | **nenhum** | — | **sim** |
| `bps_extract` | anthropic | `MODELS.principal` | `ia/extract-boas-praticas.ts:92` | admin | 0 | **nenhum** | — | **sim** |
| `crm_copiloto` | anthropic | `AYLA_MODEL_FALLBACK` | `api/crm/copiloto/route.ts:67` | admin | 0 | **nenhum** | — | **sim** |
| `relatorio` (2 pontos) | anthropic | `MODELS.principal` | `relatorio/gerar.ts:276`, `narrativa.ts:56` | action | 0 | **nenhum** | — | **NÃO ENCONTRADO** |
| `plano-analise` | anthropic | leve→principal | `analytics/plano-analise.ts:79-82` | admin | 0 | **nenhum** | escalada | **NÃO ENCONTRADO** |
| `skill-suggestion` | anthropic | `MODELS.principal` | `admin/skill-suggestion.ts:119` | admin | 0 | **nenhum** | — | **NÃO ENCONTRADO** |
| `/ajuda` (busca) | anthropic | leve→principal | `app/(app)/ajuda/actions.ts:128-131` | web | 0 | **nenhum** | escalada | **NÃO ENCONTRADO** |
| `dashboards/onboarding` | anthropic | `MODELS.principal` | `dashboards/onboarding/actions.ts:52` | admin | 0 | **nenhum** | — | **NÃO ENCONTRADO** |
| `conflito-kolo-vivo` | anthropic | leve→principal | `ayla/conflito-kolo-vivo.ts:72` | pós-resposta | (acima) | **nenhum** | escalada | **sim** |

**Padrão "escalada de modelo" — 8 pontos.** Em vez de repetir no mesmo modelo,
o código tenta o leve e, se a saída não serve, **o principal**:
`for (const model of [MODELS.leve, MODELS.principal])` (`ia/router.ts:110`,
`ajuda/actions.ts:128`, `analytics/plano-analise.ts:79`) ou
`const tentar = async (model: string)` (`parser.ts:138`, `dedup-diario.ts:99`,
`dedup-kolo-vivo.ts:72`, `incorporar-subcampo.ts:78`, `conflito-kolo-vivo.ts:72`).
`ayla/anthropic.ts:30-35` explica: *"quando o leve falha ou devolve JSON inválido
(acontece em prod com o Haiku), o parser tenta de novo com este antes de
desistir."* A medição confirma: `ayla_parser_pos` tem **287 haiku + 34 sonnet**
— ~11% escalam.

**Scripts (`scripts/`, `apps/web/scripts/`): 16 arquivos chamam as APIs
diretamente** (`ablacao-3e`, `ablacao-emocional`, `aud-entrega`,
`bancada/ab-conversa`, `bancada/estrutural`, `bancada/eventos-atribuicao`,
`bancada/f1-f20`, `bancada/fidelidade`, `bancada/oferta-plano`,
`bancada/plano-auditoria`, `bancada-4a2`, `gate-estrategias`, `prego-4a`,
`ttft-web`, `diag-avatar`, `diag-cena-consistencia`). Nenhum passa por
`logarUsoApi` — **custo de bancada não entra em `api_calls`**. Dois têm
allowlist de host (`bancada/f1-f20/rodar.mjs:87`,
`bancada/fidelidade/rodar-A.mjs:63`).

---

## 2. PROVIDER ROUTING

### 2.1 `ia/provider.ts` — transcrição do trecho de roteamento (`:127-222`)

```ts
/** Modelo conversacional de cada provider, por env, com o default do produto. */
export const MODELO_CONVERSA: Record<Provider, string> = {
  anthropic: process.env.ANTHROPIC_MODEL_PRINCIPAL || "claude-sonnet-4-6",
  // Escolhido com medição registrada em scripts/bancada/ab-conversa/rodar.mjs
  // (o mais novo disponível e 2,5× mais rápido que os irmãos sob o prompt real).
  openai: process.env.OPENAI_MODEL_PRINCIPAL || "gpt-5.6-luna",
};

export type ModoConversacional = "anthropic" | "openai_teste" | "openai";

export function modoConversacional(): ModoConversacional {
  const v = (process.env.IA_PROVIDER ?? "").trim();
  if (v === "openai") return "openai";
  if (v === "openai_teste") return "openai_teste";
  return "anthropic";
}

function familiasDeTeste(): string[] {
  return (process.env.OPENAI_TEST_FAMILY_IDS ?? "")
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function providerConversacionalParaFamilia(
  familyAccountId?: string | null,
): Provider {
  const modo = modoConversacional();
  if (modo === "anthropic") return "anthropic";
  if (modo === "openai") return "openai";

  // openai_teste — daqui pra baixo, só entra quem está explicitamente na lista.
  const id = typeof familyAccountId === "string" ? familyAccountId.trim() : "";
  if (!id) return "anthropic";
  return familiasDeTeste().includes(id) ? "openai" : "anthropic";
}

export function providerConversacionalAtivo(): Provider {
  return providerConversacionalParaFamilia(null);
}
```

Três comentários do arquivo que são decisões de engenharia, não enfeite:

- **Por que o teste é um valor próprio** (`:141-149`): *"a lista passa a ser o que
  SEGURA o rollout, então esvaziar a variável por engano… promove todas as
  famílias pra 100% em silêncio. O acidente mais provável vira o resultado mais
  perigoso."* Sob `openai_teste`, lista vazia = **ninguém**.
- **Comparação exata** (`:152-156`): *"'OpenAI', 'gpt', 'opemai' caem no Claude —
  pior caso é 'continua como estava'."*
- **Duplicação deliberada** (`:169-183`): o padrão existe também em
  `conducao/rollout.ts`; importá-lo daqui foi **tentado e revertido**, porque
  `provider.ts` é defendido por teste como transporte puro com **zero imports**.
  `conducao/piloto.test.ts` (teste 8) guarda que as duas cópias não divergiram.

### 2.2 Provider literal fora do `provider.ts`

| Onde | Literal | Natureza |
|---|---|---|
| **`conducao/decisao-do-turno.ts:375-376`** | `provider: "openai" as const` + `MODELO_CONVERSA.openai` | ⚠️ **decisão de produto no caminho vivo** — ver §3 |
| `conducao/decisao-do-turno.ts:393` | `provider: "openai"` no `logarUsoApi` | telemetria (coerente com o acima) |
| `ayla/lacuna-decisiva.ts:729` | `type: "json_schema"` | formato, não provider |
| `billing/prices.ts`, `billing/logar.ts` | `"anthropic" \| "openai"` | tipo/tabela de preço |
| `api/admin/uso/snapshot/route.ts` | os dois | leitura de custo |

Todo o resto do produto usa `providerConversacionalParaFamilia` (o único
consumidor é `ayla/responder.ts:418`) ou o **SDK Anthropic**, que por definição
não roteia.

### 2.3 Fallback automático OpenAI ↔ Anthropic

# NÃO ENCONTRADO

`gerarConversacional` é um ternário puro — `ia/provider.ts:324`:

```ts
return e.provider === "openai" ? chamarOpenAI(e) : chamarAnthropic(e);
```

Não há `try { openai } catch { anthropic }` em nenhum lugar. Erro de provider
vira `ErroDeProvider` (`:225-231`) e sobe. O que existe é **escalada de modelo
dentro do mesmo provider** (§1.2) e a **retentativa única** (§9.1).

Isto tem consequência de disponibilidade: **a queda de um provider não é coberta
pelo outro**. Hoje, com a conversa e o decisor na OpenAI, uma indisponibilidade
da OpenAI derruba a fala e a decisão ao mesmo tempo; a Anthropic continuaria
atendendo só parser, extrator e dedup — que são pós-resposta, ou seja, nada
chega à família.

### 2.4 Roteamento por custo / feature / modelo

Não existe roteador de custo. O que existe é **alocação estática por peso da
tarefa**, declarada em `ia/anthropic.ts:21-25`: *"principal: skills e composição
de respostas (Sonnet 4.6); leve: parser da Ayla, router, classificação (Haiku
4.5)"*. A economia real vem de três mecanismos:

1. **Escalada** (§1.2) — o caro só entra quando o barato falha.
2. **Cache de prompt** — `cacheSystem: true` (`experimental.ts:1252`), com
   `cache_control: ephemeral` no system (`provider.ts:246-248`); na OpenAI é
   automático (`:305`). A medição de 14 dias mostra `cache_read` sendo gravado em
   `meta` (`decisao-do-turno.ts:399`).
3. **Orçamento de raciocínio** — `esforcoRaciocinio: "low"` no decisor
   (`decisao-do-turno.ts:382`), com o comentário *"ataca a causa, não paga a
   conta dela"*.

### 2.5 Diagrama de decisão

```
Turno chega pelo webhook
        │
        ├─► decidirTurno (orchestrator.ts:2653)
        │     provider = "openai"  ← LITERAL, não roteado
        │     model    = MODELO_CONVERSA.openai
        │
        └─► responderExperimental / responder.ts:418
              provider = providerConversacionalParaFamilia(familyId)
                          │
                          ├─ IA_PROVIDER = "openai"       → openai   (TODAS)
                          ├─ IA_PROVIDER = "openai_teste"  → openai só se
                          │                                  familyId ∈ OPENAI_TEST_FAMILY_IDS
                          │                                  (lista vazia = ninguém)
                          └─ ausente / "anthropic" / lixo  → anthropic  (TODAS)

Pós-resposta (sempre Anthropic, SDK, sem roteamento):
   parser_pos · extrair_conhecimento · dedup_diario · rotear_kv · conflito_kv

Medido em produção (14 d): conversa e decisor 100% openai; 0 anthropic na fala.
```

---

## 3. DEPENDÊNCIA DUPLA — a arqueologia

### 3.1 Quando nasceu o literal

O caminho que o enunciado indicou (`lib/ayla/conducao/…`) não existe; o arquivo é
**`apps/web/src/lib/conducao/decisao-do-turno.ts`**. Histórico completo do
arquivo (`git log --follow`, 4 commits):

| Commit | Data | Assunto |
|---|---|---|
| **`471e782`** | **2026-09-06** | **feat(conducao): o GPT decide o turno — o Haiku sai do caminho reativo** |
| `1de3c54` | 2026-09-07 | fix(ayla): catálogo de skills indisponível deixa de virar decisão do modelo |
| `65f32c9` | 2026-09-08 | fix(conducao): decisor sem resposta deixa de se passar por decisão da Ayla |
| `f29b258` | 2026-09-11 | feat(203/2b): `natureza_emocional` e `pediu_para_contar` em SOMBRA |

`git log --all -S'MESMO PROVIDER DA CONVERSA'` → **`471e782`**, o commit de
nascimento. `git log --all -S'provider: "openai" as const'` → `65f32c9`, que só
acrescentou o `as const`.

### 3.2 O decisor já foi Anthropic?

# NÃO — nunca

No próprio commit de nascimento (`git show 471e782:…/decisao-do-turno.ts`):

```
197:      provider: "openai",
198:      model: MODELO_CONVERSA.openai,
```

**Não existe nenhuma versão do arquivo que use
`providerConversacionalParaFamilia`.** O literal está lá desde a linha 1.

### 3.3 O que o registro diz — e é excepcionalmente explícito

A mensagem de `471e782` responde a pergunta sem ambiguidade:

> *"A auditoria mediu que o decisor mais chamado da Kolo não era o GPT: era o
> `claude-haiku-4-5` do `classificar_intencao`, com **252 chamadas em 14 dias
> contra 221 do GPT**. Ele decidia intenção, tema e skills — e portanto QUE
> CONHECIMENTO o GPT poderia ver — antes de o GPT ler a mensagem.
> Agora quem decide é quem responde."*

E sobre a falha:

> *"A falha cai numa decisão NEUTRA, nunca de volta no Haiku: devolver a decisão
> ao modelo menor quando o maior falha reintroduziria pela porta dos fundos a
> autoridade que esta fase retira."*

**Confirmação por dado:** `classificar_intencao` tem **199 chamadas nos 14 dias e
a última em 2026-09-10** — ou seja, o Haiku *saiu* do caminho reativo, como o
commit prometeu, e o que resta são chamadas do período anterior à publicação.
`decisao_turno` está vivo (última em **2026-09-13 11:54**).

Sobre `IA_PROVIDER` / `openai_teste`, a origem (`git log -S`):

| Commit | Data | O que trouxe |
|---|---|---|
| `f42f8d0` | — | o provider conversacional — camada de transporte |
| `ada8129` | 2026-08-06 | a camada conversacional atravessa o provider |
| `c5fc94d` | 2026-08-06 | **"a liberação controlada — o GPT passa a caber numa família só"** (`openai_teste`) |
| `e801d12` | — | "o rollout se verifica pelos fatos, não pela intenção" |
| `4d1d469` | 2026-08-10 | a Fase 4A extrai o mesmo padrão para `conducao/rollout.ts` |

### 3.4 Conclusão

# ESTRATÉGIA DE QUALIDADE — com um acoplamento latente na forma

**Não é teste A/B** (não há braço de controle no runtime, nem sorteio).
**Não é estratégia de custo** — a decisão foi tomada contra o modelo mais barato,
não a favor. **Não é bug**: o commit mediu o problema (252 × 221), nomeou a causa
("quem decide não era quem responde") e registrou o caso real que a motivou
(Claire/Maria, *"Nós 2, lição e rotina"* virando sequestro de feature).
**Não é motivo histórico desconhecido** — está escrito.

**É uma migração de autoridade concluída**, e o literal é coerente com ela: o
decisor *é* o modelo da conversa porque a conversa está no GPT.

O que resta como dívida, e é real: **o invariante está afirmado em comentário e
não em código.** O literal não deriva de `providerConversacionalParaFamilia`, e
é o mesmo arquivo que criou uma função pública chamada
`providerConversacionalAtivo()` (`provider.ts:216-218`) — exatamente para "o
provider do rollout global". Um `provider: providerConversacionalAtivo()` teria
tornado o comentário verdadeiro por construção. Hoje, voltar `IA_PROVIDER` para
`anthropic` produziria decisão em GPT e fala em Claude, sem nenhum alarme — a
divergência que o comentário diz querer evitar.

---

## 4. FLUXO DE UM TURNO DE TEXTO

| # | Chamada | Provider/modelo | Objetivo | Formato | Timeout | Retry | Prompt |
|---|---|---|---|---|---|---|---|
| 1 | **`decidirTurno`** — `orchestrator.ts:2653` → `decisao-do-turno.ts:385` | openai `gpt-5.6-luna` | intenção, `pedido_explicito`, tema, aceite, continuação, skills, `necessidade_conhecimento`, `natureza_emocional`, `pediu_para_contar` | `response_format: json_schema` (`:178-179`), `reasoning_effort: low`, `max_tokens: ORCAMENTO_DA_DECISAO` | **nenhum** | 1 repetição se não vier `{}` | `INSTRUCOES` + contexto montado em `:355-365` |
| 2 | **Gate B** — `lacuna-decisiva.ts` | openai (mesmo transporte) | escolher a lacuna decisiva do tema | `json_schema` (`:729-730`) | **nenhum** | — | próprio |
| 3 | **A fala** — `experimental.ts:1222-1256` | **openai `gpt-5.6-luna`** (ou anthropic, por `IA_PROVIDER`) | a resposta à família | `formatoJson: esquemaDaResposta()` (envelope PEND-187B), `maxTokens: 1200`, `cacheSystem: true` | **nenhum** | `comRetentativaCurta` (1×) **+** 1 passada `semEnvelope` → **máx. 3** | `AYLA_EXPERIMENTAL_PROMPT` + 12 blocos (§8) |
| — | **HELP + LINK** — `orchestrator.ts:3390` | **nenhuma IA** | convite ao Kolo Vivo | — | — | — | decisor puro |
| — | **envio** — `orchestrator.ts:4408` / `:5718` | — | Z-API | — | — | — | — |
| 4 | **`parser_pos`** — `parser.ts:138` | anthropic `haiku` → escala p/ `sonnet` | extrair sinais do turno para o registro | JSON via prompt | **nenhum** | escalada | próprio |
| 5 | **`extrair_conhecimento`** (Fase 2) — `extrair.ts:305` | anthropic `MODELS.principal` | fatos novos p/ o Perfil Vivo, `modo: estrito` | JSON + validação de citação | **nenhum** | NÃO ENCONTRADO | `<conversa>` + `<kolo_vivo_atual>` |
| 6 | **`dedup_kv` / `rotear_kv` / `conflito_kv`** | anthropic leve→principal | onde o fato entra, se já existe, se conflita | JSON | **nenhum** | escalada | próprios |

Ordem garantida por código: **a resposta vai à família antes do aprendizado** —
o extrator roda depois de `enviarEPersistir`, dentro do mesmo `after()`.

Flags que governam o passo 5: `KOLO_EXTRATOR_SOMBRA` (=`true`, mede sem
escrever) e `KOLO_EXTRATOR_ESCRITA` (=`todas`, escreve). Health em
13/09: ambas nesses valores.

Pior caso de chamadas de IA num turno: **1 decisor + 1 Gate B + 3 fala + 2
parser + extrator/dedup**. O comentário de `experimental.ts:1258-1262` cuida do
limite da fala: *"Pior caso absoluto: 3 chamadas. Caminho saudável: 1."*

---

## 5. ÁUDIO

| | |
|---|---|
| Serviço | **OpenAI**, `api.openai.com/v1/audio/transcriptions` (`transcribe.ts:19-20`) |
| Modelo | **`whisper-1`** (`:47`) — literal, sem env |
| Idioma | `form.append("language", idioma)` (`:52`), `pt\|es\|en` de `idiomaPorTelefone` (`webhook/route.ts:67`). Comentário `:48-51`: fixar "pt" fazia áudio em espanhol virar português |
| Timeouts | **30 s** no download (`:35`), **60 s** no Whisper (`:58`) — os únicos timeouts do fluxo da Ayla |
| Limite de tamanho | **NÃO ENCONTRADO** — nenhuma checagem de `content-length` nem `byteLength` |
| Retry | **NÃO ENCONTRADO** |
| Falha | `return null` → fallback "não consegui ouvir o áudio agora 🌿" e **o turno é abortado** (`webhook/route.ts:83-94`) |
| Custo | `logarUsoApi` com `quantidade` em minutos, **estimada pelo tamanho do buffer** (`:73-88`, erra ±30%); `whisper-1` = US$ 0,006/min (`prices.ts:50`) |
| Medido | **86 chamadas / US$ 0,6876** em 14 dias |
| Persistência | só a **URL temporária** em `ayla_messages.midia_url`; o arquivo **não** vai ao Storage |
| Sem chave | `console.warn` + `return null` (`:28-31`) — fail-closed |

---

## 6. IMAGEM

**Duas coisas diferentes, e os dois providers aparecem.**

**a) A Ayla LÊ a foto** — vai para **o provider da conversa**, não para um fixo:

- `responder.ts:773` → `baixarImagemBase64` → bloco Anthropic
  `{ type: "image", source: { type: "base64", media_type, data } }` (`:774-777`).
- Se o provider é OpenAI, `conteudoParaOpenAI` (`provider.ts:57-70`) **troca o
  envelope** para `{ type: "image_url", image_url: { url: "data:…;base64,…" } }`.
  O comentário `:53-55` é preciso: *"Ela troca o envelope, nada mais. O prompt
  que ensina a Ayla a ler a foto continua em `responder.ts`, igual para os dois
  providers."*
- **Portanto: hoje a imagem vai para a OpenAI**, como data-URI base64.
- `fetch` **sem timeout** (`:268`); teto de **5 MB** (`:279`); falha → segue só
  com o texto.
- Gate estrito: `imagemUrl` só existe se `midiaTipo === "image"`
  (`orchestrator.ts:4143`).
- **Custo: NÃO ENCONTRADO como feature própria** — os tokens da imagem entram no
  `ayla_experimental`.

**b) A Kolo GERA imagem** — **sempre OpenAI**, sem roteamento:
`imagem/generate.ts:97`, modelo `gpt-image-1`, `n: 1`, `size` (default
`1024x1024`), `quality`/`output_format`/`output_compression` por env
(`OPENAI_IMAGE_*`). Sem timeout. Tratamento próprio de
`moderation_blocked`/`safety system` (`:72`). Custo: `per_call` US$ 0,04
(`prices.ts:47`) — **98 `rotina_card` + 3 `rotina_mascote` = US$ 4,04 em 14
dias, a maior linha de custo do período**.

---

## 7. PROMPTS

| PROMPT | LOCAL | PROVIDER | DINÂMICO? | VERSIONADO? |
|---|---|---|---|---|
| **Core da Ayla** (`nucleoConducao`) | `conducao/diretrizes.ts` | o da conversa | sim (composto por turno) | **git** |
| **`AYLA_EXPERIMENTAL_PROMPT`** | `ayla/experimental-prompt.ts:26` (565 linhas) | o da conversa | não (constante) | **git** |
| **`INSTRUCOES` do decisor** | `conducao/decisao-do-turno.ts` | openai (literal) | não | **git** |
| **Instruções do Gate B** | `ayla/lacuna-decisiva.ts` | o da conversa | sim (candidatas do turno) | **git** |
| **Bloco `<foto>`** | `ayla/responder.ts:752-763` | o da conversa | não | **git** |
| **Prompt do extrator (Fase 2)** | `conhecimento/extrair.ts` | anthropic | sim (`<conversa>` + `<kolo_vivo_atual>`) | **git** |
| **Envelope PEND-187B** | `instrucaoDoEnvelope()` + `esquemaDaResposta()` | openai (só lá vale) | não | **git** |
| **Ferramentas da Rotina** | `FERRAMENTA_CONDUTOR`, `FERRAMENTA_EDITAR` (`rotina-guiada.ts:2059`, `:3068`) | anthropic (tools) | sim (estado do quadro) | **git** |
| **Prompts de parser/dedup/rotear/conflito/segurança/eventos** | ~20 arquivos em `lib/ayla/` | anthropic | sim | **git** |
| **`ai_prompts`** | tabela, **7 linhas** | anthropic | sim | **banco** (`/admin/prompts`) |
| **`specialist_prompt_templates`** | tabela, **14 linhas** | anthropic | sim | **banco** |
| **`ayla_message_templates`** | tabela, **13 linhas** | — (texto fixo) | sim | **banco** |
| **`output_types`** | tabela, **7 linhas** | anthropic | sim | **banco** |
| **Documentos canônicos** (Core v5, trial v4, Pós) | `docs/documentos-ayla/*.md` + tabela `ayla_documentos` | anthropic | sim | **banco + git parcial** |

**O prompt da conversa é montado em `experimental.ts:1222-1247`**, nesta ordem
exata: `core.conteudo` → `bloco` (contexto do turno) → `jornada` →
`conducaoTrial` → `repertorio` → `conducaoPosTrial` → `comercial` →
`instrucaoDoEnvelope()` → `formato` → `instrucaoExtra`. A ordem é presa por
teste: `formato` tem de ser o último nomeado porque sua última linha é
`IDIOMA_DA_CONVERSA`, *"a única instrução que PREVALECE sobre o resto do
prompt"* (`:1230-1236`).

**O cache depende dessa ordem:** `core.conteudo` primeiro, porque a Anthropic
casa cache **por prefixo** (`:1218-1221`).

`experimental-prompt.ts:1-25` declara a hipótese do experimento — *"o núcleo
atual tem 56.954 caracteres e nasceu por acréscimo… a pergunta que este arquivo
existe para responder é se um prompt CURTO conduz melhor"* — e proíbe
explicitamente acrescentar regra "por segurança".

---

## 8. CONTEXTO ENVIADO AOS MODELOS

### 8.1 Decisor (OpenAI) — `decisao-do-turno.ts:355-365`

| Campo | Limite | PII? |
|---|---|---|
| `blocoEstado` (pergunta pendente, artefato devendo, acompanhamento, já perguntado) | — | — |
| `<ultima_fala_da_ayla>` | `.slice(0, 900)` | — |
| `<fala_anterior_da_familia>` | `.slice(0, 400)` | 🔴 texto da mãe |
| `<tema_do_turno_anterior>` | — | — |
| `<temas_do_cadastro>` | `.slice(0, 8)` | 🟡 desafios declarados |
| `<catalogo_de_skills>` | `.slice(0, 40)` skills × 8 keywords | — |
| mensagem do usuário | **`params.texto.slice(0, 4000)`** (`:379`) | 🔴 |

**Não recebe:** nome da criança, idade, gênero, diagnóstico, Perfil Vivo,
telefone, `family_id`. O decisor decide sobre **forma e intenção**, não sobre a
criança. Tamanho estimado: **~3–8 k caracteres**.

### 8.2 A fala (OpenAI hoje) — `montarContexto` (`experimental.ts:462`) + `montarContextoBase` (`experimental-contexto.ts:576`)

| Campo | Fonte | PII? |
|---|---|---|
| `nomeResponsavel` | `experimental-contexto.ts:545` | 🔴 **nome da mãe** |
| `membro.nome` | `:547` | 🔴 **nome da criança** |
| `membro.data_nascimento` / idade | `:546-551` | 🔴 |
| `membro.diagnosticos_formais` | `:549` | 🔴 **dado de saúde** |
| `membro.genero` | `:551` | 🟡 |
| **Perfil Vivo inteiro** — `essencial`, `como_e`, `corpo_rotina`, `desafios_regulacao`, `sensorial` + `categorias_extras` (**19 domínios**: sensorial, nutricional, comunicação, emocional, foco, sono, socialização, motor, rotina, autonomia, aprendizado, escola, transições, conflitos, saúde, imitação, telas, gostos) | `:29-35`, `:118-141` | 🔴 **dado de saúde de criança** |
| `<conversa_recente>` | `carregarHistorico` → **`turnos.slice(-6)`** (`orchestrator.ts:6129`) | 🔴 texto integral |
| `blocoDeFoco` (criança em foco) | `experimental-foco.ts` | 🔴 |
| `blocoDaFamilia` (perfil da família) | `experimental-contexto.ts:684` | 🔴 |
| `blocoDeEventos` (eventos longitudinais) | `experimental-memoria.ts` | 🔴 |
| `blocoDaLacuna` (Gate B) | `lacuna-decisiva.ts` | — |
| `blocoDeContinuidade` | `conducao/continuidade.ts` | — |
| `blocoDeEstado` | `conducao/estado-do-turno.ts` | — |
| `blocoBoasPraticas` (repertório, 381 BPs no banco) | `conhecimento/recuperar.ts` | — |
| `blocoDaJornada` / `blocoPosTrial` / comercial | trial | 🟡 estado de assinatura |
| **imagem em base64** quando há foto | `responder.ts:774` | 🔴 **foto de criança** |
| **transcrição do áudio** como texto | `webhook/route.ts:81` | 🔴 |

**Não vai:** telefone, `family_account_id`, e-mail. (O `family_account_id`
circula em `logarUsoApi`, não no prompt.)

**Tamanho:** `maxTokens: 1200` de saída; a entrada é dominada pelo Core
(**56.954 caracteres**, ~14 k tokens, segundo `experimental-prompt.ts:5`) mais o
contexto do turno. Estimativa: **~60–80 k caracteres / 15–20 k tokens por
turno**, quase todo cacheado (`cacheSystem: true`) — o que os `cache_read` de
`api_calls` confirmam.

---

## 9. RETRIES, TIMEOUTS, ERROS

### 9.1 `conducao/retentativa.ts` — confirmado: 1 repetição, 1.200 ms

```ts
export async function comRetentativaCurta<T>(fn: () => T | Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    console.warn("[conducao] 1ª tentativa falhou, tentando de novo:", …);
    await new Promise((r) => setTimeout(r, 1200));
    return fn();
  }
}
```

- **Repete:** qualquer exceção lançada — o que inclui todo `ErroDeProvider`
  (`provider.ts:254`, `:300`), portanto **429, 5xx, 400 e erro de rede
  igualmente**. Não há discriminação por status.
- **Não repete:** sucesso de rede com conteúdo inútil (vazio, sem `{}`) — isso
  **não estoura**. Por isso o decisor tem retry próprio
  (`decisao-do-turno.ts:411-417`) e a fala tem a passada `semEnvelope`.
- Sem backoff, sem jitter, sem contador. O arquivo defende o limite estrito
  (`:14-16`): *"Uma tentativa, uma repetição, fim. Sem laço, sem contador, sem
  recursão."*
- **Outro retry: NÃO ENCONTRADO** no código do produto. O **SDK Anthropic** tem
  política interna própria (default de biblioteca), **não configurada em nenhum
  lugar** — nem `maxRetries`, nem `timeout` (`ia/anthropic.ts:17`,
  `ayla/anthropic.ts:24` passam só `{ apiKey }`).

### 9.2 Timeouts — o inventário completo de `apps/web/src`

| Onde | Timeout |
|---|---|
| `ayla/transcribe.ts:35` | 30.000 ms (download do áudio) |
| `ayla/transcribe.ts:58` | 60.000 ms (Whisper) |
| `api/admin/uso/snapshot/route.ts:70` | 15.000 ms (custo Anthropic) |
| `api/admin/uso/snapshot/route.ts:133` | 15.000 ms (custo OpenAI) |
| `api/health/route.ts:34` | 8.000 ms |

# São esses cinco. Mais nenhum.

**Nenhuma chamada de texto tem timeout:**

- **decisor** — `provider.ts:274`, `fetch` sem `signal`
- **a fala** — `provider.ts:234`/`:274`, sem `signal`
- **Gate B** — mesmo transporte
- **extrator, parser, dedup, rotear, conflito, segurança, tools da Rotina** — SDK
  sem `timeout`
- **download da imagem** — `responder.ts:268`, `fetch(url)` cru
- **geração de imagem** — `imagem/generate.ts:97`, sem `signal`

O único limite efetivo é o `maxDuration = 300` do webhook
(`api/ayla/webhook/route.ts:11`).

### 9.3 Tratamento de falha

| Caso | O que acontece |
|---|---|
| **429 / 5xx / rede** | `ErroDeProvider` (`provider.ts:225-231`, mensagem cortada em 300 chars) → `comRetentativaCurta` repete 1× → se falhar, propaga |
| **Fala falha de vez** | cai no `fallbackSimples` — o comentário `responder.ts:784-787` registra o custo real: *"a mãe recebe o texto fixo… 'Que coisa boa de ouvir 🌿' — que apareceu em conversa real, respondendo a um desabafo"* |
| **Decisor sem conteúdo** | 1 retry; se persistir, **`DECISAO_NEUTRA`** + `logEvent` `severity: "error"`, kind `decisao_turno_sem_resposta`, com `campos_perdidos` enumerados (`decisao-do-turno.ts:419-445`). O comentário: *"Sem ele, um em cada cinco turnos perdia a decisão inteira e o único rastro dizia 'o GPT decidiu outro'"* |
| **JSON inválido** | `interpretar()` (`:474-500`): tira cercas ```` ```json ````, corta do 1º `{` ao último `}`, `JSON.parse` em `try`, allowlist por campo. Fora do formato → `DECISAO_NEUTRA` |
| **Envelope inválido na fala** | 1 passada `semEnvelope` em texto livre; `campoInvestigado` fica `null` — *"declarar sem prova é o defeito que a PEND-187 existe para matar"* |
| **`motivoDeParada = "length"`** | normalizado entre providers (`provider.ts:258`, `:303`). O comentário `:118-122`: antes *"uma falha técnica chegava ao chamador como uma resposta vazia indistinguível de uma resposta legítima"* |
| **Content filter (imagem)** | `moderation_blocked`/`safety system` → erro legível (`imagem/generate.ts:72`) |
| **Exceção no `after()`** | `console.error` e fim; a Z-API já recebeu 200 |
| **HTTP ao usuário** | nunca muda: o webhook responde **200** antes de qualquer chamada de IA |

### 9.4 Pior caso somado × `maxDuration = 300 s`

Como **nenhuma chamada de texto tem timeout**, não existe pior caso calculável:
uma chamada pendurada consome o orçamento até o `maxDuration` matar a função.
O único cenário somável é o do áudio: **30 s + 60 s = 90 s** antes de o turno
começar, restando ~210 s para decisor + Gate B + até 3 falas + parser +
extrator. Se a soma estourar, o `after()` é morto, o inbound fica
`processada_em IS NULL` e **ninguém reprocessa** (ver auditoria Z-API §5.3).

**Isto é a lacuna estrutural desta auditoria:** um provider lento não degrada,
trava — e o sintoma que a família sente é silêncio, não erro.

---

## 10. SAÍDA ESTRUTURADA E TOOLS

### 10.1 `response_format` — existe, e **só vale na OpenAI**

Três esquemas declarados: decisor (`decisao-do-turno.ts:178-179`), Gate B
(`lacuna-decisiva.ts:729-730`) e envelope da resposta
(`experimental.ts:1255`, `esquemaDaResposta()`).

⚠️ **`formatoJson` é aplicado apenas em `chamarOpenAI`** (`provider.ts:291`):

```ts
...(e.formatoJson ? { response_format: e.formatoJson } : {}),
```

`chamarAnthropic` (`:232-271`) **não o lê** — o campo é silenciosamente
ignorado. Consequência concreta: se `IA_PROVIDER` voltar para `anthropic`, o
**envelope da resposta perde a garantia de esquema** e passa a depender só da
instrução em prompt, sem nenhum aviso. O decisor não corre esse risco porque
está fixado em OpenAI — o mesmo literal que §3 aponta como dívida é, aqui, o que
protege o contrato.

### 10.2 Parse

Nunca confia no formato: `interpretar()` (`decisao-do-turno.ts:474+`) faz limpeza
de cercas → recorte `{`…`}` → `JSON.parse` em `try` → allowlist por campo
(`INTENCOES.includes`, `NECESSIDADES.includes`) → `=== true` literal para
booleanos. Fora do formato devolve `DECISAO_NEUTRA`, nunca lança.

**Zod:** usado nos módulos do SDK (`conflito-kolo-vivo.ts`,
`incorporar-subcampo.ts` — `z.infer<typeof Schema>`), **não** no caminho do
`provider.ts`.

### 10.3 Tools / function calling

**Existe, em um lugar só:** `ayla/rotina-guiada.ts`, tools **da Anthropic**:

| Ferramenta | Linha | `tool_choice` |
|---|---|---|
| `FERRAMENTA_CONDUTOR` | `:2059` | forçado: `{ type: "tool", name: … }` (`:2062`) |
| `FERRAMENTA_EDITAR` | `:3068` | forçado (`:3069`) |

Leitura do resultado por bloco `tool_use` (`:1429`, `:3078`).

**NÃO ENCONTRADO:** tools na OpenAI, MCP, agentes, `parallel_tool_calls`.

---

## 11. GUARDRAILS

| Guardrail | Tipo | Onde |
|---|---|---|
| **`pareceCrianca`** — criança/não-titular no número | **DETERMINÍSTICO** (4 regex) | `orchestrator.ts:1483-1491` |
| **`segurancaAberta`** — há crise em curso? | **DETERMINÍSTICO** (lê `ayla_messages.tipo in ('seguranca','seguranca_encerrada')` na janela) | `estado-seguranca.ts:194-215` |
| **`riscoEhAtual`** | **LLM** (`AYLA_MODEL`) | `estado-seguranca.ts:156-162` |
| **`segurancaFoiEncaminhada`** | **LLM** (`AYLA_MODEL`) | `estado-seguranca.ts:246-252` |
| **Supressão de proativa em crise** | **DETERMINÍSTICO** | `cadencia.ts:287-295` |
| **Opt-out / bloqueio** (`desativada` + `consentimento_em`) | **DETERMINÍSTICO** | `orchestrator.ts:1985` |
| **Comandos PAUSAR/SAIR** | **DETERMINÍSTICO** | `orchestrator.ts:2057` |
| **Vídeo sem texto** | **DETERMINÍSTICO** | `orchestrator.ts:2114` |
| **Gate de assinatura** | **DETERMINÍSTICO** | `orchestrator.ts:1493+` |
| **Fronteira clínica / diagnóstico** | **HÍBRIDO** — detecção LLM + regra de código que força 2ª passada | `conducao/deteccao-clinica.ts`, `recuperacao-clinica.ts`, `fronteira-clinica.test.ts` |
| **Proibições enumeradas no prompt** (§13 do experimental) | **LLM** | `experimental-prompt.ts` |
| **`moderation_blocked` de imagem** | **DETERMINÍSTICO** (reativo) | `imagem/generate.ts:72` |
| **Moderação de texto (OpenAI `/moderations`)** | # NÃO EXISTE | grep → 0 |
| **`HELP + LINK`** — bloqueadores de convite | **DETERMINÍSTICO** | `ayla/convite-perfil.ts:158-175` |

O princípio está escrito em `AI-ENGINEERING-PROTOCOL.md` §15: *"um dono para cada
decisão. Se uma decisão é estado do artefato, o dono é o código, não o modelo."*
A distribuição acima é coerente com ele: **estado é código; interpretação é
modelo**.

---

## 12. MEMÓRIA

| O que entra | Limite | Onde |
|---|---|---|
| Conversa recente | **`turnos.slice(-6)`** — 6 turnos da **família inteira**, sem janela de tempo e sem filtro por irmão | `orchestrator.ts:6129` |
| Última fala da Ayla (decisor) | 900 chars | `decisao-do-turno.ts:357` |
| Fala anterior da família (decisor) | 400 chars | `:358` |
| Mensagem atual (decisor) | 4.000 chars | `:379` |
| Perfil Vivo | integral, 5 colunas + `categorias_extras` (19 domínios) | `experimental-contexto.ts:29-35` |
| Eventos longitudinais | filtrados por relevância à mensagem | `experimental-memoria.ts` |
| Boas práticas (repertório) | recuperação por tema; 381 no banco | `conhecimento/recuperar.ts` |
| Catálogo de skills | 40 skills × 8 keywords | `decisao-do-turno.ts:349` |
| Temas do cadastro | 8 | `:359` |
| Rotinas / planos | via `estado-do-turno` (artefato pendente) | `conducao/estado-do-turno.ts` |
| Preferências | `ayla_preferences` | `orchestrator.ts:1975` |
| Resumo/snapshot mensal | `evolucao_snapshots` (não entra no turno) | `evolucao/snapshot.ts` |
| **BIA** | **não entra** — flag desligada (§13) | `bia/flag.ts` |

⚠️ **`turnos.slice(-6)` é memória curta e de família, não de criança.** Em
família com irmãos, os 6 últimos turnos podem ser sobre outra criança — a regra
de escopo vive em `membro-escopo.ts` e atua em outros vetores, não neste corte.

---

## 13. BIA

| | |
|---|---|
| O que é | Biblioteca de Inteligência da Ayla — conhecimento clínico em `bia_chunks`, organizado em **12 núcleos + transversal + Parte I** (`0071_bia.sql:44-56`) |
| Módulos | `lib/bia/`: `flag.ts`, `retriever.ts`, `pontuacao.ts`, `bloco.ts`, `contexto-ayla.ts`, `conflitos.ts`, `desabafo.ts`, `veto-habilidade.ts`, `tipos.ts` |
| Flag | **`BIA_PROMPT_ENABLED`** — `biaHabilitadaNoPrompt()` só devolve `true` para `"1"` ou `"true"` (`flag.ts:26-29`). **Não aparece no `/api/health`** e não está no `.env.local` |
| **Provider / modelo** | # NENHUM — **não há IA na BIA** |
| **Embeddings / vector DB** | # NÃO ENCONTRADO |
| Recuperação | **busca textual do Postgres**: `textSearch("texto_busca", consulta, { type: "websearch" })` (`retriever.ts:142-144`), + filtro de faixa etária (`:120-121`) + pontuação própria. O comentário `:24` é explícito: *"Sem IA e sem embedding, por decisão desta etapa"*. `type: "websearch"` é obrigatório porque `to_tsquery` cru quebra com a pontuação que a mãe escreve (`:137-141`) |
| Custo | **zero** — nenhuma chamada paga |
| **Estado do corpus** | 🔴 **`bia_chunks` = 0 linhas em produção** (contagem via PostgREST). **O corpus nunca foi ingerido** |
| Migração 0086 | `0086_bia_pressupoe_ausencia.sql` existe em `main`; **se está aplicada: PRECISA DE VERIFICAÇÃO EXTERNA/HUMANA** (a tabela responde, então 0071 está aplicada) |
| Migrações 0072–0074 | **não existem em `main`** — vivem em `bia/ciclo-tecnico` |
| Conclusão | **infraestrutura pronta, flag desligada, corpus vazio.** Mesmo que a flag fosse ligada hoje, o bloco sairia vazio |

---

## 14. CHAMADAS SECUNDÁRIAS

| FEATURE | PROVIDER | MODELO | TRIGGER | FREQ (14d) | api_calls? |
|---|---|---|---|---|---|
| `extrair_conhecimento` (Fase 2) | anthropic | `MODELS.principal` | pós-resposta | 103 | sim |
| `ayla_parser_pos` | anthropic | haiku→sonnet | pós-resposta | 321 | sim |
| `ayla_dedup_diario` | anthropic | haiku→sonnet | pós-resposta | 259 | sim |
| `ayla_rotear_kv` | anthropic | haiku→sonnet | pós-resposta | 143 | sim |
| `ayla_conflito_kv` | anthropic | haiku→sonnet | pós-resposta | 109 | sim |
| `ayla_espontanea` | anthropic | `AYLA_MODEL` | cron | 196 | sim |
| `classificar_area_diario` | anthropic | `MODELS.leve` | registro diário | 178 | sim |
| `evolucao_snapshot_mensal` | anthropic | `MODELS.leve` | cron `snapshots` | 49 | sim |
| `ayla_repertorio` | anthropic | `AYLA_MODEL_FALLBACK` | cron `repertorio` | 27 | sim |
| `rotina_roteiro` | anthropic | `MODELS.principal` | action Lúdico | 18 | sim |
| `ludico_rotina_ia` | anthropic | `MODELS.principal` | `/api/ludico/gerar-rotina` | 14 | sim |
| `rotina_card` / `rotina_mascote` | **openai** | `gpt-image-1` | rotina visual | 98 / 3 | sim |
| `conversa_web` | **openai** | `gpt-5.6-luna` | `/api/conversar/stream` | 32 | sim |
| `conversa_titulo` | anthropic | `MODELS.leve` | web | 9 | sim |
| **plano (geração)** | anthropic | principal (3 pontos) | action/cron | **0** | **NÃO ENCONTRADO** |
| **plano PDF** | — (pdf-lib) | — | `ponte.ts` | — | não se aplica |
| `historias_roteiro` | anthropic | principal | action | 0 | sim |
| `desenho_analise` / `desenho_releitura` | anthropic | principal | action | 0 | sim |
| `meditacao_*` (3) | anthropic | principal/leve | action | 0 | sim |
| **rotina guiada (tools)** | anthropic | `AYLA_MODEL_FALLBACK` | fluxo Rotina | 0 | **NÃO ENCONTRADO** |
| `bps_extract` | anthropic | principal | admin | 0 | sim |
| `crm_copiloto` | anthropic | `AYLA_MODEL_FALLBACK` | admin | 0 | sim |
| `skill-suggestion`, `relatorio`, `narrativa`, `plano-analise`, `/ajuda`, `dashboards/onboarding`, `engine`, `router`, `validator-ai` | anthropic | vários | web/admin | 0 | **NÃO ENCONTRADO** |
| `traduzir` (i18n proativa) | anthropic | `AYLA_MODEL` | envio não-pt | 0 | **NÃO ENCONTRADO** |
| **segurança (2 chamadas)** | anthropic | `AYLA_MODEL` | turno em crise | 0 | **NÃO ENCONTRADO** |
| **Replicate / ElevenLabs** | — | — | — | — | **NÃO EXISTEM no código** |
| **16 scripts de bancada** | ambos | vários | manual | — | **NÃO** |

**Áudio/voz por IA: NÃO ENCONTRADO.** A meditação gera **roteiro em texto**;
`configuracao_vozes` existe como tabela, mas nenhum TTS é chamado. Só STT
(Whisper).

---

## 15. `api_calls` NO CÓDIGO

**Quem grava:** `lib/billing/logar.ts:37` (`logarUsoApi`). Campos:
`family_account_id`, `provider`, `model`, `feature`, `input_tokens`,
`output_tokens`, `custo_usd`, `meta` (`:66-75`).

**Cálculo de custo:** `lib/billing/prices.ts`, **tabela hardcoded** com 8
entradas:

| Modelo | Preço |
|---|---|
| `claude-haiku-4-5` (+ `-20251001`) | US$ 1,00 / 5,00 por 1M in/out |
| `claude-sonnet-4-6` | US$ 3,00 / 15,00 |
| `claude-opus-4-7` | US$ 15,00 / 75,00 |
| **`gpt-5.6-luna`** | **US$ 0,249 / 1,199** |
| `gpt-image-1` | US$ 0,04 por chamada |
| `whisper-1` | US$ 0,006 por minuto |

**Data e método do número da OpenAI: 06/08/2026, derivado da própria fatura**, não
da tabela pública (`prices.ts:22-43`). Cruzou
`/v1/organization/usage/completions` com `/v1/organization/costs` numa janela de
3 dias. A ressalva está escrita: *"`PRICE_TABLE` não modela cache — o custo real
de entrada fica ENTRE 0,02 e 0,249, e usar 0,249 é o lado conservador"*.
**Modelo desconhecido → custo 0**, logado sem custo (`:57-59`).

**O que NÃO passa por `logarUsoApi`** (chamada paga sem custo registrado):
plano (3 pontos), rotina guiada com tools (2), segurança (2), eventos,
criança-específica, prontidão de rotina e de plano, traduzir, relatório (2),
narrativa, plano-análise, skill-suggestion, `/ajuda`, dashboards/onboarding,
engine, router, validator-ai — **~20 pontos** — e **os 16 scripts de bancada**.
A soma real gasta é maior que a de `api_calls`; quanto, **não é determinável
pelo código**.

**A lição registrada em `logar.ts:12-20` vale citar**, porque é a mesma classe de
falha desta seção: a conversa da web chamava a função com os dados certos e
`api_calls` tinha **zero** registros de `conversa_web` em todo o histórico — a
rota usava `createClient()` (sessão do usuário, sujeito a RLS), o `INSERT` batia
na política e o `console.warn` morria com a retenção. Hoje a falha vira evento
`error` em `eventos_app` (`naoGravou`, `:82+`) — e é dela que vêm os
`billing_nao_gravou` que eu vi na tabela de erros em 10/09.

**`api_budgets`: 0 linhas** — tabela existe, ninguém usa.
**`api_provider_snapshots`: 103 linhas** — preenchida por
`/api/admin/uso/snapshot` (cron diário `0 9 * * *`), que lê o custo **real** dos
dois providers (`route.ts:63`, `:129`, timeout 15 s cada) e permite comparar com
a soma de `api_calls`. Lido em `/admin/uso-api`.

**Custo medido, 14 dias, 2.476 chamadas: US$ 12,07** — com `gpt-image-1`
(US$ 4,04) e a fala (US$ 1,15) no topo.

---

## 16. SEGURANÇA DAS CHAVES

### Working tree

| Local | Contagem |
|---|---|
| `apps/web/.env.local` | **3 linhas** com prefixo de chave — arquivo **ignorado pelo git** (`apps/web/.gitignore:34`) |
| `.env.example` | **0** |
| `apps/`, `packages/`, `scripts/`, `docs/` | **0** ocorrências de chave real |

### Histórico do git

| Padrão | Commits |
|---|---|
| `sk-ant-` | **0** |
| `sk-proj-` | **4** — `ada8129`, `27bb676`, `0a0f665` (06/08) e `7597326` (08/08) |

**Investiguei os 4 e nenhum contém chave.** Medi cada ocorrência sem exibi-la:
**todas têm 9 caracteres, contêm curinga e não têm sufixo alfanumérico** — ou
seja, são o literal **`sk-proj-*`**, usado como *forma esperada do prefixo* na
documentação (`docs/pendencias-2026-08-06.md`) e no diagnóstico do
`provider-check` (`api/admin/provider-check/diagnostico.ts`), que confere o
formato da chave configurada.

# Nenhuma chave de API foi versionada neste repositório

Isto importa porque o repositório é **público** (`sergiokoloszuk/kolo-familia`);
uma chave commitada, mesmo removida depois, permaneceria no histórico.

### Chaves em log

**NÃO ENCONTRADO** — nenhum `console.log` de headers ou de objeto de
configuração. As duas coisas que existem e são boas:

- `sanitizarErro` (`billing/planos.ts:13`) redige `sk_live_`, `pk_test_`,
  `whsec_`, JWT e token genérico, com teste próprio (`planos.test.ts:330-346`);
- `ErroDeProvider` (`provider.ts:227`) corta a mensagem do provider em 300
  caracteres antes de propagá-la.

### Exposição ao cliente

**Nenhuma chave de IA é `NEXT_PUBLIC_*`.** `ANTHROPIC_API_KEY`,
`OPENAI_API_KEY` e as duas `*_ADMIN_API_KEY` são lidas só em código de servidor
(`ia/provider.ts`, `ia/anthropic.ts`, `ayla/anthropic.ts`, `transcribe.ts`,
`imagem/generate.ts`, `api/admin/uso/snapshot`). As `NEXT_PUBLIC_*` do projeto
são: Supabase URL/anon, `APP_URL`, `APP_NAME`, `BETA_GATE_ENABLED` — nenhuma de
IA.

---

## 17. PREVIEW / AUSÊNCIA DE CHAVE

Dois comportamentos **diferentes**, e a diferença importa.

**SDK Anthropic — fail-fast, mensagem clara** (`ia/anthropic.ts:11-16`,
`ayla/anthropic.ts:18-23`):

```ts
const apiKey = process.env.ANTHROPIC_API_KEY;
if (!apiKey) {
  throw new Error("ANTHROPIC_API_KEY não configurada. Adicione em apps/web/.env.local.");
}
```

Igual em `imagem/generate.ts:88-91` (OpenAI) e — de forma mais branda —
`transcribe.ts:28-31`, que faz `console.warn` + `return null`.

**`ia/provider.ts` — NÃO verifica** (`:237` e `:280`):

```ts
"x-api-key": process.env.ANTHROPIC_API_KEY ?? "",
Authorization: `Bearer ${process.env.OPENAI_API_KEY ?? ""}`,
```

Sem chave, ele **faz a requisição HTTP real com credencial vazia**, recebe 401,
e o 401 vira `ErroDeProvider` → `comRetentativaCurta` **repete** (porque é
exceção) → falha de novo → `fallbackSimples`. Ou seja: **duas chamadas de rede
inúteis e uma resposta genérica à família**, em vez de um erro nomeado no
primeiro instante.

Ambas as chaves **existem em Production** (confirmado pelo `/api/health`:
`anthropic: true`, `openai: true`). **Se existem em Preview: PRECISA DE
VERIFICAÇÃO EXTERNA/HUMANA.** Se não existirem, o Preview:

- responde ao webhook normalmente (200, `after()` assíncrono);
- perde o decisor → `DECISAO_NEUTRA` + evento `error`;
- perde a fala → `fallbackSimples` — **e a família real recebe esse texto**,
  porque não há gate de ambiente no envio (auditoria Z-API §4.3);
- não transcreve áudio → fallback "não consegui ouvir";
- não gera imagem → erro na tela.

---

## 18. TABELA FINAL

| ITEM | RESULTADO | EVIDÊNCIA |
|---|---|---|
| **Provider da conversa, em produção** | **OpenAI `gpt-5.6-luna` — 392 chamadas, 26 famílias, ZERO Anthropic em 14 dias** | `api_calls` (leitura) |
| **Decisão e fala no mesmo provider?** | **SIM, hoje** — e o comentário de `:372` está correto. **Corrijo o que afirmei antes** | `api_calls`; `decisao-do-turno.ts:375` |
| **Decisor é roteado?** | **NÃO** — `provider: "openai" as const` literal, desde o 1º commit | `decisao-do-turno.ts:375`; `git show 471e782` |
| **O decisor já foi Anthropic?** | **NUNCA** | `git log --follow`, 4 commits |
| **Natureza da dependência dupla** | **ESTRATÉGIA DE QUALIDADE** (decisor = quem responde; medido 252×221) **+ acoplamento latente na forma** | mensagem de `471e782` |
| **Fallback OpenAI↔Anthropic** | **NÃO EXISTE** — ternário puro | `provider.ts:324` |
| **`response_format` vale nos dois providers?** | **NÃO** — só em `chamarOpenAI`; `chamarAnthropic` ignora | `provider.ts:291` vs `:232-271` |
| **Timeout nas chamadas de texto** | **NENHUM** — 5 timeouts em todo `src`, nenhum em texto | grep `AbortSignal` |
| **Retry** | 1 repetição, 1.200 ms, sem backoff, **repete qualquer exceção** (429 e 400 igual) | `retentativa.ts:24-36` |
| **Retry de 2º nível** | decisor: 1 extra se não vier `{}`; fala: 1 passada `semEnvelope` → **máx. 3** | `decisao-do-turno.ts:411`; `experimental.ts:1258` |
| **`temperature`** | **nunca definida** em nenhum ponto | grep → 0 |
| **Escalada leve→principal** | **8 pontos**; medida: 287 haiku + 34 sonnet no parser (~11%) | `parser.ts:138` etc. |
| **Tools / function calling** | **só na Rotina**, Anthropic, `tool_choice` forçado (2 ferramentas) | `rotina-guiada.ts:2059`, `:3068` |
| **MCP / agentes** | **NÃO ENCONTRADO** | grep |
| **Embeddings / vector DB** | **NÃO ENCONTRADO** — BIA é full-text do Postgres | `bia/retriever.ts:142` |
| **Moderação de texto** | **NÃO EXISTE** (`/moderations` ausente) | grep |
| **Guardrails de estado** | **DETERMINÍSTICOS** (crise, opt-out, comando, vídeo, assinatura, convite) | §11 |
| **Guardrails de interpretação** | **LLM** (`riscoEhAtual`, `segurancaFoiEncaminhada`, fronteira clínica híbrida) | `estado-seguranca.ts:162`, `:252` |
| **Áudio** | OpenAI `whisper-1`, 30 s + 60 s, **sem limite de tamanho**, sem retry | `transcribe.ts` |
| **Imagem que a Ayla lê** | vai ao **provider da conversa** — hoje OpenAI, como `image_url` data-URI | `provider.ts:57-70` |
| **Imagem que a Kolo gera** | **sempre OpenAI** `gpt-image-1`, sem timeout | `imagem/generate.ts:97` |
| **Memória da conversa** | **6 turnos da família**, sem janela de tempo, sem filtro por irmão | `orchestrator.ts:6129` |
| **PII no prompt da fala** | nome da mãe, nome/idade/gênero da criança, **diagnósticos**, Perfil Vivo (19 domínios), 6 turnos, foto | §8.2 |
| **PII no prompt do decisor** | só texto e falas anteriores — **sem nome, idade, diagnóstico ou perfil** | `decisao-do-turno.ts:355-365` |
| **BIA** | flag desligada **e `bia_chunks` = 0 linhas**: corpus nunca ingerido | `flag.ts:26`; contagem |
| **Chamadas pagas fora de `api_calls`** | **~20 pontos** + 16 scripts de bancada | §15 |
| **Tabela de preços** | hardcoded, 8 entradas; OpenAI **derivada da fatura** em 06/08/2026 | `prices.ts:15-51` |
| **`api_budgets`** | **0 linhas** — tabela sem uso | contagem |
| **`api_provider_snapshots`** | 103 linhas, cron diário, é o contraponto real de custo | `uso/snapshot/route.ts` |
| **Custo medido (14 d)** | **US$ 12,07 / 2.476 chamadas**; maior linha = `gpt-image-1` (US$ 4,04) | `api_calls` |
| **Chave versionada no git** | **NENHUMA** — os 4 hits de `sk-proj-` são o literal `sk-proj-*` (9 chars, curinga) | §16 |
| **Chave em log** | **NÃO ENCONTRADO**; há redação de segredo e corte de mensagem de erro | `planos.ts:13`, `provider.ts:227` |
| **Chave exposta ao cliente** | **NÃO** — nenhuma `NEXT_PUBLIC_*` de IA | §16 |
| **Sem chave, `provider.ts`** | **não verifica** — faz a chamada com credencial vazia, toma 401, **repete**, cai em fallback | `provider.ts:237`, `:280` |
| **Sem chave, SDK** | **lança erro nomeado** na hora | `ia/anthropic.ts:11-16` |
| **`classificar_intencao` (Haiku no reativo)** | **saiu** — última chamada 2026-09-10, como o commit prometeu | `api_calls` |
| **Dois clientes Anthropic** | deliberado (PRD §12.3), sem `timeout` nem `maxRetries` configurados | `ayla/anthropic.ts:3-12` |

---

## O que esta auditoria NÃO conseguiu determinar pelo código

1. **O valor exato de `IA_PROVIDER` na Vercel** (Production e Preview). O dado de
   produção prova 26 famílias no GPT, o que só é compatível com `"openai"` — ou
   com uma allowlist de 26 ids.
2. **Se `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` existem em Preview.** Determina se
   um Preview responde de verdade ou cai em fallback (e manda esse fallback para
   família real).
3. **`BIA_PROMPT_ENABLED` em produção.** Não aparece no `/api/health`. Irrelevante
   hoje, porque o corpus está vazio.
4. **Se a migração 0086 está aplicada.**
5. **O gasto real total** dos dois providers — só `api_provider_snapshots` e as
   faturas respondem, porque ~20 pontos de chamada não registram custo.
6. **Política de retry/timeout interna do SDK Anthropic** na versão instalada
   (0.95.1): nenhuma é configurada no código, então vale o default da
   biblioteca.
7. **Se `OPENAI_MODEL_PRINCIPAL` / `ANTHROPIC_MODEL_*` estão definidas na
   Vercel** — se não estiverem, valem os defaults do código, que é o que
   `api_calls` mostra (`gpt-5.6-luna`, `claude-sonnet-4-6`, `claude-haiku-4-5`).

Todos marcados como **PRECISA DE VERIFICAÇÃO EXTERNA/HUMANA**.
