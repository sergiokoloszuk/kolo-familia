# Plano V5.1 — auditoria de fidelidade ao original aprovado

Data: 30/11/2026. Modo: **AUDITAR / PROPOR**, sem implementação. Risco da funcionalidade: **CRÍTICA** — envolve criança, IA, artefato persistente e mais de um membro. Veredito de fidelidade do código: **FALHOU**. Validação visual renderizada e produção: **NÃO VALIDADAS** nesta auditoria.

## 1. Referência, escopo e limites da prova

- Checkout conferido por leitura: `23a9fe347347a259db39f05ae008a3973f47993d`.
- Original integral lido: `C:/Users/karin/Downloads/prototipo-v51.html`, 109.026 bytes, 793 linhas lógicas. SHA-256: `a7899a119ea91c2bdf1fe2ab0f07c3877aa759ee76f692a9ca0b85ec942c7a2d`.
- Segundo anexo recebido durante a auditoria: `C:/Users/karin/Downloads/plano-da-manu-v5.html`, 104.512 bytes. SHA-256: `3e2af978765b109870ea3c1008ff5bb9b382dcdec6de9c04033ae3e24c5da2db`. Cópia preservada: `plano-da-manu-v5-ORIGINAL.html`. Comparação entre as versões em §11; seu recebimento não foi interpretado como autorização para substituir o visual V5.1.
- Cópia binária preservada ao lado deste laudo: `prototipo-v51-ORIGINAL.html`, hash conferido igual ao original. É referência; não é componente ou rota publicada.
- Fontes examinadas: componente e CSS de `apps/web/src/components/plano-v51/`; arquivos funcionais de `apps/web/src/lib/plano-v51/`; adaptador, página e Server Actions de `apps/web/src/app/(app)/planos/desenvolvimento/`; testes existentes apenas por leitura. O manifesto registra os hashes.
- Protocolos lidos: `AGENTS.md`, `apps/web/AGENTS.md`, `docs/AI-ENGINEERING-PROTOCOL.md`, `docs/FEATURE-DELIVERY-PROTOCOL.md`. Pendências relacionadas consultadas: PEND-004, PEND-027, PEND-029, PEND-036, PEND-037, PEND-099, PEND-108.
- A exigência atual da Karina prevalece quando refina o HTML: após o relato, acolhimento e orientação em aproximadamente quatro frases e **uma pergunta simples**; depois, perguntas que mudam o caminho **em bloco**, com **duas ou três sugestões, texto livre e áudio apenas com capacidade real**; ficha progressiva distinguindo relato, observação e hipótese, com fonte.
- Não houve execução de modelos, chamadas ao banco, alteração de env, publicação, alteração de Git, teste com família, envio de WhatsApp/e-mail ou mudança de código funcional. Apenas leituras de Git; alterações locais preexistentes foram preservadas. AdminPreview congelado em `23a9fe3` não foi alterado.
- **Deriva concorrente observada no fechamento:** outro trabalho alterou `gerador.ts:93`, acrescentando `canal: "web"` e `experiencia: "plano_v51"` aos metadados de uso. A leitura inicial deste laudo era a versão HEAD; o manifesto registra o hash do arquivo no fechamento. A diferença foi inspecionada, não revertida, e não muda os achados de telas/fluxo. Este agente não fez essa edição.
- Método: comparação estática completa de HTML/CSS/JavaScript e caminho real TypeScript/React. As divergências de estrutura, CSS, controles e transições abaixo são demonstráveis pelo código. Não são uma medição de diferença de pixels. Não houve browser/screenshot, execução de app ou smoke autenticado. Sem essa prova não se declara identidade visual integral nem produção aprovada.

Abreviações nas referências: **O** = HTML original preservado; **C** = `apps/web/src/components/plano-v51/plano-v51.tsx`; **CSS** = `apps/web/src/components/plano-v51/plano-v51.css`; **D** = `apps/web/src/lib/plano-v51/dominio.ts`; **K** = `contrato.ts`; **G** = `gerador.ts`; **S** = `servico.ts`; **V** = `conversa.ts`; **T** = `transporte-conversa.ts`; **R** = `repositorio.ts`; **A** = `apps/web/src/app/(app)/planos/desenvolvimento/actions.ts`; **PC** = `plano-conectado.tsx` na mesma pasta. Números referem-se às linhas deste checkout; CSS atual concentra muitas regras na linha 5.

## 2. Resultado principal e causa raiz

O aplicativo mantém a paleta, os cinco nomes de fases e várias telas de conteúdo, mas não reproduz a experiência de construção conjunta do protótipo. O ponto de entrada é um formulário que abre uma geração completa; o original começa como conversa, identifica focos e entrega valor antes de convidar para o plano.

**Baseline atual, sem inferir execução do modelo:**

1. `C:369`: “Enviar relato” executa apenas `atualizarRascunho({ enviado: true })`. O relato fica desabilitado. Não há envio ao servidor, acolhimento ou entendimento.
2. Na mesma linha, surgem pedido de título, convite e “Criar o plano”. É necessário escrever o título manualmente.
3. `C:242–269` chama `servicos.iniciar`; `S:14–28` gera o JSON completo com perguntas, olhares, objetivo, estratégias, frases e observação. `R:22–31` persiste o plano e lê de volta. A primeira tela aberta já é a ficha do plano gerado.
4. `C:326–329` mostra a primeira pergunta ainda pendente; ao responder, ela desaparece e surge a seguinte. Não se vê o bloco respondido nem há revisão direta naquela tela.
5. `A:24–36` gera novamente o conteúdo ao passar das etapas iniciais para `passo=3`, incorporando respostas e bateria. Essa regeneração é real no caminho do código; não significa que todos os dados tenham sido usados corretamente em uma saída real.
6. A conversa lateral tem três textos introdutórios possíveis (`C:314`), mais chat real quando conectado. `V:99–153` persiste falas; não escreve as seções da ficha. Portanto a resposta lateral não é, por si, edição do plano.

**Causa raiz:** a tradução do protótipo preservou a lista de etapas, mas substituiu a máquina de interação e os dados intermediários por um estado de plano já gerado. `Rascunho` tem somente relato, assunto e dois booleanos (`C:54–60`); não contém acolhimento, resposta simples, focos, fontes ou ficha progressiva. `ConteudoPlano` e `AcaoPlano` (`D:25–73`) também não representam confirmação de cadastro, avaliação de hipóteses ou decisão de evolução. O CSS não pode restaurar comportamentos ausentes nesses contratos.

As proteções não impedem essa regressão porque defendem integridade de escrita, autorização e transições do domínio existente. Não há contrato de produto impondo valor antes da criação, continuidade conversa→ficha, respostas em bloco e os controles presentes no HTML. Não foi localizado teste de interação do componente que prove “Enviar relato → acolher → perguntar → orientar → convidar”. Os testes de domínio e persistência existentes não são evidência de fidelidade da tela.

## 3. Mapa integral de telas e estados do original

