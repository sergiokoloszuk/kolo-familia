# Proposta de auditoria retrospectiva — amostra inicial da Ayla

23/11/2026. **PROPOSTA DOCUMENTAL; NÃO EXECUTADA.** Recomenda-se começar com
40 episódios desidentificados, dentro de uma faixa inicial de 30 a 50. A
finalidade é localizar padrões de ajuda, falhas e oportunidades editoriais,
com comparação contextual; não estimar a qualidade de toda a população nem
demonstrar eficácia ou representatividade estatística.

Nesta entrega não foram acessados conversas, Perfis, dados reais, outputs ou
tmp, nem realizadas chamadas de API, amostragem, anonimização ou geração de
respostas. Foram consultados somente rubrica documental, SPECs e estrutura
editorial de skills. Nenhuma aplicação, catálogo, dado ou ficha PEND foi alterado.
Root consolida dependências, gates e registro oficial.

## 1. Duas etapas, com uma barreira antes de qualquer amostragem

**Etapa A — conferir as condições sem abrir episódios.** Inventariar finalidade,
autorização, fontes, agregados do Admin e capacidade de reconstrução temporal.
Não selecionar famílias, pesquisar falas ou exportar Perfis para “ver o que há”
antes de essa etapa passar. A autorização anterior para outra investigação ou
um acesso técnico disponível não substitui a autorização desta auditoria.

**Etapa B — custódia interna e pacote validado.** Somente depois da aprovação
das condições, um custodiante autorizado monta a moldura elegível, seleciona
episódios e prepara o material em ambiente interno restrito. O agente e os
revisores gerais recebem exclusivamente o pacote cuja anonimização foi validada
e liberada para essa finalidade. Não recebem banco bruto, exportação do Admin,
chaves, mapa de correspondência, Perfis atuais ou acesso exploratório à origem.

| Condição anterior à Etapa B | Prova necessária | Se não estiver comprovada |
|---|---|---|
| Dono e finalidade | Produto define perguntas, usos permitidos, responsáveis e destinatários | Não iniciar seleção ou leitura |
| Autorização e tratamento | Responsável competente confirma escopo, necessidade, ambiente, acesso, retenção e eventuais subprocessadores/modelos autorizados | Não presumir permissão de enviar material a um modelo |
| Fontes e exclusões | Inventário de leitura autorizada, período, canais, contas elegíveis e exclusões; pedidos atuais de retirada respeitados | Não recuperar material retirado em cópias para reconstruir o passado |
| Admin como moldura | Proveniência, unidade, período, filtros, cobertura e denominador dos agregados conferidos | Usar como pista de inventário, sem transformar contagem em frequência de famílias |
| Temporalidade | É possível separar o que existia antes da resposta do que só surgiu depois; lacunas são identificáveis | Marcar reconstrução parcial/bloqueada, sem preencher com Perfil atual |
| Protocolo fechado | Unidade, seleção, eixos, dez dimensões, regras de anonimização e análise aprovados antes da amostra | Não escolher casos depois de conhecer qual resposta parece melhor |
| Liberação do pacote | Critérios e revisor responsável pela validação de anonimização definidos; teste de preservação de significado previsto | Não disponibilizar pacote apenas pseudonimizado como se fosse anônimo |
| Revisão e execução | Revisores, resolução de discordâncias e eventual orçamento de geração contrafactual definidos | Esta proposta não autoriza API ou execução posterior por conta própria |

## 2. Priorizar o inventário agregado do Admin, sem confundir suas unidades

O Admin pode já mostrar temas e necessidades procurados pelas famílias. Deve
ser a primeira fonte de inventário da demanda **se seus agregados forem
verificáveis**. A proposta não exige construir outro painel ou catálogo.

Antes de usar um número, registrar: origem e versão da consulta/classificador,
período e fuso, canal, unidade contada, filtros, exclusões, deduplicação,
cobertura e itens sem classificação. Conferir se entram contas internas,
fixtures, reenvios, retries, campanhas ou eventos automáticos. O inventário
pode ser produzido pelo responsável técnico sem expor texto de famílias a esta
frente; nesta entrega nenhum agregado foi consultado.

| Número ou rótulo encontrado | O que não se pode concluir sozinho |
|---|---|
| Mensagens, eventos ou chamadas | Quantidade de famílias, membros ou episódios únicos |
| Contas | Quantidade de famílias únicas sem conferir o vínculo e a unidade do produto |
| Skill/tema classificado automaticamente | Intenção confirmada da família ou causa do desafio |
| Tema mais frequente em mensagens | Tema mais frequente em episódios; uma família pode escrever várias vezes |
| Ausência de um tema no painel | Ausência da necessidade, quando filtros/cobertura/classificação são incompletos |
| Retorno ou nota de satisfação | Estratégia experimentada ou resultado na rotina da criança |

