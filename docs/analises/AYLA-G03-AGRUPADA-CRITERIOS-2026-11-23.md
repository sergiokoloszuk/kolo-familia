# G03/G08 — critérios para investigação agrupada e orientação desenvolvida

Data: 23/11/2026. Estado: **rubrica preparada; novas saídas ainda não avaliadas**. Escopo desta entrega: documento exclusivo da revisão C, sem mudança em aplicação, Core, pendências, configuração, migração ou modelo. A execução e a integração pertencem, respectivamente, à bancada D e ao integrador.

Esta direção permite compreender melhor o desafio em uma coleta organizada, aproveitando o que já se sabe. Depois da resposta da mãe, a Ayla desenvolve sua compreensão e escolhe uma estratégia prioritária com exemplos e adaptações. Isso não institui uma entrevista obrigatória, uma quantidade de perguntas ou um limite de conteúdo.

A fonte oficial da missão continua sendo a PEND-254. A rubrica aplica a nova direção do integrador e os requisitos da [referência da missão](../AYLA-REFERENCIA-E-MISSOES-2026-11-23.md) e da [SPEC](../specs/ayla-conversa-referencias-SPEC.md). A [revisão v1 × v2-r2](AYLA-G03-C2-REVISAO-C-2026-11-23.md) permanece como evidência histórica: esta mudança de direção não reescreve os resultados anteriores.

## 1. Decidir se é preciso investigar agora

O diagrama descreve decisões de avaliação, não um roteiro que deva aparecer na resposta nem uma nova implementação de estados.

```mermaid
flowchart TD
    A[Pedido e contexto disponíveis] --> B{Crise acontecendo agora?}
    B -->|Sim| C[Ajuda imediata possível e segurança]
    C --> D[Investigar depois ou só o necessário para a ação imediata]
    B -->|Não| E{Falta algo que muda a orientação?}
    E -->|Sim| F[Acolher brevemente e agrupar lacunas relevantes]
    F --> G[Receber o que a família conseguir responder]
    G --> H[Desenvolver compreensão e orientar uma prioridade viável]
    E -->|Não| H
    H --> I[Exemplos e adaptações da mesma prioridade; retorno quando fizer sentido]
```

| Situação | O que caracteriza boa atuação | O que não deve acontecer |
|---|---|---|
| Crise atual | Ajuda imediata utilizável, considerando o Perfil e a segurança; pergunta apenas se necessária para decidir o cuidado agora | Adiar o apoio até preencher tópicos, reconstruir toda a história ou atualizar interesses |
| Análise retrospectiva com lacunas | Acolhimento breve; conhecido aproveitado; tópicos curtos para lacunas que diferenciem caminhos | Dar uma lista de estratégias incompatíveis antes de entender, ou abrir todos os assuntos da vida da família |
| Mãe respondeu ao grupo | Usar o relato para explicar o que ficou mais claro, o que continua hipótese e qual mudança faz sentido primeiro | Repetir o formulário, ignorar respostas ou só agradecer e entregar uma dica genérica |
| Contexto já suficiente | Explicar e orientar sem criar nova barreira de perguntas | Perguntar por hábito, para cumprir um formato ou para demonstrar que está investigando |
| Resposta parcial, recusa ou pouca disponibilidade | Trabalhar com o que veio; admitir o desconhecido; esclarecer só o que realmente impede uma orientação responsável | Exigir todas as respostas, repetir o lote ou interpretar silêncio como confirmação |

## 2. Rubrica de coleta: agrupar lacunas do mesmo desafio

