# Conferência do catálogo de produção

PUBLICAÇÃO CONFIRMADA: commit `5a9bc579ef273a6e8e70d9863023e05ee688c7da`,
deployment `Az6aJ3Wdj9nT3BBbw144QgwatzR6`, Ready, Production,
`app.kolofamilia.com.br`, confirmado às 16h28 BRT em 29/11/2026. As referências
a publicação pendente nas seções anteriores registram o estado histórico.
Prova visual `vercel-producao-5a9bc579.jpg`. Quatro GETs sem login retornaram
HTTP 200 para Lúdico, Plano V5.1, Estratégias e Diário. A validação autenticada
será feita por Karina em sua família. Nenhum teste com gravação em registros
familiares foi feito pelo agente. Nenhum gate foi encerrado como consequência
automática desse deployment.

ATUALIZAÇÃO POSTERIOR: os dois SQLs foram aplicados e conferidos em produção
após confirmação explícita de Karina. A seção de inspeção abaixo preserva o
estado anterior. A RPC tem dez parâmetros, SECURITY INVOKER e execução
permitida exclusivamente ao servidor entre os papéis verificados
(`service_role`, `anon`, `authenticated`). O gatilho habilitado passou a chamar
`rotinas_updated_at_monotonico()`. Os dois SQLs retornaram COMMIT. Evidência
em `sql-producao-aplicado-verificado.jpg`. A publicação do aplicativo continua
pendente. Registros de famílias não foram consultados nem alterados pelo SQL.

Em 29/11/2026, a inspeção do serviço Supabase da Família foi realizada pelo
console autenticado do EasyPanel, no contêiner PostgreSQL selecionado na interface.

A consulta usou `psql -X`, transação `BEGIN READ ONLY` e `ROLLBACK`. Consultou
somente `pg_trigger`, `pg_proc`, `pg_namespace` e assinaturas de funções.

| Item | Resultado observado |
| --- | --- |
| Gatilho de `public.rotinas` | `rotinas_set_updated_at` |
| Estado do gatilho | `O`, habilitado |
| Função chamada | `public.set_updated_at()` |
| Função monotônica da candidata | Ausente |
| RPC da candidata de dez parâmetros | Ausente |
| Registros de famílias consultados | Nenhum |
| Alterações aplicadas ao banco | Nenhuma |

Evidência visual em `gatilho-producao-somente-leitura.jpg` nesta pasta.

## Limites da evidência

O acesso ao banco pelo console está comprovado. A alteração de concorrência
continua aguardando aplicação coordenada com a publicação. Esta inspeção não
comprova geração de imagens, custo, latência da conversa, variáveis de IA,
deploy nem validação humana em produção.

Na branch local `codex/release-ludico-plano-familia`, a base foi atualizada para
`5e160b82a26f47dc3ab74228fd682358a89038cf`, preservando os arquivos da atualização
comercial. Rodada local desta etapa: 273 testes passaram em 24 arquivos.
Os testes usam dados fictícios e não representam validação de produção.

PEND-004 recebeu a evidência, mantendo AGUARDANDO VALIDAÇÃO. O índice das
pendências foi regenerado e conferido. Nenhum gate foi encerrado por essa inspeção.

Veredito da inspeção de catálogo: PASSOU. Publicação ainda não realizada.

## Compilação local e reversão

O build Next.js/Webpack concluiu com sucesso, incluindo TypeScript e 108 páginas.
Usou os dois valores públicos fictícios de Supabase definidos no CI do próprio
repositório. Não foram lidos arquivos `.env`, copiados segredos ou comprovada
conexão de runtime por esse build. As tentativas anteriores falharam por
certificado, permissão local e ausência desses valores de compilação.

Na Vercel, o projeto `kolo-familia-web` mostrava o deployment de produção
`2uq7qGMzmAV8xUSsrQJpXW6vPNiJ`, Ready, na main, commit
`5e160b82a26f47dc3ab74228fd682358a89038cf`. Esta é a referência registrada
para reversão do aplicativo, a reconferir imediatamente antes de publicar.

Os SQLs originais testados no Preview foram preservados integralmente nesta
pasta com seus hashes em `SQL-MANIFESTO.json`, incluindo o rollback. Os
comentários originais de restrição a Preview foram preservados como registro
histórico. A autorização de publicação é posterior. Sua aplicação em produção
continua pendente de confirmação no momento da ação pelo navegador, pois a
função altera permissões e substitui o gatilho existente. Nenhum dado familiar
foi consultado nem modificado durante esta inspeção.

## Lint

O lint dos arquivos alterados encontrou cinco erros e um aviso em trechos
preexistentes de criar rotina, timer, sidebar e tour: navegação com `a`,
atualizações síncronas de estado em efeitos e constante sem uso. O diff foi
conferido para esses trechos. Eles não foram corrigidos nesta inspeção. Não
declarar o lint aprovado. Nenhum commit, push, merge, SQL de alteração ou deploy
foi executado nesta rodada.
