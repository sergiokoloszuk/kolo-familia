# Auditoria da integração — Black Friday, qualidade da Ayla e V2A

Data: 29/10/2026

Integração local: `codex/ayla-v2-integracao` em `0d82ecf`

Base: `origin/main` em `1cb11c5`

Fontes preservadas: PR #149 em `eec3b8e` e PR #150 em `014580e`

## Veredito

**PASSOU COM RESSALVAS.** Não foi encontrado bloqueador P1 no código integrado.
Nada foi enviado, aplicado ou ativado em produção.

## Gates

1. **Black Friday — PASSOU localmente.** O contrato fixa 15 dias, R$ 39,90
   por mês e o preço aprovado; a campanha nasce `desligada` e falha fechada se
   preço, moeda ou recorrência divergirem. Ativar o trial não cria checkout,
   assinatura ou cobrança. O pagamento exige ação explícita da família e,
   quando ocorre durante o trial, preserva o fim dos 15 dias.
2. **Qualidade da Ayla — PASSOU localmente.** A flag nasce desligada. As
   diretrizes integradas cobrem formatação por canal, acolhimento concreto,
   continuidade e personalização baseada apenas em fatos disponíveis. A
   ativação ainda exige aceite humano comparativo; teste de prompt não prova a
   experiência final sozinho.
3. **V2A e fluxo legado — PASSOU localmente.** O runtime só entra na V2A com
   `AYLA_TURNO_V2_ENABLED=true`; a migração 0098 nasce com a chave de banco
   desligada. Sem a 0098 e com a flag de ambiente desligada, lote, envio e cron
   não chamam as novas RPCs e o fluxo legado permanece independente do schema
   novo. Runtime ligado com banco desligado falha fechado.
4. **Compatibilidade das três frentes — PASSOU COM RESSALVAS.** Os conflitos
   de ajuda, health e cron preservam os dois lados; os auto-merges mantêm
   cancelamento sem exclusão da conta, recovery V2, retenção, isolamento por
   família/fence e as migrações 0096, 0097 e 0098 em ordem.

## Evidência executada no HEAD integrado

- `next typegen` e `tsc --noEmit`: aprovados.
- Suíte completa: 237 arquivos aprovados, 3 pulados; 4.372 testes aprovados e
  7 pulados.
- Build Next.js com webpack: aprovado.
- Recorte comportamental final: 16 arquivos e 142 testes aprovados, cobrindo
  campanha/trial/checkout/webhook, qualidade/continuidade, V2A/legado,
  migração, sender, janela de lote e health.
- Auditoria independente: **PASSOU COM RESSALVAS**, sem P1.

## Ressalvas e bloqueios

- **BLOQUEIO DE PRODUÇÃO:** PEND-092 continua aberta. Nenhuma migração deve ser
  aplicada antes de existir backup externo e restauração comprovada.
- **PEND-119:** 0096/0097 não fazem o `notify pgrst`; se forem aplicadas antes
  da 0098, o procedimento precisa executar e confirmar explicitamente o reload
  do schema. A 0098 já termina com `notify pgrst, 'reload schema'`.
- **P2 de observabilidade V2A:** `/api/health` ainda não expõe simultaneamente
  o valor efetivo da flag de ambiente e o `enabled` da chave no banco. Isso não
  impede deploy com a V2A desligada, mas bloqueia uma ativação operacional bem
  comprovada.
- A documentação herdada da PR #150 contém espaços finais/CRLF apontados por
  `git diff --check`; é higiene de diff, não defeito de runtime.

## Sequência mínima para publicação segura

Por causa do prazo, a V2A não deve bloquear a Black Friday:

1. Resolver PEND-092 com backup externo e restauração comprovada.
2. Publicar primeiro a PR #149, com campanha desligada; aplicar 0096 e 0097 em
   ordem, executar/confirmar reload de schema e validar RLS, RPCs, health,
   cancelamento e ausência de cobrança automática.
3. Confirmar o preço aprovado no Stripe, registrar a prova de backup e só então
   ativar a campanha na janela autorizada. A ativação deve ser uma mudança
   isolada e reversível para `pausada`/`desligada`.
4. Reconciliar e publicar a PR #150 depois, com a flag desligada; fazer aceite
   humano comparativo e só então ativar qualidade em uma mudança separada.
5. Reconciliar a V2A por último. Antes de ativá-la, fechar a observabilidade P2,
   aplicar 0098, validar schema/RLS/recovery e habilitar primeiro a chave do
   banco, mantendo o runtime desligado; a flag de ambiente é o último passo.
6. Monitorar erros, duplicidades, ambiguidades e isolamento e repetir a medição
  de latência. A V2A é segurança estrutural; não comprova ganho de latência.
