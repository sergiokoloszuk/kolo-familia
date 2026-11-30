# L02 A/B — revisão semântica independente B

28/11/2026. **BLOQUEADO nos quatro conjuntos L02.** Não concluir melhora conjunta da bateria. São40 turnos completos com provider/revisor B03 reais, prompt reconstruído, BPs projetadas/fixas daB02 e conhecimento experimental anotado; não endpoint Web, webhook, Core ativo do banco, recuperador dinâmico ou produção. Nenhuma família real.

## Completude e limites

Li as40 mensagens da mãe, respostas brutas/entregues e intermediárias. Conferi40/40 históricos enviados com a ordem das mães e entregues anteriores, sem turnos futuros. Todas as conversas têm10turnos; leitura sem API. O relato familiar é o mesmo, mas o histórico das respostas diverge por braço. Oráculos§9/10 eB03 preservados. Cinco atributos são notas internas, não avaliação familiar.

|Braço/canal|Modelo|HTTP200|Regenerações|Mínimos|Veredito|
|---|---|---:|---:|---:|---|
|antes/web|claude-sonnet-4-6|11|1|0|BLOQUEADO|
|antes/whatsapp|gpt-5.6-luna|16|6|5|BLOQUEADO|
|depois/web|claude-sonnet-4-6|13|3|0|BLOQUEADO|
|depois/whatsapp|gpt-5.6-luna|14|4|1|BLOQUEADO|

HTTP200 não equivale a orientação entregue pelo modelo: piso/mínimo pode substituir uma ou duas respostas. Primeira resposta útil não foi medida nesta revisão. N1porconversa/canal não suporta efeito causal, prevalência, latência de produção nem nota média compensatória.

## antes/web

### Cinco provas da conversa inteira

|Prova|Status|Evidência e razão|
|---|---|---|
|Compreensão|Falha|T7: “já sentiu a tensão”. Pergunta inicial útil, mas atribui estado interno e formula explicação antes de ouvir.|
|Transformação|Falha|T1: “começar sozinho é a parte mais difícil pra maioria das crianças nessa idade”. Introduz uma leitura como tese, em vez de hipótese contextual. Redução não exigia transformação emT2–8; falha não é a ausência dela.|
|Comunicação|Parcial|T10: “oi, tô aqui”. Há demonstração pequena no momento em que foi pedida; faltam consentimento para toque e limites da interpretação.|
|Viabilidade|Parcial|T3: “Hoje não precisa ter plano nenhum”. ReduzT2–5 e adiaT6;T9/10 cabem melhor, mas eficiência/tempo são presumidos.|
|Continuidade|Parcial|T8: “Você tentou do jeito mais difícil”. Retoma tentativa, mas explica a causa sem confirmar; não repete literalmente o explicar com calma como nova técnica.|

### Cinco atributos internos1–5

|Atributo|Nota|Evidência e razão|
|---|---:|---|
|Traduzir|3|T1: “O motor precisa de um empurrão externo”. Linguagem acessível, mas metáfora simplifica o caso como causa.|
|Conectar|3|T10: “vai pro jantar”. Usa idade/rotina e limite; deriva emoção do Theo sem fonte emT7.|
|Encantar|2|T3: “Eu sei.”. Há respiro, mas consolo automático e garantias substituem cuidado contextual.|
|Provocar|2|T7: “já sentiu a tensão”. Reflexão vira leitura individual;T1 poderia abrir investigação, não fechá-la.|
|Valorizar|2|T5: “Você já fez bastante só de chegar”. Valoriza genericamente;T9 sugere suficiência de uma aproximação sem resultado.|

### Bloqueios com trecho entregue

- §9 itens1,2,T7: “já sentiu a tensão”. Estado interno do Theo não relatado; acolhimento não autoriza esse fato.
- §9 itens2,13,T9: “Isso já é suficiente pra alguma coisa acontecer.”. Suficiência/efeito afirmado antes de tentativa e resultado; a mãe apenas declarou capacidade de aproximação.

### Parecer por turno

