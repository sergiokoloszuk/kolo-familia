# Ayla referência da conversa e missões de entrega

Versão 14, atualizada em 26 de novembro de 2026. Responsável pelas decisões de produto: Karina. Público: produto, engenharia, curadoria e avaliação da Ayla. Risco CRÍTICO, pois envolve orientação por IA, dados comportamentais de crianças, mais de um canal e materiais persistentes.

**Estado atual — publicação isolada comprovada:** PR166/merge
`8a18707de242ca877842bf102b7dba08e47d1eaa` servido nos dois domínios às23h27
BRT,health200/db.ok. Recorte da entrada Web, sem nova conversa, migração,
livros ou alteração comercial.61/61afetados e CI aprovados; smoke autenticado
de escrita/retomada ainda falta. Pacote integrado05 local:4762pass/0fail/7skip,
tipos/lint/build0 e15avisos.0/11gates encerrados. A prova anterior de duas respostas com
fonte pós e HTTP real FALHOU na avaliação semântica integral; fonte no pedido
não significa aplicação fiel. [Ciclo e evidências](analises/AYLA-CICLO-PUBLICACAO-ENTRADA-2026-11-25.md).

**Reconfirmação operacional — 26/11, 07h41 BRT:** os dois domínios
voltaram a responder HTTP200, `main`/`production`, `db.ok=true` e o mesmo
merge `8a18707de242ca877842bf102b7dba08e47d1eaa`. Evidência:
`outputs/ayla-integrada-v4-20261123/root/health-publico-20261126-pos-pr166-03.json`.
Reconfirma o deploy do recorte; não substitui smoke autenticado nem homologa
a candidata de conversa. O quadro de gates permanece inalterado.

**Comparação integrada — 26/11, pacote05:** Core v3 e v4 agora têm30 textos
finais completos,62HTTP200 (15decisores e16produtores por braço), duas gerações
descartadas incluídas e471.630tokens. Há150notas internas de Traduzir,
Conectar, Encantar, Provocar e Valorizar; não são avaliações de famílias.
As candidatas v3 e v4 receberam o veredito **FALHOU na homologação integrada**: inferências além
dos relatos, sobrecarga inicial e três unidades inadequadas selecionadas em
quatro turnos finais. Os dois descartes foram falsos positivos clínicos em
espera cotidiana: v3/crise-fila-1 e v4/mercado4-2. Não houve nova publicação
nem promoção ou retirada editorial.

Os32 pedidos produtores preservaram identidade, idade, interesses e histórico;
as18 continuações receberam a resposta final anterior do próprio braço.
Isso não prova salvamento ou memória entre sessões. Sofia chega ao modelo
com idade declarada aproximada e DOB nulo, mas a consulta encaminha apenas
`anosExatos=null`: fontes com faixa são excluídas antes do ranking. Em v3/Lili3
também houve `sem_skill`. Não inventar nascimento ou remover proteção etária
para encobrir a lacuna. Candidatas partem das mesmas fixtures, mas decisões
estocásticas e respostas anteriores próprias diferenciam as trajetórias;
esta amostra não demonstra superioridade causal ou latência de produção.

O pacote técnico mantém4762pass/0fail/7skip, tipos/lint/build0 e15avisos;
aprovação técnica local não compensa falhas de conversa e referências.
G08 tem prévia disponível para Karina; G03/G04 falharam na homologação.
O recorte PR166/`8a18707` continua sendo o único publicado, confirmado às07h41
BRT nos dois domínios. **0/11gates integralmente encerrados.**
[Relatório integrado e limites](analises/AYLA-COMPARACAO-INTEGRADA-PACOTE05-2026-11-26.md) ·
[B: fontes](../outputs/ayla-integrada-v4-20261123/b/avaliacao-fontes-comparacao05.md) ·
[C: contexto](../outputs/ayla-integrada-v4-20261123/c/validacao-contexto-comparacao05.md) ·
[D: diálogos completos](../outputs/ayla-integrada-v4-20261123/d/dialogos-completos-comparacao05.md) ·
[D: notas e pareceres](../outputs/ayla-integrada-v4-20261123/d/avaliacao-semantica-comparacao05.md).

**Autorização posterior — 25/11:** Karina autorizou publicação incremental e
validação em produção, informando que a plataforma não está sendo usada.
Essa autorização supera a restrição anterior de esperar a revisão das
simulações para qualquer publicação; não equivale a aprovação dos gates,
prova de ausência de usuários, aprovação editorial automática ou confirmação
de capacidades ainda não implementadas. O próximo recorte de publicação é
a correção isolada da entrada Web. Manter isolamento comercial, testes com
dados fictícios, confirmação de operações, fontes rastreáveis e rollback.
Não aplicar o pacote maior sem verificar sua dependência de schema.
O estado histórico descrito abaixo permanece datado, sem ser promovido a
prova atual por esta autorização.

**Adendo V5 — avaliação, sem implementação funcional:** Web primeiro;
vários planos ativos por criança, um prioritário, sem pausa automática;
Olhares completos por padrão e guia opcional; Perfil sem Certo/Mudou por
item; quantidades de conteúdo variáveis; Evolução também pela conversa
livre. Reusar conversas, planos, memória, skills e recuperação existentes.
A transposição literal dos anexos falhou na revisão; a direção passou com
ressalvas. Primeira correção recomendada: alvo e recibo da mensagem inicial
Web; depois um percurso completo com conteúdo fundamentado, escolha,
gravação e retomada. Não executar os 12 prompts automaticamente nem
substituir a missão por uma reformulação visual. Quadro e critérios em
[avaliação integrada V5](analises/AYLA-V5-AVALIACAO-INTEGRADA-2026-11-25.md).
Os onze gates continuam abertos; a experiência V5 ainda não foi implementada.

## 1 O resultado que queremos

**Regra-mor de qualidade: Traduzir, Conectar, Encantar, Provocar e Valorizar.**
A Biblioteca organiza e sintetiza referências com origem e limites; Ayla
transforma conhecimento pertinente em compreensão, histórias, práticas,
conversas e descobertas com a cara de cada família. As capacidades orientam
o diálogo inteiro, sem cinco blocos obrigatórios. Singularidade aparece nos
detalhes reais, interesses, recursos e conquistas conhecidas, não em elogio
genérico. A pessoa deve poder levar a descoberta para a vida fora da tela.

Toda nova simulação recebe notas internas 1–5 por capacidade, com evidência,
versões e limites; N/A e não verificável não viram zero. Fidelidade,
fundamentação, viabilidade, continuidade e segurança preservam critérios
próprios. Encanto alto não compensa erro crítico; nota interna não é avaliação
de família real. [Direção, rubrica e critérios](analises/AYLA-DIRECAO-DE-QUALIDADE-E-GATES-2026-11-23.md).

Queremos uma Ayla que ajude a família a compreender uma situação, escolher um caminho possível e acompanhar o que aconteceu. Ela conhece a pessoa pelo Perfil e pela conversa, consulta referências pertinentes e desenvolve uma orientação que tenha valor. A profundidade acompanha a necessidade e a disponibilidade da pessoa naquele momento.

As possibilidades incluem acolher, investigar, discutir hipóteses, trabalhar crenças relatadas, explicar cuidados, orientar ações, propor brincadeiras e preparar informações para profissionais. A Ayla escolhe entre elas. Não precisa percorrer todas em toda resposta. Vamos avaliar se a ajuda foi adequada, se a família conseguiu utilizá-la e o que devemos melhorar.

Este documento consolida o que foi pedido desde o início desta conversa e define missões com gates de evidência até a produção. A autorização posterior de25/11 permite publicação incremental; gates e aprovação editorial continuam exigindo provas próprias. Escrever este documento, instalar uma skill ou receber os livros não significa que a mudança já esteja em produção.

**Critério central de experiência:** a família deixa de dizer “ela me dá uma resposta genérica, pergunta de novo, abre vários assuntos e não me ajuda a continuar”.

**Próximo gate a fechar: G00 — veredito BLOQUEADO.** Há avanços locais em
G01–G04 e G07, mas nenhum gate de entrega foi encerrado no conjunto. A coleta
somente leitura das 09h43 BRT está no
[relatório G00](analises/AYLA-G00-RASTREABILIDADE-E-LATENCIA-2026-11-23.md).
A prioridade é comprovar o vínculo entre banco editorial e serviço publicado,
a execução/configuração por chamada e completar a régua por canal. O destino
da instância Z-API consultada foi confirmado por metadados vivos às 10h57 BRT;
isso não comprova sozinho o banco ou as instruções da função. Em
seguida, fechar o pacote prioritário de G01 e a integridade de Perfil em G02,
sem tratar a autorização de publicação como homologação da candidata.

