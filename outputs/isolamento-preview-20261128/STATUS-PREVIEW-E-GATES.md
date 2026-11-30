# Preview exclusivo — balanço observado em 28/11/2026

## FATO

Branch enviada exclusivamente: `codex/dashboard-demo-20261201`; SHA `31ef2a2b15f5a23aab97839988639c6891f428bd`. O único arquivo do commit é `apps/web/vercel.json`: deploy Git automático bloqueado somente nessa branch; os 15 crons anteriores são idênticos. Nenhum output ou dado entrou no commit. Remoto conferido por `git ls-remote`.

Esquema preparado e conferido exclusivamente no Supabase `bufljbmabfknzynvgoti`: 99 tabelas/99 com RLS/142 políticas públicas/três políticas Storage, nenhum bucket público. A última consulta agregada, antes de qualquer criação QA, encontrou zero famílias, crianças, usuários, objetos, boas práticas, chunks e elegíveis legados. O cadastro não cria trial automaticamente. Isso não prova RLS ou identidade em um percurso real.

Três variáveis salvas e observadas na Vercel, todas com `Preview` e branch `codex/dashboard-demo-20261201`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`. Nenhuma alteração no Preview geral, nas exceções das outras branches ou em Production. Credenciais não foram impressas, gravadas em arquivos ou incluídas em commit. O primeiro valor anon tinha formato incorreto; foi substituído antes de criar o deployment, após verificação humana na conta Vercel. A conferência do valor transferido retornou apenas booleans de projeto de teste correto e papel anon correto.

Deployment manual `5AY2ZhaXYind6E11L11yKcPZLjNm`, ambiente **Preview**, fonte `31ef2a2b`, estado final **Ready**, build de **1m40s**. Endereço observado: https://kolo-familia-bxtmg1729-kolo-familia.vercel.app . A tela `/login` abriu; cookies opcionais recusados. Nenhum modelo pago, WhatsApp, e-mail de família ou Stripe foi acionado. A verificação de conta da Vercel foi concluída pela pessoa responsável na interface.

Produção permaneceu no deployment observado de `main`, SHA `37d61eabceb63b1abddf834792aa7c7818f3e88f`. Não houve merge ou promoção do Preview. Não foi consultado `/api/health` nem lido `.env`.

## Limites e próxima prova

- O Preview contém a base anterior com o guard de deployment; os patches novos do dashboard ainda não foram integrados. Não é entrega das novas métricas.
- Ainda falta demonstrar o banco efetivamente consultado pelo runtime do cliente e do servidor. Configuração salva e login renderizado não substituem a prova autenticada.
- Nenhuma conta fictícia foi criada pelo agente. O formulário do primeiro ator QA está preparado no Auth do projeto de testes, sem convite/envio. A senha e a confirmação da criação foram entregues à pessoa responsável, que não deve compartilhar credenciais no chat.
- O pacote preparado de fixtures exige três usuários QA (admin suporte e responsáveis A/B), dois cenários familiares e dois irmãos. Não foi aplicado. Senhas, login, atribuição de papel, persistência, contagens, isolamento e limpeza permanecem sem execução.
- SQL estático ou simulação de claims não equivale a login/JWT validado e isolamento HTTP. O pacote de fixtures tem manifesto próprio e não integra as migrations.

## Quadro G00–G10

| Gate | Estado atual | Prova pendente para fechamento |
|---|---|---|
| G00 — Ambiente | Parcial; esquema e configuração de Preview comprovados | Runtime, canais, persistência e baseline de latência com evidência aplicável |
| G01 — Fontes | Parcial | Conciliação editorial e uso ativo pertinente |
| G02 — Memória | Validação local; fechamento pendente | Escrita/leitura, identidade, procedência e isolamento ponta a ponta |
| G03 — Conversa | Baseline reprovada; candidata pendente | Sete conversas completas e segurança após ajustes aprovados |
| G04 — Referências | Falhas anteriores permanecem | Recuperação/projeção/aplicação integradas, positivos e negativos |
| G05 — Combinados | Preparação | Contratos, persistência e continuidade verificadas |
| G06 — Feedback | Preparação | Coleta/consulta e uso posterior comprovados |
| G07 — Qualidade | Regressão integrada pendente | Pacote congelado e verificações adequadas à alteração |
| G08 — Avaliação da Karina | Próxima candidata pendente | Revisão das simulações completas |
| G09 — Publicação | Nova inteligência não liberada | Aprovação explícita e gates aplicáveis |
| G10 — Produção | Validação integral pendente | Prova operacional após publicação autorizada |

**0 de 11 gates encerrados.** Nenhuma PEND criada, alterada ou concluída nesta execução. Veredito da configuração de Preview: **PASSOU COM RESSALVAS**; teste autenticado do dashboard **BLOQUEADO pela criação/login das contas QA**. Não atribuir este bloqueio a falha de arquitetura.

## Risco e reversão

O guard permanece ativo para evitar deploy automático. Não alterar o Preview geral. Caso seja necessário desfazer o ambiente de teste, não promover o deployment; revisar/remover somente overrides desta branch e limpar apenas fixtures conferidas no projeto de testes. Não apagar nenhum projeto, usuário ou dado fora desse alvo. Nenhuma reversão foi executada.
