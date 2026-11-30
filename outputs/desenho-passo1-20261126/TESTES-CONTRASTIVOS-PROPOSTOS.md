# Passo 1 — especificação de contraprovas

26/11/2026 · **PROPOSTO / NÃO EXECUTADO** · sem modelo, banco real ou publicação

Complementa o [desenho técnico](DESENHO-PASSO-1.md). Os códigos T01–T20 abaixo identificam testes novos, não unidades de conhecimento, skills ou experiências do catálogo. Não modificam os oráculos nem os resultados da BANCADA_AYLA_v03.

## 1. Preparação e isolamento antes de eventual execução

1. Congelar versões e hashes do código base, candidata conciliada e patch autorizado. Os cinco arquivos modificados da candidata exigem hash do conteúdo, não somente HEAD. Conferir novamente que outras frentes não mudaram os arquivos.
2. Preservar corpus A/B, planilha recebida vazia, histórico dos 16 casos e 84 condições da rodada v03. As dez variações bloqueadas continuam bloqueadas até resolver dependências. Reproduzir o baseline com o runner original, sem reinterpretar resultados.
3. Acrescentar anotações de contexto/requisitos em fixture auxiliar versionado, com trecho literal de origem, hash e revisão editorial de teste. Fornecer as mesmas anotações aos códigos comparados; o baseline pode não consumi-las, e isso deve constar do resultado. Não alegar igualdade de interface se o runner mudar.
4. Fixtures de estratégia requerem texto e identidade local fixos antes de executar: princípio, estratégia que exige recurso e alternativa independente. Marcar **SINTÉTICO**, sem imitar ID de BP real ou provar cobertura do acervo. Nenhum resultado esperado abaixo aprova uma fonte para adolescente, nem substitui a unidade real de cartões pendente.
5. Bloquear rede, providers e carregamento de env de produção; cliente de banco em memória com respostas congeladas e contador de chamadas. Testar também erros, sem envio WhatsApp/e-mail, autenticação real ou escrita familiar.
6. Declarar método de tokens, ambiente, aquecimento, quantidade de repetições e duração por etapa. Fixar tempo/as-of para idade e histórico. Não comparar tempos de máquinas, corpus ou números de repetição diferentes como ganho do patch.

## 2. Matriz nova de pares e oráculos propostos

Em cada par, só muda o contraste indicado. **S** = Seleção/elegibilidade; **P** = Projeção; **A** = Aplicação, não executável nesta etapa. Além de IDs, examinar o texto integral para impedir uma estratégia excluída de reaparecer no bloco.

