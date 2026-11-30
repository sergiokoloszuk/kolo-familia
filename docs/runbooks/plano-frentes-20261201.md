# Plano das frentes — publicação 01/12/2026

Gate 0. Nenhuma branch de frente foi mergeada. A base compartilhada é
`integration/publicacao-20261201`, criada de `main`
`5a9bc579ef273a6e8e70d9863023e05ee688c7da`, mais só o gate 0.

Os SHAs abaixo foram conferidos com `git rev-parse` em 30/11/2026 contra os
29 hashes de `outputs/repasse-nuvem-20261130/RELATORIO-REPASSE.md` (branch
`codex/repasse-nuvem-20261130`). Zero divergência.

## FACT

### O que cada frente usa como base

| Frente | Base certa | Por quê |
|---|---|---|
| Admin | `codex/admin-trafego-previa-20261130` `5e7965b1318f19b30a2f5098fd3d549b8dfa618d` | Única branch de admin em cima de `main` atual: 3 commits à frente, 0 atrás. O commit funcional é `23a9fe34`. |
| Ayla voz | `codex/ayla-b03-coerencia-20261127` `4a0e6c10103f4a5d0359ff51779f17b3a214a72e` | `codex/ayla-b-voz-contrato-20261127` `d87e969a818a0b974f5783329eb7b22d17ea371f` é ancestral desta. Mergear as duas repete o contrato. |
| Ayla fontes | `codex/kbc-f1-acervo` `4a4872b47b193c7ff5dc34fd00a113a4ff56b306` | Não contém `codex/ayla-biblioteca-conhecimento` nem o contrário. O acervo é quem tem o WIP de código; a biblioteca tem um commit de docs (`69e5747d`) que o acervo não tem. |
| Plano V5.1 | `integration/publicacao-20261201` (o `main` atual já tem o código do Plano) | A referência visual aprovada não é uma branch de código. É `prototipo-v51-ORIGINAL.html` em `codex/repasse-nuvem-20261130` e também em `codex/admin-trafego-previa-20261130`. SHA256 conferido: `a7899a119ea91c2bdf1fe2ab0f07c3877aa759ee76f692a9ca0b85ec942c7a2d`. O nome no git não é `prototipo-v51.html`. |
| Lúdico | `codex/ludico5-rotina-20261130` `5042d7cdb2e5be1ca0222f18f7d04f58b49253aa` | É `main` mais 18 arquivos em `outputs/revisao-ludico5-20261130/`. Não há diff de `apps/web` nessa branch. `original-recebido.html` SHA256 conferido: `ee0338a5feac8cee15832f6fa65a36355f7b08dd64ed1c3275877c709ad658e6`. O manifesto da branch diz 62 telas/estados e `PREVIA_VISUAL_LOCAL_SEM_INTEGRACAO_FUNCIONAL`. |

### Ordem

1. Admin, em cima da integração.
2. Ayla voz + fontes + Plano, em cima do resultado do Admin. São uma frente
   só porque compartilham `orchestrator.ts`, `experimental.ts` e o Plano.
3. Lúdico, em cima disso. O delta de código ainda não existe; a branch só
   traz a referência visual.
4. Demo (`codex/dashboard-demo-20261201` `613a2bf80126a5ca4e7f6cedff58398093091fb3`)
   depois. 12 commits à frente do ancestral `37d61eab`, 2 atrás de `main`.
5. WhatsApp (`codex/historia-whatsapp-entrega` `3d25e1c1b867ad298ea1440fe4d5c5eea42d545f`)
   por último entre estas. 89 commits atrás de `main`.

Nenhuma dessas cinco foi mergeada neste gate.

### Conflitos medidos

Contagem de caminhos alterados desde o merge-base com `main` (diff de três
pontos), excluindo `outputs/` e `docs/PENDENCIAS.md`.

Arquivos quentes, com o número de branches das 29 que os tocam:

- `apps/web/src/lib/ayla/orchestrator.ts` — 13
- `apps/web/src/lib/ayla/experimental.ts` — 10
- `apps/web/src/app/api/conversar/stream/route.ts` — 7
- `apps/web/src/lib/conducao/formas.ts` — 7
- `apps/web/src/lib/ia/context.ts` — 7
- `apps/web/src/lib/ia/prompt.ts` — 7
- `apps/web/vercel.json` — 6
- `apps/web/src/lib/ayla/estado-seguranca.ts` — 6

Sobreposição entre as bases recomendadas:

| Par | Caminhos em comum |
|---|---|
| Admin × Demo | 34, inclusive dashboards, jornada e `admin/teste/page.tsx` |
| Voz B03 × contrato de voz | 17 (esperado: a B03 contém o contrato) |
| Voz B03 × Demo | 15, inclusive `orchestrator.ts`, `experimental.ts`, `estado-seguranca.ts` |
| `ayla-web-v5-interna` × Demo | 18 arquivos de Plano |
| Admin × `ayla-web-v5-interna` | 1 (`lib/plano-v51/gerador.ts`) |
| Admin × B03 | 1 (`api/conversar/stream/route.ts`) |
| Biblioteca × acervo KBC | 4, inclusive `lib/biblioteca/contratos.ts` |
| Voz B03 × `ayla-e1-seguranca-local` | 2 (`estado-seguranca.ts`, `orchestrator.ts`) |
| Demo × landing OTP | 18 |
| Demo × história WhatsApp | 2 (`experimental.ts`, `orchestrator.ts`) |
| Lúdico × qualquer base de código | 0 no diff de três pontos (só `outputs/`) |

`codex/ayla-e1-seguranca-local-20261126` não é ancestral da B03. Tem um commit
próprio, `992d6f5f`. Não mergear por cima da B03 sem ler o diff desse commit.

