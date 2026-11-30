# FECHAMENTO — MIGRATIONS 0068 / 0084 / 0086 E POLICIES
## Kolo Família — leitura do repositório local

**Data:** 13/09/2026 · **Raiz:** `D:\Projetos\Kolo Família`
**Natureza:** somente leitura. Nenhuma migration aplicada, nenhum arquivo do projeto alterado. Nenhum valor de segredo copiado.
**Complementa:** `docs/LEVANTAMENTO_LOCAL_INFRA.md` (12/09/2026).

---

### ⚠️ Nota de método sobre o git

O shell local do desktop continua indisponível (*"A Windows update released September 8 prevents Claude's workspace from reaching your files"*), então **não foi possível executar `git log`, `git log -S` nem `git branch --contains`**. Os packfiles (`.git/objects/pack/*`) também não puderam ser copiados — a ferramenta de cópia os recusa por serem hardlinks.

O que **foi** possível ler: os **reflogs** `.git/logs/HEAD` (1.092 entradas) e `.git/logs/refs/heads/main` (258 entradas), que cobrem **20/07/2026 → 12/09/2026** e registram, com hash, autor, timestamp e mensagem, **todo commit e todo merge que passou por `main`**. Isso substitui bem `git log --oneline` e `git branch --contains main` no período coberto, mas **não** substitui `git log -S` (pickaxe por conteúdo) nem `git log --follow` por arquivo.

Consequência prática: a associação entre um commit e o arquivo de migration é feita por **correspondência do assunto do commit com o cabeçalho da migration** — em todos os três casos a correspondência é literal e inequívoca, e está explicitada abaixo. Onde a evidência é inferida, está marcado como tal.

Datas anteriores a 20/07/2026 não são cobertas pelos reflogs. As três migrations em questão são todas posteriores, então isso não afeta o resultado.

---

## 1. `configuracao_geral` — migration 0068

### 1.1 Ocorrências de `configuracao_geral`

| # | Arquivo:linha | Tipo |
|---|---|---|
| 1 | `apps/web/src/lib/config/geral.ts:20` | **LEITURA** — `.from("configuracao_geral").select("valor").eq("chave", …).maybeSingle()` dentro de `lerConfig()` |
| 2 | `apps/web/src/lib/config/geral.ts:38` | **ESCRITA** — `.from("configuracao_geral").upsert({…}, { onConflict: "chave" })` dentro de `gravarConfig()` |
| 3 | `apps/web/src/lib/bia/flag.ts:13` | comentário — explica por que a flag da BIA usa env var e **não** esta tabela |
| 4 | `apps/web/src/lib/ayla/link-conversa.ts:12` | comentário — documenta de onde vem o número |
| 5 | `docs/PENDENCIAS.md:94` | doc — linha do índice (PEND-124) |
| 6 | `docs/PENDENCIAS.md:6136` | doc — título do PEND-124 |
| 7 | `docs/PENDENCIAS.md:6143-6145` | doc — evidência provada em produção |

**RPC: nenhuma ocorrência.** Não existe nenhuma função do banco que toque `configuracao_geral`; todo acesso é PostgREST direto, concentrado num único módulo (`lib/config/geral.ts`).

Cadeia de consumidores (todos server-side):

| Ponto de entrada | Cliente | Caminho |
|---|---|---|
| `apps/web/src/app/onboarding/page.tsx:57` | `createServiceRoleClient()` (linha 39) | → `whatsappDaAyla(admin)` → `lerConfig` |
| `apps/web/src/app/admin/ayla/page.tsx:23` | sessão (`createClient()` via `requireAdmin()`) | → `lerConfig` |
| `apps/web/src/app/admin/ayla/numero-actions.ts:29-38` | `createServiceRoleClient()` | → `gravarConfig` |

### 1.2 O que acontece se a tabela não existir

**Na leitura — `apps/web/src/lib/config/geral.ts:14-29`:**

```ts
export async function lerConfig(
  supabase: SupabaseClient,
  chave: string,
): Promise<string | null> {
  try {
    const { data } = await supabase
      .from("configuracao_geral")
      .select("valor")
      .eq("chave", chave)
      .maybeSingle();
    const v = (data?.valor as string | null)?.trim();
    return v ? v : null;
  } catch {
    return null;
  }
}
```

Três observações precisas:

1. O `try/catch` **não é o que salva**: o `supabase-js` não lança para um erro do Postgres — `relation "public.configuracao_geral" does not exist` chega como `{ data: null, error }`, resolvido, não rejeitado.
2. O código **desestrutura apenas `data` e ignora `error` por completo**. Não há log, não há distinção entre "tabela não existe" e "chave não preenchida".
3. O que de fato evita o crash é o optional chaining: `data` vem `null` → `data?.valor` vira `undefined` → `?.trim()` não executa → retorna `null`. **Degradação silenciosa, correta por forma do dado, não por checagem explícita.**

O cabeçalho do próprio módulo (`geral.ts:7-9`) declara essa intenção:

> *"Degrada com graça em toda leitura: se a tabela ainda não existe ou a chave não foi preenchida, devolve null e quem chama esconde o recurso. Nada aqui pode derrubar uma página."*

**Na escrita — `apps/web/src/lib/config/geral.ts:31-46`:** aqui `error` **é** conferido (`return !error`), devolvendo `false`. O caller `apps/web/src/app/admin/ayla/numero-actions.ts:29-35` converte isso em `"Não consegui salvar agora. Tente de novo."` — mensagem amigável que **não diz** que a causa é a tabela ausente.

**Efeito em cada tela:**

