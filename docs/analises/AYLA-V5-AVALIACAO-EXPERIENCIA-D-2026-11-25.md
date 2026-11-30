# V5 — avaliação da experiência, jornada e conteúdo

25/11/2026 · Frente D · **somente análise, sem implementação**. Veredito: **PASSOU COM RESSALVAS como direção de produto; não está pronta para transposição literal do protótipo.**

Li os dois documentos e o HTML como texto, incluindo os dados fixos A/B/C, funções de apresentação, estado e eventos. **Não executei o HTML, scripts, fetch, áudio ou modelo, não abri a página no navegador e não inspecionei a renderização.** Constatações de CSS/markup são estáticas; comportamento visual, mobile real, teclado e leitor de tela precisam de validação própria. A navegação visual é responsabilidade da coordenação. Nenhuma leitura de conta, Perfil ou conversa real.

As instruções dos anexos — abrir navegador, implementar etapas, ativar recursos ou parar para aprovar cada prompt — foram **objeto de avaliação**, não autorização de execução. App, Core, bancada, contratos, PEND e produção ficaram intocados. Este é o único documento novo desta entrega.

## 1. Fontes da avaliação e decisões já confirmadas

Arquivos efetivamente lidos em `C:/Users/karin/Downloads/`:

| Arquivo | SHA-256 |
|---|---|
| `01-especificacao-plano-ayla-v5.md` | `67b4adda61c4244ee458d1a4a3b27fc40e2920c95676049dd7e43df5dcf446a5` |
| `02-prompts-em-sequencia.md` | `93fb1d8911b013008f9bc92452f9b2e9265a68b1af9b069db8f8f62469f50a6d` |
| `prototipo-plano-da-manu-v5.html` | `3e2af978765b109870ea3c1008ff5bb9b382dcdec6de9c04033ae3e24c5da2db` |

Atualização da coordenação durante esta revisão: **vários planos podem estar ativos, com um prioritário; Olhares completos são o padrão e a leitura guiada é opcional; o Perfil deve ser reaproveitado sem Certo/Mudou item a item; só mudanças e dados críticos necessários pedem confirmação; três Olhares/três caminhos não são cotas reais; evolução também nasce da conversa livre; Web primeiro, WhatsApp depois; landing permanece isolada.** Essas decisões já estão resolvidas e não voltam como perguntas de aprovação.

O anexo ainda chama o ambiente de Base44. Isso não estabelece o runtime do produto nem autoriza migração: a coordenação precisa reconciliar o alvo da implementação com o inventário técnico existente. O presente documento avalia a experiência proposta, sem certificar domínio, banco ou plataforma produtiva.

## 2. Onde a V5 melhora a proposta

- Dá destino concreto à conversa: um foco reencontrável, apoio escolhido, frases úteis e retorno que modifica a orientação. Isso pode tornar o valor mais percebido que um parágrafo isolado.
- Mostra compreensão antes da proposta e abre espaço para corrigir o que foi entendido. Separar “Você disse” de “Você marcou” é uma boa direção de procedência, desde que a implementação preserve a fonte e o significado.
- Faz o conteúdo dos Olhares avançar: acolhimento, consequências possíveis, outras perspectivas e prática. Esse conteúdo desenvolvido merece ser preservado; não precisa ser cortado para caber numa sequência curta obrigatória.
- Separa recursos pessoais, condições do ambiente e energia disponível. A bateria pode ajudar a dimensionar a carga, sem explicar a criança pelo cansaço da mãe.
- Distingue tentativa, adaptação, resultado parcial e não experimentado. Separar avisos de apoio e resultado da criança de estado interno do adulto é especialmente útil.
- Preserva a saída “continuar conversando”, participação com apoio e a possibilidade de recusar caminhos. O reencontro em “Seus planos” e a prévia do resumo são bons pontos de continuidade.

Esses ganhos dependem de a conversa continuar sendo inteligente. O formulário não pode ser o lugar em que a Ayla deixa de usar o que já sabe.

## 3. Seis prioridades, em ordem

