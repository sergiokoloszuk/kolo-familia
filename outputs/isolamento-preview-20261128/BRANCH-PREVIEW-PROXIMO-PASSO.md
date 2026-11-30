# Preview exclusivo do dashboard — 28/11/2026

## FATO

- Branch local: `codex/dashboard-demo-20261201`; SHA `37d61eabceb63b1abddf834792aa7c7818f3e88f`.
- A Vercel recusou o cadastro de variável restrita à branch: branch inexistente no repositório Git conectado. Nenhuma variável foi salva nessa tentativa.
- A edição da variável geral de Preview foi cancelada, sem salvar, após a orientação da Karina de manter os demais Previews intactos. Production e overrides de outras branches não foram alterados.
- Projeto Supabase exclusivo: `bufljbmabfknzynvgoti`. Esquema final observado: 99 tabelas/99 com RLS, 142 políticas públicas, três políticas Storage, nenhum bucket público. Zero famílias, crianças, usuários Auth, objetos Storage, boas práticas, chunks e elegíveis legados. Cadastro sem criação automática de trial. Evidência: `lotes/EXECUCOES-OBSERVADAS.json` e `lotes/ESQUEMA-FINAL-OBSERVADO.jpg`.
- Produção: endpoint público identificado `api-supabase.4oydba.easypanel.host`; Lab: `jnnzyhznzvkqbfmqtpno`. Nenhum destino destes recebeu as migrações.

## INFERÊNCIA

Publicar a branch sem controlar o deploy automático pode iniciar um Preview herdando configurações gerais ainda não verificadas. Esquema isolado não prova isolamento do runtime do futuro deployment.

## PROPOSTA — ainda não aplicada

1. Na própria branch, acrescentar exclusivamente `git.deploymentEnabled["codex/dashboard-demo-20261201"] = false` ao `apps/web/vercel.json`, preservando todos os crons existentes. Isso evita o deploy Git automático dessa branch; não muda o comportamento de branches não listadas. Validar JSON, diff e hash antes do envio.
2. Enviar somente essa branch ao remoto, sem merge/main, sem incluir outputs, dados ou credenciais. Esta etapa depende de autorização explícita para o push restrito; não foi executada.
3. Configurar as três variáveis autorizadas no Preview restrito à branch, com chaves do projeto de testes por transferência protegida na interface. Não substituir Preview geral ou Production.
4. Só depois criar deployment manual de Preview e comprovar o destino do cliente e do servidor por identificador de projeto, sem chaves. Não usar `/api/health` ou ler `.env`.
5. Inserir somente fixtures fictícias explicitamente marcadas como teste; criar usuários QA pelo fluxo Auth apropriado, sem inserir diretamente em auth.users. Testar isolamento entre famílias e irmãos, contagens, salvamento e retomada. Sem WhatsApp, e-mail, Stripe ou modelo pago nesta preparação.

Documentação oficial da regra por branch: https://vercel.com/docs/project-configuration/git-configuration#git.deploymentenabled

## Reversão e limites

Nenhuma alteração funcional aplicada. O futuro guard é exclusivo da branch e pode ser removido depois de confirmar o ambiente isolado, mediante revisão. As variáveis por branch podem ser revertidas sem alterar o escopo geral. Não confundir configuração salva com deployment atualizado nem com dashboard validado.

**Veredito: PASSOU COM RESSALVAS para o esquema de testes; BLOQUEADO para conectar o Preview por branch até disponibilizá-la de forma segura.** Nenhum gate G00–G10 encerrado. Nenhuma PEND alterada ou concluída; sem merge, push, deploy, alteração de Production, Lab ou Stripe nesta rodada.