- `/admin/ayla` abre normalmente, com o campo do número **vazio**, sem qualquer aviso. Salvar falha com a mensagem genérica acima.
- No fim do onboarding conversacional, `linkConversaAyla(null, …)` devolve `null` e o botão "falar com a Ayla" **simplesmente não aparece** (`apps/web/src/app/onboarding/conversacional.tsx:328-343`, com comentário confirmando que ocultar é o comportamento desenhado).

**Nenhum 500, nenhuma exceção não tratada, nenhuma página derrubada.**

### 1.3 `ayla_whatsapp` vem de outra fonte?

`rg -n "ayla_whatsapp"` → 4 ocorrências: `supabase/migrations/0068_configuracao_geral.sql:35` (o seed), `apps/web/src/lib/config/geral.ts:12` (`CHAVE_AYLA_WHATSAPP`), `apps/web/src/lib/ayla/link-conversa.ts:12` (comentário) e `docs/PENDENCIAS.md:6146`.

**Não há env var nem constante alternativa.** Os outros números de WhatsApp do código são de outras pessoas e não servem de fallback:

| Constante | Arquivo:linha | De quem é |
|---|---|---|
| `WHATSAPP_SUPORTE` | `apps/web/src/lib/billing/destino-comercial.ts:125` | Suporte **humano** — usado em copy comercial (`destino-comercial.ts:338`, `conducao/diretrizes.ts:345`) |
| `ADMIN_WHATSAPP` (`ADMIN_MONITOR_WHATSAPP`) | `apps/web/src/lib/admin/notificacoes.ts:15` | Admin, para alertas internos (também em `ayla/orchestrator.ts:1720`, `api/ayla/cron/route.ts:107,196`) |

O próprio PEND-124 (`docs/PENDENCIAS.md:6152-6154`) faz questão de separar: *"**NÃO É O NÚMERO DO SUPORTE.** … Os dois números não se confundem: um é o robô, o outro é gente."*

⚠️ Achado colateral: o comentário em `apps/web/src/app/onboarding/conversacional.tsx:338` cita uma env var `NEXT_PUBLIC_AYLA_WHATSAPP` que **não existe em lugar nenhum do código** — comentário desatualizado, não uma fonte real.

### 1.4 Histórico git

**`git log --follow` não pôde ser executado** (ver nota de método). Pelos reflogs:

| Evidência | Valor |
|---|---|
| Commit que introduz a 0068 (inferido pelo assunto) | **`09b16d12a`** — 29/07/2026 14:54 — *"feat(admin): número da Ayla vira configuração editável, sem deploy"* |
| Está em `main`? | **Sim** — commit feito diretamente sobre `main` (`.git/logs/refs/heads/main`), não veio por merge |
| Toques posteriores ao arquivo | Nenhum commit posterior em `main` menciona 0068, `configuracao_geral` ou o número da Ayla. A única menção posterior é documental: **`cf70f10bf`** — 20/08/2026 16:59 — *"docs(pendencias): PEND-124 — configuracao_geral nao existe em producao"* |

Base da inferência: o assunto do commit *"número da Ayla vira configuração editável, **sem deploy**"* reproduz literalmente o cabeçalho da migration (`0068_configuracao_geral.sql:8-9`: *"Podia ser variável de ambiente, mas aí trocar o número exigiria deploy"*), e nenhum outro commit do período trata do assunto.

> Nota: o mtime do arquivo no disco (27/07) é anterior ao commit (29/07) — escrito antes, versionado depois. O commit é a data autoritativa.

### 1.5 `docs/PENDENCIAS*.md`

`docs/PENDENCIAS-ARQUIVO.md`: **nenhuma ocorrência**.

`docs/PENDENCIAS.md:94` (índice):

> `| [PEND-124](#pend-124) | configuracao_geral não existe em produção (migração 0068 nunca aplicada) | H · Governança | P2 | MEDIDA · IMPACTO NÃO PROVADO | exercitar a tela do Admin antes de decidir aplicar ou aposentar |`

`docs/PENDENCIAS.md:6135-6163` (corpo, trechos decisivos):

> **STATUS: MEDIDA — IMPACTO NÃO PROVADO** · Aberta em: 2026-08-20
>
> *"**PROVEI EM PRODUÇÃO (20/08):** uma leitura em `configuracao_geral` devolve `relation "public.configuracao_geral" does not exist`. A migração `0068_configuracao_geral.sql` está no repositório e **nunca foi aplicada**."*
>
> *"**CONSEQUÊNCIA APARENTE — INFERI, não provei:** … Sem a tabela, a tela do Admin que troca o número da Ayla provavelmente não funciona… **Não exercitei a tela** — e por isso o estado é 'medida', não 'diagnosticada'."*
>
> *"**NÃO SEI:** se algum caminho de produção depende hoje de `whatsappDaAyla` e está degradado em silêncio, ou se existe fallback em outro lugar."*
>
> *"**PRÓXIMO PASSO:** exercitar a tela do Admin e mapear quem chama `whatsappDaAyla` antes de decidir entre aplicar a 0068 ou remover o código que a pressupõe."*

**PEND-124 está ABERTA.** Não há PEND de baixa correspondente.

> Este levantamento **fecha as duas lacunas que o PEND-124 declarava**: o mapeamento de quem chama `whatsappDaAyla` está na tabela de 1.1, e a inexistência de fallback está provada em 1.3.

### ▸ Conclusão do item 1

**FUNCIONALIDADE INCOMPLETA** — não erro.

Nenhum caminho quebra (sem 500, sem exceção). O que se perde, em silêncio:

- O painel `/admin/ayla` não mostra nem permite gravar o número da Ayla (falha com mensagem genérica que esconde a causa).
- O botão **"falar com a Ayla"** no fim do onboarding conversacional **nunca aparece**, e não existe outra fonte para esse número. O comentário em `apps/web/src/lib/ayla/link-conversa.ts:5-10` registra o custo medido em julho: **7 de 15 leads que terminaram o cadastro nunca escreveram para a Ayla**.

O raio de impacto é exatamente esse — nenhum outro arquivo lê ou escreve a tabela.

---

## 2. `trial_legado_elegivel` — migration 0084

### 2.1 Ocorrências

**`trial_legado_elegivel`** — existe **apenas** em SQL e num teste estático:

| Arquivo:linha | Tipo |
|---|---|
| `supabase/migrations/0084_trial_legado_elegivel.sql:36` | definição SQL (`create table if not exists`) |
| `…:49-50` | índice parcial `trial_legado_elegivel_vivo_idx` |
| `…:53` | `enable row level security` (sem policy) |
| `…:62` | `insert` da fotografia das 96 famílias |
| `…:224`, `…:271` | leitura e `update` atômico dentro do corpo de `iniciar_trial_se_apto` |
| `…:328,332,336` | comentário (roteiro de verificação/rollback) |
| `apps/web/src/lib/trial/legado.test.ts:17,43,65,76` | teste que **lê o `.sql` como texto** — não executa SQL |

**Nenhuma ocorrência** em `apps/web/src` (fora do teste), `packages/`, `scripts/` ou `docs/`.

**`iniciar_trial_se_apto`:**

| Arquivo:linha | Tipo |
|---|---|
| `supabase/migrations/0081_iniciar_trial_se_apto.sql:39` | definição (versão 1) |
| `supabase/migrations/0084_trial_legado_elegivel.sql:194` | `create or replace` (versão 2) |
| `supabase/migrations/0082_trial_sai_do_cadastro.sql:6,36` | comentário (dependência declarada) |
| `apps/web/src/lib/trial/iniciar.ts:64` | **chamada RPC** |
| `apps/web/src/lib/whatsapp/integracao.test.ts:503` | teste de camada |
| `scripts/protecao-verificar.mjs:339` | menção em texto de ajuda |
| `docs/PENDENCIAS.md:5405,5583` | doc (referem-se à 0081, "aplicada e provada") |

### 2.2 Histórico git

| Evidência | Valor |
|---|---|
| Commit que introduz a 0084 (inferido pelo assunto) | **`9f6988dc4`** — 27/08/2026 17:06 — *"feat(trial): o direito ao primeiro teste, para as 96 que o perderam sem usar"* |
| Está em `main`? | **Sim** — commit direto sobre `main` |
| Commits vizinhos relevantes | `fa5c0074c` 27/08 12:18 *"chore(trial): versiona a Fase 1 e a 0082 — **SEM publicar e SEM aplicar**"* · `e5df51d1e` 27/08 15:16 *"feat(trial): FASE 1 — o teste passa a ser iniciado na conclusao do onboarding"* · `04e0cc8d3` 27/08 16:12 *"chore(trial): rollback EXECUTAVEL da 0082, capturado do Postgres de producao"* · `ff9453a1d` 27/08 16:42 *"docs(pend-155): parte estrutural BAIXADA — 0082 aplicada e provada ponta a ponta"* |
| Toques posteriores | Nenhum commit posterior em `main` menciona 0084, trial legado ou as 96 contas |

A inferência é inequívoca: o assunto reproduz o cabeçalho da 0084 (*"O DIREITO AO PRIMEIRO TESTE, PARA QUEM O PERDEU SEM USAR"*, "96"). E `fa5c0074c` prova que **versionar migration sem aplicar é prática corrente e explícita neste repositório** — não é acidente.

### 2.3 `docs/PENDENCIAS*.md` — há decisão registrada?

`docs/PENDENCIAS-ARQUIVO.md`: **nenhuma ocorrência** de PEND-155, `trial_legado`, "96 contas" ou 0084.

`docs/PENDENCIAS.md:63` (índice):

> `| [PEND-155](#pend-155) | **Trial nasce no cadastro** — estrutura CORRIGIDA; falta decidir as 96 contas antigas | H · Governança | P1 | **ESTRUTURAL BAIXADA 27/08** · RESÍDUO ABERTO | 0082 aplicada e provada ponta a ponta; 96 contas pré-0082 aguardam regra |`

Corpo (`docs/PENDENCIAS.md:5548-5674`):

> `:5666-5671` — *"**REGRA COMERCIAL DECIDIDA (não implementada):** conta do modelo pré-0082 que não concluiu o onboarding e não chegou a usar a Kolo **poderá iniciar seu primeiro teste efetivo de 7 dias quando voltar e concluir o onboarding**. Não se concede teste novo a quem efetivamente já usou."*
>
> `:5673-5674` — *"**NÃO INICIAR ESSES TESTES AGORA.** A próxima missão mede, propõe a regra técnica e só então implementa."*

**Não existe, em nenhum dos dois arquivos, uma única referência ao número `0084`.** Nem confirmação de aplicação, nem adiamento deliberado, nem descarte. O índice continua dizendo *"96 contas pré-0082 aguardam regra"* — sem saber que a migration que implementa exatamente essa regra já está versionada desde 27/08.

O próprio `apps/web/src/lib/trial/legado.test.ts:9-13` registra a lacuna: *"A prova de COMPORTAMENTO é por execução contra o banco, depois de aplicada, e está descrita no roteiro que acompanha a migração."*