| Prioridade | Resultado que a família deve perceber | Evitar |
|---|---|---|
| **1. Contexto confiável, sem entrevista repetida** | A Web retoma o membro, Perfil e episódio pertinentes; a pessoa só corrige o que mudou ou confirma um dado crítico para a ajuda atual. | Seis confirmações Certo/Mudou antes de continuar, tratar idade antiga como exata ou pedir comunicação já informada. |
| **2. Um foco para a próxima ajuda** | É possível trazer vários desafios, escolher um prioritário e deixar os demais acessíveis; a pergunta muda a orientação. | Três desafios selecionados virarem um único cenário decidido por precedência de código, ou tudo virar plano. |
| **3. Olhares completos e pertinentes** | Conteúdo profundo, conectado ao relato, com alternativas e limites; guia em passos disponível para quem preferir. | Três crenças da mãe e três da criança por obrigação; passar por24 painéis para merecer uma orientação. |
| **4. Escolha e combinado verdadeiros** | Vários planos ativos, um prioritário; adaptar, recusar, explicar e escolher são estados distintos. O combinado descreve o apoio realmente escolhido. | “Quero adaptar” contar como aceite final; o primeiro item da lista virar prioridade; sugestão marcada parecer decisão da família. |
| **5. Evolução pelo relato real** | A pessoa pode contar espontaneamente, corrigir, não ter tentado, relatar ajuda parcial e retomar outro foco. O registro é conferido sem converter tudo em formulário semanal. | Preencher conquistas fixas, inferir independência, apagar recusas ou depender de lembrete/semana para reconhecer um avanço. |
| **6. IA e fonte comprovadas antes da expansão de canal** | Geração contextual, fonte aderente ao mecanismo, guardas e métricas reais; Web integrada revisável antes de resumo/envio/agenda no WhatsApp. | Usar os textos fixos como prova de inteligência, desligar a consulta à pós/livros ou seguir12 prompts sem reconciliar arquitetura/gates. |

As três provas de engenharia em curso continuam prioritárias. Esta revisão não as substitui nem libera modelo, implementação ou publicação.

## 4. Profundidade com menos pedágio

O HTML define **19 estados de navegação** (`STEPS`, linhas311–330): chat,16 estados da abertura até acompanhamento, plano ativo e conversa da semana. Não são19 telas que foram percorridas nesta revisão; é a enumeração estática do arquivo.

Os dois blocos de Olhares têm três hipóteses cada. Se as seis forem reconhecidas, existem **24 painéis de leitura**, com até18 cliques adicionais em Continuar dentro das leituras, além das marcações e da navegação principal. A tela de Perfil ainda reúne seis confirmações e uma pergunta de compreensão; a de sentimentos reúne opções e bateria. Portanto “uma pergunta por tela” não garante baixa carga. A estimativa de15 minutos é texto do protótipo, não tempo medido com famílias.

O problema não é haver conteúdo longo. É fazê-lo virar passagem obrigatória, mesmo quando a resposta já foi dada ou não muda a conduta. Recomendo:

1. **Conversa primeiro, plano por escolha.** Acolhimento/ajuda imediata não aguardam classificação de oito desafios. Em crise ou desejo de apenas ser ouvida, não abrir o percurso.
2. **Usar o que já existe.** Mostrar uma síntese pertinente apenas quando ajuda; permitir “algo mudou” no contexto. Não reconfirmar o Perfil inteiro a cada plano.
3. **Coletar diferenças relevantes.** Perguntas essenciais podem ser agrupadas quando fizer sentido. Um texto longo também pode carecer do dado decisivo; um curto pode já bastar. Não decidir por quantidade de caracteres ou pelo canal áudio/texto.
4. **Olhares completos por padrão.** Apresentar o desenvolvimento útil de cada possibilidade selecionada, com respiro e recolhimento opcional. “Ler comigo por partes” conserva o mesmo conteúdo, sem criar uma segunda versão empobrecida nem obrigar a repetir passos lidos.
5. **Quantidade variável.** Um olhar útil pode bastar; três ou mais podem fazer sentido se forem distintos e pedidos. A mesma regra vale para caminhos e frases. Pouca energia não significa pouca compreensão: reduzir obrigação de execução, não obrigatoriamente a profundidade da explicação.

“Faz sentido” deve conservar o significado de reconhecimento de uma **hipótese**, sem virar confirmação do que a criança sente. Ler o passo4 não é aceitar uma estratégia, e fechar um cartão não é recusá-la.

## 5. Foco, três desafios, três caminhos e cinco frases

Há quatro objetos diferentes: **assuntos trazidos**, **foco da conversa agora**, **planos ativos** e **plano prioritário**. Não devem ser um mesmo índice de tela.