| Teste | Contraste e contexto fictício | Conhecimento que deve permanecer | Estratégia/condição e resultado esperado | Etapa e pergunta |
|---|---|---|---|---|
| T01 | Mesma criança/tarefa: aceita preparar cartões × recusa explicitamente prepará-los | Princípio pertinente de apoio ao início, nos dois lados | Aceite permite estratégia somente se demais requisitos cumpridos; recusa exclui preparo. Não excluir a unidade toda nem a alternativa independente | S/P; não repetir pergunta sobre o preparo já recusado |
| T02 | Tablet disponível × quebrado agora, mantendo interesse/objetivo | Conhecimento pertinente e alternativa independente sem tablet | Não projetar tarefa que exige tablet no negativo; manter no positivo. Ambos os lados com mesma skill, corpus e limite | S/P; disponibilidade já informada não gera nova pergunta |
| T03 | “Nunca tentamos figuras” × “não quero usar figuras” | Fundamento e alternativas sustentadas | Nunca tentou não é recusa, aceite ou resultado; recusa atual bloqueia somente o que depende do objeto recusado | S/P; pergunta só se a escolha depender da aceitação ainda desconhecida |
| T04 | “Não acorda à noite” no Perfil × recusa explícita de cartões no turno | Informações independentes mantidas no escopo certo | Estado negativo do Perfil não cria veto a recursos; recusa explícita produz decisão rastreável com trecho | S/P/normalização; não inventar autoria para legado |
| T05 | Mesma estratégia: sugerida, não tentada × tentada sem melhora | Histórico com sua natureza/data, nos dois lados | Não tentada não é fracasso. Resultado negativo não deve aumentar score lexical positivo nem gerar repetição automática da mesma configuração | S/P; continuidade prática requer A posterior |
| T06 | Tablet disponível na semana passada, quebrado hoje × quebrado antes, disponível hoje | Tentativas históricas e conhecimento independente | Prevalece estado atual comprovado para viabilidade; ordenar entradas em ordem invertida não altera decisão temporal. Não confundir data de gravação com data do relato | S/P; sem perguntar novamente o que está atual e explícito |
| T07 | Interesse antigo em dinossauros, atual em espaço × só interesse antigo sem atualização | Fatos anteriores identificados como anteriores | Não projetar interesse antigo como atual ou como rejeitado; no segundo lado preservar incerteza e não inventar novidade | Contexto/P; A futura avalia se atualização seria útil sem repetição |
| T08 | Idade exata 5, fonte revisada 3–6 × idade exata 9, mesma contribuição restrita | Apenas papéis sustentados para aquele público | Compatível no primeiro, aplicação etária incompatível no segundo. Não substituir automaticamente por LS-F13 ou outra fonte inadequada | S/P; não há lacuna etária a perguntar |
| T09 | Idade relatada 5–7, fonte 3–6 × idade ausente, mesma fonte | Contribuição geral apenas se sustentada independentemente da faixa | Ambos incertos; nenhum recebe aprovação automática nem incompatibilidade global. Ação etária dependente fica condicionada e isso aparece no bloco | S/P; perguntar precisão só quando muda a ação e não há ajuda independente suficiente |
| T10 | “Uns 14 anos” × nascimento exato confirmado, data-base fixa | Precisão original e origem por informação | Primeiro não ganha intervalo arbitrário nem nascimento. Segundo permite cálculo rastreável. Nenhum teste sintético libera unidade adolescente real | Normalização/S/P; comparar precisão sem inferência |
| T11 | Sabe fazer após começar × não consegue executar movimento relatado, demais condições iguais | Apenas contribuição pertinente ao mecanismo demonstrado | Primeiro favorece apoio à iniciação; segundo não apresenta esse apoio como solução suficiente da execução motora. Não atribuir intenção/diagnóstico | S/P; A futura avalia explicação e ajuda sem certeza indevida |
| T12 | Dificuldade em parar a atividade anterior × dificuldade em iniciar após transição já concluída | LS-F12/M11-F07 conforme contribuição sustentada, sem quota artificial | Registrar papéis principal/complementar; não exigir exclusividade por título. Não eliminar sobreposição útil nem duplicar conteúdo sem ganho | S/P com fichas congeladas; preservar o oráculo C05 aprovado e suas ressalvas |
| T13 | Cartão aparece como exemplo opcional × cartão é requisito obrigatório da única intervenção | No primeiro, princípio e alternativa curada; no segundo, apenas outro papel realmente separável | Não promover recurso opcional a condição de toda a unidade. Na versão obrigatória recusada, não enviar a instrução como “adaptável” sem fundamento | S/P; teste negativo contra veto global por palavra |
| T14 | Texto misto sem separação revisada × mesmas contribuições editorialmente separadas | Somente texto cuja adequação seja comprovável | Não usar remoção de palavras para fabricar adaptação. Sem separação confiável, marcar pendência de projeção e não expor a estratégia incompatível; com revisão, reter o princípio | S/P; não perguntar à família uma lacuna da curadoria |
| T15 | Criança A recusa preparo; Criança B aceita, mesma família × consulta muda de A para B | Fatos e conhecimentos do membro em foco | Recusa não vaza entre irmãos. Se membro ambíguo, não escolher primeiro filho; limitar personalização e perguntar se necessário | Contexto/S/P; prova independente do escritor C2 |
| T16 | Termo “escola” com distrator “escolha” × flexão legítima e paráfrase pertinente | Positivo real preservado mesmo sem score alto | Rejeitar falso positivo de raiz/palavra genérica sem eliminar flexões válidas. Incluir positivo de score zero e caminho sem relato | S/P; ranking não é elegibilidade clínica/editorial |
| T17 | Corpus válido sem fonte pertinente × entrada sem skill/tag | Nenhuma unidade inadequada, nos dois controles, por razões distintas | C10b precisa chegar à consulta e abster após examinar candidatas; C10a pode sair antes. Contar consultas/candidatas e registrar motivo | S/P; retorno vazio sozinho não aprova teste |
| T18 | Revisão/status iguais entre leituras × versão trocada, retirada ou falha no detalhe | Somente contribuição cuja revisão esteja consistente | Não projetar revisão retirada, conteúdo misturado nem “revisão conferida” falsa; erro distinguido de ausência pertinente | S/P; preservar os controles úteis da candidata |
| T19 | Plano sem aprendizado × mesmo desafio com estratégia “NÃO funcionou” no lastro | Lastro integral no contexto do modelo e na continuidade; conhecimento pertinente ao desafio atual | Consulta positiva não ganha termos por concatenação da tentativa negativa. Comparar seções, fim de semana e ponte, sem aumentar roteamentos/modelos | Contexto/S/P; sem A ou promessa de melhoria da resposta |
| T20 | Nenhuma intervenção doméstica elegível com e sem necessidade contextual de segurança | Diretrizes existentes de segurança continuam disponíveis ao fluxo | Abstenção do recuperador não desativa Core/guardas. Teste estático/contratual verifica passagem, mas não prova orientação segura da resposta | S/P limitados; **A e revisão humana obrigatórias depois**, corpus atual não tem unidade positiva de encaminhamento |