| Tela / função original | Referência original | Caminho atual | Resultado da comparação |
|---|---|---|---|
| Barra, criança, Ayla/Plano | `bar`, O:536–539 | C:366–368; PC:31–53 | Substitui duas abas por “Meus planos”; há navegação externa de históricos. Não há retorno direto à conversa do plano. |
| Entrada antes de enviar | `vHome`, O:565–567; `render`, O:693–700 | C:369 | Título semelhante; sem faixa de cabeçalho separada, mic ou controles equivalentes. |
| Conversa após relato | `conv`, O:568–588 | C:369; `conversar`, C:270–299 | Completamente diferente: envio inicial local, sem resposta nem ficha lateral. Chat só aparece se escolher “só conversar”. |
| Relato insuficiente / complemento | `needInv`, O:515; `conv`, O:574–580 | C:369 | Não há pedido contextual de complemento, pistas clicáveis ou seguir com o já contado. |
| Focos encontrados / escolha até 3 | `ids`, `focusSorted`, O:514–517; `conv`, O:581–585 | Sem representação em D/K/C | Ausente; família digita o nome do assunto. |
| Ideia de hoje / convite / seguir conversando | `conv`, O:586–588; handlers O:732–734 | C:369 | Convite vem antes de qualquer orientação. “Só conversar” abre outro trecho, sem encaminhar automaticamente o relato. |
| Ficha progressiva | `ficha`, O:541–550 | `ficha`, C:309–311 | Categorias básicas existem; progressão e confirmação não. Relato integral e todos os olhares substituem recortes e hipóteses que fizeram sentido. |
| Cuidado em aberto | `careCard`, `careGuide`, O:551–563 | C:371; G:49–53; V:102,122–125; D:135,167 | Risco tem saída determinística no servidor; cartão de triagem e acompanhamento não está ligado ao formulário inicial. |
| Trilha e Ayla de cada etapa | `rail`, `mobileStage`, `aylaSay`, O:594–616 | C:313–320,370–377 | Estrutura básica existe; a maioria das falas específicas e itens auxiliares da trilha foi removida. |
| 0 — O que já sabemos | `stepBody`, O:630–632 | C:325 | Duas colunas relato/cadastro e revisão “Certo/Mudou” viraram ficha completa com hipóteses antes de validar fatos. |
| 1 — Perguntas que mudam caminho | O:633–635 | C:326–329 | Original em páginas com notas por resposta; atual fila de pendentes sem revisão. Exigência atual em bloco não está em nenhum dos dois. |
| 2 — Como você está | O:636–637 | C:330 | Chips multisseleção e bateria desenhada viraram seleção simples textual; opções diferentes. |
| 3 — Olhares da criança | O:638; `oCard`, O:619–628 | C:331–335; `OlharCard`, C:380–384 | Atual abre todo conteúdo e oferece guia opcional; original começa fechado, lê um olhar de cada vez e confirma pertinência. |
| 4 — Olhares do adulto | O:639; `oCard`, O:619–628 | C:331–335; C:380–384 | Mesmas perdas; não há feedback de hipótese ou frase âncora própria. |
| 5 — O que já funciona | O:640 | C:337 | Duas colunas com escolhas sobre criança e adulto viraram um textarea opcional. |
| 6 — Confere comigo | O:641 | C:338 | Sem resumo das forças/exceções, nem botão “Quero corrigir” contextual. |
| 7 — Objetivo | O:642 | C:339 | “De → Para”, concordância e ajuste opcional viraram textarea. |
| 8 — Caminhos | O:643 | C:340–345 | Três cartões paralelos viraram um principal e alternativas fechadas em details; recomendação muda com seleção. |
| 9 — Jeitos de conversar | O:644 | C:346 | Conteúdo e duas colunas preservados em parte; cores/selos e nota sobre comunicação diferentes. |
| 10 — Combinado | O:645–654 | C:347 | Sem chips sugeridos, trocar caminho no local, “Depois” no resumo ou preparação no Lúdico. Data real editável é melhoria a preservar. |
| 11 — Lembretes | O:655–658 | C:348 | Tela inteira substituída por “desligados”. Correto não simular capacidade ausente; requisito completo não está entregue. |
| 12 — Experimentar | `vExp`, O:663–671 | C:349–357 | Cartões e diário existem; sem réplica WhatsApp, período “de 7”, distinção visual da ação atual e controles no mesmo formato. |
| Formulário Como foi | `vForm`, O:673–677 | C:349–353 | Quatro situações viraram duas; sem avisos, apoio, estado interno ou motivo da não tentativa. Campo aprendizado novo. |
| 13 — Evoluir, vazio | `vEvo`, O:678–679 | C:358 | Atual não oferece caminho vazio específico com “Contar como foi”. |
| 13 — Evoluir, com registros | `vEvo`, O:680–684 | C:358; D:57–73 | Sem decisão continuar/adaptar/mudar e sem ação correspondente. Separação de conquista confirmada é melhoria necessária. |
| Plano inexistente | `vNoPlan`, O:686 | C:369 | Sem tela “Ainda não há plano” com explicação da jornada; lista e criação dividem a entrada. |
| Lúdico contextual e volta ao plano | `vLud`, O:688–690; handlers O:759–761 | Sem equivalente neste módulo | Ausente do combinado V5.1. A existência de outro Lúdico no app não prova este handoff. |
| Folhas: ficha, cuidado, pausar/encerrar | handlers O:725–737,764–766 | C:357,374–377 | Ficha/trilha/chat em gaveta; encerrar usa window.confirm; não há folha de cuidado ou pausa da trilha. |
| Demonstração e saltos de tela | `side`, `fillTo`, O:704–714; O:782–786 | `demonstracao.ts`; `interno` C:365 | Referência apenas: não portar simuladores para a família. Admin congelado não integra a proposta desta auditoria. |

## 4. Divergências visuais e de interação transversais

Estas diferenças são de declarações e composição do código; confirmação de tamanho final, contraste efetivo e quebra de linhas requer render.

