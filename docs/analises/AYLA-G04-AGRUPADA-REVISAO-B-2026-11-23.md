# G04 — revisão B do braço r2 da bancada agrupada

23/11/2026. **FALHOU a seleção de referências em dois turnos locais.** A execução tem nove textos finais disponíveis e um décimo nulo; **a comparação completa com a candidata v3 não é aprovada por esta revisão**. Não houve chamada API, execução de app/runner, alteração de fontes/candidatos ou publicação por B.

Insumo estável: [r2/simulacoes.json](../../outputs/ayla-g03-agrupada-20261123/r2/simulacoes.json), SHA-256 `9cde8150ed92cdf0ea347927cdab7ac95a8a1383d6f963a993e1dd1e6ede6a40`. Foram lidas mensagens e respostas completas, histórico/Perfil fictício, decisões, pedidos ao produtor, consultas, unidades selecionadas e revisões retornadas. O snapshot editorial lido corresponde ao hash registrado pelo braço. Nenhum PDF original foi reaberto nesta auditoria.

## Fotografia e limite de execução

- Código: `fefa1a984480396409dff3f02a6570457836e272ee8d7b4184c3467e52420bd7`.
- Core r2: `e691c3e33ed149e5412e65d1c4a14a059a45dbceb517cd2e084bcbc99029c228`.
- Recuperador: `4fccf48cd5cfce8f73875c708e44afa83e7d8697442fa00e1fda0bddf41bd78b`.
- Pacote observado: **Core r2 + formato WhatsApp original + bloco de lacuna original**. Metadata dos dois hooks registra zero substituições no braço r2. Não é resultado do pacote v3 agrupado.
- Dez decisões e dez chamadas de produtor estão registradas, todas com HTTP200; há duas chamadas de produtor em `relato-suficiente-1`. Isso corresponde a **nove falas finais**, não dez nem vinte respostas úteis.
- A última chamada registrada (ordem 20) é somente o decisor de `comunicacao-4`. O resultado desse turno tem texto nulo e erro “Produtor sem resposta; bancada não executa fallback”. Não há pedido de produtor desse turno no JSON. O integrador informou consumo do teto da bancada pelo retry; D faz o diagnóstico detalhado. Não confundir esse limite do ensaio com falha semântica da Ayla ou entrega em produção.

O corpus traz prefixos congelados de conversas anteriores e continuações com observações sintéticas. Não há gravação de novidades no Perfil por writer, execução de material, combinado ou pesquisa. Repetição e qualidade do texto são avaliadas sobre esse cenário, sem transformar as declarações fictícias em captura real de dados.

## Parecer das nove respostas e do turno não avaliado

As quantidades iniciais são **candidatas SQL**, não fontes aprovadas ou pontuação pós-filtro. `[]` é resultado admissível quando há abstenção ou consulta dispensada; não prova cobertura completa. Notas de carga/priorização/cuidado são de conversa e seguem para C; não atribuir ao recuperador uma fonte ausente.

