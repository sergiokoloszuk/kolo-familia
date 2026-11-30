# Rollback da publicação 01/12/2026

Alvo: voltar o app e, se alguma migração nova tiver sido aplicada, o esquema,
em cerca de 10 minutos. Este arquivo é o procedimento. Ele não foi executado
contra produção, Stripe, WhatsApp ou o banco.

**FACT.** `main` de produção neste gate é `5a9bc579ef273a6e8e70d9863023e05ee688c7da`.
O gate 0 não adiciona arquivo em `supabase/migrations/`. Reverter só o código
do gate 0 é o passo 1. Os passos 2 e 3 só entram se uma frente posterior tiver
aplicado uma migração que ainda não está nesse commit.

**Não fazer neste procedimento:** promote a partir de um agente, alias de
domínio novo, chamada a `app.kolofamilia.com.br` ou `/api/health` como prova
deste runbook, escrita em Stripe, webhook, ou no número real de WhatsApp.
Quem opera o rollback confirma o SHA no painel da Vercel.

## 0. Antes de qualquer coisa (minuto 0)

1. Abrir o projeto Vercel `kolo-familia-web`, filtro Production.
2. Anotar o deployment que está em Production agora: commit SHA e horário.
3. Anotar o deployment Production **anterior**. Antes desta publicação, o SHA
   esperado é `5a9bc579ef273a6e8e70d9863023e05ee688c7da`.
4. Não aplicar migração nenhuma como parte do rollback de código.

## 1. Código: deployment anterior da Vercel (minutos 0–3)

1. No deployment Production anterior, usar **Promote to Production** /
   Instant Rollback do próprio painel, para o SHA anotado no passo 0.
2. Esperar o painel mostrar esse SHA como Production.
3. Não alterar `vercel.json`, domínio ou variável de ambiente neste passo.
4. Preview de branch pode continuar no ar. Rollback de Production não apaga
   Preview.

O gate 0 não muda esquema. Se a publicação que se quer desfazer também não
aplicou SQL novo, parar aqui. Tempo esperado: menos de 3 minutos, dentro da
janela de 10.

## 2. Como saber se há SQL para reverter (minuto 3)

Uma migração já presente em `main` `5a9bc579` **não** se reverte por estar
listada aqui. O que segue é o conjunto que existe nas 29 branches de
`outputs/repasse-nuvem-20261130/RELATORIO-REPASSE.md` e **não** é o mesmo blob
de `main`.

Inventário gerado em 30/11/2026 por comparação de `git ls-tree` entre
`5a9bc579` e a ponta de cada branch. Nenhum destes arquivos foi aplicado por
este gate.

### 2.1 Arquivo novo, ausente em `main`

| Arquivo | Branch | Blob | Down no próprio arquivo? |
|---|---|---|---|
| `supabase/migrations/0098_ayla_turnos_v2.sql` | `codex/ayla-latencia-v2` e `codex/ayla-v2-integracao` | blob idêntico `7983694d77d6312bfad804ca57e345007cd14a48` | não; a reversão está na seção 3.1 |
| `supabase/migrations/0099_aceites_idempotentes.sql` | `codex/prova-trial-bf-producao` | só nessa branch | não; seção 3.2 |
| `supabase/migrations/20261123170000_identidade_proveniencia.sql` | `codex/repasse-ayla-conversa-manual-20261130` | só nessa branch | comentário parcial no arquivo; seção 3.3 |
| `supabase/migrations/0087_boas_praticas_guia_de_teste.sql` | `codex/repasse-main-wip-20261130` | só nessa branch | não; seção 3.4 |
| `supabase/migrations/0098_demonstracao_publica_identidade.sql` | `codex/repasse-main-wip-20261130` | só nessa branch | comentário `-- ROLLBACK` no fim do arquivo; seção 3.5 |