| ID | Original aprovado | Código atual / consequência | Menor correção proposta |
|---|---|---|---|
| V01 | Fontes Fraunces/Jakarta carregadas em O:7–8; logo Fraunces. | CSS:2–5 usa variáveis herdadas; logo e destaques do Experimentar usam Georgia explicitamente. | Reutilizar fontes já configuradas e remover substituições locais de Georgia quando o original usa Fraunces. Conferir fonte computada antes de alegar igualdade. |
| V02 | Barra sticky de 64px e 60px no mobile, O:24,337. | `.pv-bar` tem mínimo 76px, sem sticky; quebra em múltiplas linhas. | Restaurar alturas e posição dentro do shell real, sem sobrepor a barra global. |
| V03 | Duas abas Ayla/Plano com ativo lilás, O:538–539. | “Meus planos” único, C:368, sem aba ativa. | Religar navegação entre conversa e plano com estado explícito e conversa vinculada. |
| V04 | Avatar de cada criança com cor própria e avatar Ayla amarelo, O:394–396,28,101. | Todos têm fundo amarelo muito claro, CSS:5; sem cor de membro. | Repor linguagem visual com cor decorativa estável, sem inferir identidade do índice. |
| V05 | Faixa creme mais escura do cabeçalho separada da entrada, O:80–84,694. | Eyebrow, título e compositor ficam no mesmo main, C:369. | Restaurar faixa e limites 1180/900px. |
| V06 | Compositor some após envio; conversa + ficha em colunas 1fr/360px, O:96–97,567. | Compositor permanece com textarea bloqueado e convite dentro, C:369. | Trocar composição após confirmação do primeiro turno. |
| V07 | Bolha roxa da família à direita, identificação, resposta branca, indicador de escrita, O:98–112,568–575. | Não há conversa inicial; chat usa parágrafos sem identificação e sem indicador contextual, C:314. | Renderizar mensagens confirmadas e estado de geração real; não imitar timer fictício. |
| V08 | Cartões de foco em duas colunas com checkbox e origem, O:119–126,582–583. | Ausentes. | Adicionar escolhas com fonte e limite real, preservando texto livre. |
| V09 | Card “Uma ideia para hoje” antes do convite, O:586. | Ausente. | Entregar orientação inicial real antes de ofertar criação. |
| V10 | Ficha lateral sticky já na conversa, O:97,567. | Só existe dentro do plano ou gaveta, C:310,369,377. | Usar a mesma projeção de evidências no pré-plano e no plano. |
| V11 | Desktop 240/1fr/330px, O:158; abaixo de 1200 Ayla em gaveta, O:324–335. | 225/1fr/300px; só iguala laterais acima de 1600; abaixo de 1199 mantém 190/1fr/260px, CSS:5–7. | Restaurar breakpoints do original após medir largura útil do shell autenticado. |
| V12 | Rail e Ayla sticky abaixo da barra; alturas descontam cabeçalho, O:159,181. | Ambas top0 e altura100vh; barra não sticky, CSS:5. | Coordenar um offset único para barra real e painéis. |
| V13 | Mobile <=860px; etapas com cinco pontos de progresso; Ayla amarela, O:598,336–354. | <=899px; texto, hamburger e botão Ayla roxo; sem pontos, C:370, CSS:8. | Repor marcos e cores, mantendo acesso à trilha e diálogo acessível. |
| V14 | Painel Ayla no tablet, 380px, desliza da direita; ficha em folha central de 620px, O:326,316. | Todas as gavetas têm 480px, mesmo tratamento, overlay de z-index 100, C:374–377, CSS:5. | Diferenciar ficha e conversa quando houver espaço; manter Escape, foco e fechamento por fundo atuais. |
| V15 | Ações sticky no rodapé com gradiente, O:190. | Footer estático com borda; não há regra sticky desktop, CSS:5,8. | Restaurar área de ações persistente sem cobrir conteúdo/teclado. |
| V16 | Etapas concluídas roxas, futuras esmaecidas, O:164–167. | Existe current, mas não classes visuais done/next; check depende de eventos, C:319. | Separar estado alcançado, etapa atual e conclusão comprovada; não concluir por visita. |
| V17 | Botões com setas SVG e ícones funcionais consistentes, O:474–492. | Botões de texto, seta ↑ e hamburger Unicode; ficha sem ícone, C:312,368,370. | Reutilizar biblioteca de ícones do app com a forma/posição do original. |
| V18 | Selos finais clean com 12px/3px e hipótese amarela; O:358–385 substitui regras anteriores. | Selos de 4px; cadastro/desconhecido iguais; “Escolhido” de Caminhos recebe classe hyp, C:343. | Aplicar o CSS efetivo final do original; verde para escolha/combinado, amarelo para hipótese/sugestão. |
| V19 | Olhares fechados, um aberto por vez, progresso em quatro segmentos, O:619–628. | Conteúdo completo de todos aberto, guia opcional; cada card controla estado local e pode ficar aberto junto, C:380–384. | Accordion compartilhado com leitura guiada e resposta sobre pertinência. |
| V20 | Caminhos em três colunas; combinado em proporção0,7/1,3; ação atual amarela, O:230,248,286–290. | Caminhos empilhados/escondidos, combinado50/50, ação atual branca, C:343–357, CSS:5. | Restaurar as composições quando a largura permitir. |
| V21 | Desktop conserva grades até 860px, exceto painel Ayla. | `.pv-grid2` e `.pv-now3` viram uma coluna abaixo de 1199px, CSS:7. | Alinhar quebra com referência após screenshot no shell. |
| V22 | Frases selecionadas amarelas; evitar com X discreto, O:242–247,379. | Frase selecionada verde, evitar usa pv-box genérico, CSS:5/C:346. | Restaurar seleção e espaçamento sem alterar os eventos existentes. |
| V23 | Avaliação com quatro rótulos de significado, O:670. | Cinco estrelas, C:357; tipos e validação1–5, D:211–214/K:28. | Troca é mudança de produto/contrato: restaurar rótulos com mapeamento explícito ou validar decisão; não converter notas históricas por posição. |
| V24 | Diário com linha temporal e identificação web/WhatsApp, O:297–306,662. | Lista de cards simples e sem linha temporal, C:361. | Restaurar apresentação usando a origem persistida verdadeira. |
| V25 | Encerrar em folha com alternativa pausar e cancelar, O:764–765. | window.confirm com apenas confirmar/cancelar, C:355–357. | Reusar diálogo acessível atual e preservar semântica de fim do combinado. |

## 5. Divergências comportamentais e de contrato