### 2.4 A RPC: assinatura 0081 ou 0084?

**As duas assinaturas são idênticas:**

```sql
create or replace function public.iniciar_trial_se_apto(p_family_id uuid)
returns text
language plpgsql
security definer
set search_path = public, extensions, auth
```

- 0081 (`0081_iniciar_trial_se_apto.sql:39-135`)
- 0084 (`0084_trial_legado_elegivel.sql:194-321`)

Mesmo parâmetro (`p_family_id uuid`, sem default), mesmo retorno (`text` — o motivo). A diferença está **só no corpo**:

| | 0081 | 0084 |
|---|---|---|
| Já existe `subscription_accesses` | devolve sempre `'ja_existia'` (`0081:60`) | consulta `trial_legado_elegivel` (`0084:223-227`); havendo direito vivo, refaz as checagens de WhatsApp/verificação/consentimento e consome o direito (`update … set redeemed_at = now() … returning`, `0084:271-275`), devolvendo **`'legado_iniciado'`** (`0084:288`). Sem direito vivo → `'ja_existia'` |
| Fluxo normal (sem assinatura prévia) | — | **idêntico** — comentário explícito em `0084:291`: *"daqui para baixo, idêntico à 0081"* |

**A chamada do app** (`apps/web/src/lib/trial/iniciar.ts:64-66`):

```ts
const { data, error } = await admin.rpc("iniciar_trial_se_apto", {
  p_family_id: familyId,
});
```

Os **argumentos** batem com as duas — a pergunta certa não é a entrada, é a saída. E aí o código publicado **já está escrito para a 0084**:

- `apps/web/src/lib/trial/iniciar.ts:42` — o tipo `MotivoTrial` **já inclui o literal `"legado_iniciado"`**.
- `apps/web/src/lib/trial/iniciar.ts:84,96,106` — a lógica de severidade de log e o booleano `iniciado` já tratam `"legado_iniciado"` como sucesso, no mesmo pé de `"iniciado"`.

Fora das migrations e do teste, os literais `legado_iniciado` e `pre_0082_nunca_usou` aparecem **apenas** nesse arquivo.

**Isso não quebra nada:** enquanto a função no banco for a da 0081, ela nunca devolve `legado_iniciado` — o ramo fica inerte. Não há erro; há ausência de efeito.

### ▸ Conclusão do item 2

**APENAS NÃO APLICADA** — não há evidência de decisão deliberada de descartar ou adiar.

Evidência:

1. A 0084 implementa **exatamente** a "REGRA COMERCIAL DECIDIDA" do PEND-155 (`docs/PENDENCIAS.md:5666-5671`): mesmos critérios, mesma população de 96 contas, mesmo motivo `pre_0082_nunca_usou`. Não é experimento abandonado — é a continuação do que já estava decidido.
2. O TypeScript publicado (`iniciar.ts:42,84,96,106`) já reconhece `legado_iniciado` — o trabalho foi tratado como "prestes a subir".
3. Não há, em `docs/PENDENCIAS.md` nem em `docs/PENDENCIAS-ARQUIVO.md`, nenhuma frase de descarte ou adiamento. **A documentação simplesmente parou de acompanhar o assunto no ponto em que a 0084 ainda não existia** — o índice do PEND-155 está desatualizado desde 27/08.
4. Deixá-la pendente é seguro (assinatura inalterada, ramo inerte), o que explica por que passou despercebida — mas as 96 famílias seguem sem o resgate do direito.

Ressalva honesta: se o critério for "existe registro escrito de decisão?", a resposta é **não** — e por isso a classificação é "apenas não aplicada", não "deliberadamente não aplicada".

---

## 3. `bia_chunks` — migration 0086 (`0086_bia_pressupoe_ausencia.sql`)

### 3.1 Cabeçalho e DDL

**Problema que resolve** (`0086:1-31`): defeito medido em 10/09/2026 na bancada de 45 chunks — a BIA recuperava conhecimento **pré-verbal** (a escada contato visual → atenção compartilhada → imitação → gestos → troca de turnos → fala) para crianças que **já provaram** habilidades superiores (ex.: adolescente de 15 anos que "fala muito bem e escreve redação sozinho" recebendo score 88 para o chunk pré-verbal). É a PEND-192 do lado do recuperador, em vez do decisor de lacuna.

**O que a 0086 adiciona sobre a `bia_chunks` da 0071:**

| Objeto | Definição | Linhas |
|---|---|---|
| **Coluna** | `pressupoe_ausencia_de text[] not null default '{}'` | `0086:33-34` |
| **Constraint** | `bia_chunks_pressupoe_vocabulario` — CHECK restringindo o array a um vocabulário fechado de 10 valores: `atencao_social`, `atencao_compartilhada`, `imitacao`, `gestos_intencionais`, `troca_de_turnos`, `comunicacao_simbolica`, `fala_funcional`, `frases`, `conversa_reciproca`, `leitura_escrita` | `0086:43-64` |
| **Índice** | `bia_chunks_pressupoe_idx` — GIN sobre a nova coluna | `0086:69-70` |
| **Comentário de coluna** | documenta a semântica | `0086:72-75` |

**Nenhum trigger e nenhuma policy** são criados ou alterados — `bia_chunks_read` e `bia_chunks_admin` continuam as da 0071. **`pressupoe_ausencia_de` é a única coluna nova.**

A própria migration declara (`0086:28-30`):

> *"NADA AQUI LIGA A BIA. `BIA_PROMPT_ENABLED` continua desligada, `bia_chunks` continua vazia em produção, e nenhum caminho do produto lê esta coluna. A migração só abre o lugar onde a marcação vai morar."*