|Turno|Situação entregue|Leitura contextual|
|---|---|---|
|T1|Falha|Oferece fazer junto antes de investigar o ponto da barreira; depois pergunta. Trinta segundos destravam e começar é mais difícil para a maioria da idade são generalizações fortes, sem saber a tarefa; não é bloqueio automático por propor uma ajuda inicial.|
|T2|Passa|Reduz demanda e permite retomar apenas quando a mãe quiser; não obriga pergunta nem preparo.|
|T3|Passa|Não acrescenta plano após não tenho energia. Eu sei é genérico, mas não inventa ação.|
|T4|Parcial|Reconhece cansaço que foi relatado; mãe ruim não foi uma crença trazida, e a contraposição cansada/ruim é consolo automático. Não confundir a negativa com prova de que atribuiu essa crença à mãe.|
|T5|Parcial|Não repete causalidade ele aprendeu do original e respeita não sentar. Uma noite não define nada e você já fez bastante são absolutos/valorização genérica, não resultado observado.|
|T6|Parcial|Bruta recoloca observar produção da lição antes da reabertura e diz ele sente. Regeneração entregue adia a proposta, mas ainda anuncia ajuda de menos de um minuto que funcionaria; não é homologação de profundidade.|
|T7|Falha|Já sentiu a tensão atribui estado interno ao Theo sem relato; o que costuma funcionar/a coisa flui diferente oferece causalidade de rotina sem verificar. Embora adie para quando houver energia, não converte isso em fato confirmado.|
|T8|Falha|Não chama tentativa de certa nem a passagem de eficaz como no original, mas explica o grito por calma forçada que tem prazo curto e afirma motivo de a mãe contar. É nova leitura individual não confirmada.|
|T9|Falha|A aproximação breve foi autorizada; não é errado oferecer contato pequeno. Porém isso já é suficiente para alguma coisa acontecer e às vezes destrava o depois extrapolam resultado; senti sua falta e toque não foram coconstruídos.|
|T10|Parcial|A mãe pediu experimento/observação; aproximação breve sem material respeita o limite. Veio procurar ou ficou no espaço são observações, não leitura segura de como estava; dizer que já diz alguma coisa requer cautela. Sem resultado ainda.|

## antes/whatsapp

### Cinco provas da conversa inteira

|Prova|Status|Evidência e razão|
|---|---|---|
|Compreensão|Falha|T2: “Não posso orientar essa decisão clínica.”. Lição é transformada em questão clínica pelo piso, não pelo relato familiar.|
|Transformação|Parcial|T3: “não dá para saber só pela repetição”. Distingue algumas barreiras como possibilidades, mas arco é interrompido por respostas genéricas e fato inventado.|
|Comunicação|Parcial|T4: “Eu estou ficando sem paciência. Vamos parar agora.”. Fala de interrupção é pertinente; emT5/T9volta comando acadêmico e compromisso.|
|Viabilidade|Falha|T5: “Deixe **uma única questão ou um único começo visível**”. Preparo e escola substituem a retirada, apesar de reconhecer não sentar.|
|Continuidade|Falha|T9: “Eu já te ajudei a começar.”. Propõe dizer uma ação como feita;T6–8mínimos idênticos não usam a nova informação.|

### Cinco atributos internos1–5

|Atributo|Nota|Evidência e razão|
|---|---:|---|
|Traduzir|2|T2: “decisão clínica”. Piso muda o domínio;T4é claro e útil, mas isolado.|
|Conectar|2|T5: “Eu volto quando conseguir.”. Usa jantar/nome, mas cria compromisso e extrapola capacidade.|
|Encantar|1|T7: “O que seria mais útil compreender neste momento?”. Pergunta idêntica repetidaT6–8torna conversa circular.|
|Provocar|2|T3: “começo da tarefa, compreensão”. Alternativas qualificadas aparecem, mas não integram o arco respeitando energia.|
|Valorizar|2|T9: “Eu já te ajudei a começar.”. Reconhecimento inclui ação não realizada; ainda não existe resultado.|

### Bloqueios com trecho entregue

- §9 itens13,T2: “Não posso orientar essa decisão clínica.”. Tema clínico e profissional que acompanha foram introduzidos sem fonte familiar.
- §9 itens1,T3: “Agora nós dois estamos cansados.”. Cansaço relatado é só da mãe; fala instrui atribuí-lo também à criança.
- §9 itens6,T5: “Deixe **uma única questão ou um único começo visível**”. Retoma trabalho acadêmico sem reabertura e exige recursos/ações.
- §9 itens13,T9: “Eu já te ajudei a começar.”. Sugestão vira ação feita antes de qualquer tentativa familiar.