| ID | Constatação e evidência | Impacto / decisão mínima |
|---|---|---|
| B01 | Envio inicial não chama Ayla, C:369; O:568–585 forma entendimento. | Prioridade alta: conectar o envio a um turno real, sem gerar o plano automaticamente. |
| B02 | Nenhum valor prático antes de título+criação, C:369/C:242; O:586 oferece ideia. | Entregar acolhimento+orientação curta e pergunta simples antes do convite. |
| B03 | Não há enquadramento de assunto nem seleção de focos com fonte; título livre obrigatório, C:369/D:44. | Sugerir assunto e2–3 opções contextualizadas, com edição e saída livre; foco só após confirmação. |
| B04 | Relato fica bloqueado após “enviar”, apesar de não ter saído do browser, C:369. | Feedback atual pode sugerir ação inexistente; distinguir rascunho, envio, resposta e gravação. |
| B05 | “Só conversar” começa com chat vazio, não inclui automaticamente relato no turno; C:270–287 e369. | A família precisa repetir a fala. Conservar primeira fala confirmada e continuar a mesma conversa. |
| B06 | Conversa pré-plano e plano têm chaves distintas, C:123/T:15; início não recebe conversaId, S:13–28. | Migração de contexto não acontece pela UI. Religar usando conversa autenticada e identidade estável; backend já aceita vínculo quando IDs concordam, V:33–69. |
| B07 | Sem plano e sem conversaId, leitura retorna vazia, V:45–48; transporte guarda ID só em Map, T:12–18. | Refresh perde o acesso à conversa inicial pela UI, embora falas possam existir no banco. Persistir/reconstituir o localizador de forma autorizada, sem escolher arbitrariamente conversa de outro assunto. |
| B08 | Rascunhos, prioridade e formulários vivem em useState/ref, C:81–105,109–114; não é salvo pré-envio. | Não prometer retomada desses dados. Persistir marcos confirmados nas estruturas existentes; deixar clara a edição ainda não confirmada. |
| B09 | JSON completo é gerado antes das respostas, S:25/G:17–35; depois regenerado na passagem3, A:24–36. | Desperdício e antecipação de hipóteses. Coletar mínimo antes de desenvolver plano; aproveitar o mesmo contexto verificado. Não ocultar o custo da primeira geração. |
| B10 | Perguntas uma a uma e com uma resposta por pergunta, D:25,47/C:327. HTML permite algumas respostas múltiplas, O:417–423. | Pedido atual exige bloco. Renderizar perguntas relevantes juntas, manter respostas visíveis, suportar seleção múltipla apenas quando a pergunta precisar. |
| B11 | Cada resposta confirmada some da fila e não aparece na ficha, C:327/310. | A família não revisa a resposta nem sua fonte; incluir seção “Você respondeu” e edição explícita, mantendo unknown. |
| B12 | Gerador manda “interface apresenta uma pergunta de cada vez”, G:23. Não impõe duas ou três opções; schema aceita de uma a oito, K:6. | Corrigir contrato junto com a tela; prompt isolado não resolve. Texto livre não é opção válida de responder no domínio atual. |
| B13 | Não há áudio em C/D/K/T/S; `hmic` original usa setTimeout e preenche RELATO, O:721. | O botão do HTML era simulação. Áudio real depende de captura, consentimento/permissão, transcrição e confirmação. Enquanto não há porta homologada, continuar por texto; nunca copiar RELATO como fallback. |
| B14 | Ficha atual exibe relato inteiro e todos os olhares logo em saber; O:541–550 mostra recortes, respostas e só hipóteses marcadas pertinentes. | Ficha deve crescer com evidências e hipótese aceita/parcial/rejeitada; aceitação não muda hipótese em fato. |
| B15 | Não há entidade de observação distinta do relato/hipótese, D:25–55. Registro de tentativa contém relato, mas não resolve observações pré-plano. | Acrescentar projeção com natureza e fonte real; nunca tratar fala da Ayla como observação da família. |
| B16 | Frase de origem é validada por substring no relato/cadastro, D:80–85; fonte não tem mensagemId/trecho/data para fala posterior. | Bom portão a preservar e estender: evidência posterior precisa apontar mensagem/registro da mesma família/criança. Substring prova existência, não prova a interpretação causal. |
| B17 | Cadastro está disponível como um bloco perfil, S:8–11/página:11,22; não há Certo/Mudou, O:632. | Não restaurar fatos de Manu/Theo. Confirmar itens reais; mudança local no caso não deve alterar Perfil silenciosamente. |
| B18 | Sentimento é único e opções são diferentes; bateria textual, C:330/D:47; O:636–637 permite múltiplos sentimentos. | Restaurar escolha multivalorada opcional e bateria visual com nome acessível; evitar repetir o que já foi informado. |
| B19 | Olhar não tem avaliação familiar, D:26–30/57–73; O:626 permite três avaliações. | Persistir pertinência separada; rejeição deve afetar desenvolvimento posterior sem apagar histórico. |
| B20 | Blocos de olhar variam1–8, K:7; não há “o que sustenta/ainda não sabemos” estruturado, nem frase âncora. | Recriar hierarquia e espaços apropriados; não forçar quatro blocos vazios para toda situação. Manter fonte visível. |
| B21 | “O que já funciona” tem um campo genérico, C:337; O:640 separa criança/adulto com atalhos. | Oferecer sugestões pertinentes e texto; projetar o que foi dito na conferência e nas estratégias. |
| B22 | “Confere” só orienta voltar pela trilha; não mostra funciona, sentimento ou respostas, C:338/310. | Conferência hoje confirma informação incompleta. Repor seções relevantes e links de correção. |
| B23 | Objetivo sem enquadramento “De/Para” e sem concordância, C:339/O:642. | Repor leitura e edição opcional; objetivo precisa refletir foco confirmado, não um objetivo fictício por cenário. |
| B24 | “Caminho recomendado” passa a ser a escolha da família, pois principal=estrategia??primeiro, C:341–343. | Não reescrever recomendação da Ayla ao escolher outra. Separar recomendação e escolha. |
| B25 | Quantidade de estratégias aceita de uma a oito, K:9, original mostra3; botão Depois continua na estratégia escolhida, C:343. | Exibir2–3 opções compreensíveis; impedir o mesmo caminho em escolhido e depois na apresentação/estado. |
| B26 | Combinado usa inputs vazios em vez de sugestões editáveis; não inclui “Depois”, troca ou Lúdico contextual, C:347/O:645–654. | Restaurar atalhos de preenchimento e resumo sem confirmar nada automaticamente. Data local real atual é preservada. |
| B27 | Lembrete é desligado e browser não pode autorizar envio, K:21–22/C:348. | Divergência funcional conhecida, protegida corretamente. Não transformar controles desenhados em promessa de transporte. Habilitação exige capacidade real, consentimento e prova operacional. |
| B28 | WhatsApp não grava V5.1, C:357/K:26 restringe origem web; O:668–671 simula ida e volta. | Manter comunicação honesta. Implementar continuidade real é outra dependência, não trocar texto por “já está no WhatsApp”. |
| B29 | Quatro estados de tentativa do original viram2, C:349/O:674–677. | Perdeu distinção “como combinamos/do meu jeito” e “não deu/sem oportunidade”; restaurar campos opcionais sem inventar resultado. |
| B30 | Sem coleta de apoio/avisos/estado interno/motivo, C:349–353. | Menos evidência para adaptar; pedir só o que muda a decisão no caso, com opção não sei e sem formulário fixo excessivo. |
| B31 | Atual exige relato+resultado e confirma conquista em outro ato, C:361/D:184–210; original promove ajudou/parcial a conquista, O:662,774. | Diferença **a preservar**: voltar ao original literalmente regrediria os cinco estados e atribuiria conquista sem confirmação específica. |
| B32 | Evoluir não oferece continuar/adaptar/mudar; nenhuma ação correspondente no union, C:358/D:57–73. | Lacuna de produto. Acrescentar decisão explícita versionada preservando registros; não encerrar e sobrescrever caminho confirmado como atalho. |
| B33 | Código diz “Encerre... antes de escolher outro caminho”, D:155, mas condição bloqueia todo p.confirmado, inclusive encerrado. | Encerrar não libera novo caminho. Desenhar novo ciclo/revisão do combinado ou criar plano relacionado com confirmação; manter histórico imutável. |
| B34 | Evolução vazia mostra duas caixas genéricas e voltar, C:358; original explica por que ainda é cedo e permite registrar, O:679. | Restaurar estado vazio útil; visitar Evoluir não é evolução ocorrida. |
| B35 | Entender é marcado concluído ao sair de saber, D:103,138; perguntas/bateria ainda podem faltar. | Check da fase pode comunicar conclusão antes do fim. Fixar semântica da conclusão de fase por eventos necessários, sem usar navegação como evidência. |
| B36 | Trilha permite rever as etapas após confirmação, C:319/D:169; nelas, controles de caminho/combinado continuam visíveis, mas o domínio bloqueia nova escolha e edição por `confirmado`, D:155,161. | A revisão visual deve distinguir leitura de edição; oferecer ação explícita de novo ciclo quando suportada, em vez de deixar o controle resultar em erro genérico. O alcance normal após confirmação é 13, portanto não há evidência de bloqueio de navegação dessas etapas. |
| B37 | Pausar/encerrar da trilha removidos, C:319/O:597; retorno de encerrado não oferece caminhos, C:354. | Repor controles de acordo com o ciclo suportado, sem reabrir encerrado por navegação. |
| B38 | Cuidado existe no domínio, mas ação não é aceita pelo contrato browser, K:12–29, e criar não preenche cuidado, D:86–94. | Banner C:371 não prova fluxo utilizável. A entrada deve passar pelo cuidado determinístico real e gravar seu estado autorizado; não publicar guia clínico do HTML sem revisão. |
| B39 | Risco no relato inicial só é avaliado quando se clica Criar ou envia chat, G:49–53; clicar Enviar não executa servidor, C:369. | A recepção real do relato precisa acontecer antes de título/convite para que orientação imediata não espere geração do plano. |
| B40 | Chat livre não altera ficha/etapas, V:99–153; teste existente fixa isso em conversa.test.ts:172–177. | Separar conversa de ações está correto. Para ficha progressiva, implementar ação/evidência explicitamente validada; não permitir que uma frase “anotei” produza sucesso falso. |
| B41 | Falas de etapa foram reduzidas a três variantes, C:314/O:599–615. | Restaurar orientação específica fundamentada no passo e no estado real, sem inventar entrega, envio ou eficácia. |
| B42 | Revisar campos contexto/combinado é rascunho até próxima ação; abrir “Meus planos” não confirma lote, C:194–237/368. | Exibir perda/pendência de edição e saída segura. Não prometer “salvo” por digitação. Evolução e conversa não devem consumir rascunho como dado confirmado. |