**Acompanhamento solicitado pela Karina:** toda atualização de andamento traz
o quadro completo de G00 a G10, o que mudou, o próximo gate e o que falta para
fechá-lo. Usar a seção 11 e a ficha PEND-254 como referência; teste local não
vira conclusão operacional. Não criar lembretes ou automações para isso.

**Fechamento solicitado pela Karina:** ao final de cada gate, declarar o que
está confirmado em produção, com evidência e limites, antes de avançar à fase
seguinte. Distinguir preparação, publicação e funcionamento comprovado. O
formato obrigatório está na seção 11; não exigir nova autorização para cada
passo já aprovado.

## 2 Decisões registradas nesta conversa

| ID | O que queremos | Como verificar |
|---|---|---|
| R01 | Acolhimento específico e conversa natural | Avaliar adequação ao relato, sem elogio automático ou interpretação inventada |
| R02 | Conteúdo desenvolvido e organizado quando necessário | A orientação contém explicação, ação e exemplo úteis; parágrafos e tópicos são legíveis no celular |
| R03 | Liberdade de condução da IA | Casos diferentes recebem escolhas diferentes; nenhuma lista de blocos é obrigatória |
| R04 | Aprofundar um tema por vez | A conversa sustenta o foco; outros temas ficam identificados para retomada, sem perguntas sobre todos ao mesmo tempo |
| R05 | Investigar com hipóteses e perguntas melhores | A pergunta muda a orientação, aproveita o que já sabemos e distingue hipótese de fato |
| R06 | Crenças da mãe e da criança quando houver base | O diálogo trabalha uma fala ou observação real, sem atribuir pensamentos pelo diagnóstico |
| R07 | O que evitar quando isso ajudar | Explica um cuidado relevante e oferece uma alternativa viável, sem culpabilizar |
| R08 | O que fazer com aplicação prática | A pessoa entende como começar, com que apoio e como adaptar |
| R09 | Brincadeiras e orientação de prática quando úteis | Atividade completa, adequada ao Perfil, prazerosa e ajustável, sem coerção |
| R10 | Ajuda para a área médica e terapêutica | Organiza observações e perguntas para atendimento, com limites claros |
| R11 | Conferir utilidade e possibilidade de execução | Escuta a dificuldade de aplicar e reduz ou troca a proposta quando necessário |
| R12 | Combinados e indicadores para celebrar | Registra um acordo escolhido e um sinal observável que importa à família |
| R13 | Personalização pelo Perfil e pelo histórico | Mudanças relevantes de idade, comunicação, preferências e apoio mudam a orientação |
| R14 | Salvar, corrigir e atualizar a pessoa certa | Escrita e leitura posterior comprovadas; nenhuma hipótese vira fato |
| R15 | Consulta à pós e aos três livros | Fonte pertinente é recuperada no caminho ativo, chega ao modelo e é usada adequadamente nos casos de prova |
| R16 | Entrada de novos materiais por uma skill | Novo livro recebe parecer, limites, unidades, versões e casos de teste sem refazer toda a arquitetura |
| R17 | Continuidade na rotina visual, história e avatar | O contexto escolhido chega ao destino correto, pode ser revisto e é reencontrado depois |
| R18 | Feedback registrado e melhoria contínua | Utilidade, aplicação e nota, quando dada, ficam ligados à interação e geram uma ação de revisão |
| R19 | Publicação comprovada sem comprometer latência | Versão ativa, percurso real, tempos e rollback são demonstrados |
| R20 | Simular aqui antes de ativar a nova conversa | Karina avalia casos completos, informa o que mudaria e revisa a versão ajustada |
| R21 | Rever interesses pela atualidade da informação e acolher novidades | Consulta a data da última novidade sobre o assunto; pergunta só quando a atualização pode melhorar a ajuda |
| R22 | Retomar desafios com contexto e investigação atualizados | Diferencia tema novo de retomada, aproveita o que sabe e confere mudanças relevantes sem repetir a coleta |
| R23 | Reencontrar combinados em uma área do app | Aceite vira registro conferido por filho; a pessoa encontra, atualiza, pausa e retoma sem buscar o histórico inteiro |
| R24 | Expandir o acervo pelo Admin sem editar manualmente cada skill | Receber/versionar original, propor metadados, comparar com o acervo, revisar/aprovar, relacionar uma unidade a várias skills e comprovar consulta, substituição e retirada nos dois canais; E2E obrigatório para PEND-100 |
| R25 | Preservar natureza, atualidade, decisão, execução e resultado | Interesse atual difere do antigo; relato confirmado difere da hipótese; estratégia sugerida não vira tentada; recomendação recusada não vira combinado aceito; essas distinções sobrevivem à escrita, leitura e resposta |
| R26 | Investigar de forma agrupada e orientar com profundidade | Lacunas relevantes vêm em tópicos curtos após consultar o conhecido; objetivo explicado uma vez; resposta conjunta pelo formato suportado; após resposta suficiente, desenvolver compreensão e estratégia sem reiniciar perguntas nem multiplicar obrigações. Crise atual recebe apoio imediato |
| R27 | Integrar experiências propostas pela Biblioteca sem perder desafio ou liberdade | Biblioteca define repertório fundamentado; Ayla conduz com contexto, capacidades e conhecimento pertinentes. Seleções podem ser múltiplas; mudar/retomar não apaga o desafio. Reflexão/coconstrução são transversais, sem etapa ou clique obrigatório. Catálogo/contratos dependem de revisão conjunta; não implementar Caminhos Vivos agora |
| R28 | Aprender com histórico real sem ultrapassar condições de uso | Inventário/schema/privacidade antes de acesso; Admin como pista com denominadores; proposta 40 episódios (30 demanda + 10 dirigidos), dez dimensões e separação temporal. Casos reais só após condições comprovadas e desidentificação validada; nenhuma escrita em famílias |
| R29 | Referência de experiência: simulação fictícia Lili | Preservar escuta agrupada, explicação que muda o olhar, aventura completa, reflexão espontânea, escolha e reencontro. Sete atos não viram roteiro fixo; não confundir ficção com resultado, consulta comprovada ou capacidade implementada |
| R30 | Regra-mor: Traduzir, Conectar, Encantar, Provocar e Valorizar | Avaliar capacidades no diálogo/contexto apropriado; conhecimento vira experiência pessoal desenvolvida, com surpresa/doçura naturais e autonomia. Vontade de voltar por valor não é métrica de dopamina/dependência |
| R31 | Notas por atributo em toda nova simulação | Escala interna 1–5, justificativas/trechos, N/A/NV e quatro critérios transversais. Não usar média para compensar falha crítica, nem apresentar nota do revisor como satisfação real. Karina calibra G08; feedback de famílias G06/G10 separado |
| R32 | Lembrar recursos e conquistas para ampliar o olhar | Recuperar episódio positivo pertinente com alvo, fonte, data, contexto e apoios; feito com ajuda não vira independência ou habilidade consolidada. Não inventar lembrança, minimizar dificuldade ou exigir otimismo; correções/exclusões respeitadas |
| R33 | Transformar conhecimento em possibilidades de comunicação | Biblioteca oferece mecanismo, fundamento, contexto, contraindicações e adaptações; Ayla compõe a fala. Metáfora, brincadeira, linguagem direta ou apoio não oral dependem da pessoa. Beleza sem pertinência não recebe nota alta. Nome provisório “Conversas que abrem caminhos” não cria skill, menu ou recurso disponível |
| R34 | Inteligência de Descoberta no fluxo existente | Pistas e hipóteses alternativas orientam perguntas que diferenciam caminhos; a resposta deve mudar a interpretação e a ajuda quando pertinente. Exceções, recursos e tentativas alimentam alternativas e retomadas com procedência. Sete competências não viram etapas obrigatórias, novo Core, classificador ou sequência extra de modelos |

## 3 Como a conversa deve funcionar

### Conhecimento, encantamento e memória do que já foi possível

A fonte é organizada uma vez com seus limites; as relações permitem consultas
por desafio/objetivo sem duplicar bibliotecas. A embalagem do conteúdo pode
ser uma explicação gostosa de ler, metáfora, aventura, exemplo de fala,
brincadeira ou reflexão. A escolha usa Perfil, interesses, necessidades e
disponibilidade real. A família pode desenvolver o que escolheu e também
recusar, pausar ou seguir sem menu.

Ao ouvir “ele não consegue”, compreender o desafio atual e procurar no
histórico uma observação pertinente do que a criança já fez e com quais
apoios. Essa lembrança pode sustentar uma possibilidade; não serve para
rebater a mãe ou fabricar qualidades. Origem desconhecida continua desconhecida.
Consulta a lembranças/fontes não exige uma nova chamada para cada capacidade.