**FACT.** `0098_ayla_turnos_v2.sql` e `0098_demonstracao_publica_identidade.sql`
disputam o número 0098. Não aplicar nenhuma das duas com esse número.
`main` já chega em `0101_demonstracao_ayla.sql`. Não há `0102` em nenhum
remote consultado em 30/11/2026. Renumerar é decisão da frente que for
aplicar, contra todos os branches vivos, e continua bloqueado por PEND-092
e por PEND-261.

`0101_demonstracao_ayla.sql` em `main` cria `demonstracoes_ayla` e
`demonstracao_mensagens`. Não é o mesmo objeto de
`demonstracoes_publicas` da 0098 de demonstração. Não dropar a tabela da 0101
para desfazer a 0098.

### 2.2 Mesmo caminho de `main`, conteúdo diferente

Não são migrações pendentes. São edições de arquivo que `main` já tem. Rodar
o arquivo da branch de novo não é um “up” limpo: `create or replace` troca a
função que já está em produção.

| Arquivo | Branch que diverge | O que muda em relação a `5a9bc579` |
|---|---|---|
| `0096_black_friday_2026.sql` | `codex/ayla-v2-integracao` | início da janela `2026-10-30` (main) contra `2026-11-01` (branch), em três funções |
| `0100_bloquear_checkout_duplicado_bf2026.sql` | `codex/black-friday-remediacao` | corpo de `registrar_meu_checkout_black_friday_2026` |
| `0088_fiscal_alertas.sql` | `codex/repasse-main-wip-20261130` | só o comentário do cabeçalho; o `create table` é o mesmo |

Reversão, se alguém tiver aplicado a versão da branch por cima da de `main`:
reexecutar apenas o `create or replace function` (0096 e 0100) a partir do
blob de `main`, não a partir da branch.

```sql
-- NÃO EXECUTADO. Fonte: git show 5a9bc579:supabase/migrations/0096_black_friday_2026.sql
-- NÃO EXECUTADO. Fonte: git show 5a9bc579:supabase/migrations/0100_bloquear_checkout_duplicado_bf2026.sql
-- 0088: não há reversão de esquema. O comentário divergente não muda tabela.
```

O `delete` de aceites duplicados da 0099, se tiver rodado, não volta sem
backup. Ver seção 4.

## 3. SQL de reversão (minutos 3–9, só se a migração tiver sido aplicada)

Ordem: o inverso da aplicação. Cada bloco é uma transação. Rodar primeiro
num Postgres vazio restaurado (seção 4), nunca direto no cluster de
produção, e só repetir no cluster de produção depois do `pg_restore -l` do
backup fresco ter passado.

Nenhum bloco abaixo foi executado por este gate.

### 3.1 Reversão de `0098_ayla_turnos_v2.sql`

Desfaz função, trigger, colunas novas em `ayla_messages` e as quatro tabelas.
Não mexe em linha antiga de `ayla_messages` além de remover as colunas
`turno_*`, que não existem em `main`.

```sql
begin;

drop function if exists public.ayla_turno_v2_recuperar_expiradas(integer);
drop function if exists public.ayla_turno_v2_concluir(uuid, uuid, uuid, bigint, text);
drop function if exists public.ayla_turno_v2_finalizar_envio(uuid, uuid, bigint, uuid, text, text[], text, text);
drop function if exists public.ayla_turno_v2_iniciar_envio(uuid, uuid, uuid, bigint, bigint, uuid);
drop function if exists public.ayla_turno_v2_reservar_publicacao(uuid, uuid, uuid, bigint, bigint, text, jsonb, text);
drop function if exists public.ayla_turno_v2_reivindicar(uuid, text, integer, integer);
drop function if exists public.ayla_turno_v2_antes_inbound();

drop trigger if exists ayla_turno_v2_antes_inbound on public.ayla_messages;

drop index if exists public.ayla_messages_turno_pendente_idx;
alter table public.ayla_messages drop constraint if exists ayla_messages_turno_desfecho_check;
alter table public.ayla_messages
  drop column if exists turno_desfecho,
  drop column if exists turno_finalizado_em,
  drop column if exists turno_tentativa_id,
  drop column if exists turno_versao;

drop table if exists public.ayla_turnos_outbox;
drop table if exists public.ayla_turnos_tentativas;
drop table if exists public.ayla_turnos_estado;
drop table if exists public.ayla_turnos_v2_config;

commit;
```