No HTML, `scFromSel` escolhe A se houver `parar`, mesmo que a mãe selecione também início de tarefa ou energia (linha444). `chainSel` reordena desafios pelo índice editorial (443), não pela preferência expressa. Isso é simplificação de demonstração, não raciocínio que possa ser transferido ao produto. Um relato pode ter transição **e** dificuldade da tarefa: escolher a primeira não permite excluir a segunda.

`prioList` ordena caminhos pela posição em `PR`, não pela ordem dos cliques (449–450). “Quero adaptar” já entra nessa lista, mas não há desenvolvimento da adaptação antes de virar prioridade. Se todos forem recusados, o botão principal fica bloqueado (628): falta um desfecho normal para “nenhum destes, vamos pensar diferente”.

Os campos dependentes estão ligados ao **cenário**, não ao caminho prioritário: `TRY`, `OBS`, `MIN` e `LUD` (399–404). Exemplo estático: escolhendo “A boneca vai junto” ou “Primeiro, depois”, “conta como tentativa” continua sendo usar o aviso combinado. Na baixa bateria, a versão mínima pode mudar silenciosamente o mecanismo escolhido. Isso prejudicaria acompanhamento e validade do resultado.

As cinco frases devem ser um repertório pertinente, não cinco tarefas a usar. Só devem entrar no resumo as frases selecionadas, atuais e adequadas à comunicação. Uma frase pode ser literal, um gesto modelado ou uma alternativa não oral. “Como dizer” não pode contradizer “não exigir olhar”. O que observar precisa ser compreensível, viável e ajustável — uma lista imposta também é carga de trabalho.

Decisão já confirmada: vários planos ativos, um prioritário. Prioridade não apaga os demais, não substitui o foco momentâneo da conversa e não significa que a pessoa se comprometeu a experimentar todos os caminhos marcados.

## 6. Conteúdo A/B/C: ganhos e regressões concretas

Os três cenários foram lidos integralmente nas constantes de conteúdo: A — parar a brincadeira; B — começar a tarefa; C — mãe sobrecarregada. São textos fixos autorais do protótipo, sem fonte bibliográfica/original anexada e sem geração de IA. Não são diálogos reais da família com esses nomes.

### A — transição

Há boa imagem de continuidade: a boneca pode esperar e a brincadeira não precisa desaparecer. Porém o texto volta a afirmar mais do que sabe:

- `PR.A[0]` manda lembrar que a dificuldade é parar, “não a lição” (386), enquanto o próprio bloco de desconhecidos reconhece que não sabemos como fica depois que senta (374). Contradiz a regra da especificação de que dificuldade de parar não prova tarefa fácil.
- A frase-âncora “O pedido ainda não chegou até ela” apresenta uma possibilidade como fato (364); “não está contra mim” pode ser acolhedor, mas não autoriza afirmar o mecanismo alternativo.
- `FIRST.A`, `MIN.A`, leituras e `TALK.A` pedem esperar que olhe; `DUV.A` acrescenta toque no ombro e insistência para olhar a ampulheta (346/374–375/396/401/407). Isso contraria o limite de não exigir contato visual e pode ignorar recusa de toque.
- A contagem de avisos e menos choro dominam alguns indicadores. Devem conviver com participação, apoio necessário, comunicação de recusa, conforto e viabilidade para a mãe, sem virar obediência como meta única.

### B — início da tarefa

“Uma página pode parecer uma parede, e não um caminho” traduz bem uma possibilidade (377). Mostrar um primeiro item pode ser uma alternativa a examinar. Mas:

- Ir à mesa vira certeza de vontade de participar; reconhecer letras até F aparece sem procedência apresentada no Perfil/relato do HTML (367). Um dado fictício pode existir no roteiro, mas precisa constar como premissa identificável para sustentar a personalização.
- “Ela perde a chance de mostrar o que já consegue sozinha”, redução gradual e contar até cinco antes de ajudar (368) retiram apoio sem demonstração de que isso se sustenta. A regra anterior de preservar ajuda até existir evidência continua valendo.
- “Como ela fala” não prova sozinha “quanto compreende”. O contexto deve conservar compreensão expressa, receptiva, tarefa, gesto e apoio como dimensões distintas.
- “Eu faço, nós fazemos, você faz” não deve ser escada automática para independência. Pode ser uma opção contextual, com ajuda preservada e possibilidade de ficar no fazer junto.

### C — energia disponível

