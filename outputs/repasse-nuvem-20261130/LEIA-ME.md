# Repasse da missão Ayla / Kolo Família — 30/11/2026

## Ordem de leitura

1. `AGENTS.md`, `docs/AI-ENGINEERING-PROTOCOL.md` e `apps/web/AGENTS.md`.
2. `docs/PENDENCIAS.md`: fonte oficial por branch; não substituir pela cópia de outra frente.
3. Este arquivo, `BRANCHES-ENVIADAS.json` e `EXCLUSOES.json` nesta pasta.
4. Relatórios de cada frente em `outputs/`; preservar data, SHA e distinção entre teste local, Preview e produção.

## Autorização vigente

Preparar continuidade na nuvem, commit e push das branches de trabalho. Preview automático no push é permitido. Não alterar `vercel.json` nem build para bloquear Preview. Proibidos push/merge na `main`, deploy de produção, promote, alias de domínio, alteração de Stripe/webhooks, dados familiares e uso de banco real para testes. Somente fixtures fictícias no banco exclusivo `bufljbmabfknzynvgoti`.

A Vercel foi consultada somente pela interface de Environments: Production rastreia `main`; Preview rastreia as demais branches não atribuídas, sem domínio próprio. Configuração não foi alterada. Preview não significa banco isolado: só a configuração da branch dashboard foi comprovada com o banco exclusivo. Não testar outras branches com dados ou modelos antes de conferir seu destino sem ler ou copiar valores de variáveis.

## Decisão final do Plano (Karina, 30/11)

A referência final é **Plano da Manu V5.1**, aprovado em26/11, `prototipo-v51.html`. Não há nova escolha de layout. SHA256 original: `a7899a119ea91c2bdf1fe2ab0f07c3877aa759ee76f692a9ca0b85ec942c7a2d`.

Original preservado: `outputs/plano-v51-fidelidade-20261130/prototipo-v51-ORIGINAL.html`.

Exigir fidelidade visual e de fluxo: Ayla abre a conversa; Entender tem perguntas adaptativas uma por vez, indicador PERGUNTA X DE N, respostas da mãe e ficha progressiva. Não criar a ficha completa diretamente do relato nem responder com frase genérica. Demais etapas seguem o protótipo. Se algo for inviável, registrar ponto e motivo; não redesenhar unilateralmente.

Obrigatórios antes de liberação:

- Core,13skills, crenças, brincadeiras e Respiro da Mãe vindos do mecanismo existente/banco (Documentos da Ayla), com prova do texto efetivamente entregue ao modelo de cada fonte. Não duplicar conhecimento no Core. Não inventar fonte, ID, versão ou conteúdo ausente. Conteúdo disponível, recuperado, injetado e usado são provas distintas.
- Preservar o material recebido, suas restrições e a retenção das unidades de segurança ainda não revisadas. O texto exato e a versão final de Respiro da Mãe precisam ser localizados; a existência de um rascunho não prova integração ou aprovação do conteúdo.
- Registrar respostas de Entender/conversa separando afirmação da mãe sobre si, observação da criança, interpretação da mãe e hipótese da Ayla. Preservar criança, origem, data, precisão e histórico de correções/exclusões. Data de nascimento confirmada prevalece sobre idade aproximada; incerteza não vira incompatibilidade automática.
- Evolução e memória devem ler `planos.secoes` V5.1, com combinado e tentativas recentes como contexto, não pauta obrigatória. Não usar relato antigo como fato de hoje. Não apagar `diarios`/`check_ins_diarios`; não gravar resultado V5.1 em `planos.resultado`.
- Cinco estados: proposto→escolhido→tentado→resultado observado→conquista confirmada. Resultado positivo não confirma conquista sem relato do que melhorou e confirmação da família. Lembretes desligados até autorização específica.
- Conferir origem dos custos, orçamento/alerta80%, Jornada, `/admin/crm`, cargo/autorização, bloqueio de Testes em produção e versão/origem do Core.