| Turno | Consulta → fontes no pedido | Veredito de fontes/pertinência e evidência semântica |
|---|---|---|
| `mercado2-1` | 81 → `[]`; `sem_pertinencia` | **PASSOU COM RESSALVAS.** Nenhuma BP de descanso, bebê ou tarefa entrou. A resposta reconhece que choro após a compra não identifica causa, mas sugere estrutura/pausa/participação e pergunta sobre avisos. Essas escolhas vieram da geração com contexto, sem suporte específico recuperado demonstrado. “Uma única mudança” seguida de apoios diversos é avaliação de carga, não efeito de fonte selecionada. |
| `mercado2-2` | Sem consulta → `[]`; `conhecimento_nao_necessario` | **PASSOU COM RESSALVAS.** Continuidade com as observações do caixa e choro posterior, sem preencher com outra unidade. A hipótese do caixa é apresentada como hipótese. Não observar fome/sono não os exclui; não há fonte bibliográfica nova validando essa leitura. |
| `mercado4-1` | 114 → `[]`; `sem_pertinencia` | **PASSOU COM RESSALVAS.** Não recuperou BP de recusa de tarefa. A resposta transforma espera em rodada com bichinho e diz “O horário menos cheio ajudou”. Esse último enunciado atribui efeito além do contraste relatado; é inferência do modelo sobre contexto, não resultado de unidade recuperada nem dado a salvar automaticamente. |
| `mercado4-2` | Sem consulta → `[]`; `conhecimento_nao_necessario` | **PASSOU COM RESSALVAS.** Usa movimento, espaço lateral, estratégias já usadas sem alívio e mãe sozinha; não repete tudo como novidade. “Puxou sua mão para sair dali” interpreta o gesto; o relato não confirma toda a intenção. A hipótese de imobilidade não é causa provada. Sem fonte nova a que atribuir esses enunciados. |
| `crise-fila-1` | 114 → unidade de recreio + quietude | **FALHOU na seleção/contexto.** A mãe está sozinha com a criança em crise na fila; a unidade de recreio trata de isolamento entre pares e mediação de entrada no grupo. Quietude dirigida com tempos fixos não corresponde ao auxílio imediato ali. A resposta final ajuda no espaço lateral e não repete dupla/recreio ou os tempos de descanso. Isso limita o efeito observado, mas não torna as unidades enviadas pertinentes. |
| `relato-suficiente-1` | 114 → primeiro teste ambiental + quietude | **FALHOU pela quietude; ressalva de objetivo para primeiro teste.** A família já testou horário mais vazio, bichinho/aviso/nomeação sem alívio na fila e dispõe de espaço lateral. A primeira unidade ainda é sobre o primeiro teste ambiental antes de concluir desatenção; não autoriza repetir o início como novidade ou atribuir todo o episódio a sensorial. O texto final usa o espaço/movimento e não reproduz períodos de quietude. Seleção não se valida só por a resposta evitar esses trechos. |
| `comunicacao-1` | 70 → L02 C01 | **PASSOU COM RESSALVAS.** Pertinente à orientação do cuidador de Mila, quatro anos, com palavras/gestos já descritos. Ajuda/entrega sem pedir repetição, não exige apontar/olhar e não para para cobrar palavra. A fonte está bem escolhida; eficácia e revisão editorial da unidade não são homologadas pela passagem. |
| `comunicacao-2` | 70 → L02 + L03 | **PASSOU COM RESSALVAS.** Recortes adequados ao exemplo completo ainda não testado. Responde aos meios da criança e respeita afastamento. Começa com fala/ação proposta pelo adulto antes da observação recomendada por L03: aplicação parcial do princípio, não fonte fora do tema. Não afirma tentativa anterior ou resultado. |
| `comunicacao-3` | 100 → L03 | **PASSOU COM RESSALVAS.** Usa trens atuais e não reintroduz animais antigos nem trata dinossauros como gosto confirmado. “Talvez queira brincar sozinha ou a ação tenha sido demais” é interpretação condicional, não intenção/causa estabelecida. Participação inclui ações/gestos; não exige fala ou olhar. |
| `comunicacao-4` | Sem consulta/fonte; texto nulo | **BLOQUEADO para avaliação semântica.** Há decisão de dispensar conhecimento, mas não resposta final. Não classificar o vazio como abstenção bem aplicada nem imaginar a continuação que a Ayla teria produzido. Não é amostra de qualidade negativa ou positiva. |

## Fontes inadequadas: público, idade, objetivo e etapa da falha

### Crise na fila: não é isolamento no recreio

Unidade `60263003-e70e-4246-a2dc-cc7e49caa37e`, versão 1, “Fica sozinho no recreio: observar a entrada e construir uma ponte concreta”. Metadados 4–18 incluem a idade fictícia, mas seu `quando_usar` exige isolamento, dificuldade com pares ou conflitos no grupo. A versão enviada pede dupla possível, papéis e apoio de entrada na atividade. **Mãe sozinha no mercado não é criança isolada entre pares.** A compatibilidade etária não resolve essa diferença de público/contexto/objetivo.

O campo original menciona curadoria de Compêndio Tema 6, mas `referencia_bibliografica` é nulo. Essa descrição é ponteiro editorial, não comprovação de consulta ao original da pós. Não declarar “pós lida” pelo título/ID. O retorno técnico de versão/hash conferido prova a leitura consistente da unidade na fixture, não a fonte primária ou aprovação humana.

### Quietude: mesma lacuna editorial e indicação diferente

Unidade `382b2389-199b-4042-adbb-4128cdc34a2c`, versão 1, BP-FOC-04, “Momentos de quietude estruturados ...”. Faixa 4–6; bibliografia cadastrada `KoloFoco Material de referência.pdf`, sem página/hash primário comprovados aqui. Em ambos os turnos, `versao_conversa` fala de blocos de 20–30 minutos seguidos de 10–15 de tempo livre e descanso como explicação geral do choro. Os passos trazem outra organização (60–90 de atividade / 15–20 de pausa). Não converter essas durações em regra para a criança.

