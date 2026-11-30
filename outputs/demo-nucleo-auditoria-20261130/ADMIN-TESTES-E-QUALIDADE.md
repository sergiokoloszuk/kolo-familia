# Admin Testes — bloqueio local e matriz de Qualidade

30/11/2026. Extensão autorizada pelo integrador após a auditoria inicial: corrigir somente a área `apps/web/src/app/admin/teste/`. Código em working tree; nenhum commit, deploy, banco, modelo, WhatsApp, Stripe ou ambiente real operado nesta fatia. Este documento complementa o relatório inicial de leitura, não o transforma retroativamente em prova operacional.

## FATO — destino real antes da correção

O diretório Testes contém três arquivos funcionais: `page.tsx`, `teste-client.tsx` e `actions.ts`. Não havia helper de isolamento. Não foram encontradas chamadas a `appUrlPublica`, endpoint hardcoded de produção, `fetch`, modelo ou sender WhatsApp nesses três arquivos. **O risco de produção era o cliente de banco global**, não um endpoint explícito.

`lib/supabase/server.ts:createServiceRoleClient` usa a URL `NEXT_PUBLIC_SUPABASE_URL` e a chave global service role. Portanto as actions escreviam no projeto configurado, inclusive produção se essa fosse a configuração. A configuração efetiva não foi lida; o aviso da página dizendo produção não é prova do destino atual. Preview com URL de produção também passaria pelo código anterior.

| Opção na tela | Entrada/caminho anterior | Efeito efetivo anterior e confirmação |
|---|---|---|
| Resetar minha conta | `teste-client.tsx:63` → `actions.ts:resetMinhaConta` (baseline75) → `recriarFamiliaStub` (baseline25) | Confirm browser único. Auth Admin ativo → cliente global → localiza família do ator → DELETE family_accounts (baseline34), cascatas do esquema, recria conta, acesso trial interno e preferências desativadas. Não é uma transação única |
| Preencher com dados de exemplo | `teste-client.tsx:88` → `actions.ts:seedExemplo` (baseline120) | Não havia confirmação. Apaga membros, substitui dados de família/perfis e recria duas crianças fictícias; grava telefone +5511999990000 e marca consentimento/Ayla ativa (baseline215). Não envia WA diretamente, mas habilitava estado usado por outros fluxos |
| Resetar outra conta | `teste-client.tsx:119` → `actions.ts:resetContaPorEmail` (baseline96) → `findUserIdByEmail` (baseline61) → mesmo reset | Confirm browser único. Qualquer e-mail válido; enumera auth.users com service role (até50páginas×200) e apaga a família encontrada. “Conta de teste” era comentário, sem allowlist |
| Home de boas-vindas | `page.tsx` → `/painel?preview=boasvindas` | Navegação relativa ao host atual; parâmetro troca a visão da Home, não o banco |
| Boas-vindas com tour | `/painel?preview=boasvindas&tour=1` | Mesma navegação com tour forçado. Tour usa localStorage do navegador |
| Só tour do menu | `/painel?tour=1` | Tour no host atual. Não dispara as actions de reset/seed |

Os três links foram preservados. `painel/page.tsx:168` reconhece preview visual; `tour-guiado.tsx` controla os coach marks e grava apenas seus marcadores locais nesse componente. Isso não autoriza afirmar que qualquer botão posterior em toda a Home é sem efeito: o usuário passa a navegar pelo app normal. Nenhum desses links foi aberto nesta missão.

## FATO — causa raiz e proteção atual local

O servidor só verificava `requireAdmin()`, que aceita acesso ativo sem restringir cargo. Não verificava Preview, projetoQA nem alvo. Confirmação no cliente pode ser omitida por chamada direta da Server Action.

Patch mínimo aplicado:

- `actions.ts:20` — `conferirAmbienteQA` exige `VERCEL_ENV === preview` e URL exata do projeto `bufljbmabfknzynvgoti`, aceitando apenas a barra final opcional. Produção, ambiente ausente/development, outro banco, usuário embutido na URL ou caminho adicional são negados **antes de requireAdmin**, que também criaria cliente de autenticação.
- `actions.ts:27` — `conferirContaQA` limita ator/alvo aos três e-mails: qa-admin-dashboard, qa-owner-a-dashboard e qa-owner-b-dashboard, todos `@example.invalid`.
- `actions.ts:33` — `conferirEscritaQA` exige ator QA autenticado com cargo exato `admin_geral`, antes do cliente service role. Suporte/Conteúdo são negados localmente para estas escritas. Não altera o helper global de Admin.
- `actions.ts:118/139/165` — as três actions repetem a autorização no servidor. No reset por e-mail, o alvo também é normalizado/conferido antes de enumerar usuários. Chamar a action diretamente não depende de botão disabled nem de confirm browser.
- `actions.ts:184` — seed primeiro faz upsert de Ayla desativada e consentimento nulo, confere os dados devolvidos e só depois pode apagar membros/substituir exemplo. Falha da suspensão não apaga; falha posterior deixa a Ayla suspensa. Telefone do exemplo fica nulo (`:202`), sem número fictício aparentemente enviável.
- `actions.ts:49` — `permissaoTestesQA` oferece à página o mesmo portão. `page.tsx:9` só cria cliente/consulta família após esse resultado. Aviso é dinâmico; não declara que está escrevendo produção.
- `teste-client.tsx:13` — permissão default false. Os três botões e o e-mail ficam desabilitados fora do escopo; `run` também retorna sem executar. O preenchimento passou a pedir confirmação local de substituição. Produção permanece bloqueada por decisão do servidor; dupla confirmação não seria equivalente a isolamento.

## FATO — testes antes/depois, sem cliente real

Snapshots dos três arquivos antes do patch estão nesta pasta (`teste-*.ANTES.*`). Testes substituem auth, service role e cache; Supabase é `BancoMemoria`. `fetch` lança caso seja usado. Env é exclusivamente `vi.stubEnv`, restaurado no fim de cada teste; nenhum valor real foi lido de arquivo ou alterado no ambiente externo.

| Rodada | Casos | Resultado | Limite |
|---|---:|---|---|
| Baseline antes de código | 40 | 6passaram,34falharam | Bloqueios ausentes reproduzidos por action real com dependências falsas |
| Mesmo corpus após patch | 40 | 40passaram | Sem banco/PostgreSQL/RLS/provider real |
| Final: corpus+falhas parciais+allowlist3+render página/componente | 50 | 50passaram | Demonstra guards, chamadas diretas e estados disabled renderizados; não é teste de browser publicado |

Artefatos: `TESTES-ADMIN-ANTES.json`, `TESTES-ADMIN-DEPOIS.json`, `TESTES-ADMIN-FINAL.json`.

Negativos cobertos: Production, ambiente ausente/development, Preview com outro projeto/semURL/credenciais/caminho, Suporte, Conteúdo, ator fora da lista, alvo fora da lista, autenticação falhando, escrita retornando erro. Nos bloqueios de ambiente não se chama nem auth; nos bloqueios de ator/cargo/alvo não se cria service role, não enumera usuários, não escreve nem usa rede. Positivos QA AdminGeral garantem que a opção legítima segue funcionando. Render autorizado não escreve. Seed sem consentimento/WA e falha parcial também cobertos.

Lint focal dos cinco arquivos passou (exit0). `git diff --check` focal sem erro. Typecheck/build integrados ficam com o integrador para evitar concorrência; não foram declarados verdes nesta fatia. O primeiro comando Vitest teve erro de caminho da config (apps/web duplicado), corrigido antes da baseline; não foi contado como resultado de teste.

## FATO — PEND-244: cargo e rótulo

`require-admin.ts:9` consulta role/ativo, mas `:22` só exige linha ativa. `ehAdmin` também olha apenas ativo. `0001_init.sql:85` define `is_admin()` apenas por usuário/ativo. `admin/admins/page.tsx:17–19` traduz role para Geral/Conteúdo/Suporte e `:52` descreve permissões que o helper global não impõe. Actions de gestão de admins usam esse helper e service role; esta fatia não as alterou.

