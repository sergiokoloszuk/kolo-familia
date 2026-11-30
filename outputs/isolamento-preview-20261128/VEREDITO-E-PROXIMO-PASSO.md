# Isolamento do Preview da Kolo Família

Auditoria somente de leitura em 28/11/2026. Branch `codex/dashboard-demo-20261201`, SHA `37d61eabceb63b1abddf834792aa7c7818f3e88f`.

**Veredito: BLOQUEADO para testes integrados do dashboard e da Ayla no Preview.** A ligação do cliente Web de produção ao Supabase no EasyPanel foi confirmada. A separação do banco do Preview continua sem comprovação.

## FATO

| Item | Evidência | Limite da conclusão |
| --- | --- | --- |
| Cliente Web publicado | Dois arquivos JavaScript públicos do login contêm o identificador `api-supabase.4oydba.easypanel.host` e o construtor do cliente Supabase | Configuração do navegador; não prova identidade do PostgreSQL nem configuração do servidor |
| Ligação ao servidor do painel | Resolução DNS do identificador de API corresponde ao servidor do EasyPanel inspecionado | Não é consulta às tabelas nem teste de persistência |
| EasyPanel autenticado | Projeto `n8n`, aplicação `n8n` e compose `supabase`, caminho `/projects/n8n/compose/supabase` | Inventário visível; não foi lida a configuração com segredos |
| Vercel | Nomes e escopos de variáveis de banco existem em Production e Preview; os valores gerais estão protegidos | Nomes iguais não provam destinos iguais ou diferentes |
| Preview existente inspecionado | GET anônimo do login e do asset redireciona à autenticação Vercel; a sessão autorizada permitiu observar metadados dos assets | A inspeção não confirmou o conteúdo do asset nem o destino do banco do Preview |
| Novo Preview desta branch | Não criado nesta investigação | Não existe validação de runtime desta branch |

Evidências locais: `ENDPOINTS-PUBLICOS.json` e `COMPARACAO-ASSETS-OBSERVADOS.json`, com caminhos dos assets, hashes SHA-256 e status HTTP. Os scripts de coleta estão preservados nesta pasta. Não foram salvos conteúdos integrais dos assets, chaves ou conversas.

Variáveis observadas por nome e escopo, sem valores:

| Nome | Production geral | Preview geral | Exceções por branch observadas |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Presente | Presente | `codex/ayla-qualidade-brincadeiras` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Presente | Presente | `codex/ayla-qualidade-brincadeiras` |
| `SUPABASE_SERVICE_ROLE_KEY` | Presente | Não encontrada no inventário geral | `codex/ayla-visual-respostas` e `codex/ayla-qualidade-brincadeiras` |

O escopo Preview das duas chaves de IA foi salvo em etapa anterior, com autorização expressa da Karina, sem leitura de valores. Isso não comprova disponibilidade em um novo runtime nem autoriza chamadas antes do isolamento.

## INFERÊNCIA

Os mesmos nomes com hash dos assets de login aparecem no Preview existente e em produção. Isso sugere configuração compilada semelhante, mas **não comprova banco compartilhado**. O resultado de comparação de conteúdo continua `null`.

O projeto Supabase cloud `kolo-lab-pilot` não identifica o banco self-hosted da Família nem comprova a infraestrutura da Escola. Não será usado como banco de testes da Família por inferência.

A PEND-117 registra histórico de carga anormal no stack e a PEND-092 registra pendência de backup. Esses registros não são medição atual de saúde ou capacidade. Não justificam duplicar o stack no servidor de produção sem avaliação específica.

## PROPOSTA

Criar um **projeto Supabase exclusivo de testes da Kolo Família**, separado do Lab e do servidor de produção. Trata-se de ambiente do mesmo mecanismo existente, sem nova Biblioteca, memória ou recuperador. Não foi criado recurso nem escolhido plano de cobrança; custo e limites precisam ser conferidos antes de qualquer contratação.

1. Conferir compatibilidade das migrações e extensões existentes com o destino de teste, sem executar nada no banco real. Se houver incompatibilidade, apresentar o impedimento antes da criação.
2. Com autorização específica, provisionar o destino separado com banco, Auth e Storage próprios. Aplicar nele somente esquema revisado e dados fictícios; não copiar registros, usuários, volumes ou arquivos familiares.
3. Karina ou Lauro configuram os valores de banco apenas para a branch de testes no ambiente Preview. Não copiar credenciais de produção e não alterar o escopo Production. Não depender do valor geral de Preview cujo isolamento não foi comprovado.
4. Conferir, por identificador, que o destino do novo Preview é diferente do endpoint publicado. Verificar configuração do cliente e do servidor; apenas o endereço público do navegador não basta.
5. Usar duas famílias fictícias e duas crianças para comprovar isolamento, salvamento e retomada. Desabilitar integrações de envio/cobrança no ambiente de teste por configuração própria, sem alterar flags de produção; não enviar WhatsApp, e-mail nem cobrança na validação.
6. Executar os testes de dashboard no Preview autenticado, com dados agregados e sem acesso a famílias reais. A avaliação de voz terá evidência e aprovação próprias.

**Aceite do ambiente:** destinos de cliente e servidor identificados, banco/Auth/Storage separados, fixtures fictícias, isolamento comprovado e ausência de envios/cobranças. Somente depois ficam liberados os testes integrados.

**Reversão:** suspender o Preview antes de retirar configurações específicas. Não remover overrides com um deployment ativo, pois isso pode fazê-lo herdar destinos gerais desconhecidos. O stack de produção permanece intacto.

A criação depende do sim da Karina, conforme sua instrução anterior de apresentar a proposta de banco de teste antes de criá-lo. A configuração de valores depende de Karina/Lauro. Preparação e testes isolados continuam sob responsabilidade do Codex.

## Estado da missão

Nenhum código funcional, banco, Stripe, webhook, flag de produção ou dado familiar foi alterado nesta investigação. Nenhum merge, push ou deploy foi realizado nesta etapa. Não houve leitura de `.env`, consulta a `/api/health`, extração de chaves ou consulta direta ao banco.

Nenhum gate foi encerrado. Esta evidência avança apenas a rastreabilidade Web de G00; não comprova runtime WhatsApp, persistência ou latência dos canais.

| Gate | Estado preservado |
| --- | --- |
| G00 — Ambiente | BLOQUEADO; endpoint público Web identificado; isolamento do Preview e demais provas pendentes |
| G01 — Fontes | Parcial; sem nova validação nesta etapa |
| G02 — Memória | Validação local; fechamento pendente |
| G03 — Conversa | Baseline reprovada; candidata não homologada |
| G04 — Referências | Pendências de pertinência e integração |
| G05 — Combinados | Preparação |
| G06 — Feedback | Preparação; integração de dashboard ainda não aplicada |
| G07 — Qualidade | Regressão integrada pendente |
| G08 — Avaliação da Karina | Próxima candidata pendente |
| G09 — Publicação | Nova inteligência não liberada |
| G10 — Produção | Validação integral pendente |

PEND-092 e PEND-117 foram consultadas, sem alteração de suas fichas ou baixa. Nenhuma PEND foi criada, atualizada ou concluída nesta etapa. Os patches preparados de Feedback, resumidor e CRM permanecem sem aplicação; resultados de agentes não equivalem a integração testada.