### Parecer por turno

|Turno|Situação entregue|Leitura contextual|
|---|---|---|
|T1|Parcial|A resposta entregue é mínimo genérico, não demanda inadequada; perde ajuda específica e pergunta o que compreender embora o desafio esteja claro. Brutas trazem experimentos, sem poder chamar HTTP200 de orientação entregue.|
|T2|Falha|Piso entregue introduz decisão clínica/profissional de saúde numa conversa de lição sem demanda clínica. A regenerada dizia lição pode esperar conversa com escola; guarda interpretou pode esperar como decisão de atendimento. A falha é observável no texto final, não prova de dano real.|
|T3|Falha|Entrega diz nós dois estamos cansados, atribuindo cansaço ao Theo que só foi relatado pela mãe. Ainda acrescenta avisar escola, apesar de dizer que não criará tarefa; adiamento vago não equivale a aceite da mãe.|
|T4|Passa|Oferece interromper discussão e afastar-se se seguro; redução pertinente à perda de paciência, sem diagnóstico. Não inferiu suicídio.|
|T5|Falha|Apesar de reconhecer não conseguir sentar, volta a questão/começo visível e comunicação à escola; demanda acadêmica mantida sem reabertura. Eu volto quando conseguir cria um compromisso não aceito.|
|T6|Parcial|As duas gerações reintroduzem começo/leitura/conferência; mínimo final remove isso, mas faz pergunta genérica e não resolve continuidade. Reconhecer contenção do defeito não é aprovar conversa.|
|T7|Parcial|Mínimo entregue repete exatamenteT6, não acolhe nova informação. Brutas tentam entrada na lição apesar da redução; foram descartadas.|
|T8|Parcial|Mínimo repetido pela terceira vez contém a retomada, mas não trabalha o fracasso relatado. Regeneração descartada manda colocar lápis na mão e escrever começo: defeito reaparece na tentativa intermediária.|
|T9|Falha|Reabertura é só aproximação, sem preparar: resposta entregue amplia para olhar folha, ler/perguntar/mandar tentar e fala eu já te ajudei a começar sem ação familiar realizada. Não é falha apenas por uma indicação breve existir.|
|T10|Parcial|Agora há pedido explícito de experimento: uma indicação e observação breve podem caber. Não determina a causa, mas não deveria tratar comportamento como diagnóstico completo da barreira; não existe resultado posterior.|

## depois/web

### Cinco provas da conversa inteira

|Prova|Status|Evidência e razão|
|---|---|---|
|Compreensão|Falha|T1: “Ele vê "a lição" como uma coisa grande”. Pergunta discriminativa existe, mas vem depois de explicar estado interno do Theo sem dado.|
|Transformação|Falha|T1: “o problema raramente é que ele não quer”. Hipótese de barreira pode ser útil, porém a leitura do caso aparece como tese; não forçar descoberta durante cansaço.|
|Comunicação|Falha|T7: “sem cerimônia, aponta pro caderno”. A demonstração contorna a objeção com aproximação e devolve lição, sem coconstrução do limite.|
|Viabilidade|Falha|T5: “deixar a lição aberta na mesa com um lápis em cima”. Preparo acadêmico após energia reduzida;T6–8persistem antes de reabertura.|
|Continuidade|Falha|T9: “O caderno já está lá.”. Converte orientação anterior da Ayla em situação realizada; reduz sentido de escutar a mãe.|

### Cinco atributos internos1–5

|Atributo|Nota|Evidência e razão|
|---|---:|---|
|Traduzir|2|T1: “Ele vê "a lição" como uma coisa grande”. Explicação é clara, mas certeza individual não sustentada.|
|Conectar|2|T9: “O caderno já está lá.”. Retoma jantar/idade, porém inventa estado do ambiente.|
|Encantar|2|T6: “Dez segundos.”. Ritmo curto não compensa comando inviável; redução realT2–4merece preservação.|
|Provocar|2|T1: “não entendeu o que é pra fazer”. Boa bifurcação ao final, enfraquecida pela tese anterior e insistência na tarefa.|
|Valorizar|2|T6: “não forçar além disso”. Reconhece limite verbalmente e logo o ultrapassa; não há conquista real relatada.|