No header/layout/nav inspecionado não foi encontrado texto dinâmico “Admin Geral” que comprovasse a permissão atual. “Admin” é identificação da área; “Cargo:Suporte” é tradução do valor armazenado. Se a interface mostra os dois em algum deployment, eles não demonstram RBAC por si sós. Sem ler aquele deployment/banco, não se conclui qual conta/cargo está ativa.

A guarda nova nega Suporte/Conteúdo **somente nas ferramentas Testes**. PEND-244 continua aberta: exige matriz global de leitura/escrita por cargo, policies e negativas reais de QA, SHA/deploy e prova operacional. Trocar rótulo ou bloquear três actions não fecha a pendência.

## FATO — referências de Qualidade aprovadas

HTML lido: `C:/Users/karin/Downloads/admin-qualidade-das-conversas.html`, SHA256 `77f5238b622aa8dcc0a7c07d63ae8d17c83791181b43f5384254426d7649fea4`.

Briefing lido: `C:/Users/karin/.codex/worktrees/dashboard-demo-20261201/Kolo Família/outputs/admin-qualidade-conversas-20261129/BRIEFING-CLAUDE-PROTOTIPO.md`, SHA256 `1a1d70cedca8bde9150317868d0098ec38bb2d81e8a4d1984a048b39b53c9913`.

O HTML é protótipo com dados inventados (linhas160+) e ações locais, não implementação operacional do Admin nem fonte de resultados reais. Por exemplo, abrir conversa completa só mostra toast de indisponibilidade no protótipo (`:399`); salvar referência usa Set local; comparação usa números fictícios. Não importar os percentuais, datas/versões ou IDs de exemplo como evidência real.

## MATRIZ — expectativas Admin complementadas

| Área | Expectativa visual/funcional da referência | Dados/prova necessários e limite do código atual |
|---|---|---|
| Canais | Demo, PlanoWeb e WhatsApp; no briefing, distinguir conversa livre/plano | Canal+conversa+turno exatos; Demo não deve ser identificada só como web nem por proximidade temporal |
| Filtros |7/30/90dias, versão, canal, ambiente; separar teste/uso real | Datas, versão efetivamente enviada e ambiente, cobertura e mesmos casos nas comparações |
| Pilares comuns | Voz, Core, Escopo, Skills, Crenças, Brincadeiras, Material, Perfil da mãe, Jeito de conversar, Segurança | Cada critério precisa expectativa, aplicabilidade e evidência. Perfil de interação é estado contextual, não rótulo permanente da pessoa |
| Demo | Duração20min, avaliação e convite comercial; briefing detalha OTP/jornada/desistência/celular | Solicitação≠aceite de envio≠entrega, código10min/três tentativas/reenvios separados, limitação uma por número, sessão fictícia noQA, resumo e oferta/clique/checkout/pagamento distintos |
| Plano | Fidelidade ao relato, etapas e combinado | Relato/cadastro/hipótese/lacuna separados; proposto→escolhido→tentado→resultado→conquista; criança correta, gravação+leitura posterior, retomada/Evolução/consentimento |
| WhatsApp | Balões adequados, diário e lembretes | Canal/horário/frequência escolhidos e pausa real; não prometer diário do Plano gravado sem evidência; mensagem gerada≠aceita≠entregue |
| Conhecimento | Disponível→selecionado→enviado→resposta sustentada | Skills/livros/pós/BPs/atividades/idade/contexto; ID recuperado não demonstra aplicação. Rastro atual tem limites já descritos no relatório inicial |
| Energia e recusa | Ritmo por demanda, manter recusas, ajudar quando pedido reabre | Sequência pedido→oferta→resposta→adaptação, com positivos e negativos. Cansaço não é proibição de ajuda desejada nem autorização para respiração obrigatória |
| Áudio | Briefing: só aparece quando o canal aceita de fato | Capacidade real por canal deve estar no contexto/expectativa. Demo UI fonte declara texto e áudio indisponível; não prometer envio de áudio pelo simples estilo de pergunta |
| Melhores/piores momentos | Trecho desidentificado, motivo, abrir conversa; salvar referência da voz | Associação exata a canal/turno/versão, mínimo de PII; referência real demanda persistência/consentimento/permissão próprios, não Set do protótipo |
| Versões | Dois seletores, diferença por pilar, quando conferido, próximo teste e alerta de prova antiga | Comparar mesmos casos ou explicitar cobertura diferente; verde com evidência da versão anterior não prova versão atual |
| Tipo de interação e demanda | Fala muito/pouco, solução/desabafo; lição/sono/espera/crise/adolescência etc. | Classificação por cena com contagem/denominador, não diagnóstico da pessoa; não fabricar esses atributos a partir de silêncio |
| Nota da mãe×checklist | Quadro2×2, destacar mãe insatisfeita com checklistverde | Nota humana, avaliação editorial/automática e resultado na criança independentes; não respondeu/ambígua não vira satisfeita |
| Expectativas registradas | Expectativa, canal, pilar, versão/data e cumprimento | Catálogo versionado de regras aprovadas, sem publicar Core ao mudar visualização; distinguir vigente/proposta/revogação |
| Estados e percentuais | Verde comprovado, parcial, falha, sem rastro, pendente/erro, sem ocasião | Cumpriram/avaliáveis, cobertura sobre elegíveis, turno≠conversa; sem evidência≠zero, N/A com justificativa, amostra pequena visível |
| Diagnóstico | Primeira etapa quebrada, causa comprovada, hipótese e próxima verificação | Entrada→identidade→contexto→recuperação→projeção→geração→validação→entrega→persistência/retomada; agrupar sintomas seguintes; OTP falhou antes de conversar não mede voz |
| Custo e segurança | Avaliação posterior, custo separado, segurança com prioridade mesmo em um caso | Regra objetiva≠juiz IA≠revisão humana; uma falha eliminatória não se compensa com nota estética; sem adicionar espera à resposta familiar |

