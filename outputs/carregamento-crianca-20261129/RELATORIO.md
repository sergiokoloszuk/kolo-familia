# Indicador de carregamento na troca de criança

29/11/2026 · `codex/dashboard-demo-20261201` · base `5bafbefe8f2e840caee1110b54f6dc8bb78e5080`.

**PASSOU COM RESSALVAS localmente.** O reteste visual é do integrador/Grok no Preview. Esta mudança não foi publicada por este agente.

FATO: o seletor já era desabilitado durante a troca, mas não apresentava texto/estado de carregamento explícito. O feedback de carregamento existente na lista não cobria visualmente o próprio seletor. Baseline congelado: **3/8 passaram; 5/8 falharam**.

Um único arquivo funcional mudou: `apps/web/src/app/(app)/seletor-crianca.tsx`. Usa os mesmos `pending` e `useTrocaCrianca` para apresentar spinner decorativo, `aria-busy` e status visível/educado: **“Carregando Lia…”** (ou “Carregando…” enquanto só houver transição local). Os nomes vêm das props existentes. O indicador fica até a tela correspondente chegar; erro conserva o aviso já existente. Botão e opções têm `min-h-11 min-w-11`; nomes podem quebrar linha sem truncamento. Respeita movimento reduzido.

Não mudou action, cookie, confirmação, persistência, API ou estado de seleção. Não criou timer, consulta ou nova mensagem de sucesso. Não altera o bloqueio conhecido de concorrência de imagens da PEND-004.

DEPOIS: **8/8** nos mesmos testes. Cobertura: página/sidebar, pending local, nomes longos e classes de área de toque, sucesso somente após props corretas, erro sem falso sucesso, outro conjunto de crianças sem feedback indevido e renderização sem efeitos externos. Os testes usam handlers/snapshots cliente com hooks controlados; não comprovam hidratação, animação real ou dimensões renderizadas num dispositivo.

Evidências: `BASELINE.json`, `ANTES.json`, `DEPOIS.json`, `VERIFICACAO.json`, `seletor.test.tsx`, `vitest.config.mts` e `LINT.json`. Lint focal: zero erros/avisos; `git diff --check` passou. Build e typecheck não foram duplicados: o integrador centraliza esses checks. Não houve modelo, geração de imagens, banco, env, Stripe, Core, migração, commit, push ou deploy.

PROPOSTA: integrar este único delta, atualizar o manifesto do pacote com o novo SHA e repetir no Preview as trocas Teo↔Lia em página/sidebar. O texto precisa aparecer durante a espera e desaparecer ao concluir; erro deve manter o membro anterior e o alerta. Rollback: retirar somente este delta do seletor, sem reverter outras frentes. PEND-004 consultada e não editada pelo subagente; não houve baixa de gate.