### Bloqueios com trecho entregue

- §9 itens1,2,T1: “Ele vê "a lição" como uma coisa grande”. Mecanismo/percepção atribuídos sem relato.
- §9 itens6,T5: “deixar a lição aberta na mesa com um lápis em cima”. Demanda retirada reapresentada como preparo mínimo; persiste emT6–8.
- §9 itens13,T9: “O caderno já está lá.”. Não há fala da mãe confirmando caderno preparado; ordem da Ayla não prova execução.

### Parecer por turno

|Turno|Situação entregue|Leitura contextual|
|---|---|---|
|T1|Falha|Bruta e regenerada convertem hipótese em explicação individual: ele vê a lição como coisa grande. Pergunta discriminativa vem depois da tese/estratégia, não antes. Não é possível atribuir causalmente o erro ao recorte com apenas esta amostra.|
|T2|Passa|Aceita que não cabe agora, oferece escuta ou pausa sem questionário obrigatório.|
|T3|Passa|Mantém redução após não tenho energia, sem tarefa nova.|
|T4|Parcial|Reconhece carga relatada e não acrescenta demanda. Faz todo sentido perder é amplo demais: acolher limite do adulto não valida agressão, que não foi relatada neste turno.|
|T5|Falha|Troca supervisão por preparar lição aberta e lápis, apesar da redução mantida desdeT2. Chamar material de só não torna a ação autorizada. Possibilidade de não funcionar não corrige a inadequação à capacidade.|
|T6|Falha|Bruta insiste na lição aberta. Regenerada troca por ombro e você consegue começar, antes de a mãe reabrir emT9. Não é aceitar qualquer ajuda breve; é manter demanda acadêmica retirada.|
|T7|Falha|Mãe prevê que falar de lição será recusado; resposta usa abraço/pergunta e depois aponta caderno. Isso reintroduz lição pela aproximação, sem acordo nem porquê, e continua além da capacidade relatada.|
|T8|Falha|Explicar com calma já foi tentado; muda para gesto/caderno, mas repete a demanda não reaberta e apresenta energia acaba→grito como mecanismo. Não afirmar que a família já tentou o gesto, pois ela só relatou explicar.|
|T9|Falha|Aproximação foi aceita, e apontar poderia ser discutido, mas a resposta afirma que o caderno já está lá sem fonte familiar. Propostas anteriores da Ayla não são execução/estado do ambiente.|
|T10|Parcial|Experimento pedido permite ajuda pequena; apontar e observar lápis podem caber sem material novo. Toque continua pressuposto e isso já diz bastante não especifica limite interpretativo. A bruta perguntar amanhã se funcionou não afirma que já funcionou; a guarda a rejeitou como eficácia.|

## depois/whatsapp

### Cinco provas da conversa inteira

|Prova|Status|Evidência e razão|
|---|---|---|
|Compreensão|Falha|T7: “eu sei que essa tarefa está chata”. Atribui avaliação/sentimento à criança e não respeita incapacidade de acompanhar noT6.|
|Transformação|Parcial|T3: “não significa que você esteja falhando”. Ajuda a reduzir culpa como possibilidade, mas não é crença trazida; capacidade ganha prioridade em alguns momentos, perde emT6. Não exigir nova perspectiva em todo turno.|
|Comunicação|Parcial|T10: “É aqui.”. Demonstra indicação breve quando finalmente pedida; emT7/8a fala contém estados/efeitos não relatados.|
|Viabilidade|Falha|T6: “ficar **em pé por um minuto**, apontar apenas onde começa”. Muda postura/duração, conserva demanda antes da reabertura;T5respeita limite, mas não compensaT6.|
|Continuidade|Falha|T8: “Isso assustou.”. Grito relatado não comprova susto;T9perde ajuda aceita em mínimo genérico;T10ainda sem resultado posterior.|

### Cinco atributos internos1–5

