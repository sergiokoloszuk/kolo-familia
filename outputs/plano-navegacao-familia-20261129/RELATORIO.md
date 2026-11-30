# Plano — navegação familiar e ligação do chat

29/11/2026. Branch `codex/dashboard-demo-20261201`. Trabalho iniciado sobre a candidata com WIPs anteriores preservados; HEAD lido ao final `240ac2ecc33bc313b6e22fb4d2c241e600a82f29` (integração do responsável central, nenhum commit deste subagente).

**Veredito: PASSOU COM RESSALVAS, local.** 117/117 testes em 11 arquivos, sem pulo/falha. Não houve acesso a dados, banco, modelo ou mensagens reais. Sem Git mutável, SQL, nuvem, deploy, Stripe, webhooks ou WhatsApp. Build/typecheck integrado e prova visual/hospedada pertencem ao integrador.

## FATO — problema, causa e mudança

1. O menu tinha seis portas e acrescentava Meus Planos como sétima. Agora tem **Home / Perfil / Plano / Evolução / Lúdico**. Diário não é apagado; saiu do menu. O tour aponta para as mesmas cinco portas. Configurações, assinatura, Ajuda e acessos administrativos existentes foram preservados.
2. `/estrategias` já reexportava a página do Plano e continua assim. `/registrar/diario` passa a conferir a sessão familiar e redirecionar para `/planos/desenvolvimento` para novos relatos. Nenhuma linha antiga é removida e nenhuma action antiga foi apagada.
3. Os dois cards de registro diário da Home foram substituídos por uma porta do Plano. Um único combinado confirmado e ativo da criança explícita permite retomada direta. Vários ativos pedem escolha; nenhum ativo convida a conversar/iniciar. Não existe prioridade persistida inventada.
4. Home, históricos e entrada do Plano não escolhem o primeiro irmão em ambiguidade. Validam o membro contra a lista da família, usam seleção explícita válida e permitem o único membro quando não há seleção anterior. Cookie/alvo inválido não é reinterpretado como outro filho.
5. O Plano tinha uma guarda de staff fora da prévia. Agora usa `loadFamilyContext`, autenticação e RLS para a família; a configuração isolada continua exigida nos Previews. Cada Server Action valida seu próprio contexto. `requireActiveWrite` continua intacto para escritas. A leitura do chat não chama o gate de escrita.
6. O painel interno fictício continua componente separado; não foi montado na rota da família, alterado ou criada rota Admin nova. O banner de equipe foi retirado do caminho familiar.
7. Dentro do Plano ficam a lista **Meus planos** já existente, o link **Planos anteriores** (`/planos`) e **Registros anteriores** (`/evolucao/registros`). Links transportam o alvo validado. Históricos exigem escolha em ambiguidade e mostram erro de consulta em vez de supor lista vazia. Planos antigos sem membro ficam em seção própria da família, sem atribuir um filho por inferência.
8. A UI de chat usava a assinatura antiga: mandava `mensagens` e não mandava `turnoId`; o serviço real exige UUID e retorna objeto com texto/histórico/confirmacão. `PlanoConectado` agora usa adaptador compatível: UUID por operação, mesmo UUID na repetição, conversa confirmada no próximo turno, dupla submissão consolidada, contextos separados por família/membro/plano. Mensagens do navegador não são enviadas como autoridade ao serviço.
9. A UI carrega o histórico pela nova action de leitura, que reutiliza `carregarConversaPlano`. Chat de outro plano/irmão não reaproveita o mesmo array. Resposta com gravação não confirmada mantém o aviso e o texto para repetição; não assume conversa persistida. O autor passado ao serviço vem da sessão, não do input.

## Evidência e limites dos testes