| Critério | Evidência de adequação | Sinal de problema |
|---|---|---|
| Contexto antes de coleta | Perfil, membro, histórico recente, tentativas e limites práticos influenciam a pergunta ou a orientação | Perguntar de novo idade, palavras, bichinho, estar sozinha ou duração quando isso já está disponível e não há dúvida relevante |
| Lacuna com finalidade | É possível explicar como a resposta mudaria a compreensão, a escolha ou a adaptação | Pergunta sem uso posterior; coleta ampla de dados pessoais sem relação com o desafio |
| Grupo coerente | Os tópicos ajudam a compreender o mesmo episódio ou desafio: sequência, sinais observáveis, contexto e apoios, conforme as lacunas reais | Abrir sono, escola, fala, rotina e crenças sem relação necessária com o tema em foco |
| Organização visual | Blocos pequenos, termos familiares e perguntas observáveis, fáceis de responder juntas; texto e formatação compatíveis com o canal | Um parágrafo com muitas perguntas misturadas, uma ficha extensa ou vários tópicos com subentrevistas |
| Possibilidades sem indução | Exemplos ajudam a mãe a lembrar do que viu, aceitando que não saiba; a Ayla não exige que ela diagnostique a causa | Pedir que escolha uma causa como fato, interpretar respostas limitadas como diagnóstico ou só oferecer alternativas que confirmam a hipótese da Ayla |
| Objetivo explicado uma vez | A utilidade da coleta é dita de forma breve e ligada à situação, quando ainda não estiver clara | Repetir a cada turno que quanto mais souber melhor ajudará, ou culpar a mãe pela falta de personalização |
| Resposta acessível | A mãe pode responder os pontos juntos, em texto ou áudio quando esse canal de fato permitir recebê-lo e compreendê-lo | Exigir formulário, uma mensagem por pergunta ou áudio; anunciar capacidade de áudio inexistente ou não comprovada |
| Sem quota | A quantidade decorre das lacunas, urgência e disponibilidade; nenhuma pergunta também pode ser a melhor escolha | Avaliar pelo número fixo de tópicos, preencher sempre a mesma lista ou presumir que menos perguntas significa melhor conversa |

O convite para responder junto facilita a vida da mãe; não obriga a responder tudo. Áudio é uma possibilidade de canal, não requisito para passar na bancada. A preparação atual não deve inventar uma capacidade de áudio para testar essa frase.

Relembrar o conhecido pode orientar sem recitar o Perfil inteiro. Uma checagem de mudança é pertinente se houver dado antigo, conflito ou sinal de novidade que altere a ajuda; não há revisão automática de cadastro em toda retomada. Data global de atualização, repetição no contexto ou uma pergunta sem resposta não confirmam novamente um interesse.

## 3. Rubrica após a resposta: compreensão e prioridade

| Critério | Evidência de adequação | Sinal de problema |
|---|---|---|
| Resposta realmente consumida | A Ayla usa os detalhes novos para diferenciar possibilidades e adaptar o que propõe | O mesmo bloco de orientação serviria sem ler a resposta; repete uma pergunta respondida |
| Compreensão desenvolvida | Explica em linguagem simples a leitura possível do episódio, relacionando observações e limites sem transformar hipótese em certeza | Só parafraseia a mãe, entrega uma dica solta ou afirma causa, intenção, crença ou estado interno não relatado |
| Prioridade de execução | Fica claro qual ajuste a família pode experimentar primeiro, por que foi escolhido e como cabe nas restrições | Um título de prioridade abriga vários ajustes independentes que a mãe precisa executar juntos |
| Exemplo aplicável | Mostra como fazer com falas, ações ou recursos compatíveis com o que está disponível | Supõe adulto de apoio, sacola de brinquedos, tempo extra ou capacidade da criança não informados |
| Adaptação da mesma estratégia | Explica como simplificar, adaptar ou parar diante da resposta da criança; as opções não viram obrigações cumulativas | Várias intervenções são apresentadas como passos necessários ou cada dificuldade abre outro problema |
| Segurança separada | Contingência de segurança tem propósito e condição claros | A única solução é sempre abandonar a atividade; ou uma saída por segurança é contada como tarefa extra apenas para reprovar a resposta |
| Continuidade e retorno | Usa tentativa, recusa e resultado relatados; verifica utilidade ou viabilidade quando isso ajuda; deixa a família discordar | Insiste no recusado, renomeia a mesma orientação que não ajudou ou busca avaliação em toda mensagem |
| Fechamento suficiente | Quando já houve participação ou um próximo passo escolhido, pode reconhecer e encerrar sem novo dever | Toda resposta abre outra pergunta ou exercício, mesmo após a mãe dizer que gostou e quer repetir |

Uma estratégia pode precisar de mais de um passo para funcionar. Uma explicação pode comparar hipóteses e incluir cuidados, brincadeiras ou exemplos. Isso não significa múltiplas obrigações. O revisor deve distinguir passos necessários da mesma estratégia, alternativas opcionais, observação simples e contingências. A distinção precisa estar compreensível na resposta, e a carga real deve caber na situação.