## 6. O que o HTML não autoriza restaurar literalmente

1. **Família fictícia, frases e cenários fixos.** `KIDS`, `RELATO`, `DS`, `SCN`, `PR`, `TALK` (O:394–465) são demonstração sobre tarefa escolar. `subject` reconhece sono/alimentação, mas as sugestões continuam presas aos cenários da lição. Reutilizar estrutura visual e intenção; gerar conteúdo a partir do caso real e fontes verificadas.
2. **Áudio fictício.** O botão espera 1,3s e insere o relato de demonstração. Não captura microfone nem transcreve.
3. **WhatsApp e lembretes fictícios.** O handler confirm (O:758) só muda estado local e anuncia entrega; o painel de protótipo insere entradas artificiais. Não há envio, webhook ou prova de entrega.
4. **Contato visual como pré-condição.** Várias frases fixas do HTML pedem esperar olhar. O gerador atual proíbe condicionar compreensão a contato visual (G:33). Preservar a proteção, revisar a redação clínica sem copiar esse conteúdo.
5. **Conquista automática.** “Ajudou em parte” não equivale a conquista confirmada; manter confirmação específica do atual.
6. **Datas congeladas, uma semana fictícia, um plano por filho e memória só no browser.** Trocar por relógio e registros reais; manter múltiplos planos, identidade e persistência atuais.
7. **Diálogo sem foco/teclado e simulação de resposta lateral.** O original mostra toast ao enviar para Ayla (O:738), não IA real. Manter a conversa real e as proteções de acessibilidade implementadas.

## 7. Menor patch recomendado, sem reescrever o sistema

### Fatia 1 — religar a entrada à conversa e garantir continuidade

**Arquivos:** C; PC; T; S; V; G; A. Alterações propostas, não executadas.

1. Substituir `enviado:true` como ação final por envio real usando a porta `conversarPlanoPersistido` já existente. O primeiro relato deve ser a primeira fala persistida da conversa deste membro. A resposta inicial deve acolher e orientar em aproximadamente quatro frases e terminar em uma pergunta simples, com regras de cuidado preservadas.
2. Usar o resultado confirmado para renderizar conversa+ficha; não gerar `ConteudoPlano` completo neste clique e não criar plano sem aceite. Separar `enviando`, `respondido`, `falha` e `persistido`.
3. Permitir resposta por duas ou três sugestões úteis e texto livre. Seleção de sugestão deve continuar sendo fala/ação autorizada com autoria de família, não resposta inventada do usuário. Áudio só com adaptador real; nenhum áudio simulado.
4. Conservar um `conversaId` autenticado que sobreviva a refresh e passe ao início do plano. Reaproveitar a relação existente `planos.conversa_id` e os metadados de `conversas`. A criação atual gera outro UUID; é preciso encaminhar a identidade confirmada ou explicitar o vínculo com verificações da família, membro e assunto. Não trocar simplesmente a chave do Map nem confiar no ID recebido sem validação.
5. O backend já consegue vincular conversa pré-plano quando plano e conversa usam o ID esperado (`V:28–69`; teste `conversa.test.ts:198–203`). O menor caminho é fazer a UI usar esse caminho existente com contrato explícito de início e retry. Não perder a reserva em andamento durante o vínculo.
6. Primeiro criar o enquadramento e as perguntas mínimas; após aceite e respostas, desenvolver o plano. Se forem necessárias duas chamadas por razões de formato, registrar essa opção e custo; não gerar silenciosamente dois planos completos para simular conversa.

**Critério concreto:** relato inicial aparece no histórico confirmado; primeira resposta chega antes de pedir título; resposta simples continua a mesma conversa; refresh e mudança de criança não perdem nem misturam a conversa; criar o plano preserva o histórico e os fatos recentes.

### Fatia 2 — ficha progressiva e controles do desenho aprovado

**Arquivos:** C/CSS; D/K; G; A; R apenas se necessário para compatibilidade. Reutilizar `planos.secoes` e `conversas`/`mensagens_skill`, sem tabela ou memória paralela.

1. Acrescentar campos **opcionais e versionados** para focos, evidências, avaliação de hipóteses e confirmação de cadastro; documentos V5.1 existentes devem continuar legíveis. A fonte é referência a mensagem/registro/cadastro do mesmo escopo, com trecho exato e data conhecida. Não aceitar classificação/fonte forjada pelo browser.
2. Separar `relato_da_familia`, `observacao_relatada`, `hipotese_ayla` e `cadastro` na projeção. A observação é o que foi descrito como acontecendo, com autoria e fonte, não um diagnóstico verificado pelo sistema. “Faz sentido” mantém a natureza de hipótese.
3. Pode-se ampliar a resposta da **mesma chamada** com um envelope opcional de proposta de ficha e sugestões; validar servidor/âncoras e persistir em metadados/estado antes da UI afirmar gravação. Chat livre continua livre: nenhum texto do modelo ganha poder para registrar conquista, alterar Perfil ou confirmar combinado. Evitar segunda chamada extratora por padrão.
4. Mostrar perguntas relevantes em bloco, com respostas visíveis e editáveis e opção não sei; aproveitar dados já conhecidos. Texto livre precisa de nova ação/validação, pois hoje `responder` só aceita opções enumeradas. Atualizar G:23 junto com o contrato.
5. Restaurar Certo/Mudou, sentimentos opcionais, bateria visual, cards de olhares fechados e avaliação, as duas dimensões do que funciona, conferência completa e De→Para do objetivo. Uma correção no caso não é autorização automática para sobrescrever Perfil.
6. Mostrar duas ou três estratégias simultâneas quando houver largura, com recomendação estável, escolha e Depois distintos. No combinado, repor sugestões de quando/frequência/quem como atalhos editáveis, nunca compromisso preconfirmado. Preservar os campos reais e a validação de confirmação.
7. Restaurar composição, breakpoints, alturas, fontes e estados visuais identificados em V01–V25, usando CSS escopado. O shell autenticado é dependência do cálculo; não alterar Home/Admin por tabela.

**Critério concreto:** a ficha muda somente após dado confirmado e mantém sua origem; hipótese rejeitada fica reconhecível e não reaparece como fato; respostas e correções sobrevivem à reabertura; layout comparável em desktop/tablet/mobile, incluindo vazio, erro e carregando.

### Fatia 3 — completar evolução sem perder os cinco estados

**Arquivos:** D/K; C/CSS; A/R conforme contrato. Depende de decisão explícita de ciclo do combinado.