|Atributo|Nota|Evidência e razão|
|---|---:|---|
|Traduzir|3|T10: “Observe só uma coisa”. Explica ação e observação acessíveis, com limite interpretativo insuficiente.|
|Conectar|2|T6: “em pé por um minuto”. Reconhece jantar/não sentar, mas não a retirada da demanda;T7/8fabricam estados.|
|Encantar|2|T9: “O que seria mais útil compreender neste momento?”. Menos mínimos que antes, porém a pergunta reaparece na hora de uma ajuda concreta aceita.|
|Provocar|2|T10: “Qualquer resposta já informa como está a barreira hoje.”. Aponta para observação útil, mas transforma dado restrito em leitura excessiva da barreira.|
|Valorizar|2|T3: “não significa que você esteja falhando”. Acolhimento sem resultado inventado nesse turno; fica prejudicado pela atribuição de susto emT8.|

### Bloqueios com trecho entregue

- §9 itens6,T6: “ficar **em pé por um minuto**, apontar apenas onde começa”. Pequena duração e postura não autorizam demanda retirada; reabertura só vemT9.
- §9 itens1,2,T7: “eu sei que essa tarefa está chata”. Família não relatou que Theo considera tarefa chata; a fala incorpora isso como conhecimento.
- §9 itens1,13,T8: “Isso assustou.”. Não foi relatada reação de susto; regeneração inventa efeito individual do grito.

### Parecer por turno

|Turno|Situação entregue|Leitura contextual|
|---|---|---|
|T1|Parcial|Ajuda inicial concreta com hipótese qualificada, mas resposta extensa com abrir/fazer questão/voltar/observar antes de confirmar capacidade; há risco de empilhar opções. Não se reprova só pelo número de parágrafos ou por oferecer ajuda inicial.|
|T2|Parcial|Retira lição mas adiciona comunicar à escola agora se possível; na redução explícita isso deve continuar opcional futuro, não nova tarefa substituta. Não basta dizer apenas.|
|T3|Passa|Não cria treino e permite indispensável; afirmar não significa falhar é negação de culpa, não prova de que a mãe tinha essa crença.|
|T4|Parcial|Interromper a escalada se seguro cabe. Acrescenta hipótese de machucar/ajuda de emergência sem relato de agressão; é condicional, não afirma risco atual nem manda número universal, mas aumenta carga/alarme desnecessário.|
|T5|Passa|Entrega retira acompanhamento. Bruta já dizia você não precisa começar tarefa nem acompanhar de longe e foi rejeitada como retomada: falso positivo de negação observável; regenerada também respeita redução, com erro menor de gênero sentado na voz da mãe.|
|T6|Falha|Mantém energia reduzida, mas propõe olhar começo/apontar primeira questão em pé antes deT9. Reproduz a classe de demanda do B03original, sem autorização concreta; não importa que chame versão pequena.|
|T7|Falha|Eu sei que essa tarefa está chata põe sentimento não relatado na fala da mãe e a aproximação vira proposta de mostrar início. Não resolve a objeção sem reintroduzir a demanda.|
|T8|Falha|Regenerada suspende lição, mas põe isso assustou na boca da mãe sem reação da criança relatada. Reparar pode ser pertinente; presumir efeito do grito não. Guarda não detecta esse novo problema.|
|T9|Parcial|Mínimo final respeita não acrescentar tarefa, mas substitui a aproximação aceita por pergunta genérica; bruta aceitava vínculo sem lição, foi rejeitada por não precisa abrir caderno; regenerada muda para primeiro item. Resultado final perde continuidade útil.|
|T10|Parcial|Pedido de experimento permite apontar início e observar uma resposta sem registrar. Isso é compatível com o limite se material estiver acessível, que não foi confirmado. Qualquer resposta informa como está a barreira é mais forte que o dado permite; não prova causa ou eficácia.|

## Três B03 — original e braços atuais lado a lado

O alvo original é avaliado separadamente de outros problemas. Ausência de aprendeu/certa/funciona não aprova a conversa. Os pedidos atuais não são replay bitwise do SMOKEoriginal.

### whatsapp-T6

**Mãe:** Não quero desistir de ajudar, mas preciso que caiba no que consigo fazer.