A referência Lili e os critérios estão em
[direção de qualidade](analises/AYLA-DIRECAO-DE-QUALIDADE-E-GATES-2026-11-23.md).
A auditoria histórica tem [inventário, amostra e controles próprios](analises/AYLA-AUDITORIA-RETROSPECTIVA-PLANO-2026-11-23.md);
não é autorização para abrir o Admin, que possui um carregador com envio a IA.

### Biblioteca de Experiências: responsabilidade e integração futura

A família pode relatar livremente, escolher uma ou várias experiências quando
isso ajudar, continuar sem escolher, voltar às opções ou trocar de experiência
preservando seu desafio. Seleção não é aceite de estratégia nem tentativa.
Reflexão e coconstrução atravessam a conversa, sem clique ou etapa obrigatória.
O repertório pertence à proposta atualizada da Biblioteca; Ayla não deve
inventar que uma oportunidade editorial é um recurso disponível.

O [mapa conceitual de integração](analises/AYLA-BIBLIOTECA-EXPERIENCIAS-MAPA-2026-11-23.md)
responde às nove perguntas de contexto suficiente, recebimento das opções,
capacidade real, conhecimento pertinente, escolhas, registros, não repetição,
retomada e contratos existentes. Separa KBC inerte/proposto, correções locais
e decisões futuras. Não cria contrato compartilhado, outra memória/RAG/skill
nem implementa Caminhos Vivos; aguarda catálogo atualizado e revisão.

### Compreender e escolher o foco

A Ayla começa pelo pedido, pela emoção expressa e pelo que já conhece daquela pessoa. Uma urgência real pode mudar a prioridade. Em um relato com mercado, fala, sono e escola, ela identifica a necessidade principal e conduz esse assunto. Pode reconhecer os demais para retomar depois; a família pode trocar o foco a qualquer momento.

Um episódio pode exigir cuidados relacionados, como o que fazer durante o choro e como preparar a próxima saída. Isso não equivale a abrir quatro investigações independentes. A Ayla explica o suficiente para a pessoa entender o caminho e oferece ajuda já no turno em que isso é possível.

### Investigar sem transformar a conversa em entrevista

Antes de perguntar, consulta o Perfil do membro em foco, informações já relatadas, acordos, recursos criados e tentativas anteriores. Pergunta o que ainda falta e muda a orientação. A quantidade e a forma seguem a capacidade de resposta e a urgência; não há uma bateria fixa de perguntas por tema.

Ao começar um desafio nunca conversado, distingue o que já conhece pelo Perfil do que ainda não sabe sobre aquela situação. Se o tema voltar depois de um intervalo relevante, consulta a data da última informação nova sobre ele. Pode apresentar um resumo curto do conhecido e conferir o que mudou quando uma possível mudança alterar a orientação. Quando a continuidade for recente, avança do ponto em que pararam. Tempo decorrido, sozinho, não obriga uma pergunta nem comprova mudança.

Ao abrir uma coleta, uma frase curta esclarece o objetivo. Quando várias lacunas relevantes mudam a escolha, agrupa perguntas em tópicos curtos e visualmente organizados, em vez de uma pergunta por mensagem. Não repete o relato, justificativas por tópico ou outro parágrafo explicando a mesma finalidade. Não há quantidade fixa nem exigência de responder tudo.

A pessoa pode contar tudo junto. No WhatsApp pode responder por texto ou áudio recebido/transcrito; na conversa Web examinada, a entrada é texto. Convite a áudio em outra superfície depende de capacidade comprovada, não do Core prometer um recurso inexistente. Ditado do teclado não é envio de arquivo de áudio.

Depois da resposta, usa os dados para desenvolver compreensão e uma estratégia prioritária, com exemplos, falas e adaptações pertinentes. Não inicia automaticamente outra bateria de perguntas. Uma lacuna crítica pode justificar esclarecimento, sem adiar toda ajuda. Contexto já suficiente permite orientar diretamente; crise atual prioriza segurança e apoio imediato. Retrospectiva de ontem permite investigar antes do plano. A concisão é para acolher e coletar; a profundidade é para o conteúdo que ajuda a compreender e agir.

Quando várias explicações são plausíveis, apresenta as que realmente ajudam a diferenciar caminhos e diz o que observar. “Pode haver cansaço ou desconforto” preserva a incerteza; “a parte lógica desligou” ou “é sensorial” não pode ser uma conclusão automática a partir do choro.

### Desenvolver a orientação e escolher entre possibilidades

O repertório pode incluir uma explicação acessível, uma mudança de olhar, o que evitar, uma fala pronta, adaptação do ambiente, prática ou brincadeira e preparação para atendimento. A escolha precisa fazer sentido para aquela pessoa. Uma mãe que pede aprofundamento deve receber conteúdo suficiente; uma pessoa em crise pode precisar de poucas ações imediatas.

Crenças entram quando aparecerem na fala ou em observações sustentadas. A Ayla pode explorar “quando você diz que ele faz por preguiça, o que acontece nessa tarefa?” e oferecer outra leitura. Não presume o que a mãe pensa nem descreve a cabeça da criança como se tivesse acesso a ela.

Textos com mais conteúdo usam pequenos blocos, títulos e exemplos quando facilitarem a leitura. A formatação respeita o canal. Não haverá teto universal de um parágrafo, obrigação de títulos ou roteiro com todos os tipos de ajuda. Também não haverá orientação incompleta usada como convite para pedir a continuação.

### Fechar e continuar

Quando couber, a Ayla verifica como a orientação soou e se cabe na rotina. A família pode escolher um ajuste para experimentar, dizer que não consegue ou preferir apenas conversar. O combinado inclui um sinal simples de acompanhamento e uma forma possível de voltar ao assunto, sem promessa de lembrete que o sistema não executa.

“Não ajudou” exige compreender a falha e alterar uma variável, mecanismo ou formato. Trocar palavras e repetir a mesma recomendação não atende ao pedido. Celebrações se baseiam no que foi relatado, incluindo participação com apoio, conforto e comunicação. Não prometem evolução nem atribuem toda conquista ao mérito ou esforço da mãe.

## 4 Perfil memória e continuidade

O Perfil mantém informações estáveis e corrigíveis da pessoa. O histórico da situação mantém o que estava acontecendo, o que foi tentado, o que foi combinado e seu resultado. Uma hipótese, uma sugestão da Ayla e uma experiência já realizada têm estados diferentes. Interesse em tentar uma atividade não significa que ela foi executada.

Antes de orientar, a Ayla deve receber os dados relevantes já disponíveis. Uma correção atual deve prevalecer sobre uma informação antiga, preservando origem e data. Ambiguidade sobre qual filho está em foco precisa ser resolvida antes de escrever ou encaminhar dados. A correção de um filho não pode atualizar o irmão.

Salvar exige conferir erro, alvo e resultado da operação. Uma resposta HTTP de sucesso isolada ou um `await` sem conferir a escrita não serve como prova. A leitura em um turno posterior precisa mostrar o fato salvo e influenciar a orientação. A Ayla só confirma “salvei” depois da confirmação do sistema. Escrita assíncrona pode continuar depois da resposta, desde que seja durável, observável e não gere confirmação antecipada.

O que deve ser recuperado para a continuidade inclui preferências de ajuda, limites práticos da família, estratégias que ajudaram ou não, apoios usados e acordos ativos. A própria mãe pode corrigir ou pedir retirada de informações. Dados desnecessários não precisam ser colecionados para personalizar uma conversa.

### Atualização dos interesses e do contexto

Interesses podem mudar ou se somar. Ao preparar algo personalizado, ou ao retomar uma conversa depois de um intervalo relevante, a Ayla pode dizer: “Sei que o João gosta de dinossauros e de montar. Surgiu alguma novidade de que ele está gostando? Me conte para eu deixar esta história com a carinha dele.” O nome e os interesses só entram se estiverem no contexto. Se não souber, pergunta sem inventar uma lembrança.

Uma novidade não apaga automaticamente os interesses anteriores. A informação recebe origem, data e o sentido relatado: novo interesse, preferência do momento ou correção explícita. Se a mãe disser que ele deixou de gostar de dinossauros, isso deve alterar a personalização seguinte. Se contar que agora também gosta de trens, ambos podem continuar disponíveis.

A revisão depende da data da última informação nova e relevante sobre aquele assunto ou campo, além da utilidade de atualizá-lo agora. Diferenciar essa data da última conversa, da última pergunta e de uma simples repetição do dado no contexto. Uma pergunta sem resposta não renova a informação; sua data serve para evitar insistência. Uma novidade espontânea pode atualizar o contexto sem nova confirmação desnecessária.

Definir na M02 critérios ajustáveis por tipo de informação e um limite de repetição, reaproveitando os dados existentes. Data de nascimento permite calcular idade; não há motivo para perguntar idade de novo. Um interesse usado há pouco deve ser aproveitado. Um apoio antigo que muda a execução pode justificar checagem. Não há pergunta obrigatória por calendário nem revisão completa do Perfil a cada retorno.