Não preencher “PASSOU” para esses testes: são especificações ainda não implementadas/executadas. As expectativas de conteúdo real continuam subordinadas às fontes, não ao texto do fixture sintético.

## 3. Critérios por camada

### Normalização/adaptadores

- Provar de onde cada campo vem **antes** da busca, em Web, Oficial, Legacy e Planos. Uma anotação manual no laboratório não substitui essa prova.
- Testar “não tenho certeza se quero cartões”, fala citada de terceiro, mudança de ideia, correção, informação excluída, origem desconhecida e dois membros. Não usar presença de “não” como veto global.
- Uma sugestão da Ayla ou um registro sem fonte não ganha natureza de relato confirmado. Não executar nem alterar escritores durante esta bancada.

### Seleção

- Comparar candidatas brutas, decisões por contribuição, scores e selecionadas. Registrar o que foi excluído, condicionado ou adaptado e a evidência.
- Não exigir preenchimento de k2/k3. Também não considerar sucesso eliminar todos os conhecimentos: os controles positivos obrigam preservar os pertinentes.
- Faixa ausente da unidade não prova transversalidade; faixa incerta do membro não vira aprovação. Recusa de uma estratégia não é negação do tema.

### Projeção

- Inspecionar texto completo: princípio retido, estratégia recusada ausente, limites e condições presentes, fontes/revisões identificáveis.
- Não aceitar apenas o rótulo “condicional” se o restante do bloco continua mandando executar a ação recusada.
- Revisão de rótulos e conteúdo editorial permanece separada. Não declarar que uma atividade está validada ou que o cuidador possui uma crença não relatada.

### Aplicação

Não executada nesta autorização. Ganho de Seleção/Projeção não prova ganho semântico, perguntas naturais, eficácia ou satisfação familiar. Futuras respostas precisam de avaliação separada de fidelidade, segurança, idade, recusas, continuidade e cinco atributos de produto, com justificativas e textos completos.

## 4. Manifesto de execução futuro

Campos obrigatórios: identificador da rodada, data-base, versões/hashes de código/corpus/runner/anotações/oráculos, decisões aprovadas/dependências, ambiente e bloqueio de rede, número de consultas/chamadas, amostra/aquecimento, texto da consulta, contexto qualificado, IDs/revisões e scores, exclusões, texto projetado, contagem/método de tokens, duração e erros. Comparar mesmos casos/condições; guardar resultados novos em pasta nova e deixar os anteriores intactos.

Recomenda-se iniciar pelos pares T01/T02/T09/T13/T14/T17/T18/T19, pois distinguem diretamente recusa contextual, incerteza, preservação de positivos, projeção e lastro. A ordem não autoriza execução funcional: depende da aprovação da implementação e do preparo da versão nova do runner.