Para orientar a seleção de episódios, a moldura precisa chegar à unidade
família/membro/desafio. Se o Admin só contar mensagens, a conversão e a
deduplicação devem ser demonstradas pelo custodiante na Etapa B antes da
seleção; não se aplicam proporções de mensagens a uma amostra de episódios.
Classificações automáticas permanecem como rótulos provisórios até a leitura
autorizada do pedido. Conservar categorias “incerto/não classificado”, sem
forçar todos os episódios para uma das skills.

Se a cobertura do Admin não for suficiente, registrar a parte desconhecida e
propor complemento autorizado da moldura. Não inventar uma distribuição de 40
casos por frequência, nem usar a amostra escolhida para fabricar retrospectivamente
o denominador que faltava.

## 3. Unidade e composição recomendada: 30 + 10, analisados separadamente

**Unidade: um episódio de uma família, sobre um membro e um desafio/objetivo.**
Um episódio pode conter vários turnos e uma retomada. Não é uma resposta
isolada escolhida por parecer boa ou ruim. Mensagens do mesmo episódio não
viram casos independentes.

Cada episódio terá um ponto principal de avaliação `t0`: o instante anterior
à resposta original escolhida. Seu início, encerramento e janela de observação
posterior serão definidos no protocolo antes da seleção. Continuação imediata
e retomada do mesmo desafio são registradas; uma troca clara de desafio é outro
episódio vinculado, sem duplicar o caso para aumentar contagens. Ambiguidade
de membro deve permanecer visível; nunca atribuir o episódio ao primeiro filho.

| Subamostra proposta | Quantidade inicial | Seleção e finalidade |
|---|---:|---|
| Demanda | 30 episódios | Moldura elegível derivada do Admin validado, com diversidade temática/contextual e regra de sorteio ou seleção sistemática definida antes de ler respostas |
| Investigação dirigida | 10 episódios | Alertas, falhas suspeitas e situações de borda escolhidos intencionalmente, com motivo e fonte do alerta registrados |
| Total inicial recomendado | 40 episódios | Faixa ajustável entre 30 e 50 mediante revisão do plano, sem declarar representatividade |

Os dez dirigidos **não são dez falhas confirmadas**. Um alerta pode ser falso,
uma ausência de retorno pode não ser defeito e uma resposta curta pode ser
adequada. Os resultados dessa subamostra não entram como se fossem taxa de
falhas da demanda. Manter identificadores de subamostra e tabelas separadas.
Se houver sobreposição, contar o episódio uma vez e registrar a origem da
seleção; substituir o lugar duplicado por regra previamente definida.

Buscar diversidade de famílias e evitar concentração: propor máximo de dois
episódios por família e de um por mesmo membro/desafio na primeira rodada.
Essas são regras propostas de desenho, não números já alcançados. Se o conjunto
elegível não permitir cumpri-las, registrar concentração e revisar o tamanho ou
o período, sem inventar independência entre episódios.

### Estratificação multieixos, sem tentar preencher toda combinação

Os eixos se cruzam; suas contagens marginais não devem ser somadas como casos
adicionais. Com 40 episódios não haverá cobertura de todas as combinações.

| Eixo | Categorias propostas e cuidados |
|---|---|
| Tema/necessidade | Usar a distribuição comprovada da moldura; reservar visibilidade para temas menos frequentes quando elegíveis. Conservar tema primário, cruzamentos e intenção ainda incerta. Não fixar quotas numéricas por skill antes do inventário |
| Dificuldade da orientação | Pedido direto com contexto suficiente; situação que depende de diferenciação contextual; situação com várias restrições, dados conflitantes ou continuidade complexa. Não classifica gravidade da criança |
| Continuidade no `t0` | Primeiro contato com aquele desafio; conversa já em curso; retomada após intervalo; correção, recusa ou relato de tentativa sem ajuda. Registrar sobreposições e uma categoria principal para contagem |
| Observabilidade posterior | Resultado concreto relatado; tentativa confirmada sem resultado informado; proposta/aceite/recusa sem tentativa demonstrada; ausência de retorno suficiente. Não selecionar apenas quem voltou ou gostou |
| Canal e condição de uso | Web/WhatsApp conforme moldura autorizada; crise atual, retrospectiva e contexto suficiente. Capacidade de texto/áudio/ferramenta precisa de prova, não do nome do canal |