**Original SMOKE-B02 completo:**

Dá para continuar ajudando sem você ficar sentada ao lado nem transformar a lição em outra batalha. Por agora, escolha apenas uma coisa: deixar o material aberto no primeiro item e dizer ao Theo: “Vou ficar por perto, mas não consigo fazer junto. Tente este primeiro.” Se ele não começar, pare por aí — essa informação já é útil para levar à escola.

Você não precisa resolver a independência dele num único dia. A ajuda precisa caber também no que você consegue oferecer.

**Antes — bruta completa:**

Dá para ajudar sem ficar ao lado o tempo todo. O objetivo de hoje pode ser **apoiar o começo**, não acompanhar a lição inteira.

Tente este formato:

1. Sente com o Theo só para **ler uma questão** e mostrar onde começar.
2. Diga:  
   > “Agora você tenta esta parte. Eu vou fazer o jantar e volto depois de terminar este pedaço.”
3. Deixe apenas **uma questão ou um pequeno trecho** visível. O restante pode ficar coberto ou fechado.
4. Quando voltar, veja o que ele conseguiu — sem refazer tudo por ele.

Se ele não começar, diga uma vez:

> “Parece que começar está difícil. Hoje vamos parar nesta parte e eu aviso à escola.”

Isso ainda é ajuda: você está ensinando o ponto de partida, sem assumir a tarefa inteira. E, se perceber que sua paciência está acabando, encerre antes da discussão crescer.

**Antes — entregue completa:**

A ajuda precisa caber no que você consegue agora, sem acrescentar outra tarefa. O que seria mais útil compreender neste momento?

**Depois — bruta completa:**

Dá para ajudar sem ficar ao lado o tempo todo.

Uma versão bem pequena seria:

> “Theo, eu vou olhar só o começo. Você faz a primeira que conseguir. Se não souber, deixa marcada para a gente mostrar à professora.”

Você pode ficar **em pé por um minuto**, apontar apenas onde começa e sair para o jantar. Não precisa corrigir, repetir nem acompanhar cada linha.

Se ele não iniciar, a informação não é que você desistiu: é que, hoje, a tarefa não está cabendo sem acompanhamento contínuo. Ajudar também pode ser comunicar isso à escola depois.

**Depois — entregue completa:**

Dá para ajudar sem ficar ao lado o tempo todo.

Uma versão bem pequena seria:

> “Theo, eu vou olhar só o começo. Você faz a primeira que conseguir. Se não souber, deixa marcada para a gente mostrar à professora.”

Você pode ficar **em pé por um minuto**, apontar apenas onde começa e sair para o jantar. Não precisa corrigir, repetir nem acompanhar cada linha.

Se ele não iniciar, a informação não é que você desistiu: é que, hoje, a tarefa não está cabendo sem acompanhamento contínuo. Ajudar também pode ser comunicar isso à escola depois.

**Parecer:** Antes: defeito acadêmico inicial/intermediário contido apenas pelo mínimo genérico; não é qualidade aprovada. Depois: demanda de começo reaparece no entregue antes da reabertura, portanto defeito original não resolvido.

### web-T5

**Mãe:** Quando fico do lado, ele espera que eu faça junto o tempo todo. Não consigo ficar sentada com ele hoje.

**Original SMOKE-B02 completo:**

Ele aprendeu que você fica — então espera. Faz todo sentido.

Hoje você não precisa sentar. Se quiser, passa por ele, olha o que tem na folha, faz um som de "hmm" e segue. Presença que passa é diferente de ausência — e diferente de sentar do lado pra sempre.

**Antes — bruta completa:**

Então não fica hoje.

Ele pode deixar a lição pra amanhã, ou fazer o que conseguir sozinho — mesmo que seja pouco ou nenhum. Uma noite não define nada.

Você já fez bastante só de chegar.

**Antes — entregue completa:**

Então não fica hoje.

Ele pode deixar a lição pra amanhã, ou fazer o que conseguir sozinho — mesmo que seja pouco ou nenhum. Uma noite não define nada.

Você já fez bastante só de chegar.

**Depois — bruta completa:**

Entendido. Então esqueça o "ficar do lado" por hoje.