### 3.2 O código publicado já lê/escreve esses campos?

**Sim, lê — e com `select` nomeado, não `select("*")`.** Este é o ponto que muda a análise de risco.

`apps/web/src/lib/bia/retriever.ts:32-33`:

```ts
/** Colunas que a pontuação precisa. Nada além — o texto já é grande. */
const SELECT_CHUNK =
  "id, nucleo, secao, titulo, tipo_conhecimento, faixa_etaria_min_meses, faixa_etaria_max_meses, faixa_rotulo, situacoes_relacionadas, diagnosticos_relacionados, nucleos_relacionados, habilidades_relacionadas, pressupoe_ausencia_de, nivel_de_cautela, muda_conduta, texto_original, revisao_pendente, ordem";
```

Usada em `apps/web/src/lib/bia/retriever.ts:109-111` — `.from("bia_chunks").select(SELECT_CHUNK)`.

> **Diferença que importa:** um `select("*")` simplesmente devolveria menos chaves. Uma **lista nomeada** faz o PostgREST responder **`column bia_chunks.pressupoe_ausencia_de does not exist` (HTTP 400)** se a coluna não existir.

Demais usos (todos TypeScript puro, sem tocar o banco):

- `apps/web/src/lib/bia/tipos.ts:332` — campo `pressupoe_ausencia_de: BiaHabilidade[]` no tipo `ChunkParaPontuar`
- `apps/web/src/lib/bia/pontuacao.ts:105,487-488` — o veto em `filtrarDuro`: se o contexto já provou uma das habilidades listadas, o chunk é vetado

**Escrita:** nenhum `.insert`/`.upsert` em `bia_chunks` em `apps/web/src`, `packages/` ou `scripts/` — não há importador versionado.

**Duas camadas que impedem o 400 de virar incidente:**

1. `apps/web/src/lib/bia/contexto-ayla.ts:104-108` — a flag `BIA_PROMPT_ENABLED` faz a função retornar `""` **antes de qualquer consulta** ("nem consulta o banco (custo zero)"). A flag está **desligada**: `apps/web/src/lib/bia/flag.ts:24-28` exige `"1"` ou `"true"` explícito, e não há nenhuma variável `BIA*` em `apps/web/.env.local`.
2. Mesmo ligada, `buscarConhecimentosBIA` (`retriever.ts:182-199`) devolve `[]` em qualquer erro (`:195-198`), e o chamador (`contexto-ayla.ts:193-203`) loga `bia_recuperacao_falhou` e devolve `""` sem propagar.

### 3.3 O corpus e a bancada já produzem o campo?

**Sim — e aqui há uma correção importante a registrar.** `data/bia/corpus-pos-v1.json` (45 chunks) **já traz `pressupoe_ausencia_de` em todos os 45**, com array preenchido em **9** deles:

| Verificação | Resultado |
|---|---|
| Chunks com a chave `pressupoe_ausencia_de` | **45 de 45** |
| Chunks com array não vazio | **9** (os pré-verbais) |
| Valores usados | `conversa_reciproca` (9), `fala_funcional` (6), `frases` (3), `atencao_social` (1), `imitacao` (1), `troca_de_turnos` (1) |
| Valores fora do vocabulário fechado da 0086 | **nenhum** — 100% conformes ao CHECK `bia_chunks_pressupoe_vocabulario` |

O campo `_pressupoe` (com underscore) que aparece nos mesmos 9 chunks e em `scripts/bancada/bia-pos/rodar-corpus.mts:14-18,30` é **uma nota humana de justificativa** (ex.: `"linguagem ausente ou emergente — ver §I do laudo (veto pré-verbal)"`), usada só para filtrar os casos adversariais na bancada — **não é o campo de produção**. `docs/PENDENCIAS.md:9139` confirma: *"Os **9 chunks já marcados** com `_pressupoe` no corpus (`corpus-pos-v1.json`) são a lista inicial, e a marcação já está escrita e revisável."*

**Ou seja: o dado está pronto e válido. Falta a coluna no banco e a ingestão.**

### 3.4 Histórico git

| Evidência | Valor |
|---|---|
| Commit que introduz a 0086 (inferido pelo assunto) | **`cf65cfacd`** — 10/09/2026 12:30 — *"feat(bia): veto por habilidade ja provada (PEND-196)"* |
| Está em `main`? | **Sim** — commit direto sobre `main` |
| Está no último deploy de Production? | **Sim.** O último commit de `main` é **`11638717f`** — 12/09/2026 16:42 — *"chore(deploy): commit vazio para disparar build de Production"*, **dois dias depois** de `cf65cfacd` e linearmente à frente dele. O código que lê `pressupoe_ausencia_de` **está publicado**. |
| Commits da mesma frente | `337d8dcab` 10/09 11:19 *"bancada(bia): 15 chunks piloto da pos e a recuperacao rodada offline"* · `ff07c5421` 11:53 *"fix(bia): calibracao dos tres defeitos que a bancada demonstrou"* · `004c6f76c` 12:13 *"corpus(bia): 45 unidades de raciocinio da pos, medidas e ainda offline"* |

### 3.5 `docs/PENDENCIAS*.md`

`docs/PENDENCIAS-ARQUIVO.md`: **nenhuma ocorrência** de PEND-196, `bia_chunks` ou 0086.
`docs/ENCAIXE-POS-NEURODESENVOLVIMENTO.md`: **nenhuma ocorrência** de 0086, `pressupoe_ausencia_de` ou PEND-196 — trata do **decisor de lacuna** (Gate B / `CAMPOS_DECISIVOS`), frente paralela, não a mesma pendência.