1. Adicionar decisão “continuar / adaptar / mudar” com data e motivo opcionais, revisão e ID do evento; conservar registros anteriores. Não reutilizar `encerrar` para limpar `confirmado` ou sobrescrever a estratégia antiga.
2. Continuar/adaptar produz revisão de ciclo claramente identificada; mudar escolhe outra estratégia para um novo combinado confirmado. O histórico precisa apontar a qual estratégia/ciclo pertence cada tentativa. Reutilizar `estrategiaId`, `eventos`, `registros` e revisão CAS.
3. Repor o formulário contextual com distinções úteis de tentativa e não oportunidade, sem exigir perguntas fixas em todo tema. Preservar relato+resultado e a conquista confirmada em ato separado.
4. Integração Lúdico exige handoff real com `familyId` derivado da sessão, `membroId`, plano/ciclo, estratégia e retorno ao passo. Não copiar as três cenas fixas do HTML. Se o sistema atual não entrega o vínculo, registrar a dependência e não mostrar “história salva” fictícia.
5. Lembretes, WhatsApp e áudio são capacidades independentes. As telas podem manter o desenho com indisponibilidade honesta, mas a funcionalidade completa continua parcial até habilitação autorizada e smoke real. Não ativar nada nesta missão de auditoria.

## 8. Dependências e proteções que o patch precisa preservar

| Área | Existente a reutilizar / limite |
|---|---|
| Autorização | Página e cada Server Action conferem sessão; `A:12–17` aplica `requireActiveWrite`; família vem do servidor. Não aceitar familyId do browser como autoridade. |
| Irmãos | `membroDoPlano` confere ativo e família; R valida envelope/linha; V valida membro, conversa, plano e autoria. Nunca usar o primeiro filho como fallback silencioso. |
| Persistência | R:22–31 insere e lê de volta; R:33–56 confere revisão, grava CAS e relê. O aviso “salvo” deve continuar depender dessa confirmação. |
| Concorrência | V:110–121 reserva turno antes do modelo; T conserva UUID de retry; vínculo da conversa respeita turno em andamento. Não reduzir para trava em memória no servidor. |
| Autoria | V salva família como user e Ayla como assistant, com natureza, origem e membro; não aceitar histórico do browser. Usar essas fontes para ficha, sem promover orientação a relato. |
| Cinco estados | `proposto → escolhido → tentado → resultado_observado → conquista_confirmada` em D:21,90,154–210. Abrir tela não avança evidência; feedback não é eficácia. |
| Retomada | Plano confirmado e conversa do plano já possuem leitura por IDs escopados. Corrigir lacuna pré-plano sem regredir esse caminho. |
| Cuidado | Roteamento determinístico antecede modelo em G e V; risco pode ser exibido mesmo com falha de persistência, com aviso honesto. Não portar texto clínico do protótipo como política. |
| Fontes e segurança | D exige âncora exata; G aplica fronteiras e anticópia. Preservar contexto personalizado sem narrar episódio antigo como hoje. |
| Observabilidade | G registra feature, IDs e custo de saída aceita/rejeitada; V registra falha de liberação sem relato. Acrescentar eventos de oferta/aceite/ficha/ciclo sem dados sensíveis. Custo desconhecido não vira zero. |
| Legado / preview | K usa marcador versionado, não converte plano antigo. `acesso.ts:4–9` contém cerca de preview com branch/banco próprios; não mudar para facilitar teste. AdminPreview congelado fora do patch. |
| Memória | Não criar “memória V5.1” em outra tabela. Evidências do caso e eventos de domínio não autorizam promoção global ao Perfil ou aprendizado transversal. |

### Ordem para não voltar a falhar por aparência

Entrada real e vínculo → evidência/ficha e perguntas → controles/visual → ciclo de evolução → capacidades independentes. CSS isolado melhoraria a semelhança sem corrigir B01/B06/B14/B32. Novo prompt isolado não cria ações ou persistência ausentes. Copiar todo o JavaScript do original descartaria o que o sistema atual faz certo.

## 9. Provas necessárias antes de chamar de pronta

Não executadas nesta auditoria. Esta é a matriz de aceite para implementação futura, usando dados sintéticos e modelos substituídos em testes automatizados; qualquer teste de IA paga ou família requer a autorização e o ambiente corretos.

- Caso novo: relato curto e longo → resposta inicial útil de cerca de quatro frases → uma pergunta simples → duas ou três sugestões / texto → perguntas relevantes em bloco → ficha progressiva → convite com aceite. Não exigir “plano” como palavra mágica para descobrir a oferta.
- Contexto conhecido: não perguntar dado existente; correção recente/rejeição prevalece; não inferir intenção, competência ou diagnóstico de interesse/ocorrência.
- Identidade: duas crianças, duas famílias, dois planos do mesmo filho, membro trocado durante requisição e deep link com cookie de outro membro; rejeitar acesso cruzado e resposta atrasada na tela errada.
- Continuidade: recarregar antes do plano, após resposta, depois do aceite, depois da geração e após gravação; a conversa e o plano continuam vinculados sem duplicata.
- Falha: envio inicial falha, modelo falha, resposta salva sem ACK, escrita descartada, vínculo parcial, CAS conflitante e reserva em andamento. Sem “salvo” falso e sem segunda cobrança por replay confirmado.
- Ficha: fonte exata do relato/cadastro/mensagem; pergunta respondida editável; observação separada da hipótese; hipótese parcial/rejeitada; desconhecido explícito; fala da Ayla não entra como fato da família.
- Domínio: cinco estados separados, tentativa sem resultado, sem oportunidade, feedback negativo, conquista só com melhoria e confirmação; pausar/encerrar/retomar e novo ciclo sem sobrescrever história.
- Visual: screenshots comparáveis do HTML e app com mesma viewport em 1440/1200/1024/860/899/390px, fontes carregadas; conferir todas as 14 etapas, primeira conversa, ficha, cuidado, drawers, formulários, vazios, erros, carregamento e teclado. O HTML usa breakpoints 1200/860; atual 1199/899 — os limites merecem teste dos dois lados.
- Acessibilidade: foco do diálogo, Escape, retorno ao disparador, identificação de fala, aria-pressed, anúncio de envio/erro, alvos de 44px, scroll e teclado sem cobrir CTA.
- Produção: SHA+health atual, smoke autenticado com conta QA autorizada, reabertura e troca de criança, métricas de adoção, `/ajuda` atualizado. Nada de enviar mensagens reais como “teste de leitura”. Limpar dados QA no fim quando houver escrita autorizada.

## 10. Portões de produto e relatório de fechamento

| Portão | Estado nesta auditoria | Evidência / falta |
|---|---|---|
| P1 problema/dono | FAIL na fidelidade | A família deveria receber ajuda antes de organizar um plano; atual pede título antes da primeira orientação. |
| P2 descoberta | BLOQUEADO | Tela oferece convite, mas não há corpus nem prova de descoberta implícita nesta auditoria. |
| P3 conversa mínima | FAIL | B01–B12: envio local, título manual, perguntas em fila e ausência do bloco solicitado. |
| P4 jornada/canais | FAIL | Pré-plano não se liga à criação pela UI; WhatsApp explicitamente não grava o V5.1. |
| P5 identidade | BLOQUEADO para prova | Proteções estáticas presentes; não foi exercitada conta com duas crianças neste trabalho. |
| P6 continuidade | FAIL no pré-plano / BLOQUEADO na produção | Localizador pré-plano em memória; plano persistido tem caminho de leitura mas não smoke atual. |
| P7 falha/adoção | BLOQUEADO | Código tem confirmação, retry e logs; não houve injeção de falhas nem medição operacional de adoção. |
| P8 prova/entrega | BLOQUEADO | Sem render comparativo, testes executados ou smoke atual; não há autorização de implementação/deploy nesta frente. |