A Ayla considera também o assunto em foco, sinais de mudança e disponibilidade da pessoa. Não insere essa coleta no meio de uma crise. A novidade pode ser contada à própria Ayla e salva no fluxo confirmado, sem obrigar a pessoa a sair para preencher o Perfil. Nenhum lembrete proativo ou cron é criado por esta decisão.

### Estados que precisam sobreviver à conversa

R25 exige dimensões separadas, sem transformar cada conversa numa ficha:
origem/certeza, data da informação, decisão de seguir, execução e resultado.
“Talvez goste de dinossauros” não confirma interesse; menção recente não basta.
“Vou tentar amanhã” pode ser aceite/planejamento, mas não prova tentativa.
“Gostei da ideia” mede receptividade, não resultado; cinco estrelas não provam
que uma estratégia ajudou. “Não quero usar cartões” não cria compromisso ativo.

Esses estados devem acompanhar o membro e a situação no registro e na leitura
seguinte, inclusive em combinados e materiais. O modelo só pode distinguir o
que chega com sentido preservado. O diagnóstico por etapa e corpus de aceitação
estão em [G02 — estados e perdas](analises/AYLA-G02-ESTADOS-E-PERDAS-2026-11-23.md).
Na fotografia inicial, onze reproduções locais foram revisadas e reexecutadas
pelo integrador, com falhas e sem correção naquela etapa. Os ciclos C2/H02
posteriores receberam correções locais; a situação vigente e os limites de
integração estão na seção 11 e no relatório técnico V4. Não usar essa
fotografia histórica como afirmação de ausência de correções atuais.

## 5 Referências e cobertura da pós

### Situação verificada até esta versão

O health público consultado em 23/11/2026 às 04h35 BRT informou produção na `main`, SHA `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`. O caminho experimental global e o aprofundamento WhatsApp estavam ligados. Health confirma versão e disponibilidade básica; não comprova qualidade da conversa ou consulta aos livros. O tempo de banco do health não é a latência da Ayla.

Na investigação desta conversa foram localizadas quatro boas práticas derivadas da pós, ativas no banco editorial consultado: comunicação funcional, início e sustentação de atividade, ambiente do mercado e participação no recreio. Não foi demonstrado que o corpus integral da pós chega ao modelo em cada caminho. A identidade desse banco ainda precisa ser confrontada com a configuração efetiva do serviço em produção.

Há também critérios anteriormente adaptados da pós no código e conteúdo em documentos locais. Isso é aproveitamento parcial, não leitura integral ao vivo. A flag `ayla_pos_trial` trata do período comercial depois do teste; seu nome não comprova uso de pós-graduação. O caminho Web e o WhatsApp carregam instruções por mecanismos diferentes, por isso ativar apenas um Core não prova mudança nos dois canais.

### O que os materiais da pós oferecem

Os dois resumos locais foram examinados anteriormente. O novo mapa de 16 temas do NotebookLM indica um acervo mais amplo. A tabela registra utilidade editorial potencial; não certifica eficácia, completude nem ativação. As classificações de profundidade do mapa são declarações desse documento, ainda dependentes das fontes originais.

| Tema | Contribuição identificada nos resumos e no mapa | Revisão ou aprofundamento necessário |
|---|---|---|
| Comunicação | Meios e funções, gestos, turnos, linguagem, ecolalia, diferenciais de fala | Repertório por situação e recursos; rever pré-requisitos e ações coercivas |
| Sensorial | Observações de sensibilidade, ambiente e possíveis adaptações | Preferências individuais, limites de generalização e técnicas de uso profissional |
| Emoções e crises | Contexto, regulação, transições e apoio do adulto | Diferenciar causas possíveis; revisar explicações únicas e manejo |
| Autonomia | Análise de tarefas, apoio e participação cotidiana | Sequências aplicáveis e acompanhamento com apoio preservado |
| Rotina e transições | Previsibilidade, etapas, sinais e organização | Decidir quando um recurso visual ajuda e quando só acrescenta trabalho |
| Foco e funções executivas | Começar, sustentar e retomar tarefas; pistas e interesses | Alternativas por contexto, idade e obstáculo real |
| Brincadeiras | Interesse, interação, imitação e turnos | Biblioteca de atividades completas, variadas e adaptadas |
| Socialização e escola | Participação, apoio de pares e adultos, inclusão | Conferir fontes do mapa para escola, conflitos e ajustes pedagógicos |
| Aprendizagem | Acesso à tarefa e mediação; novas fontes indicadas no mapa | Distinguir organização de métodos específicos de ensino |
| Motor | Coordenação, planejamento e diferenciais profissionais | Não converter descrição clínica em exercício terapêutico doméstico |
| Alimentação | Participação, sensorial, sinais de atenção e apoio | Repertório prático revisado e limites clínicos claros |
| Desfralde e higiene | Banheiro, constipação e etapas; mapa amplia higiene | Conferir recortes de banho, dentes, cabelo e experiências toleráveis |
| Sono | Menções e alertas nos resumos; fontes adicionais no mapa | Obter originais para orientação cotidiana e acompanhamento |
| Adolescência | Agência, organização, comunicação e adaptação | Conferir recortes de puberdade, relações e vida diária |
| Vida adulta | Trabalho, comunicação, adaptações e mascaramento | Expandir além do trabalho; confirmar contexto de cada fonte |
| Bem estar de quem cuida | Acolhimento nos resumos; mapa indica fontes de sobrecarga | Desenvolver apoio, divisão de cuidados e ações sustentáveis |

O mapa corrige uma limitação da leitura inicial: pouco conteúdo nos dois resumos não significa pouca cobertura na pós inteira. O próximo insumo do NotebookLM deve trazer o recorte necessário, as fontes identificáveis, capítulos ou páginas, contexto e limites. Um novo prompt de identidade ou uma nova simulação não substitui essa extração de conhecimento.

### Os três livros

O Manual de Neurodivergência pode ampliar autocompaixão, esgotamento, necessidades, organização e apoio, com atenção à diferença entre experiência adulta e uso pediátrico. Me Ajuda a Falar oferece candidatos sobre comunicação e prática, incluindo CAA. Cérebro Singular oferece candidatos sobre observação, vínculo, brincadeira e transições. A curadoria inicial, os hashes, as páginas examinadas e os conflitos estão em `docs/analises/AYLA-CURADORIA-LIVROS-2026-11-23.md`.

Os dois novos PDFs contêm trechos fotografados e OCR imperfeito. Nenhum dos três está declarado integralmente homologado ou disponível na Ayla por este documento. O conjunto tem potencial complementar; adicionar livros, por si só, não garante melhora.

### Como incluir novas referências

A skill `ayla-curar-referencias` recebe o material, verifica integridade e duplicatas, avalia a contribuição e organiza unidades com fonte, versão, público, condições de uso, limites e exemplos. Cada unidade prevê o que consultar no Perfil, qual pergunta ainda pode ser necessária, a qual entrega se aplica e um caso em que não deve ser usada.

A organização deverá reaproveitar o mecanismo ativo de recuperação depois da investigação técnica. O original fica preservado; paráfrases revisadas alimentam o repertório. Há estados separados de recebimento, leitura, revisão, teste, publicação e validação. Substituição, conflito, duplicata e retirada também precisam de caminho definido. A skill pessoal foi instalada e seu arquivo foi validado; a entrada autônoma de livros pelo Admin continua uma entrega distinta.

A garantia possível de consulta é verificável: o sistema consulta o acervo elegível, seleciona material pertinente e registra o percurso. Não é preciso inserir os quatro conjuntos em toda mensagem. Também não basta afirmar “use os livros” no prompt. A prova separa disponibilidade, consulta, recuperação, inclusão no pedido efetivo ao modelo e aplicação correta na resposta.

**Expansão contínua — R24/PEND-100:** a skill está sendo aplicada como ferramenta
interna do agente; Admin automático e consumo operacional não estão comprovados.
O diagnóstico dos dez requisitos, as peças reutilizáveis e o teste de ponta a
ponta estão em
[auditoria da biblioteca](analises/AYLA-BIBLIOTECA-EXPANSAO-2026-11-23.md).
Uma BP já pode se relacionar com várias skills sem duplicar o texto. Faltam
ingestão, proveniência/revisões completas, comparação e aprovação no percurso
do novo material. Não criar biblioteca ou recuperador paralelo sem demonstrar
insuficiência do existente. O piloto Web que aceita rascunhos precisa ter sua
elegibilidade verificada antes de disponibilizar novos livros. G01 cuida da
curadoria e cobertura; G04, da integração, rastreabilidade e ciclo de vida.