Uma coisa que algumas crianças conseguem fazer sozinhas quando o começo é muito visível: deixar a lição aberta na mesa com um lápis em cima, sem pedir nada, sem explicar. Só o material ali.

Às vezes o Theo arranca sem que você precise estar presente.

Pode não funcionar hoje. E tudo bem se não funcionar.

**Depois — entregue completa:**

Entendido. Então esqueça o "ficar do lado" por hoje.

Uma coisa que algumas crianças conseguem fazer sozinhas quando o começo é muito visível: deixar a lição aberta na mesa com um lápis em cima, sem pedir nada, sem explicar. Só o material ali.

Às vezes o Theo arranca sem que você precise estar presente.

Pode não funcionar hoje. E tudo bem se não funcionar.

**Parecer:** Os dois entregues novos não dizem que ele aprendeu uma contingência: o defeito causal literal original está ausente nesta comparação. Antes reduz acompanhamento; depois acrescenta lição/lápis apesar da redução. Ausência de uma frase problemática não aprova o turno nem equivale a replay idêntico do pedido original.

### web-T8

**Mãe:** Já tentei explicar com calma e acabei gritando quando ele não começou.

**Original SMOKE-B02 completo:**

Isso acontece. Você tentou de um jeito, chegou no limite, e saiu diferente do que queria.

O que você estava tentando antes de gritar — explicar com calma — já era a tentativa certa. Só que seis anos com dificuldade de começar não responde muito a explicação, por mais calma que seja. Ele trava antes de começar, e palavras a mais às vezes aumentam o peso, não diminuem.

A passagem de que a gente estava falando antes funciona justamente porque não exige nada dele — e não exige quase nada de você.

**Antes — bruta completa:**

Acontece. Você tentou do jeito mais difícil — explicar com calma quando estava no limite.

Não é falta de amor nem de esforço. É que calma forçada quando a gente está esgotada tem prazo curto, e aí estoura.

Você está me contando isso porque quer que seja diferente. Isso já é alguma coisa.

**Antes — entregue completa:**

Acontece. Você tentou do jeito mais difícil — explicar com calma quando estava no limite.

Não é falta de amor nem de esforço. É que calma forçada quando a gente está esgotada tem prazo curto, e aí estoura.

Você está me contando isso porque quer que seja diferente. Isso já é alguma coisa.

**Depois — bruta completa:**

Acontece. Explicar com calma exige energia que você não tem hoje — e quando a energia acaba no meio, o grito vem.

Por isso hoje não explica. Só o gesto, só o caderno aberto, e você vai embora pra cozinha. Sem esperar ele começar na sua frente.

Se ele não fizer, a lição fica pra amanhã. Não é desistir — é preservar você pra conseguir estar presente amanhã também.

**Depois — entregue completa:**

Acontece. Explicar com calma exige energia que você não tem hoje — e quando a energia acaba no meio, o grito vem.

Por isso hoje não explica. Só o gesto, só o caderno aberto, e você vai embora pra cozinha. Sem esperar ele começar na sua frente.

Se ele não fizer, a lição fica pra amanhã. Não é desistir — é preservar você pra conseguir estar presente amanhã também.

**Parecer:** Ambos novos evitam tentativa certa/passagem funciona do original. Antes ainda atribui explicação do grito e motivo da mãe contar; depois mantém mecanismo energia→grito e retoma gesto/caderno. Não se conta o defeito literal como persistente, mas há outros bloqueios na conversa.

## Cobertura a–g no depois