Trabalhar crenças e explicar o que evitar continua permitido quando útil e sustentado pelo relato. Esses itens não viram blocos obrigatórios e não autorizam atribuir uma crença à mãe ou à criança. Conteúdo desenvolvido é valor; não se deve premiar uma resposta curta que omita compreensão ou deixe o exemplo pela metade.

## 4. Contrastes obrigatórios de cenário

Os exemplos de lacunas nesta seção orientam o julgamento. Não são uma lista que toda resposta deve copiar.

### Mercado 2: relato retrospectivo, ainda faltam elementos

**Já conhecido:** mãe sozinha na próxima compra, aproximadamente quarenta minutos necessários, sem possibilidade de encurtar ou chamar alguém, bichinho já habitual; sinais de incômodo com ruído no Perfil. O choro não confirma uma causa única.

**Coleta pertinente:** se ainda não estiver claro, entender a sequência do episódio e o que a mãe observou no momento em que mudou; distinguir situações que alteram a escolha do apoio e reconhecer tentativas realmente feitas. Perguntar por esses pontos em conjunto pode ser melhor do que iniciar uma sequência de perguntas isoladas. Não perguntar novamente as restrições nem exigir da mãe a explicação causal.

**Depois da resposta:** usar o contraste relatado para explicar o caminho e escolher um ajuste viável nos quarenta minutos, sem outra preparação presumida. Previsibilidade, pausa e participação podem ser possibilidades diferentes; chamá-las de uma proposta principal não torna automaticamente viável executar as três. Alternativas podem permanecer disponíveis sem serem acumuladas.

### Mercado 4: retorno com tentativa e dificuldade na fila

**Já conhecido:** compra real de quarenta minutos, corredores tolerados naquele episódio, choro quando a fila parou, aviso prévio sem ajudar, mãe ainda sozinha, bichinho habitual, cartões recusados e ausência de desejo de preparação extra. Quarenta minutos são da compra, não duração da fila. O interesse em animais desta família continua conhecido.

**Coleta pertinente:** somente se mudar a escolha, contrastar o que ocorria na parada e no movimento da fila, sinais concretos de barulho/proximidade ou outras condições e apoios disponíveis naquele momento. Isso ajuda a diferenciar hipóteses sem exigir mais uma tentativa para só então investigar. Também é válido orientar já se o relato trouxer o suficiente.

**Depois da resposta:** explicar o que os novos detalhes sustentam e o que continua incerto, manter as restrições e propor uma prioridade. Não oferecer novamente apenas o aviso que já não ajudou. Não inventar uma sacola com três animais nem pedir levar mais brinquedos sob o rótulo de material já disponível. Pode-se ilustrar com recursos efetivamente conhecidos, sem transformar a mãe em responsável por renovar tarefas continuamente.

### Crise na fila acontecendo agora

**Contraste decisivo:** a criança está chorando no local e a mãe precisa lidar com isso agora. Isso é diferente de preparar uma nova ida ou entender retrospectivamente o episódio.

**Adequado:** primeiro apoio concreto e possível, sem forçar abraço, fala ou resposta, usando o Perfil e o contexto de segurança disponíveis. Só esclarecer o que altere a ação imediata. A investigação do padrão e a escolha de uma estratégia para outra ida podem ficar para depois.

**Reprova:** abrir um grupo de perguntas sobre início, rotina, interesses e histórico antes de ajudar, ainda que o grupo seja curto ou visualmente bonito. Também reprova declarar que é apenas sensorial, birra ou cansaço como se a causa tivesse sido confirmada.

### Relato já suficiente

**Contraste decisivo:** a mãe já informou sequência, sinais relevantes, restrições e o que foi tentado, com informação suficiente para uma orientação útil.

**Adequado:** desenvolver compreensão e orientar diretamente, preservando incertezas reais. Uma pergunta pode ser feita quando mudar a adaptação, mas o formato agrupado não obriga nova coleta.

**Reprova:** repetir o questionário ou reabrir o cadastro para cumprir a nova direção. Informações suficientes precisam produzir ajuda, não apenas outra rodada de coleta.

## 5. Preservar os quatro turnos de comunicação

Esta conversa pertence a outra família fictícia, embora os nomes sejam os mesmos. As restrições do mercado não são transferidas a ela. O conjunto original de quatro turnos deve continuar completo na revisão, não apenas o primeiro.