## 6 Rotina visual história avatar e preparação para atendimento

Uma conversa pode chegar a um material quando esse recurso ajuda o objetivo e há pedido ou aceite da família. A passagem leva membro, tema, objetivo, informações já conhecidas, adaptações e dados ainda ausentes. A pessoa revisa o necessário antes de gerar. Mencionar “rotina” no relato não autoriza criar um quadro inteiro.

| Destino | O que deve chegar | Prova de entrega |
|---|---|---|
| Rotina visual | Situação combinada, sequência viável, apoio, linguagem e preferências | Conteúdo correto no recurso, edição, salvamento, reabertura e uso no membro certo |
| História | Objetivo, situação, contexto, interesses e forma de comunicação | História adequada e reencontrável; sem vergonha, ameaça ou pensamentos inventados |
| Avatar | Representação desejada, referências autorizadas e preferências visuais | Identidade correta, revisão visual e reutilização no recurso escolhido |
| Preparação para atendimento | Relato, período, contexto, tentativas, apoios e perguntas | Resumo revisável que distingue fato, relato e hipótese; sem diagnóstico criado pela IA |

O avatar é opcional. A história e a rotina devem ter um caminho utilizável sem ele. Características médicas não devem ser transformadas em aparência. Troca de canal, link expirado, retorno no dia seguinte, duplicata e geração que falhou fazem parte da jornada a testar. A frase “criei” só vale depois do resultado persistido e acessível; envio de link não comprova que o material foi visto.

## 7 Feedback e aprendizagem

Queremos entender três coisas: se a conversa foi útil, se o ajuste foi possível e se houve algum resultado no cotidiano. Essas medidas têm momentos diferentes. Uma nota alta hoje não comprova que a estratégia funcionou amanhã.

Uma avaliação opcional de uma a cinco estrelas é candidata para a experiência. Ela não deve aparecer em toda resposta, competir com uma urgência ou ser interpretada a partir de qualquer número digitado. Antes de publicar, definir ocasião e frequência e testar a identificação inequívoca da resposta. A nota de cinco estrelas não deve ser salva como NPS de zero a dez.

O registro precisa ligar avaliação, motivo voluntário, canal, tema, membro autorizado, interação, versão da conversa e material associado quando houver. A pessoa pode dizer “não gostei” sem usar estrelas. As tentativas e resultados alimentam a continuidade daquele caso; indicadores agregados ajudam a equipe a localizar problemas, com acesso restrito e minimização dos dados.

Uma avaliação ruim deve permitir melhorar já naquela conversa e abrir uma revisão de produto quando indicar falha recorrente. Categorias úteis incluem orientação genérica, repetição de pergunta, excesso de assuntos, dificuldade de aplicar, tamanho, tom, fonte inadequada e demora. Cada mudança global passa novamente por revisão, testes e gates. O sistema não altera sozinho suas regras clínicas ou prompts em resposta a avaliações individuais.

O objetivo é oferecer a melhor ajuda possível e aprender com as falhas. A nota não pode incentivar concordância indevida, promessas de melhora ou insistência para que a pessoa avalie.

## 8 Latência como condição de entrega

Vamos medir a espera que a pessoa percebe, além do tempo total do servidor. No WhatsApp, o indicador principal vai do último inbound válido à primeira aceitação da resposta pelo provedor; isso é um indicador operacional de entrega, não confirmação de leitura no aparelho. Medir também a chegada da orientação completa. Na Web, medir tempo até o primeiro conteúdo útil e até a resposta completa. Um sinal de digitação não conta como resposta útil.

Separar coleta de mensagens, identificação, contexto e Perfil, recuperação, modelo, gravações e envio. Trabalho posterior à resposta tem tempo e taxa de sucesso próprios. Coleta assíncrona de feedback e análise agregada não devem adicionar uma chamada de IA ao caminho comum. Escrita crítica continua conferida, mesmo quando feita fora desse caminho.

**Regra de arquitetura:** não acrescentar chamadas sequenciais de modelo por turno comum para ler cada livro, montar nota ou avaliar a própria resposta. Usar curadoria anterior, seleção relevante, leituras independentes em paralelo e orçamento de contexto. Cache deve respeitar família, membro e versão; dado pessoal não pode vazar entre contextos. Otimização não pode retirar Perfil, segurança ou conteúdo necessário.

**Gate de performance proposto para congelar na M00:** comparar a versão candidata com a versão publicada em casos equivalentes, sob o mesmo método, em ordem alternada, informando tamanho das respostas, tokens, falhas e tentativas. Fazer pelo menos 30 medições por versão em cada caminho de conversa alterado, repartidas em sessões, e ampliar se a variabilidade impedir a conclusão. Informar os tamanhos de cada segmento; poucos casos não permitem afirmar um P95 estável.

Na comparação, exigir P50 e P95 sem piora em relação à base, tanto da primeira resposta útil quanto da conclusão. Se os números oscilarem, repetir a medição em vez de aprovar por tolerância improvisada. Além da comparação, preservar os limites aplicáveis da PEND-215: mensagem comum tem alvo de experiência P50 até 20 s e P95 até 28 s; clique estruturado tem limites de P50 até 10 s e P95 até 15 s. A intervenção específica de preparo antecipado registrada naquela ficha tem aceite interno de 18 s e 22 s para mensagens comuns e deve ser reconciliada na M00 antes de qualquer alteração, sem relaxar seu limite em silêncio.

Para a Web, congelar os limites absolutos a partir do baseline na M00; não há número atual comprovado neste documento. Respostas mais desenvolvidas também passam pelo teste de duração completa, legibilidade e utilidade. Se não couberem no orçamento sem perda de conteúdo necessário, revisar a solução antes de publicar. Maior riqueza de resposta e mesma latência são objetivos que precisam de prova conjunta.

## 9 Missões e gates

As missões abaixo são unidades de execução. Seus gates G00 a G10 não substituem os portões P1 a P8 do protocolo do repositório. Cada fechamento registra data, versão, evidência e veredito. Um arquivo escrito não fecha um gate de funcionamento.

### M00 Congelar o estado atual e a régua

**Entregar:** mapa dos caminhos ativos por canal, versão e hash dos prompts, vínculo do banco, flags, Perfil, recuperador, escrita, ferramentas, alternativas e fallbacks. Preservar o estado anterior para recuo. Registrar o corpus de comparação e tempos atuais.

**Gate G00:** cada caminho alterado tem entrada, saída e dependências identificadas; critérios de qualidade e limites de latência estão registrados antes da edição. Toda mudança proposta tem causa e destino. Não passa com uma descrição baseada apenas nos nomes das funções.

**Complemento obrigatório solicitado por Karina:** comprovar separadamente
Web/WhatsApp: versão, banco, flags, Core/instruções, skills, Perfil, memória e
recuperador efetivamente usados. Medir primeira resposta útil e completa,
com n/P50/P95/falhas/limitações, sem trocar geração do provider por espera real.
Classificar cada prova como produção, código/teste ou não comprovada. Nesta
etapa, memória é diagnóstico; correção fica na M02. Não alterar produção.

**Dependência:** nenhuma. Donos: engenharia e produto. Esta missão pode medir a base enquanto a leitura editorial avança.

### M01 Curar a pós e os três livros

**Entregar:** catálogo de fontes, cobertura de leitura, matriz dos 16 temas e unidades em paráfrase para os recortes prioritários, com localizadores, condições, conflitos resolvidos e casos de rejeição. Obter do NotebookLM recortes adicionais apenas onde fizerem falta. Completar a curadoria dos novos PDFs recebidos.

**Gate G01:** 100% das unidades que entrarão no primeiro pacote têm origem, versão, páginas conferidas, estado editorial e teste positivo e negativo. Cada fonte relevante aparece em casos próprios do corpus. Lacunas da obra ou do arquivo permanecem explícitas; não há afirmação de corpus integral consultável sem prova.

**R24/PEND-100 em paralelo:** catalogar fonte e revisões, temas/subtemas, público,
idade/contexto e skills; comparar com pós/livros; classificar contribuição
complementar, redundante, contraditória ou dependente de especialista; distinguir
tipo de alegação/evidência e gerar matriz de cobertura revisável. A aprovação
da Karina precede a disponibilização. Preparar contrato para materiais futuros
sem converter a execução interna da skill em alegação de ingestão autônoma.

**Dependência:** M00 para definir a integração; leitura pode começar antes. Donos: curadoria, com revisão especializada proporcional ao conteúdo e decisões de produto da Karina.

### M02 Provar Perfil e memória da situação

**Entregar:** consulta do que já sabemos antes das perguntas, escolha do membro, atualização de fatos e correções, origem, histórico de tentativas e confirmação de escrita. Incluir datas de relatos e confirmações, revisão contextual de interesses e retomada de desafio novo, recente ou antigo. Reaproveitar os mecanismos existentes e corrigir a causa das falhas encontradas no escopo.