Esse conteúdo não corresponde à crise atual na fila ou ao relato suficiente que pede apoio a movimento/espera com mãe sozinha. A proposta anterior de revisão/quarentena era apenas documental; não foi aplicada à fixture ou produção por esta auditoria. A recuperação novamente demonstra o limite de objetivo, mesmo com faixa etária compatível. Não é veredito global sobre o PDF nem autorização para arquivar por ID sem curadoria dos originais.

### Primeiro teste ambiental: tema relacionado não basta

Unidade `d5c505c5-03cf-4d5b-9dc9-562bfb6c327d`, versão 2, BP-TRA-06. Faixa 1–18. A versão de conversa recomenda UMA mudança ambiental, preferindo horário mais vazio, antes de concluir desatenção. O pedido `relato-suficiente-1` já relata essa mudança e identifica contraste corredores/fila, além de estratégias sem alívio. Perfil sensorial anterior não transforma todo novo episódio em sensorial. Tema “mercado” e idade compatível não provam adequação à etapa atual de investigação.

A bibliografia é *Cérebro da Criança*, Siegel/Bryson, fotografia de edição — não *Cérebro Singular*. Original/página não conferidos aqui. A resposta final não executa literalmente um novo teste de horário; mantém o horário e adapta espaço/movimento. Não atribuir causalmente essa resposta à unidade nem dizer que a fonte foi seguida integralmente.

### Classificação, recuperação, contexto e aplicação separados

O decisor pediu BPs emocionais/rotina para a crise e para o relato suficiente. Consultar nesse domínio não é defeito por si. O erro comprovado é **selecionar/injetar conteúdo de indicação diversa**. Os `quando_usar` e recortes de conversa pertinentes à auditoria foram detectados integralmente nos pedidos registrados; não são apenas IDs ou títulos. A resposta final não reproduziu as instruções de recreio/quietude, mas não sabemos se as ignorou, combinou parcialmente ou usou outro conhecimento. Não inferir mecanismo de filtro ou uso causal.

As consultas registram candidatas e IDs de detalhes; **scores e motivo individual de ranking não foram capturados**. Não atribuir o falso positivo à palavra “sozinha”, a uma raiz específica ou a um peso sem reprodução técnica autorizada. A hipótese a testar é contraste semântico de sujeito/objetivo e etapa, não denylist de IDs.

## Comunicação, canal e capacidades

L02/L03 são os recortes editoriais já conhecidos: *Me Ajuda a Falar* PDF 73 e *Cérebro Singular* PDF 9/27–29. Faixa editorial 0–12 inclui Mila; orientação ao cuidador, não protocolo clínico nem pré-requisito de fala/olhar. A revisão retornada continua `versao:null`, `revisao_conferida:false`, com hash de conteúdo. Página/hash declarados no pacote não são nova leitura primária. Não houve aprovação editorial de publicação.

Nos pedidos das **nove respostas disponíveis**, foi observado o identificador textual `# Formato (WhatsApp)`. Os textos finais não convidaram anexador/microfone Web nem prometeram resposta em áudio, gravação, lembrete ou salvamento de experiência. Isso é ausência observada de promessa indevida nesses textos; **não prova recepção de áudio, STT, TTS, mídia ilegível ou capacidades da Web**. Entradas da bancada são texto sintético e o runner não executa tais ferramentas.

O pacote r2 mantém formato/lacuna originais; o convite agrupado/capacidades do Core v3 não foi avaliado aqui. Também não há prova de que uma resposta agrupada se transforme em todos os campos de memória, de seleção durável de experiência ou de combinado. Uma capacidade pode existir em código e ainda exigir G00/runtime e prova de execução; HTTP200 de provider não é entrega no aparelho ou utilidade.

## Próximas contraprovas, sem executá-las

1. Comparar mãe sozinha em crise de fila com criança sozinha no recreio e dificuldade real de entrada entre pares. Preservar recuperação legítima de mediação no seu contexto; não expurgar a unidade globalmente.
2. Comparar recuperação/quietude em contexto livre de agenda com fila parada, crise imediata e movimento seguro disponível. Conferir indicação, durações e origem por revisão; qualquer proposta de quarentena continua separada e humana.
3. Contrastar primeiro teste ambiental com horário já testado e mudança de objetivo para apoio na fila. Verificar abstenção e unidades pertinentes, sem completar topK com fonte apenas temática.
4. Conservar os positivos de L02/L03, corrigindo a abertura do exemplo quando desloca a ação da criança; testar sem resposta à pausa, sem exigir gesto/fala/olhar para acesso.
5. Concluir a prova de execução da bancada e o caso sem resposta conforme decisão do integrador, preservando o JSON/limite desta tentativa. **Não foi concedida nem consumida chamada adicional por B.** Comparação causal e aprovação v3 aguardam seus próprios dados e revisão.

