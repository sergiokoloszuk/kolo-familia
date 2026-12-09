# Migração 0104 — aplicação e reversão segura

## Objetivo

Impedir qualquer novo Trial depois de 09/12/2026 sem cortar assinatura paga,
cortesia válida, Trial já iniciado ou direito individual da Black Friday já
registrado.

## Antes de aplicar

1. Confirmar que o SHA do código sem concessão está servindo em produção.
2. Criar e aguardar a conclusão de um snapshot/backup do banco de produção.
3. Registrar o identificador e horário do snapshot fora deste repositório.
4. Executar as consultas de baseline: contagem por status, cortesias, Trials
   válidos e direitos legados ainda não resgatados.
5. Aplicar somente `0104_encerrar_novos_trials.sql`, no banco de produção.

A migração usa uma transação. Erro antes do `commit` reverte toda a execução.

## Prova imediata

Executar as consultas comentadas no fim da migração e, adicionalmente:

```sql
select status, count(*) from public.subscription_accesses group by status order by status;
select count(*) from public.subscription_accesses where cortesia = true;
select family_account_id, trial_ends_at
  from public.subscription_accesses
 where status = 'trialing' and trial_ends_at > now()
 order by trial_ends_at;
```

O resultado deve preservar todas as linhas já válidas. Um `insert` sintético de
`trialing` deve ser feito somente dentro de uma transação que termina em
`rollback`; ele deve falhar com `NOVO_TRIAL_ENCERRADO_20261209`.

## Reversão operacional (sem reabrir Trial)

Se o gatilho bloquear por engano uma escrita legítima de pagamento, cortesia ou
direito BF já registrado, desabilitar somente o gatilho novo:

```sql
begin;
drop trigger if exists subscription_accesses_sem_novo_trial
  on public.subscription_accesses;
commit;
```

Depois, repetir a operação legítima e investigar. Esta reversão **não** restaura
o default `trialing`, não reabre a RPC, não desconsome direitos legados e não
reativa a Black Friday. Portanto, o runtime continua sem conceder novos Trials.

## Reversão total

Só usar com autorização explícita e restauração do snapshot. Não há rollback
SQL automático para `redeemed_at` dos direitos legados, porque reconstruí-los
por atualização ampla poderia reabrir direito já consumido após o snapshot.
Restaurar o snapshot é a única reversão total segura.