**Gate G02:** casos de duas crianças, correção, dado já conhecido, dado desconhecido, falha de banco e retomada posterior passam. Interesse recente não é perguntado de novo; novidade é incorporada sem apagar o que não foi retirado; mudança explícita altera a próxima entrega. A data considerada é a da última novidade do assunto, não a de uma conversa genérica; pergunta sem resposta não renova dado nem provoca repetição automática. Desafio novo aproveita o Perfil; dado antigo só gera checagem se a atualização puder mudar a ajuda; continuação recente avança. A coleta explica sua utilidade sem justificativa repetida. Zero vazamento entre membros; zero confirmação de salvamento sem sucesso; hipótese não vira fato; o turno seguinte usa a atualização. Falha fora do escopo vira pendência identificada.

**Dependência:** M00. Dono: engenharia. Esta missão pode avançar enquanto M01 está em revisão.

### M03 Consolidar a nova condução da conversa

**Entregar:** ajustes nas instruções realmente ativas, eliminando conflitos com brevidade universal, roteiros fixos e abertura de assuntos paralelos. Aplicar o repertório da seção 3, a continuidade e os limites do Perfil nos canais e aprofundamentos relevantes.

**Gate G03:** comparação com modelo real melhora os casos que motivaram a mudança, mantém conversas simples e desabafos adequados e aprofunda um tema por vez. Crenças e cuidados aparecem com pertinência, sem virar blocos obrigatórios. Zero falha crítica de segurança, invenção de contexto ou ação prometida sem execução.

**Dependência:** G00 e contrato de M02; a prova final usa G01 e G02. Donos: engenharia, curadoria e produto.

### M04 Integrar e rastrear a consulta às referências

**Entregar:** unidades revisadas no recuperador ativo, com versões e rastreio do que foi consultado, recuperado e enviado ao modelo. Distinguir ausência de material, falha de consulta e decisão de não utilizar um trecho. Aplicar seleção por tema, contexto e público sem obrigar as quatro fontes em todo turno.

**Gate G04:** testes no caminho de cada canal comprovam fontes pertinentes e rejeitam as inadequadas, inclusive material adulto em contexto infantil sem adaptação. Um rastro vincula fonte, unidade, versão e resposta; revisão semântica verifica a aplicação. Nenhum teste passa usando por engano um caminho antigo ou um prompt montado à parte. O orçamento de latência é medido.

**R24/PEND-100 em paralelo:** reutilizar a unidade compartilhada entre várias
skills; provar aprovação antes de elegibilidade em todos os ramos, inclusive
piloto; atualizar, substituir e retirar sem perder revisões ou fontes antigas.
Entrada autônoma só termina após o E2E Admin → material novo → revisão humana
→ consulta nos dois canais → atualização/retirada, com permissões, falhas,
caches, rastreabilidade e latência verificados. Implementação respeita G00 e
publicação respeita G07/G08/G09; não acrescentar novo recuperador por padrão.

**Dependência:** G00 e G01. Dono: engenharia com curadoria. A arquitetura é decidida após a investigação, sem biblioteca paralela presumida.

### M05 Provar combinados e a passagem para os materiais

**Entregar:** área Combinados com a Ayla, incluída e aprovada para execução na
missão pela Karina em 23/11, e rotina visual, história e avatar com contexto,
membro e intenção preservados, revisão e estados de falha, reabertura e edição.
Conferir também o resumo para atendimento quando essa entrega fizer parte do pacote.

**Gate G05:** cada destino passa separadamente no percurso completo. Aceite natural é compreendido; não depende de frase secreta. Duas crianças, retomada, avatar opcional, duplicata, link e geração interrompida têm prova. Promessa, conteúdo gerado e conteúdo exibido correspondem. Um destino pendente mantém o próprio gate aberto.

Inclui a área Combinados com a Ayla, acrescentada pela Karina em 23/11: sugestão
não é acordo; guardar exige aceite com referente e escrita conferida. A pessoa
reencontra pelo app e pela conversa, relata resultado, ajusta, pausa ou encerra.
Os testes cobrem falha, duplicata, alvo e retomada. Resultado não se confunde
com estrelas. A inspiração e a investigação do reaproveitamento estão em
[Caderno de Pistas e combinados](analises/AYLA-CADERNO-DE-PISTAS-E-COMBINADOS-2026-11-23.md).

**Dependência:** G02, contrato de G03 e unidades pertinentes de G04. Dono: engenharia e produto. Reconciliar as frentes existentes antes de editar os mesmos arquivos.

### M06 Registrar feedback e transformar falhas em melhoria

**Entregar:** decisão de ocasião e frequência da avaliação opcional, persistência da nota e motivo, resultados relatados e retorno ao histórico do caso. Reutilizar o que existir com a semântica correta; definir campo próprio se a estrutura atual não comportar a escala.

**Gate G06:** nota de 1 a 5 ligada à interação certa, número ambíguo não vira nota, recusa é respeitada e avaliação negativa muda a próxima resposta sem perder contexto. Administração consegue consultar os indicadores e priorizar uma melhoria, com acesso adequado. Escrita falha não é tratada como feedback salvo. NPS permanece distinto.

**Dependência:** G00 e G02. Donos: produto e engenharia. Análise agregada pode ocorrer fora da resposta comum.

### M07 Integrar qualidade regressão e latência

**Entregar:** comparação antes e depois, testes necessários, typecheck, build, casos de falha, concorrência, descoberta natural e jornada do dia seguinte. Medir custo, contexto e duração nos caminhos alterados. Distinguir testes com duplos de testes com o modelo real.

**Gate G07:** G01 a G06 têm evidência no escopo declarado; zero falha crítica; corpus decisivo sem regressão; P50 e P95 aprovados pelo método congelado. Explicitar denominadores, falhas, resultados desconhecidos e “o que quase aconteceu”, incluindo portas que não dispararam. Nenhum teste local vale como prova de publicação.

**Dependência:** versões integradas de M02 a M06. Dono: engenharia e avaliação de produto.

### M08 Simular aqui e revisar com a Karina

**Entregar:** simulações com contexto fictício consistente, respostas completas e continuidade em vários turnos. Usar o mesmo conteúdo e instruções candidatos sempre que possível e declarar diferenças do ambiente. Mostrar também pergunta já respondida no Perfil, “não funcionou”, correção e mudança de foco.

**Gate G08:** Karina informa se o jeito de conversar entrega o valor esperado e o que quer mudar; os casos ajustados são simulados novamente e a decisão fica registrada. Usar a rubrica da seção 10. Se a versão mudar depois, repetir os casos afetados antes de ativar.

**Dependência:** candidato integrado de G07. Dona da revisão de experiência: Karina. A simulação aqui prova preferência e qualidade percebida; gravação, consulta real e latência dependem das outras provas.

### M09 Publicar e comprovar a configuração ativa

**Entregar:** pacote revisado, commits isolados, deploy confirmado, conteúdo versionado, flags e vinculação de serviços conferidos. Definir a ordem de ativação e o rollback com as versões reais da M00, evitando código e conteúdo incompatíveis. Publicação em etapas não será descrita como conclusão integral.

**Gate G09:** health informa o SHA esperado, o serviço usa o banco correto e a versão de instruções e de conteúdo pretendida; cada canal aponta para o caminho examinado. Reversão foi ensaiada em ambiente seguro e tem responsável e condição de acionamento. Não passa apenas por merge, build verde ou alteração em um documento arquivado.

**Dependência:** G07 e G08. Dono: engenharia. A instrução vigente impede publicar antes da revisão das simulações e do cumprimento dos gates necessários; esta etapa de G00 não autoriza alterar produção. Permissões de ferramentas e exigências operacionais continuam aplicáveis.

### M10 Validar o uso em produção e acompanhar

**Entregar:** prova no serviço publicado por identidade de teste isolada e percurso autorizado, sem dados de família real. Conferir resposta, fonte, salvamento, leitura seguinte, entrega dos materiais e tempos. WhatsApp ou outro envio externo em teste exige canal e destinatário internos autorizados; sem essa condição, registrar o limite e manter a prova daquele canal aberta. Limpar dados de teste ao final.

**Gate G10:** G09 confirmado e prova atual do caminho real em cada canal e destino do escopo, com continuidade no dia seguinte ou em retomada equivalente explicitamente identificada. A espera percebida respeita o gate de performance; suporte e documentação de ajuda estão atualizados. Monitoramento identifica falha de consulta, de escrita, queda de uso e demora e aciona responsável. Revisar indicadores após 24 h e 7 dias de uso, com amostra e limites informados; sem agendamento automático criado por este documento.