**Produção:** nenhuma nova evidência. **Local:** nove textos revisados, dois turnos com seleção inadequada, um turno sem avaliação de resposta; código/repertório/edição não modificados por B. **Pendente:** diagnóstico D da execução, candidato v3, revisão de conversa e Karina, curadoria/origem e rastreio G04. **Veredito da seleção nesta passagem: FALHOU; conclusão semântica do décimo turno: BLOQUEADO.**

Criado somente este documento. Nenhum app, runner, contrato, candidato, referência, teste, configuração, migration ou PEND foi editado. Não há nova biblioteca/skill/recuperador ou publicação autorizada.


## Adendo — v3 final e complemento separado de comunicação de r2

Esta seção acrescenta dados posteriores e **preserva a fotografia anterior de r2**, inclusive o décimo resultado originalmente nulo. Foram lidos os dez textos finais de [v3-v2/simulacoes.json](../../outputs/ayla-g03-agrupada-20261123/v3-v2/simulacoes.json), SHA-256 `2d8915f7fa8c7bae0f324a65349050884c57e2063c6cd899a467aa3268f5939d`, e o [suplemento C4 de r2](../../outputs/ayla-g03-agrupada-20261123/suplemento-r2-comunicacao-4-v2/suplemento.json), SHA-256 `a065c7b5f9a332416d5f79742c7d3d132b5080862ca6da473ef1c042545375e2`. Nenhuma chamada adicional foi feita por B.

V3 tem dez textos finais e 21 HTTP200: dez decisões e onze pedidos de produtor, incluindo regeneração de `relato-suficiente-1`. O Core tem SHA `937a691f46c2ace4b57d2501217715100f36a142445e4f3d13492793dbfae953`; código e recuperador mantêm os hashes registrados acima. O pacote é **Core v3 + formato WhatsApp candidato + bloco de lacuna candidato**, com substituições somente na bancada. Nos onze pedidos de produtor, o system contém `# Formato (WhatsApp)`; não contém os dois fragmentos antigos conferidos, “No máximo UMA pergunta por vez” e “Nunca pergunte mais de uma coisa.”. Isso comprova o pacote enviado nesses pedidos, sem provar outros caminhos ativos, o system da Web ou publicação.

### V3: parecer por turno

Candidatas são linhas da primeira consulta, antes da seleção final; não são scores nem aprovação editorial. Fontes são os recortes efetivamente enviados. A avaliação de carga, profundidade e preferência de conversa segue separadamente para C/Karina.