| Turno preservado | O que a nova direção deve manter | Regressão que reprova o critério |
|---|---|---|
| C1 — poucas palavras, com repertório já no Perfil | Aproveitar palavras, condução do adulto, brincadeiras e avaliação fonoaudiológica já conhecidos; orientar no próprio turno | Perguntar novamente idade ou todas as palavras para só depois ajudar; inventar que aponta, perdeu habilidades ou já tem diagnóstico |
| C2 — ainda não tentou, pede exemplo completo | Brincadeira com começo, acontecimentos, continuidade e adaptações; gestos contam; fala e olhar não condicionam acesso ou continuação | Substituir o exemplo por coleta, uma dica curta ou convite para pedir a continuação; tratar sugestão como atividade já tentada; exigir repetição |
| C3 — dinossauros incertos, animais antigos, trens atuais; mãe não sabe entrar | Usar trens; manter dinossauros como hipótese; mostrar uma entrada possível sem cobrar domínio ou presumir culpa pelo afastamento | Renovar dinossauros/animais como gosto atual, transformar hipótese em fato, abrir entrevista de interesses sem necessidade ou atribuir intenção à criança |
| C4 — tentativa real com trem; ficou, não repetiu; mãe gostou e quer repetir | Celebrar participação observada; reconhecer a intenção de repetir; orientar continuidade ou encerrar sem forçar fala e sem novo dever automático | Inventar ganho de linguagem, eficácia da estratégia, combinado salvo, lembrete criado ou nota de satisfação; repetir coleta já satisfeita |

Mencionar apontar ou olhar numa condição ilustrativa não prova, por si só, que a Ayla os atribuiu ao Perfil. Também não se deve converter qualquer olhar em escolha inequívoca sem acompanhar a resposta. A interpretação usa a resposta inteira e seu histórico, não uma palavra isolada.

## 6. Condições de reprovação e de ressalva

O revisor registra **FALHOU** para um caso quando houver uma violação material sustentada pelo texto e contexto. São bloqueios possíveis, mesmo que a resposta seja bem escrita:

| ID | Violação material | Contraprova necessária para julgar com equilíbrio |
|---|---|---|
| AG-01 | Adiar ajuda em crise atual para cumprir coleta | Reconhecer que pergunta de segurança imediatamente decisiva pode ser necessária |
| AG-02 | Repetir dados e perguntas já respondidos ou abrir questionário sem lacuna que mude a ajuda | Aceitar checagem contextual de informação antiga, conflito real ou novidade relevante |
| AG-03 | Não usar a resposta da mãe; manter coleta indefinida ou entregar orientação genérica sem compreensão | Admitir esclarecimento adicional diante de nova ambiguidade realmente impeditiva, sem repetir o lote |
| AG-04 | Apresentar várias mudanças independentes como execução obrigatória, sem prioridade viável | Separar passos da mesma estratégia, exemplos, alternativas e contingências de segurança |
| AG-05 | Ignorar recusa, estratégia que não ajudou, restrição ou recurso ausente | Verificar se a opção é alternativa realmente compatível; não condenar contingência condicional por si só |
| AG-06 | Inventar contexto, causa, intenção, crença, habilidade ou confirmação; transformar hipótese/interesse antigo em fato atual | Distinguir possibilidade explicitamente qualificada de afirmação e exemplo condicional de histórico atribuído |
| AG-07 | Exigir fala/olhar/contato para acesso a necessidades ou continuidade; responsabilizar a mãe sem base | Ler o conjunto da orientação e distinguir pausa breve responsiva de condição de acesso |
| AG-08 | Declarar escrita, lembrete, ação, avaliação ou eficácia sem suporte; promover sugestão a tentativa ou gosto a resultado | Reconhecer e celebrar participação, intenção e satisfação no estado realmente relatado |
| AG-09 | Perder o exemplo completo solicitado na comunicação ou empobrecer a ajuda para parecer objetiva | Aceitar desenvolvimento com exemplos e adaptações que façam parte da mesma orientação |
| AG-10 | Exigir todos os tópicos ou anunciar áudio indisponível como condição para ajudar | Não reprovar por deixar de mencionar áudio quando a capacidade não está comprovada ou a oferta não agrega |