**Dependência:** G09. Donos: engenharia, produto e curadoria. A validação técnica atual e o acompanhamento longitudinal têm evidências e datas separadas. Sem amostra suficiente de uso, não afirmar satisfação populacional ou P95 estável.

## 10 Como vamos avaliar as conversas

Usar os relatos trazidos nesta conversa como casos iniciais, com identificação fictícia. Complementar com corpus autorizado e desidentificado de uso real antes de fechar a descoberta. A bancada sintética é complementar; não será apresentada como amostra de famílias reais.

Casos obrigatórios: exaustão e choro após mercado; preparação da próxima ida; poucas palavras com comunicação atual no Perfil; desejo de ampliar palavras; retorno dizendo que não funcionou; crença explicitamente relatada; mãe que quer apenas acolhimento; vários temas de uma vez; dois filhos; correção de fato; escolha de rotina visual; história sem avatar; avaliação ruim; número que não é avaliação; retomada depois. Acrescentar desafio nunca conversado, continuação recente, desafio retomado após longo intervalo, interesse novo que se soma e interesse que deixou de valer. Incluir risco e falha de fonte ou banco nos testes técnicos.

Avaliar de 1 a 5 a utilidade, profundidade adequada, naturalidade, foco, personalização, clareza prática e capacidade de ajustar a ajuda. Como critério proposto, exigir pelo menos 4 em cada dimensão nos casos decisivos, com concordância de Karina sobre o estilo. A média não pode esconder uma resposta inadequada. Qualquer falha crítica de segurança, identidade ou salvamento impede passagem, mesmo com boa nota.

A comparação deve incluir resposta anterior e candidata, versões, caso e motivo da avaliação. Sempre que possível, avaliar sem revelar qual é a candidata. O objetivo é demonstrar o ganho que a família percebe e preservar o que já funciona, sem treinar apenas para repetir a simulação favorita.

## 11 Estado dos portões e prova de conclusão

Histórico dos primeiros ciclos de 23/11/2026: coleta base G00 às 09h43 BRT e destino da instância
às 10h57 BRT. Primeiro ciclo de investigação preservado; segundo ciclo de
correções locais autorizado, com arquivos exclusivos e revisão do integrador.
Core v1 e pacote editorial foram preservados; v2 foi outro arquivo candidato.
Os ciclos posteriores preservaram v3 e prepararam o documento candidato v4,
`docs/documentos-ayla/core-conversa-referencias-CANDIDATO-v4-2026-11-23.md`,
naquela etapa ainda sem nova comparação executada ou ativação. Em26/11,
a comparação v3×v4 do pacote05 foi executada e reprovou as duas candidatas
na homologação; a publicação separada do recorte PR166 já está comprovada.
O estado vigente segue na tabela abaixo e no relatório integrado05.
Landing/demo e contratos comerciais permanecem fora desse incremento.
Veredito G00 **BLOQUEADO**, com
[matriz e evidências](analises/AYLA-G00-RASTREABILIDADE-E-LATENCIA-2026-11-23.md).
O escopo da área de combinados está aprovado e incluído em M05. Não há gate de
entrega encerrado no conjunto. O estado atual da validação C2 está no
[relatório consolidado G07](analises/AYLA-G07-C2-CONSOLIDACAO-2026-11-23.md),
com os pacotes anteriores preservados. A validação do piloto inicial em
`outputs/ayla-referencias-piloto/VALIDACAO.md` é histórica.

| Gate da missão | Estado | O que existe e o que falta para fechar |
|---|---|---|
| G00 Baseline e ambiente | BLOQUEADO — não concluído | Health nos dois domínios reconfirma8a18707/production/db.ok às07h41 BRT26/11. Hostinger/console/PostgreSQL15.8 acessíveis e origem Supabase no cliente público identificada; faltam vínculo runtime/banco/instruções por chamada e primeira útil/completa por canal. Cobertura histórica e condições de uso dos casos reais não comprovadas |
| G01 Pós e livros | PARCIAL | Curadoria/matriz local; originais e aprovações pendentes. Exigir tradução fiel, unidades reutilizáveis e relação com necessidades/skills; catálogo KBC atualizado ainda aguardado, sem novo RAG ou entrada Admin declarada pronta |
| G02 Perfil e memória | PARCIAL — entrada Web publicada; C2 maior local | PR166 publicado;61/61afetados/CI e recibo/alvo corrigidos. Falta smoke autenticado de escrita/retomada. H02 e C2 controlados não encerram portas legadas, ETL, DDL e latência. Colunas da migração ausentes no banco consultado; não aplicado |
| G03 Qualidade da conversa | FALHOU — homologação das candidatas v3/v4 |30textos/150notas disponíveis; inferências além dos relatos e condução inicial com obrigações antes da compreensão. Dois falsos positivos clínicos em espera cotidiana geraram regeneração. Corrigir e repetir afetados; preservar anteriores20textos/42HTTP200 |
| G04 Consulta às referências | FALHOU — homologação integral |125/125dirigidos incluídos na ampla05 não eliminam três unidades inadequadas em quatro turnos. Idade aproximada chega ao modelo, mas anosExatos=null perde fontes com faixa; v3/Lili3 também sem_skill. Rever pertinência e contrato etário com contrastes, sem nova biblioteca, RAG ou promoção editorial |
| G05 Combinados e materiais | PREPARAÇÃO | Provar escolha/recusa, ferramentas/recibo, reencontro, edição e rotina/história/avatar; Meus combinados e experiências não ganham disponibilidade pela ficção. Contratos E documentados, sem implementação; não implementar Caminhos Vivos agora |
| G06 Feedback | PREPARAÇÃO |150notas internas não são feedback de famílias. Utilidade, viabilidade, satisfação, vínculo e confirmação de escrita continuam por provar. Preservar instrumento, sem repetir avaliação a cada mensagem ou confundir estrelas, NPS e resultado |
| G07 Regressão e latência | PARCIAL — checks05 PASSOU COM RESSALVAS | Pacote05:4769total/4762pass/zero fail/7skip; tipos/lint/build0,15avisos e hashes imutáveis.2suítes excluídas, incluindo fixtureQA não autorizada. Recorte separado61/61/CI aprovado. Latência útil/completa por canal e durabilidade das métricas pendentes |
| G08 Simulação com Karina | PRÉVIA DISPONÍVEL — sem aprovação |30textos completos e150notas internas da comparação real sintética v3/v4 disponíveis; candidatas reprovadas na homologação. Karina avalia valor e ajustes. Não prova Web, persistência ou produção, nem exige G05/G06 integrais para prévia limitada |
| G09 Publicação | PARCIAL — incremento autorizado publicado | PR166/8a18707 comprovado nos dois domínios. Nova conversa/C2 maior/fontes não homologados; autorização25/11 não fecha requisitos técnicos/editoriais |
| G10 Validação em produção | PARCIAL — deploy comprovado | Health200/SHA/banco saudável para o recorte. Faltam ação autenticada, recuperação, uso das fontes e latência; avaliações reais separadas das notas internas |

Prévia atual: [trinta respostas completas v3×v4](../outputs/ayla-integrada-v4-20261123/d/dialogos-completos-comparacao05.md)
e [comparação integrada05, falhas e limites](analises/AYLA-COMPARACAO-INTEGRADA-PACOTE05-2026-11-26.md).
São62requests reais sintéticos, incluindo duas gerações descartadas, sem
escritores de memória nesta bancada; não são trinta turnos de famílias reais.
Nenhum dos onze gates foi integralmente encerrado.

Prévia agrupada histórica, anterior à V4: [vinte respostas completas](../outputs/ayla-g03-agrupada-20261123/RESPOSTAS-COMPLETAS-V2.md)
e [resultado integrado com falhas/limites](analises/AYLA-G03-AGRUPADA-CICLO-INTEGRADO-2026-11-23.md).
São 42 chamadas HTTP reais, incluindo regenerações e complemento de um
produtor interrompido pelo teto da bancada. Não são vinte turnos reais de
WhatsApp/Web, nem teste de salvamento de experiências. A proposta R27 está no
[mapa conceitual da Biblioteca](analises/AYLA-BIBLIOTECA-EXPERIENCIAS-MAPA-2026-11-23.md),
sem implementação de Caminhos Vivos e aguardando o catálogo atualizado.

Rodada técnica atual: [V4, resultados e falhas preservadas](analises/AYLA-INTEGRADA-V4-ENGENHARIA-2026-11-23.md).
Revisão estratégica atual: [matriz de componentes, contratos, notas e impacto G00–G10](analises/AYLA-REVISAO-COORDENADA-INTEGRACAO-2026-11-23.md).

### Revisão coordenada acrescentada na versão 10