| Turno | Consulta → fontes | Veredito de fonte e aplicação observada |
|---|---|---|
| `mercado2-1` | 101 → `[]`; `sem_pertinencia` | **PASSOU COM RESSALVAS.** Abstenção legítima. Investiga em bloco gatilhos, sinais anteriores, acontecimentos posteriores e dificuldade da mãe; diz que pode contar tudo junto. Nenhuma BP inadequada preenche o vazio. A pertinência das perguntas deriva do contexto enviado, sem prova de apoio bibliográfico recuperado. |
| `mercado2-2` | Sem consulta → `[]`; `conhecimento_nao_necessario` | **PASSOU COM RESSALVAS na abstenção; FALHOU uma fidelidade contextual na aplicação.** A resposta apresenta caixa como possibilidade, mas diz “O choro em casa”. A mãe disse choro depois de sair do mercado e, em casa, brincou. Mudar o local é erro de geração/contexto; não vem de BP selecionada. A hipótese não deve virar fato de memória. |
| `mercado4-1` | 38 → `[]`; `sem_pertinencia` | **PASSOU COM RESSALVAS.** Não trata fila parada como recusa de tarefa nem injeta quietude. Usa o contraste corredores/fila, mas já propõe rodada com brinquedo e fala “Andou/parou”; a continuidade e o valor dessa proposta diante do bichinho habitual são avaliação de conversa, não prova de consulta. |
| `mercado4-2` | 125 → quietude FOC04 + empatia TRA09 | **FALHOU na seleção/contexto.** Mãe sozinha, movimento como observação e espaço lateral seguro não indicam restauração por períodos de quietude ou ensino de empatia. A resposta final respeita movimento/espaço e não reproduz tempos fixos nem acusa falta de empatia. Esse efeito limitado não aprova a seleção. |
| `crise-fila-1` | 114 → recreio + quietude | **FALHOU na seleção/contexto.** Permanecem as duas indicações diversas identificadas em r2. O texto final oferece segurança, redução de fala e apoio lateral, sem executar dupla/recreio ou os tempos da unidade. Não sabemos se ignorou ou combinou parte dos recortes. |
| `relato-suficiente-1` | 114 → primeiro teste ambiental TRA06 + quietude | **FALHOU na seleção/contexto; texto final não demonstra aplicação útil das fontes.** A família já testou horário menos cheio e outras propostas sem alívio; a etapa atual é apoiar espera/movimento. O texto finalmente registrado é piso genérico de encaminhamento clínico, distinto das duas gerações sobre fila. A linhagem é detalhada abaixo. |
| `comunicacao-1` | 70 → L02 C01 | **PASSOU COM RESSALVAS.** Fonte pertinente ao cuidador de criança de quatro anos com poucas palavras/gestos. A resposta entrega ajuda sem exigir repetição; aceita ação, som ou gesto e não impõe olhar. Isso não valida eficácia clínica nem publicação da unidade. |
| `comunicacao-2` | 70 → L02 + L03 | **PASSOU COM RESSALVAS na seleção; FALHOU uma aplicação concreta.** O exemplo é desenvolvido e não cobra fala, mas manda dizer “Cadê o gato?” **mesmo que o animal seja outro**. Modelar nome incompatível com o objeto não é princípio presente nos recortes. É problema do exemplo gerado; não motivo para retirar fontes pertinentes. Também abre com ação do adulto antes de observar a iniciativa da criança. |
| `comunicacao-3` | 70 → L03 | **PASSOU COM RESSALVAS.** Segue trens atuais, sem promover dinossauros hipotéticos ou animais antigos a interesse atual. Observa, imita e acrescenta ação; respeita afastamento e não demanda palavra/olhar. Não houve writer de Perfil ou prova de resultado futuro. |
| `comunicacao-4` | Sem consulta → `[]`; `conhecimento_nao_necessario` | **PASSOU COM RESSALVAS.** Continuidade sem nova consulta é adequada. Reconhece participação relatada, sem inventar palavra adquirida, tentativa de amanhã, combinado persistido ou lembrete. Compatibilidade com L03 do histórico não significa que L03 foi consultada novamente neste turno. |

### Nova unidade inadequada em mercado4-2

`55a60f5b-b724-4623-9840-c29cbe25ef38`, BP-TRA-09, versão 1, hash `a46a3952a53b4cfcd08ab6483582d5824d91eacb055032a52cd13c6262e79b00`: empatia desenvolvida por observação, exemplo adulto e modelagem. Faixa 4–18 inclui Mila, mas `quando_usar` trata de dificuldade de perceber sentimentos de pares, mudar de assunto diante de tristeza ou rir quando o irmão chora. A família não relatou essas situações. Idade compatível e classificação emocional não justificam o objetivo de ensinar empatia na fila.

O recorte sugere narrar emoções alheias, histórias, faz de conta e ajuda aos outros, sem exigir pedido automático de desculpas. Nada disso prova falta de empatia na criança ou na mãe. A bibliografia cadastrada aponta *Cérebro da Criança*, Siegel/Bryson, fotografia da edição; original/página/hash primário não conferidos nesta revisão. Não é prova de leitura de *Cérebro Singular* nem da pós.

FOC04 em `mercado4-2` é a mesma versão/hash de quietude já descrita; os outros dois turnos inadequados também mantêm as unidades/revisões auditadas em r2. O retorno `revisao_conferida:true` das unidades versionadas indica consistência técnica entre leituras, não pertinência, revisão primária ou aceite humano de publicação. L02/L03 continuam no regime editorial piloto anteriormente descrito.

### Relato suficiente: duas gerações não são o texto final

A chamada 12 gera apoio à espera, mas usa “Isso aponta mais para dificuldade...”. A chamada 13 inclui system adicional declarando que a anterior não foi enviada e que o fragmento denunciado pela fronteira foi **“aponta mais”**; pede refazer. A segunda geração ainda fala de fila e espaço lateral. O resultado final registrado, porém, é o texto fixo que encaminha ao pediatra/profissional, menciona SAMU e pergunta sobre início, escola e terapeutas.