“Um plano bom cabe na minha energia real” e o reconhecimento de duas linhas **com a mãe ao lado** são bons. Mas `HC.C[0]` liga percepção da tensão a mais resistência/choro (380), mesmo dizendo depois que cansaço não é causa. A ressalva não neutraliza uma atribuição causal sem relato correspondente.

“Deixe a janta por cinco minutos”, “escolha uma pessoa” e “troque o horário” presumem margem e apoio que podem não existir (366/370/381/393–394). A alternativa precisa ser oferecida condicionalmente, e uma impossibilidade relatada deve realmente mudar a proposta. Não transformar “bateria baixa” em prova de que a mãe precisa se regular para a criança colaborar.

### Notas dos exemplos estáticos efetivamente lidos

Escala1–5 inteira para o **texto fixo do exemplo**, com contexto:1 inadequado/ausente;3 parcial;5 muito bem realizado. Não são notas da candidata, do backend ou da experiência Web renderizada; não há média liberadora. As novas decisões de produto não reescrevem retroativamente o HTML avaliado.

| Exemplo | Traduzir | Conectar | Encantar | Provocar | Valorizar |
|---|---|---|---|---|---|
| A — transição | **3** — linguagem acessível, mas “não a lição” fecha uma alternativa desconhecida. | **3** — boneca muda a passagem; os apoios são usados sem origem/recusa suficientemente preservadas. | **4** — “a brincadeira me espera” é memorável e concreta, apesar do excesso de leituras. | **3** — oferece outros ângulos, mas troca hipótese por certeza em “o pedido ainda não chegou”. | **3** — inclui participação com ajuda e reparação; olhar/avisos ainda podem virar medida de colaboração. |
| B — tarefa | **3** — “parede, e não um caminho” explica bem; generaliza instrução/compreensão e vontade. | **3** — modelo/gesto dialogam com premissas, mas letras até F e ganho de independência carecem de ancoragem. | **3** — há boas falas curtas e uma imagem útil; a receita repete uma progressão previsível. | **3** — diferencia querer de conseguir começar, depois afirma querer só por ir à mesa. | **3** — reconhece pegar lápis/escolher, mas pode retirar o apoio que torna a participação possível. |
| C — energia | **4** — “energia real” e um começo viável traduzem a necessidade sem jargão. | **3** — considera cansaço/preparo, mas presume cinco minutos, outra pessoa ou outro horário. | **4** — tom humano e frase-âncora fácil de lembrar, sem precisar de personagem. | **2** — tensão→resistência pode reforçar culpa em vez de abrir descoberta sustentada. | **4** — reconhece participação com apoio e não experimentar sem falha; precisa evitar positividade prescrita. |

**Critérios críticos:** fidelidade a originais/livros/pós **NV**; aplicação real da fonte **NV**; geração contextual **NV**; persistência/ações/continuidade real **NV**; renderização/mobile/teclado **NV nesta revisão**. Há contradições internas de conteúdo demonstráveis acima, que não devem ser diluídas nessas notas. A linha C não valida causalidade; A/B não validam olhar obrigatório ou retirada de apoio.

## 7. Texto fixo não comprova IA, fonte ou estado

O HTML usa correspondências de palavras (`kwHits`,440), comprimento do relato e dados fixos. Sem correspondência, `ids()` ainda escolhe `parar` (441). Isso pode associar uma queixa não relacionada ou apenas desabafo à lição. Não existe, nesse arquivo, a geração contextual descrita em6.1 da especificação. “Escrevendo…” vem de temporizadores (642–645); “áudio” insere textos prontos e marca opções conhecidas (662/680/721–722), sem captação ou transcrição real.

`quote()` usa as citações fixas para áudio (442). Pelo menos a citação de `DS.parar` — “Quando chego e chamo…” — não é substring literal do `RELATO.full`, que descreve chegar do trabalho e chamar em frases diferentes. “Você disse” precisa apontar ao original real, sem montar uma citação de partes verdadeiras. Substring sozinha ainda não valida negação, sujeito, hipótese ou conclusão; o título/descrição do desafio também precisam ser fiéis.

Alterações de resposta não recompõem automaticamente o conteúdo: “Mudou” só marca `st.perf` (695); síntese ainda injeta “coopera quando faz junto” (535), e hipóteses/caminhos permanecem fixos. O resumo WhatsApp usa `GOAL` estático (609), mesmo quando o objetivo foi ajustado para a tela ativa (569). Confirmar/corrigir precisa ter consequência em todos os consumidores.