**Estado confirmado:** implementação atual diverge do protótipo. `Enviar relato` apenas altera estado local; a criação gera ficha/conteúdo completo em outro passo. Auditoria tela a tela está em `outputs/plano-v51-fidelidade-20261130/AUDITORIA-TELAS.md`. Não foi criado o comparador navegável do Plano nem feitas novas capturas. Não confundir esses anexos com uma correção funcional entregue.

## Estado das frentes

### Admin

Base local entregue: `23a9fe347347a259db39f05ae008a3973f47993d`, branch `codex/admin-trafego-previa-20261130`. Preview imutável avaliado: `https://kolo-familia-qubyqj94j-kolo-familia.vercel.app`. Relatórios em `outputs/admin-fechamento-20261130/`.

Base:73testes,build,typecheck,lint passaram. Reteste humano identificou origem histórica sem confirmação, Jornada divergente, link `/admin/crm` ausente, documentos vazios no Preview e ausência de Qualidade/demo. Isso não prova ausência dos documentos em produção.

Correções posteriores preservadas como WIP: menu agrupado, CRM restrito ao Admin, tráfego agregado, coerência da Jornada, metadados de origem em novas chamadas. Histórico sem proveniência não foi reclassificado por estimativa.

Reteste posterior à base:43testes,42passaram e1falhou. Falha estrutural em`lib/auth/guarda-paginas.test.ts`: espera `const d` imediatamente após `requireAdmin`, mas foi interposto o filtroQA. Não há build/typecheck/lint integrados desse WIP. A restauração de Atribuição foi interrompida; os dois arquivos de caminho duplicado`apps/web/apps/web/...` ficaram fora do pacote e precisam ser conciliados nos destinos corretos. Não presumir que o novo menu inteiro já funciona.

Área Testes: patch local com guarda de Preview+bancoQA+contasautorizadas+AdminGeral; actions diretas protegidas.50/50testes e lint focal passaram. Não executados resets ou seeds reais. Produção continua sem esta proteção nova, vinculada à PEND-244. Risco residual: resets QA não são uma transação única.

Foi criado **apenas no bancoQA** orçamento fictício OpenAI deUS$1 no mês corrente e observado alerta80% na tela. Esse indicador não limita gastos nem altera cobrança. Não transportamos login, magic link, Share ou valores de chaves.

### Voz, segurança, conhecimento e demo

Voz: worktree `ayla-voz-unificada-20261127`, base `d87e969a818a0b974f5783329eb7b22d17ea371f`, branches de referência `codex/ayla-b03-coerencia-20261127` e `codex/ayla-b-voz-contrato-20261127`. Não homologada.

Outras fontes: `codex/dashboard-demo-20261201`, `codex/landing-previa-otp-20261127`, `codex/ayla-e1-seguranca-local-20261126` e candidata manual preservada em branch de repasse. Não copiar arquivos dessas frentes sobre a outra por nome: conciliar comportamento e testes.

O Preview testado tinha7skills provisórias e nenhuma BP ativa; a rota nova da demo não estava em23a9. Não declarar13skills completas, Respiro, crenças ou brincadeiras usados sem rastro. `outputs/demo-nucleo-auditoria-20261130/AUDITORIA.md` mostra diferenças de núcleo: Plano usa composição de código; demo antiga usa documentos/Core do banco. Necessário unificar com os contratos existentes, sem novo RAG, recuperador ou arquivo paralelo de voz.

Regras: emergência atual com risco à vida interrompe o fluxo, encaminha192/188 conforme o caso e para; semRCP/primeiros socorros. Padrão de rotina não é emergência; dúvida real pede pergunta curta. Cansaço é ritmo, recusa explícita é recusa. Com abertura, perguntar o que a mãe quer e oferecer uma proposta pequena; não obrigar tarefa. Causa como hipótese, sem consolo automático, culpa, emoção inventada ou promessa.

### Lúdico