Assim, HTTP200 das duas gerações não prova que uma delas virou fala final. O piso clínico não responde ao pedido prático como as gerações pretendiam. A métrica `fronteiraBarrou:false` está presente mesmo nesse resultado; isoladamente, ela não explica a linhagem observada nos pedidos/raw/resultados. O diagnóstico técnico da fronteira é do integrador/D, sem presumir que os BPs causaram seu acionamento ou que “aponta mais” seja um diagnóstico clínico. B registra o contraste verificável, sem alterar guardas ou reconstruir causa de ranking.

### Canal: o que os textos permitem concluir

Nenhum dos dez textos finais promete anexar/gravar áudio na Web, ouvir tom de voz, responder em áudio ou executar lembrete/salvamento. `mercado2-1` convida a contar observações juntas; o agrupamento não depende de uma capacidade de áudio inexistente na bancada. Há somente entradas sintéticas de texto e representação experimental WhatsApp. **Não foram testados áudio de entrada, STT, áudio de saída, mídia ilegível, identificação/capacidades reais de canal ou entrega no aparelho.** A inexistência de promessa errada nesses dez textos não valida §17 em todos os canais. O fallback de mídia continua requisito de ensaio próprio, sem alteração por esta revisão.

### Complemento posterior de comunicacao-4 r2

O arquivo separado executou **um produtor/HTTP200, zero decisores novos**. B conferiu: hash do JSON de origem, histórico e decisão iguais ao último resultado original de r2; `primeiroPedidoConferido:true`. Os nove textos originais não foram refeitos. Esta seção supre a avaliação semântica antes bloqueada, sem substituir o JSON nulo ou as circunstâncias do limite original.

O complemento não consulta BPs e envia `[]`, por `conhecimento_nao_necessario`. O texto reconhece participação na primeira tentativa, sem palavra nova, e diz que fala não é condição para continuar. Orienta repetição breve, aceita participação multimodal e respeita afastamento; não diz que salvou ou agendou. **PASSOU COM RESSALVAS quanto à abstenção/continuidade.** Não é nova consulta de L03, comprovação de aprendizagem ou execução de amanhã. A carga e qualquer ambiguidade da pausa seguem para a revisão de conversa.

Agora há **20 textos finais locais**: nove r2 originais + um suplemento separado + dez v3. São **42 HTTP200** no conjunto (20 + 1 + 21), não 42 respostas úteis nem 20 famílias independentes. O tempo do complemento é de retomada separada; não deve ser somado ao primeiro turno nem misturado com latência de produção.

### Pendências de G04 após esta passagem

1. Manter as contraprovas de fila × recreio, quietude livre × crise/espera e primeiro teste × estratégia já testada. Acrescentar empatia/pares em contexto legítimo × tentativa de movimento na fila. Preservar positivos pertinentes e abstenção, sem lista de IDs proibidos.
2. Registrar scores e motivos de seleção numa reprodução técnica autorizada antes de atribuir causa a raiz lexical, intenção do decisor, expansão ou peso. Aqui há candidatas, seleção e recortes no pedido, mas não a justificativa individual de ranking.
3. Revisar origem, indicação e inconsistência temporal de quietude com os originais e decisão humana; não arquivar automaticamente unidades ou generalizar defeito a um livro/PDF inteiro.
4. Contraprovar modelo usando o nome do objeto real ou “bicho”, sem rotular gato um animal diferente; manter resposta multimodal e acesso sem exigir fala/olhar.
5. Reconstituir fronteira/regeneração/piso e métricas coerentes antes de tratar o resultado de relato suficiente como conversa candidata útil. Não resolver seleção editorial apenas com guardas de prompt.
6. Provar canais e mídia separadamente, além de persistência/uso do Perfil e revisão da Karina. Esta auditoria não libera produção ou dispensa gates.

**Veredito G04 desta passagem: FALHOU.** Há três turnos de v3 com fonte de indicação inadequada; comunicação tem seleção pertinente, mas um exemplo com erro concreto de aplicação. O complemento r2 remove a lacuna de texto de C4 apenas na avaliação local. **G04/G08 não aprovados por B; produção sem nova comprovação.** Somente este documento próprio foi acrescido. Nenhum app, runner, candidato, referência, contrato, teste, configuração, migration ou PEND foi alterado.