Perda irreversível sem backup: linhas dessas quatro tabelas e os valores
gravados nas colunas `turno_*`.

### 3.2 Reversão de `0099_aceites_idempotentes.sql`

O `delete` dos aceites repetidos **não tem down**. Se rodou, a cópia some.
A função e o índice têm down: remover o índice e recriar a função como está
em `main` (`supabase/migrations/0097_aceites_e_marketing.sql` no commit
`5a9bc579`, a partir de `create or replace function public.registrar_meus_aceites_kolo`).
A versão da 0099 usa `on conflict do nothing`; a de `main` insere sem esse
índice.

```sql
begin;
drop index if exists public.aceites_documentos_evento_unico_idx;
-- Em seguida, no mesmo commit de main 5a9bc579, reexecutar somente
-- create or replace function public.registrar_meus_aceites_kolo(...)
-- do arquivo supabase/migrations/0097_aceites_e_marketing.sql
-- e o grant execute correspondente desse arquivo.
commit;
```

### 3.3 Reversão de `20261123170000_identidade_proveniencia.sql`

O próprio arquivo diz para não dropar coluna com histórico novo sem
exportação. O índice pode sair. A coluna só sai se a contagem de valores
diferentes de `{}` for zero, ou se o backup da seção 4 já guardou o resto.

```sql
begin;
drop index if exists public.membros_identidade_criacao_conversacional_uidx;
commit;

-- Só se a contagem abaixo for 0, ou se o backup externo já existe:
-- select count(*) from public.membros_atipicos
--  where identidade_proveniencia is distinct from '{}'::jsonb;
-- select count(*) from public.family_profiles
--  where identidade_proveniencia is distinct from '{}'::jsonb;
--
-- alter table public.membros_atipicos drop column if exists identidade_proveniencia;
-- alter table public.family_profiles drop column if exists identidade_proveniencia;
```

### 3.4 Reversão de `0087_boas_praticas_guia_de_teste.sql`

A migração não insere linha. Dropar a coluna apaga o JSON que a curadoria
tiver gravado depois. Conferir `count(*) where guia_de_teste is not null`
antes.

```sql
begin;
alter table public.boas_praticas drop constraint if exists boas_praticas_guia_de_teste_objeto;
alter table public.boas_praticas drop column if exists guia_de_teste;
commit;
```

### 3.5 Reversão de `0098_demonstracao_publica_identidade.sql`

É o bloco que o arquivo já comenta como `-- ROLLBACK`. Não dropar
`public.set_updated_at`: o trigger só usa essa função, que já existia.
Não dropar `demonstracoes_ayla` nem `demonstracao_mensagens` (são da 0101,
já em `main`).

```sql
begin;
drop function if exists public.consumir_demonstracao_primeiro_valor(text);
drop function if exists public.confirmar_demonstracao_otp(text, text);
drop function if exists public.finalizar_envio_demonstracao_otp(text, boolean);
drop function if exists public.preparar_demonstracao_otp(text, text, text, text, text, text, boolean, text, text, timestamptz);
drop table if exists public.demonstracoes_publicas;
commit;
```

Perda irreversível sem backup: sessões gravadas em `demonstracoes_publicas`.

## 4. O que o Lauro precisa rodar para fechar a PEND-092

**FACT.** Esta pendência continua ABERTA. Este gate não entrou no EasyPanel,
não gerou dump e não restaurou nada. A ficha, reconfirmada por leitura até
27/10/2026, diz: o Supabase é compose, a aba Backups do EasyPanel não cobre
esse tipo, Storage Providers só tem Local Disk, `wal-g.conf` estava em
`/etc/postgresql-custom/wal-g.conf`, e os dumps manuais de agosto estavam no
mesmo disco do PGDATA. Restore nunca foi provado.