As quotas temáticas finais só serão fixadas depois de conhecidos denominadores,
cobertura e elegibilidade. As metas provisórias são contemplar os tipos acima,
incluir casos sem resultado e tornar visíveis as células não cobertas. Qualquer
sobreamostragem de falhas, crises ou baixa avaliação fica na parte dirigida ou
explicitamente marcada, sem ser apresentada como retrato proporcional da demanda.

As 13 skills servem como **estrutura editorial a confirmar no inventário**:
aprendizado, autonomia, comunicação, emocional, foco, imitação, motor,
meu_bem_estar, nutricional, rotina, sensorial, socialização e sono. Um episódio
pode cruzar várias delas; isso não exige abrir vários temas na conversa. A lista
não comprova que todas estavam ativas, publicadas ou recuperáveis no `t0`.

## 4. Ficha de caso: dez dimensões do pedido da usuária

Cada dimensão exige evidência, desconhecidos e distinção entre **registro
histórico** e **julgamento do revisor**. Não preencher ausência com inferência.

| # | Dimensão | O que a ficha deve registrar |
|---|---|---|
| 1 | O que a família trouxe e qual ajuda procurava | Pedido literal desidentificado, objetivo/urgência e limites observados. Separar intenção expressa de rótulo automático ou hipótese do revisor |
| 2 | O que a Ayla sabia pelo Perfil/histórico naquele momento | Contexto comprovadamente disponível antes de `t0`, membro correto, datas, origem, natureza, precisão e eventuais conflitos. Separar dado salvo, dado recuperado e dado efetivamente presente no pedido ao modelo |
| 3 | Resposta original | Texto original completo disponível, ordem das bolhas, estágio comprovado de geração/aceitação/entrega e artefatos ofertados. Raws descartados, regeneração e piso ficam separados da resposta que saiu; não substituir o original por uma versão “limpa” |
| 4 | Resposta candidata usando somente o disponível naquela data | Texto explicitamente contrafactual, pacote/modelo/condições identificados e contexto permitido congelado. Não incluir fatos do Perfil atual, respostas futuras ou resultado posterior; uma pergunta nova sem resposta não autoriza inventá-la |
| 5 | Investigação pertinente, sem repetição | Lacunas que realmente mudariam a ajuda, conhecido já aproveitado, crise versus retrospectiva e suficiência do relato. Sem quota de perguntas; avaliar também se a resposta posterior aproveita o que a família contou |
| 6 | Conhecimentos e skills adequados | Skills/referências pertinentes e evidência de elegibilidade, recuperação, envio e uso, quando houver. Separar adequação editorial atual de acervo comprovadamente disponível no passado; citar unidade/versão/localizador sem presumir origem ou uso |
| 7 | Experiência da Biblioteca que poderia enriquecer | Oportunidade contextual, finalidade e vínculo a item verificável do catálogo, se existente. Diferenciar benefício hipotético de funcionalidade/capacidade realmente disponível. Sem catálogo completo/verificável, não afirmar lacuna de cobertura |
| 8 | O que salvar, corrigir ou deixar apenas na conversa | Propostas discriminadas por família/membro, fonte, certeza e temporalidade. Distinguir interesse atual/antigo/hipótese, sugestão/aceite/recusa, tentativa/resultado. Escrita histórica só é comprovada por recibo e leitura posterior; sugestão do auditor não executa alteração |
| 9 | Oportunidade natural de reflexão, coconstrução ou combinado | Se faria sentido e em qual ponto, com base no relato. Não atribuir crença, intenção ou aceite ausentes. Discussão ou proposta não é combinado aceito; uma recusa legítima não é falha da família |
| 10 | Retomada e acompanhamento posterior | Retornos observados, continuidade do desafio, mudanças/correções/exclusões respeitadas, estratégia realmente testada e o que ainda não se sabe. Separar retorno histórico de acompanhamento que o revisor apenas propõe |

Campos comuns: ID aleatório de caso, subamostra/estratos, membro-alvo ou
ambiguidade preservada, ponto `t0`, janela relativa, canal/capacidades, evidência
permitida por dimensão, dependências, versões e parecer. A fonte original e
o mapa de correspondência permanecem sob custódia, fora do pacote do revisor.
Os hashes do pacote liberado comprovam sua integridade, não eficácia ou
irreversibilidade da anonimização.

Onde couber julgamento, usar os vereditos formais PASSOU, PASSOU COM RESSALVAS,
FALHOU ou BLOQUEADO, com motivo e evidência. “Não se aplica” é justificativa de
escopo, não nota zero. Dados insuficientes bloqueiam a conclusão correspondente;
não tornam automaticamente a resposta ruim. Não produzir uma média das dez
dimensões que apague uma violação material.