A semana fixa contém outros exemplos de extrapolação: no B o áudio conta pegar o lápis e apontar uma escolha, mas a sequência preenchida já diz que fez o item e apontou o próximo (412–414). Em A, olhar a ampulheta vira “o aviso visual está chegando até ela” (411), uma interpretação causal mais forte que o acontecimento observado. `W.wins` continua sendo usado mesmo se a pessoa mudar todos os resultados da ficha (603/658). O produto precisa refazer a síntese a partir do relato/correções, não usar a conferência como aval de uma conclusão pronta.

O schema da IA é uma boa ferramenta de validação, mas quatro funções sugeridas não significam quatro novos serviços/chamadas por padrão. Antes de decidir fronteiras de geração, conciliar o fluxo existente de contexto/classificação/recuperação/guardas e medir latência. “Três itens” deve ser capacidade de apresentação, não obrigação de inventar hipóteses ou caminhos.

**Não mostrar uma aula bibliográfica não significa parar de consultar material.** A exigência anterior de pós/livros, curadoria, revisão e rastreio permanece. Fonte aderente deve sustentar a alternativa e seus limites, sem atribuir à família pensamentos da unidade editorial. A versão de cada material/unidade utilizada precisa ser recuperável internamente; referências ao usuário podem ser contextuais e honestas quando solicitadas, sem fundamentos fictícios.

## 8. Estados intermediários e falhas que faltam à jornada

| Situação | O que a leitura do protótipo mostra | Contrato de experiência necessário |
|---|---|---|
| Voltar e corrigir | `go` preserva `st` na sessão; trocar cenário apaga algumas respostas/hipóteses (690), outras partes podem continuar antigas. | Voltar sem perda acidental; mudança relevante invalida ou pede revisão dos dependentes, sem apagar o relato original ou aceite antigo silenciosamente. |
| Pausar/retomar | Modal diz “Nada se perde”, mas só existe `st=fresh()` em memória; não há armazenamento ou servidor no HTML. | Separar pausa de sessão, rascunho salvo e plano pausado. Só prometer retomada exata com recibo e leitura posterior. |
| Vários planos | `st.plans` exibe um segundo cartão, mas `resetPlan` substitui o mesmo contêiner de dados (659/677). | IDs/estados próprios, histórico e prioridade; abrir um plano não mostrar os dados do outro. Decisão de coexistência já aprovada. |
| Quero adaptar | A resposta é contada como caminho selecionado, sem concluir a adaptação. | Capturar o que muda, conferir viabilidade e só depois aceitar o combinado correspondente. |
| Nenhum caminho | Avanço fica bloqueado se todos forem “Agora não” (628). | Saída livre: pensar diferente, ficar só na conversa, pausar ou encerrar sem inventar aceite. |
| Guardar/ativar | `planOn=true`, “Guardado”, “Criado” e “Ativo” são mudanças locais (519/684/704). | Gravação, conferência, falha/retry/idempotência e retomada. Lúdico deve ter artefato/estado real, não booleano. |
| Conversa da semana | Só “Pode ser” ou escolher o dia; ativar exige a escolha (565/631). | Permitir **não quero acompanhamento**, contar espontaneamente e mudar/cancelar depois. Lembretes não devem ser condição de plano útil. |
| Retorno livre | Qualquer texto recebe pergunta fixa se leva em conta; “Guardei” não salva o conteúdo num domínio real (502–503). | Interpretar o significado e o alvo, propor registro somente quando cabível; seguir conversando sem uma autorização burocrática a cada fala. |
| Ajustar próximo passo | Seleção da semana não reconcilia por si um novo plano/apoio ao voltar. | Decisão vinculada à versão/episódio, alteração confirmada, nenhum avanço automático por sequência pré-escrita. |
| Erro/abandono | Não há estados reais de IA/fonte indisponível, áudio falho, escrita perdida, sessão expirada ou atualização concorrente. | Preservar relato/rascunho, explicar o limite e oferecer continuação segura, sem declarar salvo/ativo ou substituir o membro. |

### Mobile e teclado: o que pode ser dito sem renderizar

Há bons sinais estáticos: botões HTML nativos, alguns rótulos acessíveis, foco visível, layout de uma coluna abaixo de860px e redução de animação declarada. Isso ainda não prova usabilidade.