**Quem desbloqueia:** Lauro, no servidor (EasyPanel / Supabase self-hosted).
Karina não fecha esta ficha com teste de aplicativo.

### 4.1 O que rodar

No container do Postgres de produção, só leitura primeiro:

```bash
ls -lh /etc/postgresql-custom/*.dump /etc/postgresql-custom/wal-g.conf
find /var/backups /backups /backup -type f -name '*.dump' -o -name '*.sql.gz' 2>/dev/null
```

Destino externo: criar no EasyPanel um Storage Provider que não seja Local
Disk (S3, R2, B2 ou equivalente). Enquanto o único provider for Local Disk,
a pendência não fecha.

Dump fresco, formato custom, sem dono e sem ACL, para um caminho fora do
PGDATA e em seguida copiado para esse provider. O nome leva a data. Não
colar a URL do banco em chat, commit ou issue.

```bash
pg_dump -Fc --no-owner --no-acl -d postgres -f /etc/postgresql-custom/kolo_prepublicacao_YYYYMMDD.dump
pg_restore -l /etc/postgresql-custom/kolo_prepublicacao_YYYYMMDD.dump >/tmp/kolo_prepublicacao_YYYYMMDD.list
```

Alvo do restore: um Postgres **novo** no EasyPanel, vazio, que não é o
serviço `supabase` de produção e não usa o volume do PGDATA de produção.

```bash
pg_restore --exit-on-error --no-owner --no-acl -d "$RESTORE_URL" /caminho/kolo_prepublicacao_YYYYMMDD.dump
```

`$RESTORE_URL` aponta para o Postgres vazio. Não é a connection string de
produção.

Rotina: um agendamento (cron do host ou serviço do EasyPanel) que repete o
`pg_dump` e a cópia externa, com retenção escrita (quantos dumps, por
quantos dias). Dois dumps manuais não são rotina.

Depois da prova, apagar o Postgres vazio ou deixá-lo isolado, sem domínio
público e sem a connection string de produção.

### 4.2 Evidência que fecha a PEND-092

Tudo isto, junto. Faltar um item mantém a ficha aberta.

1. Nome do Storage Provider externo e a chave do objeto do dump fresco
   (sem a URL assinada e sem senha).
2. Saída de `pg_restore -l` com exit 0 e a contagem de entradas.
3. `pg_restore --exit-on-error` com exit 0 no Postgres que não é o de
   produção, com o id do serviço EasyPanel desse alvo.
4. Três contagens somente leitura, origem versus restore, batendo:
   `family_accounts`, `membros_atipicos`, `ayla_messages`. Só os números,
   sem nome, telefone ou texto de mensagem.
5. O comando do agendamento e a retenção, e um segundo dump gerado por esse
   agendamento (não por uma pessoa na hora da migração).
6. Data, quem rodou, e o SHA do app que estava em Production na hora do dump.
7. Confirmação de que o alvo do restore não é o volume de produção.

Isso desbloqueia a frase da ficha: rotina automática, retenção, cópia fora
do servidor, e um restore provado uma vez. Não autoriza, sozinho, aplicar
as migrações da seção 2.

## 5. Depois do rollback de código (minuto 9–10)

1. O painel da Vercel mostra Production no SHA anterior.
2. Nenhuma migração da seção 2 foi aplicada, ou a reversão correspondente
   rodou no alvo de restore antes de qualquer repetição em produção.
3. Stripe, webhook e WhatsApp não foram alterados neste procedimento.
4. Registrar na ficha da frente: SHA que voltou, horário, e se houve SQL.

## 6. O que este runbook não cobre

- Restore do servidor inteiro da Hostinger. A ficha de agosto descreve que
  a recuperação de junho foi snapshot da máquina, não do banco. Isso não
  substitui a seção 4.
- Reverter dado de família já sobrescrito pelo onboarding antigo. O código
  do gate 0 deixa de sobrescrever; linha já perdida só volta de um backup
  anterior ao upsert.
- Deploy, promote ou alias feitos por este repositório. Quem promove é uma
  pessoa, no painel.