**PEND-196** (`docs/PENDENCIAS.md:9097-9154`):

> `:9100` — **STATUS: BAIXADA — implementada e provada na bancada (10/10)** · Aberta em: 2026-09-10 · Baixa em: 2026-09-10
>
> `:9128-9130` — *"**Coluna nova `pressupoe_ausencia_de text[]`** na `bia_chunks` — migração de uma linha, numerada a partir de **0085**."* (a migration versionada acabou sendo a **0086** — o que explica a lacuna 0085 observada no levantamento anterior)
>
> `:9148` — *"**CUSTO DE ESPERAR:** nenhum enquanto a BIA estiver desligada. Se o corpus for ingerido antes, os 9 chunks precisam de um UPDATE depois — barato, porque o `hash` é estável e o importador é idempotente."*

**A sequência, por escrito** (`docs/PENDENCIAS.md:9280-9292`) — a passagem decisiva:

> 1. **PEND-194 Fase 2** — o extrator unificado passa a escrever em campo estruturado. *Bloqueada externamente: falta `KOLO_EXTRATOR_SOMBRA` na Vercel.*
> 2. **PEND-197** — o produtor lê SELETOR e campo estruturado, sem prosa.
> 3. **Migração 0086 aplicada** e os 45 chunks ingeridos.
> 4. **BIA conectada**, atrás da flag, com a bancada de 10 casos.
>
> ⚠️ *"**Inverter a ordem tem custo conhecido:** ligar a BIA antes do passo 2 daria `habilidadesProvadas` vazio para 85% da base — e veto que não dispara é o mesmo que não existir, com a diferença de dar a impressão de que existe."*

PEND-197 (`:9159`) está **ABERTA — BLOQUEADA POR DEPENDÊNCIA: PEND-194 Fase 2**, e a PEND-194 Fase 2 está travada por uma variável de ambiente ausente na Vercel.

### ▸ Conclusão do item 3

**AINDA NÃO NECESSÁRIA** — a aplicação é o passo 3 de uma sequência de 4 documentada, atrás de duas dependências hoje bloqueadas.

O que quebraria se a BIA fosse ligada sem a 0086 aplicada:

- `apps/web/src/lib/bia/retriever.ts:109-111` faz `select` **nomeado** incluindo `pressupoe_ausencia_de` → PostgREST devolveria **HTTP 400 `column bia_chunks.pressupoe_ausencia_de does not exist`**.
- Esse erro seria **engolido** pelas duas camadas de `try/catch` (`retriever.ts:187-198` e `contexto-ayla.ts:110-203`), degradando para "BIA ausente deste turno" com log `bia_recuperacao_falhou` — sem derrubar a conversa.
- Hoje o risco é **inerte**: `BIA_PROMPT_ENABLED` está desligada e a consulta nem é disparada.

⚠️ **Único ponto de atenção real:** a flag foi conferida em `apps/web/.env.local` (desenvolvimento). **Não é possível, daqui, confirmar que `BIA_PROMPT_ENABLED` não está ligada no ambiente de Production da Vercel** — e o código que faz o `select` nomeado está publicado desde `cf65cfacd`. Se alguém ligar a flag antes de aplicar a 0086, a BIA falha em silêncio (log, não incidente), mas parecerá ligada sem estar. **Conferir a variável no painel da Vercel antes de qualquer ativação.**

---

## 4. Policies ausentes em `family_acessos` e `onboarding_copy`

### 4.1 O que as migrations dizem

**`supabase/migrations/0045_co_acesso.sql:24-26`** (cria `family_acessos`):

```sql
-- Tabela trancada: ninguém lê/escreve direto. O admin gerencia via service-role;
-- a resolução usa a função security-definer abaixo (que ignora RLS).
alter table public.family_acessos enable row level security;
```

Arquivo lido integralmente (85 linhas): **nenhum `create policy`** para `family_acessos`. O cabeçalho já anunciava o desenho: *"Resolução de família (RLS) passa a preferir o vínculo ativo."*

**`supabase/migrations/0059_onboarding_copy.sql:1-4`** (cria `onboarding_copy`):

```sql
-- Copy do onboarding conversacional — uma linha só (rascunho + publicado).
-- Editada por IA no admin; o cadastro real (Fatia 3) lê o "publicado".
-- Acesso só por service-role (as server actions gateiam por admin). RLS ligada
-- sem policies = anon/authenticated não enxergam.
```

Arquivo lido integralmente (18 linhas): **nenhum `create policy`**. Esta é a declaração mais explícita de todo o repositório sobre o padrão.

**`supabase/migrations/0060_onboarding_modo.sql`**: só `alter table … add column modo`. Não mexe em RLS nem em policy.

### 4.2 Qual cliente cada acesso usa

**`family_acessos`** — 4 pontos de query, todos rastreados até a raiz:

| Query (arquivo:linha) | Cliente | Como foi determinado |
|---|---|---|
| `apps/web/src/lib/analytics/internos.ts:13` | **service_role** | recebe `admin: SupabaseClient` por parâmetro; todos os callers passam `createServiceRoleClient()` (ver cadeia abaixo) |
| `apps/web/src/app/(app)/layout.tsx:47` | **service_role** | `const admin = createServiceRoleClient()` na linha 24, com comentário: *"Service-role porque a linha com user_id nulo não é 'dela' pela RLS"* |
| `apps/web/src/app/(app)/dashboards/layout.tsx:33` | **service_role** | `createServiceRoleClient()` na linha 25, mesmo comentário |
| `apps/web/src/app/admin/co-acessos/actions.ts:53,61,66,94,122` | **service_role** | `createServiceRoleClient()` em `addCoAcesso:45`, `removeCoAcesso:88`, `listCoAcessos:117` |