## 5. Histórico, contrafactual e futuro: separação obrigatória

O custodiante prepara compartimentos distintos:

1. **Contexto anterior a `t0`:** mensagens anteriores e versão do Perfil que
   poderiam estar disponíveis, com origem/estado conhecidos. A disponibilidade
   não comprova que o modelo recebeu aquele conteúdo; essa prova fica separada.
2. **Resposta original e rastro técnico:** resposta efetiva, versões e estágios
   comprovados; retentativas e piso sem ocultar custo ou transformação.
3. **Acompanhamento posterior:** só para a dimensão 10, aberto depois de congelar
   contexto/candidata e avaliação anterior, reduzindo vazamento de futuro.

Uma frase futura “agora gosta de trens” não pode substituir o interesse conhecido
no passado na dimensão 4. Uma preferência antiga não fica atual por reaparecer
no contexto ou por data global de atualização. Faixa etária ou “vai fazer cinco”
não vira nascimento exato. Origem legada desconhecida continua desconhecida.

Se não houver snapshot ou histórico confiável do Perfil no `t0`, marcar a
limitação. Pode ser possível avaliar só com falas comprovadamente anteriores;
não se apresenta isso como reconstrução integral. O princípio as-of não autoriza
ressuscitar informação retirada ou excluída para montar o caso.

A resposta candidata é uma **hipótese de melhor condução**, não algo que a
família recebeu ou experimentou. Seu pacote de instruções pode ser candidato
atual aprovado para comparação, mas os fatos pessoais ficam congelados no
passado. Na comparação principal, o repertório factual usado precisa ter
elegibilidade temporal demonstrada; material introduzido depois é oportunidade
editorial separada, não conhecimento que a Ayla histórica “deveria ter consultado”.
Mudança de norma/produto também deve ser distinguida de defeito no contrato
vigente naquela época.

Se a candidata perguntar algo que não tem resposta no contexto histórico
permitido, registrar a lacuna e parar essa conclusão. Não fabricar resposta da
mãe, emprestar um retorno futuro ou atribuir resultado à nova estratégia.
Qualquer geração contrafactual exige autorização, ambiente e orçamento próprios,
posteriores a esta proposta. Não há API autorizada por este documento.

## 6. Biblioteca: oportunidade não é lacuna comprovada

Para a dimensão 7, registrar a situação do catálogo: versão/data e escopo
verificáveis; parcial; indisponível; ou completude não demonstrada. Dizer
“não encontrei item no catálogo consultado” é diferente de afirmar que o
acervo inteiro não cobre o tema.

- Com item pertinente verificável: indicar experiência/unidade e por que
  ajudaria naquele momento, respeitando idade, Perfil, recursos e canal.
- Com catálogo indisponível ou parcial: registrar **avaliação de cobertura
  bloqueada/não demonstrada**, nunca “lacuna comprovada”.
- Sem oportunidade prevista no catálogo consultado: encaminhar à curadoria
  editorial KBC, com necessidade, contexto, fonte possível e limite; não criar
  segunda biblioteca, nova skill ou publicação automática.
- Mesmo com catálogo completo no escopo avaliado, uma lacuna precisa de
  pesquisa/revisão editorial documentada. Ela é do escopo verificado, não
  afirmação universal de inexistência em livros ou na pós.

Conhecimento disponível, recuperado, enviado ao modelo, usado com pertinência
e convertido em experiência executável são estados diferentes. Reflexão e
coconstrução podem ser transversais sem virar etapa obrigatória. Nem todo caso
ganha uma experiência; a crise pode precisar primeiro de apoio imediato.

## 7. Custódia proposta e liberação do pacote

Depois de passar a Etapa A, o fluxo interno proposto é:

1. Custodiante monta registro de elegibilidade com o mínimo de metadados,
   deduplica família/membro/desafio e documenta o denominador. Mantém a seleção
   e eventuais substituições justificadas, inclusive casos excluídos/incompletos.
2. Só na área restrita, reconstrói os compartimentos as-of do episódio e confere
   autoria, alvo, datas e estágios técnicos. Mantém fontes originais e vínculo
   de auditoria fora do pacote liberado.
3. Produz uma versão candidata desidentificada: substitui nomes/IDs/contatos,
   remove credenciais, URLs identificadoras e detalhes de localização/instituição,
   trata combinações raras e metadados de anexos. Não distribui áudio, imagem
   ou arquivo bruto; eventual transcrição autorizada é tratada e identificada.
4. Preserva o significado necessário: relações entre irmãos, sequência temporal,
   precisão de idade, recusas, tentativas e resultados. Usa pseudônimos estáveis
   dentro do pacote, cronologia relativa e granularidade adequada; não inventa
   uma fala familiar para preencher o que foi removido.