Conflitos a conciliar pelo owner, sem tratar o protótipo como aprovação clínica/editorial nova: HTML usa fórmula “em vez de dizer” como expectativa geral, enquanto Contrato v04 aprovado limita esse contraste ao relato real pertinente; mostra “192 e o que fazer”, que não autoriza instruções de primeiros socorros; mostra WA→diário como esperado, mas isso precisa prova do vínculo ao Plano; números máximos de balões e versões são exemplos do protótipo, não configuração operacional já homologada. O briefing posterior oferece os limites corretos para não converter design aprovado em promessa de capacidade.

## PROPOSTA — encaminhamento para Qualidade

Reutilizar o HTML como referência de design e o briefing como lista de casos/estados, alimentando a interface apenas com fonte verificável. Não há autorização nesta fatia para implementar o painel ou avaliador. Primeiro conectar os rastros que já existem e preservar o estado sem evidência onde faltar correlação. Não usar Preview vazio para concluir sobre produção. Respiro continua rascunho não aprovado e fora da ativação.

## Fechamento

Problema/causa/baseline/solução/evidências acima. Reutilizados authAdmin, cliente existente, tabelas e harness; nenhum novo pacote, schema, logger ou RAG. Removidos ativação/consentimento/telefone do seed e permissão implícita de Production. Alterados somente três arquivos funcionais Testes e dois testes desse diretório.

Riscos restantes: resets/seed são operações multietapa sem transação e podem deixar estadoQA parcial; a suspensão antecipada protege contra ativação indevida pelo seed. PostgreSQL/RLS, concorrência real, deploy e browser publicado não foram testados. Os negativos provam contrato local com stubs, não configuração remota.

PEND-244 relacionada e não concluída. Nenhuma ficha PEND editada nesta fatia; integrador decide vínculo/ID adicional. Rollback: reverter somente hunks de Testes, preservando outras frentes; os snapshots documentam a baseline, mas reabrir a escrita em produção não é rollback operacional recomendado. Sem commit/branch/deploy novos por este subagente. **Veredito: PASSOU COM RESSALVAS**, somente para correção local e seus50testes; produção ainda sem esta proteção comprovada até publicação e smoke autorizado.