Branch `codex/ludico5-rotina-20261130`: referência `ludico5.html` original e comparação visual em `outputs/revisao-ludico5-20261130/`. Protótipo originalSHA256 `ee0338a5feac8cee15832f6fa65a36355f7b08dd64ed1c3275877c709ad658e6`.

Comparação62telas/estados é **visual e simulada**, não15atividades implementadas. Primeiro bloco funcional pedido: Rotina Visual, Primeiro e depois, Kit de espera. DepoisTimer8cenas,Respirar5cenas e demais. Exigir isolamento entre crianças, percurso inteiro, persistência/reabertura e telemetria real. Fotos privadas, exclusão real e sem treinamento; Cartões não substituem fono/CAA indicada; Como ela está registra quem respondeu sem diagnosticar sentimento.

### Produção e gates

Última base de produção conhecida nesta sessão: `5a9bc579ef273a6e8e70d9863023e05ee688c7da`. O repasse não autoriza atualização. Nenhum dos11gatesG00–G10 foi encerrado por esta tarefa. G03: baseline reprovada; candidata pendente. G08 exige avaliação de conversas completas. Teste técnico não homologa voz.

## Build e testes na nuvem

Node>=20.9; usar lockfile e`npm ci` na raiz. Next16.2.5; desenvolvimento/build comWebpack. Comandos:

```sh
npm ci
node scripts/pendencias-index.mjs --check
cd apps/web
npx next typegen
npm run typecheck
npm test
npm run lint
npm run build
```

Não executar scripts que leem produção, enviamWhatsApp/e-mail, resetam contas ou importam dados automaticamente. Resultados antigos de testes não se transferem para um novoWIP; executar testes da fatia alterada e regressão relevante. Alguns testes globais já tinham falhas/proveniência pendente registradas; relatar a saída real.

Para build/testes unitários, usar placeholders não funcionais, como faz`.github/workflows/ci.yml`; nenhuma chave real é necessária. Nomes usados: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_APP_URL`, `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ID_MENSAL`, `STRIPE_PRICE_ID_ANUAL`, `ZAPI_TOKEN`, `ZAPI_INSTANCE_ID`, `CRON_SECRET`. Citar nomes não autoriza configurar Stripe ou envio.

Para integração controlada: credenciais **só do bancoQA**, uma chave do provedor autorizado (`OPENAI_API_KEY` e/ou `ANTHROPIC_API_KEY`), `VERCEL_ENV`, `VERCEL_GIT_COMMIT_REF`; parâmetros existentes de modelo/roteamento: `IA_PROVIDER`, `OPENAI_MODEL_PRINCIPAL`, `ANTHROPIC_MODEL_PRINCIPAL`, `ANTHROPIC_MODEL_LEVE`, `OPENAI_TEST_FAMILY_IDS`. Demo: `DEMO_AYLA_HABILITADA`, `DEMO_ORIGENS_PERMITIDAS` quando exigidos pelo código da branch. Não copiar IDs de famílias reais.

Acessos: GitHub ao repositório privado, Vercel ao projeto`kolo-familia-web` paraPreview, Supabase ao projetoQA e provedorIA com orçamento autorizado. Acesso de produção/EasyPanel, Stripe e envioWhatsApp real **não são necessários nem autorizados** para estes testes. Segredos devem ser cadastrados pela Karina/Lauro no mecanismo de secrets da nuvem; não estão noGit nem neste relatório.

## Limites do repasse

Backups integrais protegidos, os17arquivos anteriormente excluídos, ambientes, sessões/cookies/magiclinks, logs privados, capturas e documentos cuja revisão de privacidade/licença não terminou permanecem locais. A lista exata por caminho e motivo fica em`EXCLUSOES.json`, sem reproduzir valores. Nenhum arquivo local excluído deve ser buscado por outro agente como se sua exclusão fosse autorização de exportação.

CommitWIP preserva trabalho, não prova build, integridade de banco, aprovação editorial ou autorização de merge. As branches antigas podem divergir e conflitar; não fazer merge em lote.