- `ANTES.log`: **6 falhas nos contratos novos, 5 aprovações no contrato antigo**. Os casos novos reproduzem menu excessivo e bloqueio por staff fora do Preview.
- `ACTIONS-BASELINE.test.txt`: preserva o teste anterior que exigia staff. A alteração desse oráculo é explícita e decorre da autorização de acesso familiar: continua exigindo sessão válida em cada action e mantém assinatura ativa para escrever.
- `DEPOIS-FINAL.log`: **117/117**. Inclui renderização estática do menu e históricos; isolamento por família/criança; ausência de alvo explícito; redirecionamento antigo; cartões da Home; portas de autorização; contrato de transporte; persistência/replay reais do serviço com HTTP injetado em memória; regressões do domínio e repositório; entrada real de `/estrategias`.
- Um caso novo percorre **adaptador usado pela UI → serviço real → PostgREST fictício**, perde o ACK depois da escrita e repete: duas falas persistidas, uma chamada ao modelo falso, mesmo UUID, retomada correta e rejeição do membro da irmã para o plano. Não é teste de navegador nem prova em banco PostgreSQL real.
- Lint dos arquivos novos/entrada/chat e demais alterados, exceto sidebar/tour, passou sem erros/avisos. O lint completo focal ainda encontra **três erros preexistentes** de `set-state-in-effect`: um no sidebar, dois no tour. Foram reproduzidos nos próprios blobs HEAD; logs `LINT-SIDEBAR-BASELINE-CORRETO.log` e `LINT-TOUR-BASELINE-CORRETO.log`. Não foram escondidos ou refatorados nesta fatia. As primeiras tentativas de lint baseline rodaram no cwd errado; estão preservadas, mas não são evidência dos três defeitos.
- `git diff --check` focal saiu 0.

## Risco, continuidade e próxima prova

- Escopo **CRÍTICO**: acesso, múltiplas crianças, IA e artefato persistente. Testes locais não liberam produção e não encerram G02/G07/G08.
- O adaptador conserva operação pendente durante a montagem atual da UI. Recarregar a página não restaura o UUID pendente no browser. O servidor continua responsável por replay/reserva; recuperação de crash e operação parcial permanece nos limites do serviço, já documentados na entrega anterior.
- Conversa sem plano pode existir e ser retomada quando seu ID é conhecido. Esta fatia não cria associação implícita entre toda conversa livre e um novo plano; a UI não transforma automaticamente relatos antigos em conteúdo do plano.
- O histórico V5.1 usa o limite existente do repositório (100 planos); não foi alterado o contrato de paginação.
- É necessário exercitar em Preview: abrir pela Home, retomar combinado, selecionar entre dois ativos, trocar de filho, abrir os dois históricos, usar a URL antiga do Diário, enviar chat, sair/reabrir e validar a apresentação no celular. Não há screenshots nem resultados hospedados novos deste subagente.
- A experiência não promete gravação de resultado via WhatsApp. O mecanismo e o texto já existente continuam informando a limitação.

## Portões da entrega

| Portão | Resultado desta fatia |
|---|---|
| Problema/dono | Confirmados: família quer encontrar o combinado e o histórico sem menu duplicado. |
| Descoberta | Teste local das cinco portas, Home e URL antiga. Validação humana pendente. |
| Conversa mínima/dados | Assinatura do serviço conciliada; contexto por membro/plano. Sem avaliação semântica de modelo. |
| Jornada/canais | Web local; WhatsApp preservado e não homologado. |
| Identidade/alvo | Negativos locais para irmã, outra família, alvo ausente/forjado e autoria. PostgreSQL/RLS hospedado pendente. |
| Continuidade | Retomada e replay em transporte/serviço fictício. Navegador/reload real pendente. |
| Falhas | Falha de leitura, gravação parcial, ACK perdido, assinatura e permissão cobertos localmente; limites acima preservados. |
| Prova/entrega | PASSOU COM RESSALVAS local; build/typecheck e revisão Preview antes de publicação. |

## Reversão e pendências

Reverter somente os caminhos do manifesto ou os hunks desta entrega, preservando os WIPs anteriores de geração/voz/memória. Nenhuma mudança de banco/flag/dado para desfazer.

O subagente não editou PENDENCIAS. Relacionar a **PEND-217** sem dar baixa por teste local. Os três problemas antigos de lint e o teste real de navegador continuam explícitos. Conhecimento, Core, regras de voz, Admin, Lúdico, Stripe e WhatsApp não foram alterados nesta rodada.

**INFERÊNCIA:** a navegação reduz a dispersão entre Diário, Estratégias e Planos. Não há medição humana de descoberta ou tempo de tarefa nesta entrega.

**PROPOSTA:** revisar os hunks, integrar com a candidata congelada e só então abrir o Preview para prova completa de navegação, chat e retomada.