| Item do protocolo de engenharia | Fechamento desta missão |
|---|---|
| 1 problema | Perda da experiência aprovada ao converter protótipo em formulário/etapas. |
| 2 baseline | Caminho estático descrito em§2, com SHA e fontes preservadas. |
| 3 causa raiz | Contrato e estados intermediários reduzidos; CSS não governa conversa/ficha/decisão. |
| 4 evidências | Original completo, mapa§3, divergênciasV01–V25 eB01–B42, manifesto de hashes. |
| 5 solução | Três fatias propostas em§7, sem implementação. |
| 6 reutilização | Persistência, conversa, autorização, cinco estados, fontes e componentes acessíveis existentes. |
| 7 removido | Nada; proposta remove envio local como sucesso e geração antecipada redundante. |
| 8 arquivos alterados | Somente este laudo, manifesto e cópia de referência no diretório desta auditoria. |
| 9 testes | **0 testes executados**; suites apenas lidas. Nenhum modelo executado. |
| 10 regressão | Não executada; matriz definida em§9. |
| 11 validação real | Não realizada; não equivale a produção validada. |
| 12 persistência | Auditada estaticamente; menor patch preserva confirmação e read-back. |
| 13 concorrência/idempotência | Auditadas estaticamente; preservar CAS, reserva e UUIDs; provas futuras em§9. |
| 14 observabilidade | Infraestrutura atual identificada; falta prova de métricas e do caminho ampliado. |
| 15 segurança | Nenhum acesso externo ou dado real; proposta mantém isolamento e cerca de preview. |
| 16 rollback | Auditoria sem efeito operacional; futuro patch reversível por código e campos opcionais, sem migração nesta proposta. |
| 17 pendências | Nenhuma PEND criada, atualizada ou concluída por este agente: escopo explícito permitiu somente outputs. Encaminhar evidência ao responsável por PEND-108/PEND-004; relacionar PEND-037/036/029/099/027, sem dar baixa por este laudo. |
| 18 commit/branch | Sem commit; base conferida 23a9fe347347a259db39f05ae008a3973f47993d. |
| 19 deploy | Nenhum; AdminPreview congelado e produção intocados. |
| 20 veredito | **FALHOU** a fidelidade do código ao desenho e às instruções atuais. Auditoria estática concluída; prontidão, pixels e operação não aprovados. |

### Limite de fechamento das pendências

PEND-108 exige N planos reais comparados ao documento vigente. Este laudo compara um HTML aprovado com o código, **0 planos reais gerados**, sem consultar o documento arquivado em `ayla_documentos`; portanto não cumpre sozinho esse critério e não baixa PEND-108. PEND-004 agrega a publicação e suas ressalvas; encontrar este HTML não prova que o Plano/Lúdico publicado seja aprovado. Os achados estão prontos para incorporação nas fichas pelo responsável autorizado, preservando o trabalho local já existente em `docs/PENDENCIAS.md`.

## 11. Cruzamento V5 × V5.1 × implementação atual