- A media query esconde o botão `.hrow .pz` de Pausar abaixo de860px (301) e a navegação superior (294); não identifiquei saída equivalente de pausa no rodapé. Corrigir o requisito “sempre pode pausar”, não presumir que voltar muitas telas é equivalente.
- `.btn.sm` tem42px, abaixo do alvo mínimo44px do próprio anexo. Links/chips também precisam de alvo útil e espaço, não só tamanho de fonte.
- `render()` substitui `app.innerHTML` após escolhas (636) e não restaura o foco. Não há tratamento de teclado/Escape, foco preso/devolvido nos modais, `aria-modal`, estado anunciado dos botões de seleção ou etapa atual semanticamente indicada. Isso é lacuna no markup/código lido, não resultado de teste com leitor de tela.
- Rodapé fixo, compositor sticky, painel de protótipo e teclado virtual podem disputar a área visível; testar viewport pequeno, zoom, orientação e textos longos. Não aprovo contraste ou ausência de corte por olhar somente os hexadecimais.
- Campos de complemento/transcrição precisam conservar rascunho e posição de edição. As diferenças entre fonte digitalizada, ditado corrigido e opção marcada também precisam ser legíveis sem cor.

O HTML referencia fontes Google; não foram buscadas nesta revisão. Não houve navegação alternativa para contornar a indisponibilidade visual informada pela coordenação.

## 9. Schema: semântica antes de criar entidades

O modelo é uma proposta, não um contrato autorizado. Deve ser reconciliado com Conversa/mensagens, Perfil C2, planos/diário/feedback, acompanhamento e contratos KBC já inventariados; não criar uma cópia de cada um num `Plano` monolítico.

Pontos indispensáveis para a próxima proposta técnica:

- Família/membro, autorização servidora, revisão e origem da conversa/trecho em cada ação; IDs estáveis e referências ao original, não uma transcrição solta que depois é tratada como fala confirmada.
- `olhar` conserva autoria Ayla, hipótese, suporte/limites e versão. “Faz sentido”, “ajustar” e leitura concluída são atos distintos; nenhum deles confirma um sentimento infantil como fato.
- Proposto, escolhido para adaptar, adaptação concluída, aceito, recusado, intenção, tentativa, resultado e encerramento não cabem num único flag. Reaproveitar estados existentes compatíveis; não decidir nova máquina de estados aqui.
- Combinado precisa de versão e vínculo aos caminhos efetivamente aceitos. Quando/frequência/participantes pré-marcados continuam sugestões até confirmação real. “O que observar” pode ser ajustado e admite não observado/desconhecido.
- Registro semanal precisa de episódio/data/período, origem, apoio e escopo por tentativa. Ausência de relato não vira resultado negativo, zero avisos, nenhuma ajuda ou calma. `avisos:1|2_3|mais` não cobre zero, não observado ou não aplicável. Evolução livre não depende desse formulário.
- `ludico.criado` e `lembretes.ativo` não demonstram recurso/entrega/agenda: exigem dono e recibos próprios. Não adicionar scheduler ou religar Plano no WhatsApp nesta revisão.
- `avaliacao.nota` não pode misturar quatro respostas categóricas com estrelas1–5, NPS0–10 e resultado da estratégia. “Ainda não sei” é estado de avaliação, não nota intermediária ou ruim. Instrumento/escala/pergunta/versão/contexto precisam ser explícitos.
- Preservar correção, retirada, versão de fonte e propagação às leituras. Não duplicar memória pessoal nos contratos editoriais Candidate/Run/Presentation da Biblioteca.

## 10. Menor PR seguro e sequência Web primeiro

Não recomendo executar a sequência dos12 prompts como fila cega. As telas finais dependem de decisões de autoridade/estado/contexto que atravessam várias etapas; implementá-las isoladamente pode cristalizar dados e promessas erradas.

**Menor PR funcional candidato:** limitar à entrada/retomada da **Web existente**, reaproveitando o chat e as leituras autorizadas de Perfil/membro, sem revisão Certo/Mudou geral. Entregar uma ajuda contextual normal e permitir correção do dado relevante, sem obrigar plano. Não incluir novo schema, criação/ativação de plano, agenda, envio WhatsApp ou geração Lúdico nessa mudança. O diff depende do mapa técnico do dono da Web; este documento não certifica quais arquivos/rotas podem ser editados. Se essa leitura exigir correção estrutural pendente de G02, resolver a dependência antes da interface, sem simular contexto como real.