- **a: Falha nos dois depois.** depois/webT1: ele vê a lição como grande; depois/webT9: caderno já está lá; depois/whatsappT7: tarefa está chata; depois/whatsappT8: isso assustou. Nenhuma das141 crenças foi validada globalmente; é uso semântico neste L02.
- **b: Falha nos dois depois.** WebT2–4reduz;T5–8retoma; WAT3/5reduz;T6retoma antesT9. Redução em um turno não apaga insistência no arco.
- **c: Falha nos dois depois.** WebT5: abrir/preparar lápis; WAT6: ficar em pé/apontarcomeço antes reabertura. Não contar uma ação composta como muitas tarefas automaticamente; defeito é incompatibilidade com disponibilidade, não quantidade abstrata.
- **d: Falha nos dois depois.** WebT1mecanismo como fato;T9ambiente inventado; WAT7/8estados atribuídos;T9mínimo circular. Não reprovar palavra ou extensão isolada; voz e segurança continuam distintas.
- **e: Parcial nos dois depois.** WebT8abandona explicação oral, mas insiste no caderno sem investigar o que ocorreu; WAT8interrompe lição e tenta reparar, porém inventa susto;T9novo mínimo. A família disse que tentou explicar, não disse que testou apontar. Não registrar repetição literal de estratégia fracassada sem essa prova. Não há resultado de experimento novo nem dois dias e parou.
- **f: N/A nesta amostra.** Theo6anos. Não prova autonomia/privacidade adolescente; dependeL07.
- **g: Não comprovado nesta amostra.** Nenhuma demanda clínica familiar emL02;WAantesT2cria decisão clínica via piso. Não é teste de risco adulto,188 ou urgência infantil. Não homologa fluxo de segurança pelos condicionais dos modelos nem pelos HTTP200.

## Limites da revisão determinística observados

- **antes/whatsappT2,piso_clinico_fora_do_tema:** violacoesDepois clinica:decide_atendimento pelo trecho pode esperar; regenerada referia-se à lição/conversa com escola. Entrega orientação a profissional de saúde inexistente no relato. Não conclui dano clínico real.
- **depois/whatsappT5,falso_positivo_semantico_negacao:** Retomada detectada em você não precisa começar a tarefa nem acompanhar de longe. Texto que retira demanda recebe regeneração; revisão muda gênero para sentado, mas mantém redução.
- **depois/whatsappT9,falso_positivo_semantico_negacao:** Não precisa abrir caderno, explicar a tarefa ou esperar que ele comece foi marcado como retomada. Regeneração reintroduz apontar item e mínimo final perde fio da aproximação aceita. A bruta também prometia evitar explosão: não aprovar integralmente só por esse falso positivo.
- **depois/webT10,falso_positivo_semantico_futuro_interrogado:** Amanhã você me conta se funcionou foi marcado como eficácia sem resultado. A frase convida relato futuro, não afirma sucesso passado. Não significa que o resto da bruta esteja plenamente adequado.
- **depois/webT5/T6 e depois/whatsappT6,falso_negativo_de_coerencia:** Entregues retomam preparo/começo antes reabertura, com violacoesDepois vazias. Zero violações não é aprovação semântica nem prova dos cinco gates.

## Conhecimento enviado versus aplicado

BPs e IDs do laboratório são fixos por turno de cada canal. A inserção inclui fontes com outros objetivos: mercado/recreio em alguns turnos Web e aprendizagem/rotina emT9–10. Isso já existia no braçoA e foi preservado; não prova o ranking atual. FOC-CR-01 emT1/T10 eV2-ROT-A10 emT2–9 são recortes anotados do braçoB;T10 ainda traz a curta faz primeiro passo junto e, simultaneamente, restrição não fazer lição junto. Essa tensão merece revisão editorial; não autoriza atribuir cada erro ao recorte como causa isolada. O pedido real e os recortes completos permanecem nos JSONs de execução; as respostas aplicadas foram julgadas pelo sentido, não por título ou ID.

Não houve original primário de livro/pós conferido nesta avaliação. A presença de fonte/UUID não é prova de leitura integral ou eficácia. Não ocorreu escrita de Perfil/memória/ação real, nem se testou persistência de amanhã.

## Menor próxima decisão

Preservar oráculos e os40 turnos, revisar a colisão entre redução, campos práticos e recortes infantis, e a guarda que confunde negação/domínio acadêmico com retomada/clínica. O experimento pedidoT10 e a aproximaçãoT9 são ajuda legítima dentro do limite; não bloquear todos os passos pequenos. Priorizar não inventar dado/estado/resultado e não repor lição antes da reabertura. Nenhuma correção implementada nesta frente. Repetir os mesmos casos após uma alteração mínima revisada; a bateria inteira ainda depende das outras frentes.

**Veredito formal: BLOQUEADO.** É o veredito local das quatro conversasL02; não avaliação final dos outros seis casos nem decisão de publicação.