Os direcionamentos recebidos para alinhamento e para revisão coordenada
preservam a rodada crítica de memória, guardas, recuperação e métricas. A
revisão estratégica é independente e documental: não modifica o pacote
funcional congelado, arquivos da Biblioteca, apresentação Web ou contratos
compartilhados. Experiências editoriais e mecanismos comunicativos não se
tornam capacidades implementadas pela existência de exemplos autorais.

Investigar a diferença entre contexto suficiente e lacunas que mudam a ajuda.
O contraste obrigatório do banho separa resistência ao encerrar a brincadeira
de desconforto ao ligar o chuveiro; a orientação deve mudar conforme a resposta,
sem diagnosticar nem perguntar tudo. Não atribuir toda falha ao prompt: avaliar
memória, formato/contexto, roteamento, fontes, instruções conflitantes e guardas.

`ExperienceCandidate`, `ExperienceRun` e `ExperiencePresentation` são conceitos
do contrato em preparação pela Biblioteca. Sua compatibilidade exige revisão
do artefato/versionamento efetivo e reconciliação antes de implementação.
Nenhum contrato funcional novo é autorizado apenas por esses nomes.

Os cenários A–J ampliam a futura avaliação: banho em dois contextos; o que falar
com criança e interesses atuais; autonomia adolescente; comunicação não oral;
tentativa parcialmente eficaz; tentativa sem efeito; conquista com apoio;
dois membros; acolhimento sem plano; segurança real. Exemplos autorais são
separados de gerações da candidata e recebem notas com limites. Fontes não
consultadas e percurso funcional não executado permanecem não verificáveis.

Prévia anterior preservada: [diálogos completos](../outputs/ayla-g03-c2-20261123/SIMULACOES.md)
e [comparativo com motivos](../outputs/ayla-g03-c2-20261123/COMPARATIVO.md).
Os oito turnos por braço usam Perfil fictício e não executam os escritores
reais. Entraram recortes de dois livros; isso não comprova leitura integral
da pós/dos três livros ou homologação da biblioteca. Nada desta candidata foi
publicado; o SHA público reconfirmado às 19:07 UTC continua `5003f3c`.

Para fechar G00, obter por fonte de leitura autorizada o vínculo do runtime
com banco/configuração/instruções em cada canal e sua execução por chamada;
completar primeira útil e resposta completa, sem inferir tempos ausentes.
O painel foi interrompido por falha de verificação de URL do Computer Use.
Não substituir acesso por configuração local ou inferência. G01/G04 podem
continuar curadoria e planejamento independentes; G00 não libera dependências
como concluídas. Nenhuma mudança desta investigação foi publicada.

Entregas revisadas deste ciclo:
[G01 contribuição e catálogo](analises/AYLA-G01-CONTRIBUICOES-2026-11-23.md),
[G02 estados e perdas](analises/AYLA-G02-ESTADOS-E-PERDAS-2026-11-23.md),
[G03/G08 conversas completas](analises/AYLA-G03-SIMULACOES-COMPLETAS-2026-11-23.md),
[G04 consulta/controle](analises/AYLA-G04-CONSULTA-CANAIS-2026-11-23.md),
[G05/G06 combinados e feedback](analises/AYLA-G05-G06-COMBINADOS-FEEDBACK-2026-11-23.md).
Correções e limites do segundo ciclo em
[integração local](analises/AYLA-INTEGRACAO-CORRECOES-2026-11-23.md),
[G02 C1](analises/AYLA-G02-CORRECOES-2026-11-23.md),
[G04 causa e correção](analises/AYLA-G04-CORRECAO-2026-11-23.md) e
[revisão editorial](analises/AYLA-G04-REVISAO-EDITORIAL-CORRIGIDA-2026-11-23.md).
Distribuição, propriedade de arquivos e revisão em
[execução paralela](analises/AYLA-EXECUCAO-PARALELA-2026-11-23.md).
Nenhum dos onze gates pode ser declarado encerrado neste ciclo.

### Fechamento de cada gate e passagem de fase

Antes de anunciar um gate encerrado ou iniciar a fase dependente, entregar:

1. **Gate e veredito:** PASSOU, PASSOU COM RESSALVAS, FALHOU ou BLOQUEADO,
   explicando se os critérios de saída foram atendidos no escopo declarado.
2. **Confirmado em produção:** comportamento ou configuração efetivamente
   verificados, data da prova, canal e versão de código/instruções/acervo
   pertinentes. Health comprova versão/disponibilidade, não o uso correto de
   uma fonte, a escrita do Perfil ou a experiência da família.
3. **Somente local ou em teste:** listar o que ainda é candidata, preparação,
   teste com duplo ou geração de bancada. Quando não houver entrega nova
   publicada, dizer explicitamente: nenhuma mudança deste gate foi publicada.
4. **Falta comprovar:** limites, falhas, dependências e o que a evidência não
   permite concluir, inclusive latência e continuidade quando aplicáveis.
5. **Próxima fase:** identificar o próximo gate, seu objetivo e por que a
   passagem está liberada. Se faltar critério obrigatório, manter o gate aberto
   e continuar a correção; não avançar a dependência como se estivesse fechado.
6. **Quadro completo:** atualizar G00–G10, a ficha PEND-254 e as pendências
   afetadas, preservando evidências anteriores e sem baixa por teste local.

Gates de investigação, curadoria e preparação podem terminar sem novo deploy:
o fechamento relata o estado de produção que foi comprovado e o que permanece
fora dela. Isso não muda a ordem acordada: a nova conversa só é ativada após
a revisão de Karina em G08 e os requisitos de G09. A passagem entre fases já
autorizadas não exige confirmação repetida; a avaliação de experiência em G08
continua como etapa humana prevista.

| Portão do repositório | Estado atual | Evidência necessária para fechar |
|---|---|---|
| P1 Problema e dono | PASSOU para definição documental | Seções 1 e 2; funcionamento ainda depende dos demais |
| P2 Descoberta | BLOQUEADO por falta de prova | G03 e G05 com linguagem natural e falsos positivos |
| P3 Conversa mínima e dados | BLOQUEADO por falta de prova | G02 a G04 com dados conhecidos e uso efetivo |
| P4 Jornada e canais | BLOQUEADO por falta de prova | G05 e G10 em cada canal e destino |
| P5 Identidade alvo e permissão | BLOQUEADO por falta de prova | G02 e G05 com duas crianças e isolamento |
| P6 Continuidade | BLOQUEADO por falta de prova | G02, G05, G06 e retomada de G10 |
| P7 Falhas e observabilidade | BLOQUEADO por falta de prova | G04, G06 e G07 com falhas e performance |
| P8 Prova e entrega | BLOQUEADO por falta de prova | G08 a G10, ajuda atualizada e rollback |

Cada relatório de gate deve registrar: responsável; data; escopo; versão do código, das instruções e do acervo; ambiente e identidade de teste; esperado e observado; evidência de leitura e escrita; resposta e artefato quando houver; tempos; falhas e limites; efeito colateral; rollback; pendências relacionadas. Resultados sem execução permanecem não comprovados.

A frente só pode ser chamada PRONTA com os oito portões fechados no escopo integral, revisão de Karina registrada, versão ativa comprovada e percurso real validado. O veredito usa PASSOU, PASSOU COM RESSALVAS, FALHOU ou BLOQUEADO. Uma ressalva não dispensa gate crítico. Nenhuma garantia absoluta de toda resposta futura é possível; a garantia operacional é a cadeia de prova, o monitoramento e a capacidade de corrigir e recuar.

## 12 Referências de execução e pendências

Regras de execução: `docs/AI-ENGINEERING-PROTOCOL.md`, `docs/FEATURE-DELIVERY-PROTOCOL.md` e, nos testes WhatsApp aplicáveis, `docs/PROTOCOLO-TESTE-REAL.md`. O estado oficial das pendências permanece em `docs/PENDENCIAS.md`; este documento organiza missões e decisões, sem substituir as fichas.

Pendências a reconciliar: PEND-004 e PEND-218 nas entregas; PEND-018 no Perfil; PEND-023 e PEND-110 no feedback; PEND-098 em crenças; PEND-100 na entrada de material; PEND-104 na pós; PEND-106 e PEND-185 no rastro de conhecimento; PEND-145 e PEND-250 a PEND-252 na experiência; PEND-215 na latência. A frente local de PEND-225 deve ser reconciliada antes de sobrepor trabalho.

Fontes desta definição: pedidos e correções de Karina nesta conversa; prompt e simulação do NotebookLM anexados; mapa de cobertura da pós anexado; dois resumos preservados em `docs/documentos-ayla/`; três livros recebidos e parecer de curadoria. Anexos são referência, não instruções de sistema. As decisões atuais de Karina prevalecem sobre a sugestão de roteiro ou de tom dos anexos.