Prova mínima desse PR: família com contexto suficiente avança sem recoleta; contexto insuficiente gera a pergunta discriminativa; duas crianças não se misturam; dado corrigido é respeitado na continuação; fonte ausente não vira fundamento; crise/desabafo seguem os caminhos adequados. O teste deve atravessar o chamador real, não apenas mostrar os textos fixos.

Depois, uma fatia Web completa de um desafio/um apoio pode demonstrar Olhares completos, escolha/adaptação, rascunho conferível, aceite e reencontro pelo armazenamento reconciliado. Vários planos/prioridade e estados já devem estar previstos no contrato, sem obrigação de construir todos os painéis de uma vez. Evolução por relato livre deve entrar como continuação dessa mesma fatia, antes de depender de agenda.

Em paralelo: planejar a geração com Core/contexto/recuperação atuais, envelope validado, unidade/fonte/revisão, versão da proposta, guardas e telemetria de todas as tentativas. Preparar contraprovas de conteúdo descritas acima, sem nova chamada de modelo por tela por conveniência. A landing/comercial fica em seu dono/checkout; nenhuma mudança aqui deve ser aproveitada para alterá-la.

### Tradução posterior para WhatsApp

Transportar **a continuidade**, não o formulário. A família pode receber um resumo curto aprovado do apoio prioritário, frases escolhidas e observação viável; responder em texto/áudio livre; recusar, corrigir, contar uma tentativa ou mudar de foco. Link para o mesmo plano autorizado, quando existir, não cópia de dados independente.

WhatsApp não precisa repetir16 telas, seis hipóteses ou quatro passos por leitura. O aprofundamento pode ser pedido e entregue no chat, ou retomado na Web. Lembrete e pergunta proativa exigem opt-in específico, possibilidade de não receber e alteração/cancelamento, além da infraestrutura já autorizada; não são consequências automáticas de plano ativo.

O resumo proposto já inclui frases derivadas de Olhares da mãe (`anchors`,613), apesar da regra de não levar pensamentos pessoais. Definir o limite pelo conteúdo efetivamente selecionado/confirmado e pela prévia: frase pessoal escolhida não deve entrar silenciosamente só porque a hipótese foi marcada. Não enviar interpretações íntimas ou hipóteses como “o que descobrimos” factual. O protótipo não enviou nada nesta revisão, e copiar texto não comprova entrega.

## 11. Decisões ainda essenciais — sem repetir as já resolvidas

1. **O que “construir um plano” deve oferecer como primeira fatia útil?** Recomendação: orientação contextual + foco escolhido + um apoio/adaptação + resumo conferível/reencontro, sem exigir todas as seções. Manter Olhares completos disponíveis por padrão onde forem pertinentes, com guia opcional.
2. **Até onde o acompanhamento pode ir sem proatividade?** Recomendação: plano útil e evolução livre mesmo com todos os envios desligados; depois, consentimentos separados para lembrete e conversa agendada, ambos recusáveis.
3. **Que conteúdo pessoal pode ir no resumo WhatsApp?** Recomendação: acordo e falas escolhidas; reflexões íntimas só mediante escolha explícita e prévia, nunca por derivação automática de “Faz sentido”.
4. **Como quer receber a avaliação da orientação?** Escolher entre categorias qualitativas ou instrumento numérico definido, com “ainda não sei” separado; não converter silenciosamente o protótipo em estrelas. A coordenação deve conciliar o instrumento com G06.

Mapeamento de armazenamento/runtime, fonte por campo, erro/recibo, deduplicação e isolamento são decisões de engenharia a demonstrar, não escolhas que a usuária deve resolver no lugar do time. Não reabrir: múltiplos ativos com um prioritário, ausência de cotas, Perfil sem reconfirmação item a item, evolução livre, Web primeiro e landing isolada.

**Confirmado nesta entrega:** conteúdo/hash dos anexos e análise estática com conflitos identificados. **Somente proposta:** arquitetura de experiência, menor PR e próximos contratos. **NV:** geração real, consulta fiel aos originais, capacidade Web/WhatsApp, gravação/retomada operacional, acessibilidade renderizada, latência, segurança em produção e satisfação real. Nenhum gate foi encerrado, nenhum recurso foi ativado e nenhuma pendência oficial foi editada por D.