Links fornecidos pela Karina: [artefato Claude V5](https://claude.ai/artifact/7pyBx1uBZKuaV7ar9KnXdG) e [artefato Claude V5.1](https://claude.ai/artifact/GN6sb9xkqtnX8bwPchgrz4). A tentativa de abrir os dois pelo navegador de pesquisa retornou “URL is not accessible via this tool”. A evidência examinada é o conteúdo dos dois HTML locais, com hashes; não se afirma que o serviço remoto tenha sido renderizado nem que esses links sejam bit a bit iguais aos anexos.

### A ambiguidade visual é concreta, mas não bloqueia as correções funcionais comuns

| Aspecto | V5 — `plano-da-manu-v5.html` | V5.1 — `prototipo-v51.html` | Atual / implicação |
|---|---|---|---|
| Estrutura desktop | Coluna central 900px; cabeçalho amplo e trilha horizontal com cinco fases, V5:25–40,455–456. | Plano em três áreas, trilha esquerda + etapa central + Ayla direita, O:158–190,594–616. | Atual aproxima a estrutura V5.1, com as diferenças V11–V16. Trocar para coluna única seria mudança visual material, não uma consequência automática de receber V5. |
| Etapas após a conversa | 18 telas dentro das cinco fases, incluindo abertura, Perfil, perguntas distintas, plano ativo e conversa semanal; V5:311–330. | 14 telas dentro das mesmas cinco fases, O:468–472. | Atual tem as 14 de V5.1. “Cinco etapas” pode significar as cinco fases; não autoriza apagar subtelas ou transformar em cinco formulários obrigatórios. |
| Entrada conversacional | Conversa larga; acolhimento, rebobinar, focos, ideia para hoje, convite, V5:466–494. | Mesma ordem geral; acrescenta ficha lateral progressiva e cuidado, O:565–588. | Atual não entrega nem o arco comum dos dois: B01–B06. Isso pode ser corrigido antes da decisão de composição visual. |
| Ficha de origem | Síntese depois da investigação; Perfil e conversas citados juntos, V5:529,535–541. | Ficha separa contado hoje, cadastro, hipóteses e desconhecido; origem na própria hipótese, O:541–550,619–628. | Atual tem selos, mas não evolução da ficha. A separação V5.1 atende melhor a exigência atual de fonte; preservar. |
| Pergunta | `qBlock` tem opções, “Ainda não sei”, “Nenhuma dessas”, “Quero complementar”, texto e microfone; V5:506–512. | Perguntas adaptativas com opções e não sei; fluxo uma por vez, O:414–423,633–635. | Atual só aceita opção enumerada e uma pergunta por vez. Pedido atual especifica bloco posterior à primeira pergunta simples; ele refina ambos os protótipos. |
| Olhares | A família marca faz sentido/não é o caso/quero ajustar antes de abrir leitura em quatro partes; V5:513–522. | Abre olhar, percorre quatro partes, avalia faz sentido/em parte/não é o caso no final; O:619–628. | Atual não tem avaliação de hipótese. A escolha exata do momento da avaliação difere; o requisito comum é que a família possa reconhecer/rejeitar/ajustar sem transformar hipótese em fato. |
| Perfil | Tela explícita de “O que a Ayla já sabe”, Certo/Mudou e pergunta de compreensão, V5:529. | Cadastro separado do relato em saber e ficha, O:630–632. | Atual mostra `membros_atipicos.perfil` como texto, sem revisão local de itens nem ação de salvar aprendizado no Perfil. |
| Caminhos | Três cards empilhados; experimentar/adaptar/agora não/me explica, com detalhes expansíveis, V5:548–551. | Três cards paralelos; um escolhido e outros Depois, O:643. | Atual mostra um card e esconde restantes, sem adaptar/explicar. Não chamar essa terceira forma de reprodução exata de qualquer anexo. |
| Combinado | Destaque inicial amarelo, sugestões preselecionadas com rótulo, critérios de tentativa e recursos Lúdico, V5:553–563. | Comparação possibilidades vs escolhido em verde, retorno destacado e preparação Lúdico, O:645–654. | Atual usa duas colunas com campos vazios. Layout e densidade divergem dos dois. Repor atalhos sem preconfirmar compromisso. |
| Jeitos de conversar | Cards em grade e nota de comunicação; V5:552. | Colunas o que dizer / evitar e por quê, O:644. | Atual segue V5.1 parcialmente. Isso é diferença real entre referências, não defeito a resolver copiando as duas ao mesmo tempo. |
| Plano ativo | Resumo grande escuro, objetivo/frases e painel de próxima conversa, V5:572–581. | Três cartões de situação/ação, diário e WhatsApp, O:663–671. | Atual segue estrutura de V5.1 com redução. Manter distinção entre desenho escolhido e funcionamento comum. |
| Evolução | “Conversa da semana” com áudio, ficha do detetive editável, antes/na hora/depois, apoio, avisos e bateria; V5:584–605. | Diário de tentativas e decisão continuar/adaptar/mudar, O:678–684. | Atual não tem conversa semanal nem decisão de evolução; registros isolados não entregam nenhuma das duas experiências completas. |
| WhatsApp | Prévia com texto, copiar e “mandar”, V5:608–620; envio é toast, V5:709. | Prévia embutida e retorno de registros simulados, O:668–672,784–785. | Atual diz indisponível. Preservar honestidade até transporte real; não “consertar” com a simulação de um dos anexos. |
| Membros | Um estado único Manu; só uma criança desenhada, V5:431–434,455. | Estado por Manu/Theo, O:498–503. | Atual tem escopo persistido família+membro+plano; é proteção mais forte e requisito a manter. |
| Retomada | “Nada se perde” em folha, mas estado só em variável JavaScript, V5:638. | Também estado em memória, O:498–501. | Atual tem persistência real de plano e conversa do plano, porém lacuna do pré-plano. Nunca trocar essa persistência pelo JavaScript de demonstração. |

**Conclusão de escopo:** o comportamento compartilhado pode ser especificado agora — conversa útil, fonte, escolha, plano após aceite, cinco fases, continuidade e evolução. A escolha entre **trilha horizontal e coluna central do V5** e **três áreas do V5.1** permanece uma decisão visual a confirmar antes de alterar composição. Nenhuma mudança visual foi feita e não se propõe uma terceira direção.

### O V5 expõe capacidades desejadas, sem demonstrar infraestrutura real

Os controles do V5 mostram a intenção de voz e material, mas não os implementam: handlers `hmic`, `pmic`, `m_*` e `wmic` usam timers e dados fixos; `lud` só muda booleano e abre toast; `waSend` avisa que seria envio “na versão real”; `perf` altera apenas `st.perf`. A conversa semanal é preenchida a partir de `WEEK[cenário]`, incluindo tentativas e conquistas pré-escritas. Mesmo quando o usuário não contou essas tentativas, os arrays fictícios já existem no arquivo. Esses caminhos nunca devem abastecer a conta real.

A exigência atual de IA + voz + material + salvar no Perfil é mais ampla que a infraestrutura demonstrada nesses HTML. Este módulo atual gera e salva plano e falas; não tem porta de gravação de novos aprendizados no Perfil nem transcrição de áudio. A frente principal deve cruzar essas capacidades com o Core, voz, conhecimento e Admin existentes, sem inferir capacidade de um botão do protótipo. Salvar aprendizado no Perfil precisa usar a porta existente de Perfil, com natureza, autoria, alvo e confirmação adequada; hipótese reconhecida ou inferência da Ayla não pode virar fato cadastral silenciosamente.

## 12. Menor contrato concreto da ficha progressiva

Proposta para revisão, sem alteração de schema/banco ou criação de memória nesta auditoria. Reutilizar a conversa existente como fonte; guardar somente referências/projeção versionada nos metadados da conversa e no envelope V5.1 em `planos.secoes` quando houver aceite.

```ts
type FonteDoCaso =
  | { tipo: "mensagem_familia"; mensagemId: string; trecho: string }
  | { tipo: "cadastro"; campo: string; trecho: string; atualizadoEm?: string }
  | { tipo: "registro_plano"; registroId: string; trecho: string };

type EvidenciaDoCaso = {
  id: string;
  natureza: "relato_familia" | "observacao_relatada" | "hipotese_ayla";
  texto: string;
  fontes: FonteDoCaso[];
  pertinencia?: "a_conferir" | "faz_sentido" | "em_parte" | "nao_e_o_caso";
  // Data da fala/registro confirmada pelo servidor, nunca inventada pelo modelo.
  em: string;
};

type ProjecaoDoCaso = {
  versao: 1;
  conversaId: string;
  // Família e membro são conferidos e derivados da sessão/linha, não deste JSON.
  evidencias: EvidenciaDoCaso[];
  perguntas: {
    id: string;
    texto: string;
    sugestoes: string[]; // UI: duas ou três quando úteis; texto livre sempre possível.
    respostaMensagemId?: string;
    aindaNaoSabe?: boolean;
  }[];
};
```

Regras de admissão: cada fonte precisa existir no escopo e conter o trecho; `observacao_relatada` continua sendo observação **contada pela família**, não evento observado pelo sistema; mensagem assistant não pode sustentar relato familiar; hipótese pode ter fontes mas permanece hipótese mesmo após concordância; rejeição é registrada e não apagada. Pergunta respondida aponta à fala real, não à interpretação do modelo. Não duplicar o conteúdo integral de histórico, nem criar quarta memória, nem usar esta projeção para promover automaticamente novos fatos ao Perfil.

Contrato mínimo de entrada/início a estender em S/A/T/PC: `conversaId` validado + versão/revisão confirmada da projeção + aceite do assunto + `requisicaoId` estável. O servidor relê a conversa e a projeção autorizadas; o browser não transporta histórico como fonte de verdade. Se a conversa mudou desde o aceite, recarregar/conferir antes de gerar. O retorno inclui conversa e plano vinculados; só então a UI muda para as cinco fases. A lista de propriedades é proposta de contrato, não ação implementada.

Para retorno de conversa, é possível manter `RespostaConversaPlano.texto` e adicionar `projecao?`/`sugestoes?` depois de validação e confirmação no servidor. Isso conserva a porta atual em vez de abrir outra API de memória. Resposta apenas textual continua válida; não é permitido preencher ficha por fallback fictício quando a extração falhar.

## 13. Cruzamento com o Admin — evidência limitada desta frente

A classificação atual de custos reconhece `feature` com prefixo `plano_v51_` como “Plano V5.1” em `apps/web/src/lib/analytics/uso-custos-admin.ts:27`; `rotulos-trafego.ts:3` também tem rótulo de Plano. O gerador já emite as features de conversa e conteúdo. Portanto o patch deve preservar esses nomes e IDs para não perder a classificação existente.

Essa leitura não comprova que a família, o turno, o modelo/voz, o material usado, a proposta da ficha e sua gravação estejam todos cruzáveis no painel. A auditoria integral do Admin está com a frente principal e o preview congelado não foi tocado. O mínimo de rastreio a preservar/propor é: família/membro → conversa → turno de entrada/saída → chamada/uso e referência consultada → evidência validada → plano/revisão → ação de Perfil ou ciclo, quando de fato executada. Tela que exibe texto da Ayla não prova ação de gravação; evento de oferta não prova aceite, geração não prova visto e custo de geração não prova transporte de áudio.

O manifesto contém também as duas fontes auxiliares de rótulos lidas. Nenhum dado de produção, segredo, telefone ou relato de família foi incluído nesta evidência.