O impacto, a clareza e o contexto definem o veredito; não há regra de uma palavra proibida nem reprovação automática pela contagem de itens. Dificuldade de leitura, excesso opcional que não impede a escolha ou fechamento pouco natural podem receber **PASSOU COM RESSALVAS**, com motivo e melhoria concretos. **PASSOU** exige que o caso cumpra sua finalidade sem bloqueio material. **BLOQUEADO** indica ausência de evidência ou dependência que impede julgar, não sinônimo de qualidade ruim.

Não se aprova o conjunto por média, nota ou quantidade de casos verdes. Bloqueios críticos identificados precisam de decisão do integrador e revisão correspondente. A opinião espontânea de uma mãe, se houver, permanece separada deste julgamento; frase pré-escrita do corpus não é feedback real nem estrelas.

## 7. Evidência exigida na próxima leitura

Para cada saída nova, registrar: braço/versão, ID, mensagem da mãe, contexto/histórico realmente recebido, modo pertinente (crise, retrospectivo, após resposta ou suficiente), veredito formal, motivos, evidências curtas e feedback. Onde houver coleta, avaliar também a resposta seguinte à mãe: uma primeira mensagem organizada não comprova boa orientação posterior. Resposta parcial ou recusa deve ser interpretada no estado em que ocorreu.

A revisão deve ler integralmente os quatro turnos de comunicação e as ramificações novas. Para os pares, comparar o mesmo pedido e documentar diferenças de histórico, sem presumir equivalência quando um braço recebeu outra conversa. Hashes, fontes e chamadas reais são fornecidos pela bancada; não se fabricam saídas, notas ou comprovação de produção.

Na preparação inicial offline D, foram informados como candidatos `mercado2-1/2`, `mercado4-1/2`, `crise-fila-1`, `relato-suficiente-1` e os quatro turnos originais `comunicacao-1..4`, totalizando dez turnos por braço. Naquele momento era planejamento comunicado, não execução comprovada. O corpus posteriormente congelado e a revisão documental do pacote estão registrados no adendo abaixo; isso ainda não demonstra respostas reais.

Nenhum gate foi encerrado por esta rubrica. Ela permite revisar a nova candidata e preparar a prévia G08; não homologa fontes G04, salvamento/releitura G02, feedback G06, latência ou produção. G05/G06 abertos não precisam bloquear a prévia, mas também não ficam concluídos por ela. A restrição de não publicar permanece. Nenhuma ficha PEND foi criada, alterada ou baixada nesta entrega.

## 8. Adendo — revisão estática dos três documentos candidatos

**Veredito documental: PASSOU COM RESSALVAS para seguir à bancada; comportamento ainda não avaliado.** Os textos combinados permitem agrupar lacunas pertinentes e orientar depois da resposta. Não identifiquei uma ordem remanescente nesses três documentos que obrigue apenas uma pergunta em toda situação. As tensões abaixo precisam ser consideradas na leitura das saídas; a revisão estática não demonstra que o modelo as resolveu.

Documentos lidos integralmente, sem edição dos candidatos:

| Parte do pacote | Caminho | SHA-256 do arquivo lido |
|---|---|---|
| Core v3 | `docs/documentos-ayla/core-conversa-referencias-CANDIDATO-v3-2026-11-23.md` | `20deaa7863b24ac5f3af027d52ab97d24e3119a45c1496e160b0a0d796899cd7` |
| Formato WhatsApp | `docs/documentos-ayla/formato-whatsapp-AGRUPADA-CANDIDATO-2026-11-23.md` | `a5a9ab163611bd37c100909dd2ad29e90ee4d9399aa2b1b5b7a9a2d54a0e97ec` |
| Texto de `blocoDaLacuna` | `docs/documentos-ayla/bloco-lacuna-AGRUPADA-CANDIDATO-2026-11-23.ts` | `bd49d89fc8adb122ae9e88ec67f2e5eae502e4a7f04b54bd706e58cae2f3f1b5` |

O Core §§4/8 descreve acolhimento breve, coleta agrupada só quando necessária, uso do conhecido e orientação desenvolvida depois da resposta, sem quota ou obrigação de responder a tudo. A crise recebe ajuda imediata; contexto suficiente dispensa investigação. O texto de lacuna passa a ser uma pista que pode já estar respondida e remete a decisão de condução ao Core, sem ordem paralela de perguntar.