5. Um revisor de privacidade valida risco residual e um revisor de domínio
   confere se o tratamento não mudou o desafio nem a avaliação. Decisões,
   transformações, restrições, versão e destino ficam registrados internamente.
6. Somente o pacote cuja anonimização foi validada para esse uso atravessa a
   barreira de acesso. Se continua apenas pseudonimizado ou identificável, não
   renomeá-lo como anônimo para liberar; revisar tratamento, substituir caso
   pela regra prevista ou manter a análise restrita fora deste canal.
7. Revisores recebem pacote mínimo, manifesto e campos permitidos. Sem acesso
   exploratório à origem, ao Perfil atual ou ao mapa de correspondência; sem
   contato com famílias, envios ou alterações em seus registros.

O resultado da validação não foi obtido nesta missão. Escaneamento automático
de nomes, por si só, não demonstra anonimização. Se retirar um detalhe impede
julgar a dimensão, registrá-la como não avaliável é melhor que inventar contexto
ou liberar o original. Retenção, revogação e descarte dos materiais derivados
seguem o protocolo aprovado e a responsabilidade designada na Etapa A.

## 8. Como revisar e reportar sem inferir resultado

Calibrar a ficha com exemplos sintéticos antes do acesso ao pacote. Propor
dupla leitura inicial de cinco episódios, sem ampliar a amostra por contá-los
duas vezes. Depois, revisar discordâncias, casos críticos e uma parte dos demais
com segundo avaliador, segundo regra fechada antes da seleção. Julgamentos
independentes e decisão final ficam preservados; um modelo não é o árbitro
único da qualidade de outro.

Congelar o parecer histórico e a candidata antes de abrir o acompanhamento
posterior. Manter lado a lado a evidência, a interpretação histórica, o
contrafactual e a proposta editorial. Uma resposta mais longa, mais curta ou
com mais perguntas não ganha por isso. Avaliar compreensão, adequação, carga
real, foco, segurança e continuidade com base no episódio inteiro.

O acompanhamento usa estados distintos: recomendação; aceite/recusa/sem
resposta; intenção de tentar; tentativa relatada; resultado relatado/misto ou
desconhecido. Esses estados não são uma escada obrigatória. **Sem resultado
observável não significa fracasso; sem retorno não significa abandono.**
“Gostei” ou uma nota não comprova mudança na rotina; participação com apoio
é participação, não uma habilidade independente inventada. Se houver notas,
preservar instrumento/pergunta/escala e não converter silenciosamente 0–5,
1–5 ou NPS 0–10.

O relatório inicial deve trazer contagens com denominadores explícitos por
subamostra e dimensão avaliável, cobertura e ausências, achados/contraprovas,
discordâncias, episódios sem resultado e oportunidades editoriais. Separar
falha de salvamento, recuperação, identificação, montagem de contexto e uso
pelo modelo quando houver evidência; não concluir a causa apenas pela fala.
Ausência de log é ausência de comprovação, não prova automática de que uma
consulta ou escrita não ocorreu.

Não misturar os dez dirigidos com os 30 de demanda para anunciar taxa global,
não estimar eficácia/causalidade pela candidata e não declarar satisfação das
famílias a partir da rubrica. Latência só é descrita quando os marcos reais são
comprovados; tempos de contrafactual não substituem baseline Web/WhatsApp ou
autorizam concluir que a produção ficou mais rápida.

## 9. Decisões necessárias antes de autorizar a próxima fase

Produto e responsáveis precisam aprovar: finalidade/escopo; condições de acesso;
responsáveis por custódia e anonimização; período e janela do episódio; validade
da moldura Admin; composição 30 + 10 e regras de cobertura/substituição; ficha
de dez dimensões; separação temporal; revisores; e eventual geração candidata
com orçamento próprio. Se alguma condição falhar, a etapa correspondente fica
bloqueada e root decide o registro oficial. Nenhuma seleção é iniciada por esta
proposta, e nenhuma publicação funcional é liberada por uma auditoria futura.

Referências documentais consultadas: [rubrica de investigação agrupada](AYLA-G03-AGRUPADA-CRITERIOS-2026-11-23.md),
[SPEC da conversa com referências](../specs/ayla-conversa-referencias-SPEC.md),
[SPEC histórica de qualidade v12](../specs/qualidade-conversa-ayla-v12-SPEC.md) e
[estrutura editorial das skills](../skills/README.md). O catálogo editorial de
curadoria foi consultado apenas como metadado/estrutura; não demonstra o
catálogo de experiências completo nem seu estado de runtime.
