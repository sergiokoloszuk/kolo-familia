# Comunicação transversal — correção local concluída

Branch `codex/dashboard-demo-20261201`, HEAD `488d52f5bad3cff6861ce68370f44e6316c2218f` mais alteração local em `apps/web/src/lib/ia/context.ts`.

**PASSOU COM RESSALVAS:** os mesmos 12 testes passaram, sem modelo real. O arquivo de teste permaneceu byte a byte idêntico: SHA-256 `2e1bd7c03bb76e3defd04d6f6c283165aa14c9bc6e54fe6cc24b73b02fe71afd`.

| Prova | Antes | Depois |
|---|---|---|
| Comunicação transversal, 12 casos fixos | 8 passaram; 4 falharam | 12 passaram; zero falhas e pulados |
| Regressão focal separada | 197 passaram | 197 passaram; zero falhas e pulados |
| Typecheck | Passou na candidata anterior | Passou após a correção |
| Lint de context.ts | — | Zero erros; três avisos em declarações não alteradas pela correção |

Apenas um arquivo funcional foi alterado nesta correção: o contexto Web agora inclui `comunicacao` junto de `essencial`, independentemente da skill roteada. A leitura do JSON já existia: nenhuma consulta adicional nem chamada de modelo foi acrescentada. O conteúdo adicional pode aumentar tokens; latência e aplicação semântica real ainda precisam de medição no Preview. Não foi repetido o build completo após esta mudança de duas linhas; o build com parâmetros sintéticos da candidata anterior passou.

## Os 16 arquivos mencionados

A conferência prévia, comparada à main confirmada `37d61eabceb63b1abddf834792aa7c7818f3e88f`, está em `LISTA-16-ANTES-DA-CORRECAO.md`, com caminhos completos e classificação. Não eram apenas testes e relatório: 11 arquivos funcionais da integração anterior, três testes, `docs/PENDENCIAS.md` e `apps/web/vercel.json`.

O vercel.json contém somente o bloqueio já autorizado do deploy automático Git desta branch Preview; crons idênticos. A correção transversal não estava nessa lista. Ao aplicá-la, context.ts passa a ser o **17º arquivo** diferente da main. Isso não é nova mudança de Stripe ou produção.

186 arquivos de Stripe, billing, checkout, pagamentos, assinatura, webhooks, onboarding e migrações foram comparados por conteúdo com a base: nenhum alterado pela integração. Nenhum merge, push ou deploy foi realizado nesta rodada; nenhuma variável, flag, banco real ou produção foi alterada.

## Evidências

- `AUDITORIA-COMUNICACAO-TRANSVERSAL.json`: baseline reprovada preservada.
- `COMUNICACAO-TRANSVERSAL-DEPOIS.json`: os mesmos 12 casos.
- `REGRESSAO-APOS-TRANSVERSAL.json`: 197 regressões focais.
- `TYPECHECK-CONTEXTO-TRANSVERSAL.txt`: saída vazia e processo com código zero. `LINT-CONTEXTO-TRANSVERSAL.txt`: processo com código zero, zero erros e três avisos; não foram removidos por limpeza cosmética.
- `CONFERENCIA-16-ANTES.json`: hashes, controles de crons e integridade comercial antes da correção.
- `ORIGENS-E-INTEGRIDADE.json`: conteúdo atual e origem dos arquivos.

Reversão: retirar apenas a inclusão transversal e seu comentário em context.ts, sem mudar banco ou código comercial. Não executada.

PEND-018 atualizada, sem baixa. Nenhuma PEND criada ou concluída. Nenhum gate G00–G10 encerrado por esta prova. A conversa integral com modelo real e a validação no Preview permanecem pendentes.