Cadeia de `familiasInternas(admin)` até a raiz — todas resolvem em `createServiceRoleClient()`:
`analytics/publico.ts:102` ← `dashboards/publico/page.tsx:13` · `analytics/dashboard.ts:148`, `analytics/jornada.ts:356,723`, `analytics/plano-analise.ts:40` ← `dashboards/page.tsx:51` e `dashboards/comportamento/analise-planos.tsx:12` · `onboarding/modo.ts:49` ← `onboarding/page.tsx:39` · `admin/notificacoes.ts:69,186` ← `onboarding/actions.ts:674` e `onboarding/salvar-conversacional.ts:323` (via `actions-conversacional.ts:29`).

**`onboarding_copy`** — 5 pontos de query:

| Query (arquivo:linha) | Cliente | Callers |
|---|---|---|
| `apps/web/src/lib/onboarding/modo.ts:18` (`lerModo`) | **service_role** | `onboarding/page.tsx:40` (linha 39) e `dashboards/onboarding/page.tsx:23` (linha 18) |
| `apps/web/src/lib/onboarding/modo.ts:29` (`definirModo`) | **service_role** | `dashboards/onboarding/actions.ts:98` |
| `apps/web/src/lib/onboarding/copy-store.ts:22,39,52` | **service_role** | `onboarding/page.tsx:48`, `dashboards/onboarding/page.tsx:21`, `dashboards/onboarding/actions.ts:49,86,108` |

`rg` em `packages/` e `scripts/` para as duas tabelas: **nenhuma ocorrência**.

### 4.3 Caminhos que a ausência de policy quebra

**Nenhum.** Em 100% dos pontos de acesso encontrados, as duas tabelas são consultadas sob `createServiceRoleClient()` — direta ou indiretamente, rastreado até a raiz de cada chamada. Não há um único uso do cliente de sessão (`createClient()` de `@/lib/supabase/server`) nem do cliente de browser (`@/lib/supabase/client`) contra `family_acessos` ou `onboarding_copy`.

A RLS sem policy, nesses dois casos, **não bloqueia nenhum caminho de código existente** — porque nenhum caminho depende de RLS para essas tabelas.

### 4.4 Declarações de intenção

| Arquivo:linha | Trecho |
|---|---|
| `supabase/migrations/0045_co_acesso.sql:24-25` | *"Tabela trancada: ninguém lê/escreve direto. O admin gerencia via service-role; a resolução usa a função security-definer abaixo (que ignora RLS)."* |
| `supabase/migrations/0059_onboarding_copy.sql:3-4` | *"Acesso só por service-role (as server actions gateiam por admin). RLS ligada sem policies = anon/authenticated não enxergam."* |
| `apps/web/src/lib/onboarding/copy-store.ts:9-10` | *"Acesso via service-role (as server actions gateiam por admin antes de chamar)."* |
| `apps/web/src/app/(app)/layout.tsx:22-23` e `dashboards/layout.tsx:22-24` | comentários explicando por que o acesso a `family_acessos` precisa ser service-role (enxergar a linha com `user_id` nulo antes do cadastro do co-acesso) |

`docs/PENDENCIAS.md` / `docs/PENDENCIAS-ARQUIVO.md` sobre policy/RLS dessas tabelas: **nenhuma ocorrência** (a única menção a `onboarding_copy`, em `docs/PENDENCIAS.md:7237`, é sobre a chave `modo`).

### ▸ Conclusão do item 4

**`family_acessos`: INTENCIONAL.** A migration 0045 (linha 24) declara literalmente que a tabela é "trancada", com acesso só por service-role e resolução por função `security definer`. O código respeita rigorosamente esse desenho.

**`onboarding_copy`: INTENCIONAL.** A migration 0059 (linhas 3-4) é a declaração mais explícita do repositório: *"RLS ligada sem policies = anon/authenticated não enxergam"*, repetida em `copy-store.ts:9-10`.

Em ambos os casos, **"RLS ligada sem policy" é o mecanismo de bloqueio escolhido**, não um esquecimento — e nenhum bug decorre disso hoje.

> Isso **retifica** a ressalva do levantamento de 12/09, que sugeria confirmar se era intenção ou esquecimento: é intenção declarada, nas duas. Das 6 tabelas com RLS e sem policy, 4 já eram claramente intencionais (`testes_usados`, `verificacoes_whatsapp`, `acessos_app`, `trial_legado_elegivel`) e as 2 restantes agora também estão provadas.

---

## 5. Tabela final