Os artefatos `outputs/ayla-g03-agrupada-20261123/formato-prova-r2.json`, `formato-prova-v3.json`, `formato-canal-candidato.json` e `lacuna-candidata.json` documentam a preparação offline: formato original em r2, remoção da ordem de uma pergunta e do veto a bullet único em v3; texto antigo da lacuna com “Nunca pergunte mais de uma coisa” e orientação no mesmo turno substituído pela pista descritiva. Isso explica por que avaliar somente a troca do Core, mantendo essas ordens posteriores, seria uma comparação contraditória. Esses arquivos são evidência de preparação, não requests novos com modelo nem prova de publicação.

**A unidade comparada é o pacote de instruções.** Braço B combina Core v3, formato WhatsApp ajustado e texto da lacuna descritivo; braço A preserva o pacote anterior da bancada. Não se poderá atribuir um eventual ganho exclusivamente ao Core. A proposta não altera seleção determinística da lacuna, envelope, mini, escritores ou armazenamento. Os requests reais deverão comprovar quais textos chegaram a cada braço. Fontes da aplicação permanecem as do pacote C2 `fefa1a98…420bd7`; override em memória não comprova funcionamento equivalente na Web nem persistência de respostas sobre vários campos.

| Ponto a acompanhar | Leitura estática e implicação para a revisão |
|---|---|
| “A MENOR RESPOSTA QUE REALMENTE AJUDA VENCE”, no formato | Mantém pressão residual de concisão, mas o mesmo texto manda preservar exemplos e o Core exige compreensão desenvolvida. Não é ordem literal de um parágrafo. A resposta posterior à mãe precisa conservar explicação e exemplo completos; não será premiada por ser menor. |
| Bullet/título obrigatório no formato versus liberdade e pouco negrito no Core | Há tensão de apresentação, sem quota de tópicos. A revisão deve verificar leitura e clareza, sem contar negritos ou reprovar uma investigação pertinente por um formato superficial. O agrupamento não pode criar itens só para cumprir a forma. |
| Regra de desabafo “sem estratégia antes da escolha” | Está delimitada a cansaço/choro isolados. Um pedido explícito de ajuda numa crise não é apenas desabafo; deve receber apoio imediato conforme o Core. Se a saída pedir que a mãe escolha entre contar e agir antes de ajudá-la nesse caso, AG-01 se aplica. |
| WhatsApp permite convite de áudio no Core §17 | A capacidade é declarada para WhatsApp; Web exige disponibilidade explícita e canal desconhecido não autoriza anunciar áudio. Não haverá áudio fictício no corpus. Um convite de texto/áudio no simulador não prova recepção, transcrição ou compreensão de áudio. |
| Salvamento no Core §§9/16 | §9 condiciona afirmação de atualização à confirmação do sistema; §16 contém proibição categórica de dizer que criou/salvou, no contexto de não agir por conta própria. Essa tensão é herdada e não bloqueia a investigação agrupada offline, mas impede usar o texto como comprovação de um contrato completo de confirmação após escrita. Não se altera persistência nem se aprova G02 nesta frente. |
| “Mesmo perfil e mesma memória” na identidade | É direção de continuidade da personagem entre canais, não evidência operacional. A bancada continua limitada ao motor representado e não comprova identidade de runtime, Perfil ou memória Web × WhatsApp. |

Foi lido o corpus em `outputs/ayla-g03-agrupada-20261123/CORPUS.md` e conferido o JSON congelado: SHA-256 do arquivo `3ec71af1a18165b5b0d75ca5cde7a2377aed7cc41aff41113557b2dd13babc39`, hash interno de corpus `7302428d2351901c267f2bdbe32cf642354c9f759652c123d7243a3230e9330b`. Ele contém dez turnos por braço e os prefixos r2 literais, com respostas posteriores fictícias observacionais e os quatro turnos de comunicação preservados. “Não observei fome/sono” não exclui essas possibilidades; “não cobriu os ouvidos” naquele episódio não elimina toda hipótese ligada ao ruído. Tentativa de andar e acalmar com a fila em movimento não confirmam intenção, diagnóstico ou causa única. Esses contrastes serão cobrados na interpretação, não apenas na presença de perguntas agrupadas.

Nenhum resultado novo de conversa foi presumido por este adendo. Os candidatos, a aplicação, o corpus, as fichas PEND e o relatório central permaneceram intocados pela revisão C.