`codex/repasse-central-publicos-admin-20261130` e
`codex/repasse-black-friday-central-next-20261130` não se contêm. As duas
alteram `admin/campanhas`. `publicos-campanha.ts` não existe na base de Admin
`5e7965b1`.

### Atribuição duplicada

FACT. A base de Admin importa `@/components/dashboard/atribuicao` e linka
`/dashboards/atribuicao`, e não tem esses arquivos. O repasse excluiu a cópia
em `apps/web/apps/web/...` (`EXCLUSOES.json`). Essa cópia não está no git.
O destino certo, sem o `apps/web/` repetido, existe em
`codex/dashboard-demo-20261201`:

- `apps/web/src/components/dashboard/atribuicao.tsx`
- `apps/web/src/app/(app)/dashboards/atribuicao/page.tsx`

Não houve comparação byte a byte com a cópia excluída. Ficha: PEND-262.

O gate 0 copiou os cinco arquivos de `admin/teste/` da base de Admin. No
rebase dessa base em cima da integração, esses cinco arquivos se sobrepõem
ao gate 0. O conteúdo de origem é o mesmo commit `5e7965b1`.

### O que não entra no merge em lote

- `codex/repasse-main-wip-20261130`: 109 commits atrás, 214 caminhos no diff,
  material UNESCO, e as migrações `0087` e `0098_demonstracao_publica_identidade`.
- `codex/ayla-v2-integracao`: `0096_black_friday_2026.sql` diferente de `main`
  (janela `2026-11-01` na branch, `2026-10-30` em `main`) e traz
  `0098_ayla_turnos_v2.sql`.
- `codex/black-friday-remediacao`: `0100` diferente do blob já em `main`.
- `codex/prova-trial-bf-producao`: `0099_aceites_idempotentes.sql`, ausente em `main`.
- `codex/ayla-web-v5-interna-20261126`: não é ancestral de `main`. Tem
  `88821026` (`feat(plano): candidata Web V5.1 interna`) e está 6 commits
  atrás. Não é a base do Plano. A base é a integração, com o protótipo ao lado.
- `codex/repasse-fabrica-brincadeiras-prototipo-20261130`: o único caminho no
  diff de três pontos é `pnpm-lock.yaml`.
- `codex/repasse-brincadeira-release-check-20261130` e
  `codex/ayla-web-entrada-release-20261125`: diff só de docs/outputs.
- Branches `codex/ayla-brincar-tres`, `ayla-formato-atual`,
  `ayla-qualidade-brincadeiras`, `ayla-latencia-v2`, `ayla-v2-qa`,
  `ayla-catalogo-objetivos`, `ayla-aviso-suporte`, `landing-previa-otp`:
  ficam de fora do primeiro rebase. Várias estão dezenas de commits atrás e
  tocam os mesmos arquivos quentes. Cada uma só entra depois de um diff
  pontual contra a integração, não por merge em lote.

Migrações e reversões: `docs/runbooks/rollback-publicacao-20261201.md`.
Colisão do número 0098: PEND-261.

## INFERENCE

- A publicação não cabe num merge das 29. O caminho que evita reescrever
  `orchestrator.ts` treze vezes é rebasear uma base por frente, na ordem da
  tabela, e resolver o arquivo quente uma vez por frente.
- Demo e Admin vão colidir de verdade (34 caminhos), e a Demo é quem tem a
  Atribuição no destino certo. Por isso a Demo espera o Admin, e o Admin não
  inventa a Atribuição: ou recupera o arquivo da Demo com leitura, ou a
  frente reescreve.
- O Plano em `main` já divergiu do protótipo. O manifesto em
  `outputs/plano-v51-fidelidade-20261130/MANIFESTO.json` na branch de repasse
  registra `verdict_fidelity: FALHOU` e zero mudanças de app. Isso é auditoria,
  não correção.

## PROPOSAL

Para cada frente, a partir de `integration/publicacao-20261201`:

1. Admin: `git rebase --onto integration/publicacao-20261201 5a9bc579 codex/admin-trafego-previa-20261130`.
   Resolver os cinco arquivos de `admin/teste/` ficando com o gate 0 (é a
   mesma guarda). Não trazer `apps/web/apps/web/`. Conciliar Atribuição
   (PEND-262) antes de chamar a branch de pronta. Não rebasear junto
   `repasse-central-publicos-admin` nem `repasse-black-friday-central`.
2. Voz: rebase da B03. Não rebasear também o contrato. Em seguida, diff de
   `992d6f5f` (E1) e aplicar só o que a B03 não tiver.
3. Fontes: rebase do acervo KBC. Cherry-pick ou leitura de `69e5747d` se o
   doc ainda não estiver no texto. Não duplicar conhecimento no Core.
4. Plano: permanecer na integração. Abrir
   `prototipo-v51-ORIGINAL.html` (SHA256 acima) como referência. Não partir
   de `ayla-web-v5-interna`. Se algum comportamento de `88821026` faltar no
   `main`, portar o comportamento, não a branch.
5. Lúdico: a referência já está na branch `ludico5`. O primeiro bloco de
   código (Rotina Visual, Primeiro e depois, Kit de espera) nasce na
   integração, com a branch só como leitura. Mergear a branch só adiciona
   `outputs/`; pode esperar a frente, não bloqueia o gate 0.
6. Demo e WhatsApp: só depois, cada uma com rebase próprio. A Demo resolve
   Atribuição com o Admin. WhatsApp resolve `experimental.ts` e
   `orchestrator.ts` com a voz já rebaseada.

Não aplicar as migrações da seção 2 do runbook de rollback neste ciclo sem
a PEND-092 fechada e sem renumerar a 0098.