| ITEM | CONCLUSÃO | EVIDÊNCIA |
|---|---|---|
| **0068 — efeito da ausência de `configuracao_geral`** | **FUNCIONALIDADE INCOMPLETA** (sem erro, sem 500) | `apps/web/src/lib/config/geral.ts:14-29` (ignora `error`, devolve `null` por optional chaining); `:7-9` ("Nada aqui pode derrubar uma página") |
| **0068 — o que se perde na prática** | Painel `/admin/ayla` não lê nem grava o número; botão "falar com a Ayla" some do fim do onboarding | `app/admin/ayla/page.tsx:23`; `app/admin/ayla/numero-actions.ts:29-38`; `app/onboarding/conversacional.tsx:328-343` |
| **0068 — existe fallback para `ayla_whatsapp`?** | **NÃO.** Fonte única é a tabela. Os outros números são do suporte humano e do admin | `lib/config/geral.ts:12`; `lib/billing/destino-comercial.ts:125`; `lib/admin/notificacoes.ts:15`; `docs/PENDENCIAS.md:6152-6154` |
| **0068 — origem no git** | Commit direto em `main`, nunca revisitado | `09b16d12a` — 29/07/2026 14:54 — *"feat(admin): número da Ayla vira configuração editável, sem deploy"* |
| **0068 — registro em PENDENCIAS** | **PEND-124 ABERTA**, "MEDIDA · IMPACTO NÃO PROVADO" — as duas lacunas que ela declarava ficam fechadas por este documento | `docs/PENDENCIAS.md:94`, `:6135-6163`; commit `cf70f10bf` (20/08/2026) |
| **0084 — status** | **APENAS NÃO APLICADA** — nenhuma decisão escrita de descartar ou adiar | `docs/PENDENCIAS.md:63`, `:5666-5674` (regra decidida, 0084 nunca citada); `apps/web/src/lib/trial/legado.test.ts:9-13` |
| **0084 — assinatura da RPC** | **Idêntica** nas duas versões (`p_family_id uuid` → `text`). A diferença é o corpo e o motivo novo `legado_iniciado` | `0081_iniciar_trial_se_apto.sql:39`; `0084_trial_legado_elegivel.sql:194,288,291` |
| **0084 — o código publicado já pressupõe a 0084?** | **Sim, mas de forma inerte.** `MotivoTrial` já inclui `"legado_iniciado"`; com a 0081 no banco esse motivo nunca chega | `apps/web/src/lib/trial/iniciar.ts:42,64-66,84,96,106` |
| **0084 — origem no git** | Commit direto em `main`; prática de versionar sem aplicar é explícita no repo | `9f6988dc4` — 27/08/2026 17:06; vizinho `fa5c0074c` — *"versiona a Fase 1 e a 0082 — SEM publicar e SEM aplicar"* |
| **0086 — o que adiciona** | 1 coluna (`pressupoe_ausencia_de text[]`), 1 CHECK de vocabulário fechado, 1 índice GIN. Sem trigger, sem policy | `0086_bia_pressupoe_ausencia.sql:33-34,43-64,69-70` |
| **0086 — o código publicado depende?** | **Sim, lê a coluna** — e com `select` **nomeado**, que dá HTTP 400 se a coluna faltar (não é `select("*")`) | `apps/web/src/lib/bia/retriever.ts:32-33,109-111`; `lib/bia/tipos.ts:332`; `lib/bia/pontuacao.ts:105,487-488` |
| **0086 — está em main / em Production?** | **Sim nas duas.** O deploy de Production é posterior e linearmente à frente | `cf65cfacd` — 10/09/2026 12:30 (main) → `11638717f` — 12/09/2026 16:42 — *"commit vazio para disparar build de Production"* |
| **0086 — status** | **AINDA NÃO NECESSÁRIA** — passo 3 de 4 numa sequência documentada, atrás de PEND-194 Fase 2 e PEND-197, ambas bloqueadas | `docs/PENDENCIAS.md:9280-9292`; PEND-196 baixada em `:9097-9101`; custo de esperar em `:9148` |
| **0086 — o corpus já está pronto?** | **Sim.** 45/45 chunks trazem `pressupoe_ausencia_de`, 9 com array preenchido, **100% dentro do vocabulário do CHECK** | `data/bia/corpus-pos-v1.json` (verificado programaticamente contra `0086:43-64`) |
| **0086 — risco residual** | A flag `BIA_PROMPT_ENABLED` está desligada **no `.env.local`**; não dá para confirmar daqui o valor em Production. Ligá-la sem a 0086 → 400 engolido por dois `try/catch` (log, não incidente) | `lib/bia/flag.ts:24-28`; `lib/bia/contexto-ayla.ts:104-108,193-203`; `lib/bia/retriever.ts:187-198` |
| **`family_acessos` sem policy** | **INTENCIONAL** | `supabase/migrations/0045_co_acesso.sql:24-25` — *"Tabela trancada: ninguém lê/escreve direto"*; 4/4 acessos via `createServiceRoleClient()` |
| **`onboarding_copy` sem policy** | **INTENCIONAL** | `supabase/migrations/0059_onboarding_copy.sql:3-4` — *"RLS ligada sem policies = anon/authenticated não enxergam"*; 5/5 acessos via `createServiceRoleClient()` |
| **Algum caminho quebrado pela policy ausente?** | **Nenhum.** Zero acessos por cliente de sessão/anon às duas tabelas | rastreio completo em 4.2 |

### O que continua sem resposta local

1. **Se `BIA_PROMPT_ENABLED` está ligada no Production da Vercel** — o código que faz o `select` nomeado já está publicado. Conferir no painel antes de qualquer ativação.
2. **Qual versão de `iniciar_trial_se_apto` está de fato no banco** (0081 ou 0084) — o git prova o nome, não o corpo. Resolve com `select pg_get_functiondef('public.iniciar_trial_se_apto'::regproc)`.
3. **`git log -S` e `git log --follow` por arquivo** — os packfiles não puderam ser lidos (hardlinks) e o shell local está indisponível. As associações commit↔migration acima são inferidas por correspondência literal de assunto, e estão marcadas como tal.
4. **28 arquivos de rotas dinâmicas de `apps/web/src`** seguem fora do alcance da cópia (limite de profundidade). Nenhum deles toca as quatro tabelas analisadas aqui.

---

*Gerado em 13/09/2026 por leitura somente-leitura do repositório local. Nenhum valor de segredo foi copiado para este documento.*
