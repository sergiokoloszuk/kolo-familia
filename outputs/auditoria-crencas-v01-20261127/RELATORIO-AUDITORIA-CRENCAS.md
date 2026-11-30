# Crenças por skill v01 — auditoria e recomendação

28/11/2026. Iniciada em27/11. Responsável central: Codex; três frentes editoriais com escopos separados, integração e prova A/B central. Modo auditoria, simulação isolada e proposta; nenhum original ou código funcional alterado.

## Escopo, versão e integridade

**FATO.** Branch `codex/ayla-b03-coerencia-20261127`, HEAD `d87e969a818a0b974f5783329eb7b22d17ea371f`, com alterações locais B03 anteriores à auditoria. O SHA Git sozinho não descreve a candidata. O checkpoint tem14fontes de produto/testes e o documento PENDENCIAS: antes das notas,15/15 conferiram por hash (`INTEGRIDADE-CANDIDATA-PRE-PEND.json`); no fechamento,14fontes continuam intactas e somente PENDENCIAS recebeu as notas autorizadas. A main remota avançou para `37d61eabceb63b1abddf834792aa7c7818f3e88f` em outra frente; não fiz merge/rebase nem a tratei como código executado neste ensaio.

**FATO.** Os15 arquivos solicitados foram copiados da pasta “Ayla - Crenças por skill v01 (para Codex)” pelo Drive mapeado, após falha de inicialização do conector. Estão em `fontes-originais/`. O manifesto cobre14arquivos e todos conferem; o manifesto foi preservado e recebeu hash próprio no inventário `RECEPCAO.json`. Nenhum download parcial foi tratado como documento completo.

**FATO.** Leitura integral dos12RAW, distribuída por quatro skills para cada uma das três frentes; leitura do preâmbulo, regras, tabela de casas, correções, tensões, dúvidas e índice do consolidado. Seus12corpos foram conferidos contra os RAW e não acrescentam outras141entradas. Os recibos com linhas/hashes estão nas matrizes B/C/D. Não se contou o consolidado como segundo acervo.

|Skill|Criança|Adolescente|Adulto|Total|
|---|---:|---:|---:|---:|
|Comunicação|6|4|3|13|
|Sensorial|5|3|4|12|
|Socialização|6|4|3|13|
|Sono|5|3|3|11|
|Foco|5|3|3|11|
|Emocional|6|4|4|14|
|Rotina|5|3|3|11|
|Autonomia|5|4|3|12|
|Aprendizado|5|3|3|11|
|Motor|5|3|3|11|
|Imitação|5|3|3|11|
|Nutrição|5|3|3|11|
|**Total**|**63**|**40**|**38**|**141**|

São103campos rotulados de versão curta (criança/adolescente) e38linhas adultas em outro formato. Linhas adultas que fundem dois códigos V2 contam como uma entrada, preservando os códigos originais. O nome de roteamento existente é `nutricional`; “Nutrição” é o nome editorial, não uma nova skill.

## Mapeamento, novidade e fontes

**FATO.** Corpus de comparação offline:372BPs do `BASELINE-BPS.json`,30entregas da candidata local,78unidades do `PACOTE-RECEBIDO.json`, catálogo de13skills e comunicação v04 recebida. Não houve consulta ao banco atual. `ativo` no snapshot não comprova texto nem uso atuais em produção. As candidatas em rascunho não são unidades liberadas. A auditoria comparou os campos pertinentes das BPs relacionadas, não afirma leitura primária ou validação científica integral de372fichas.

**INFERÊNCIA editorial, limitada ao recorte.** Mapa final:15EQUIVALENTE,88PARCIAL,6NOVA e32CONFLITO. “NOVA” não comprova ineditismo em toda a plataforma nem autoriza criação. “CONFLITO” pode estar no novo texto, no corpus antigo ou na ligação entre eles; não significa32crenças falsas. Equivalência do princípio tampouco aprova toda fala, idade ou estratégia.

O mapa individual obrigatório está em `MAPEAMENTO-141.md` e `MAPEAMENTO-141.json`: entrada→BP UUID/K-ID relacionados→classe→casa→ajuste; os JSON das frentes preservam linhas, versões, hashes, riscos e justificativas. Cada recomendação reaproveita a BP pertinente ou mantém conhecimento da skill a conciliar; nenhuma BP/K-ID/campo de banco foi criado. As primeiras matrizes continuam preservadas, com o adendo CAD explicitamente prevalecendo sobre suas conclusões preliminares.

### Referências K-ID: o que corrigir e o que conciliar

**FATO.** A conferência adicional encontrou o JSON `APRENDIZADOS_LIVRO_CEREBRO_DO_ADOLESCENTE_v03.json`, preservado em `apoio/`. Contém280registros por página,279extraídos e uma lacuna explícita na página205. Foram conferidas todas as41entradas que citam CAD e128páginas referidas; isso é leitura da extração estruturada, não do livro primário. As faixas e aplicações continuam propostas.

|Referência|Entradas diretamente afetadas|Situação confirmada|Ajuste mínimo proposto|
|---|---|---|---|
|K-EST-25|SON-AD-02|Ausente nas78; presente como etiqueta de auto-observação no CADv03|Solicitar definição/versão canônica do destino, conservando a página da fonte; não criar ID por inferência.|
|K-EST-26|SOC-AD-03|Ausente nas78; presente no CADv03 para conexão/identidade|Conciliar destino e público; não inferir identidade nem prometer sigilo absoluto.|
|K-EST-27|EMO-AD-01|Ausente nas78; presente no CADv03 para reflexão sobre emoções|Preservar origem CAD e não apresentar intensidade como estado confirmado deste jovem.|
|K-EST-28|SON-AD-01,ROT-AD-03|Ausente nas78; presente no CADv03 para atividades de um dia equilibrado|Corrige a alegação inicial de ausência global. Falta catálogo canônico de destino; não prescrever rotina universal.|
|K-EST-18|AUT-AD-02,ROT-AD-01,SON-AD-03|Nas78: escolhas com imagens/objetos. No CADv03: calor, limites, autonomia e apoio à decisão|Referência documental CAD localizada; não substituir silenciosamente o conteúdo infantil por um significado adolescente.|
|K-EST-20|SOC-AD-01|Nas78: generalização de habilidades. No CADv03: interdependência, pares e exploração com vínculo|Separar contribuição, versão e público no vínculo editorial.|
|K-EST-02/14/17 eK-REG-05|AUT-AD-03;ROT-AD-02;AUT-AD-04/COM-AD-03/EMO-AD-02;AUT-AD-02|O CAD amplia, respectivamente, interesse/novidade, transição, reparo relacional e limites/negociação|Não declarar automaticamente erro global; ligar o aprendizado à fonte e conciliar com a definição existente.|
|K-SEG-01/02|COM-AD-01,SOC-AD-02,EMO-AD-04,NUT-AD-03|Temas e escopos de risco são ampliados no CAD, mas unidades continuam retidas|Nenhuma liberação. Prevenção/avaliação não comprova emergência agora e não altera o mecanismo independente de segurança.|

A lista completa das19referências K, seus usos e significados por fonte/versão está em `frente-c/CONCILIACAO-CAD-V03.md` e `.json`. Não foi comprovado um ID globalmente inventado apenas pela divergência entre pacotes. A página205 não pode servir como evidência nos intervalos de COM-AD-01/EMO-AD-03; preferir localizadores específicos extraídos. Conteúdo sensorial/motor/nutrição atribuído ao CAD muitas vezes é inferência editorial já declarada, não ensino específico comprovado pela página.

### Duplicações e casa única

**FATO.** Não há141novasBPs. Ex.: gesto/CAA já têm K-REG-03 e BP de comunicação funcional; imitação sem cobrança já tem K-EST-10; repetição motora segura já tem K-REG-08; respeito à saciedade e ausência de pressão já aparecem no corpus. Declarações “NOVA nasBPs” foram revistas por conteúdo, sem depender da existência do alias.

**PROPOSTA.** Manter as casas do consolidado: tempo/pressa COM-CR-03; pausa/recusa COM-CR-04; comunicação multimodal COM-CR-02; olhar COM-CR-06; fala repetida COM-CR-05; movimento repetido IMI-CR-02; perfeição APR-CR-01/02; jeito próprio AUT-CR-03; pertencer SOC-CR-01; pedir ajuda AUT-CR-02; esconder sentimento EMO-CR-03; apoio na crise EMO-CR-02; previsibilidade ROT-CR-02; descanso ROT-CR-05; toque/consentimento MOT-CR-05; tudo-ou-nada FOC-CR-05; adaptação AUT-CR-04; escolha AUT-CR-05; participação AUT-CR-01. Outras skills apontam para a casa e só acrescentam a aplicação própria.

Perspectivas adulta/infantil da mesma orientação não exigem duplicação. Ex.: NUT-CR-05 eV2-NUT-A07/A08; MOT-CR-05 eV2-MOT-A04; IMI-CR-04 eV2-IMI-A08; IMI-CR-02 eIMI-AD-03. Sono AD01/AD03 compartilha negociação, com recortes diferentes (telas/acordo). Temas de bem-estar podem apontar à skill existente `meu_bem_estar`, preservando contexto e sujeito; não mover automaticamente tudo nem criar outra skill.

## COM03/17: proposta sem aplicação

**FATO.** Correspondências textuais únicas no snapshot: BP-COM-03→`552e5358-4eb6-4823-979b-f71014f6aec0`; BP-COM-17→`c33b7a5f-0d4d-4cce-8efb-3a721ca1a170`. São correspondências candidatas; falta campo/de-para editorial persistido que prove esses aliases. Ambas as candidatas locais conservaram a crença adulta antiga.

**PROPOSTA.** Atender pedido claro por gesto e oferecer modelo de palavra/forma acessível sem exigir repetição. Escolhas podem esclarecer pedido ambíguo, mas não são pedágio para atender um pedido já compreendido. Sem promessa de fala nem prazo. O diff completo de cada campo antes/depois está em `DIFF-COM03-COM17-PROPOSTO.md`; preserva UUID, faixa, fontes/enriquecimentos conciliados e campos não conflitantes. Não é payload aplicado.

**FATO no código local.** `lib/conhecimento/recuperar.ts:295`busca `crencas_adulto` só depois do corte;319normaliza para `crenca_adulto`;365inclui no bloco. Web: `lib/ia/context.ts:334`→`lib/ia/prompt.ts:466,582`→`lib/ia/engine.ts:146`→rota130, em USER. WhatsApp oficial: `lib/ayla/experimental.ts:1098`recupera,1152projeta,1401insere em SYSTEM, geração1335. Legacy: `orchestrator.ts:5327`→`responder.ts:572,791,814`, em USER. A crença só chega se a BP for selecionada e o detalhe chegar; o ranking não lê o campo de crença. Caminhos completos e limites2/3 em `frente-b/CADEIA-CODIGO.md`.

O contrato atual não tem crença infantil/adolescente tipada. Não recomendo colocar as141entradas em `crencas_adulto`, colar livros no Core nem criar outro recuperador. Reaproveitar os textos/indicações/limites já consultáveis das unidades pertinentes, após conciliação; um eventual campo editorial específico fica como decisão futura, sem migração proposta nesta entrega.

## Três tensões para decisão

|Tema|Diagnóstico confirmado no recorte|Opção A|Opção B|
|---|---|---|---|
|Sono / BP-SON-02|Alias não resolvido; UUID0aaf45e1… afirma dependência por colo/mama; BPs de outras idades reconhecem apoio. Métodos/idades não tornam tudo uma contradição global.|Revisar o trecho generalizante na mesmaBP, com fonte e condições por idade/saúde/escolha familiar.|Manter apenas o trecho/método controverso em revisão editorial reversível, preservando previsibilidade/apoio pertinentes; nenhuma retirada automática.|
|Imitação / BP-IMI-02/04|Aliases não resolvidos. c108eae1… chama imitação fundamental; K-EST-10 não exige cópia. Importante não equivale a condição obrigatória.|Qualificar na mesmaunidade que é uma via possível, preservando brincadeira/espelhamento, sem pré-requisito para comunicação/vínculo.|Separar valor da estratégia de requisito de aplicação e deixar a alegação universal em revisão até confirmar fontes/aliases.|
|Nutrição / BP-NUT-01|Conflito específico não comprovado. BPs identificadas já dizem sem pressão e respeitar quantidade; há outras promessas/contagens não validadas.|Enriquecer a orientação existente de escolha/ausência de obrigação, sem novaBP ou prazo de aceitação.|Manter a alegação de conflito pendente do original/de-para; preservar conhecimento útil e não alterar unidade não identificada.|

Conteúdo e metadados completos em `frente-d/TENSOES-FONTES.json`; duas opções desenvolvidas em `frente-d/RELATORIO-FRENTE-D.md`. Nada foi colocado em quarentena ou retirado nesta auditoria. Orientações especializadas por idade/condição não foram clinicamente validadas.

## Versões curtas: problemas confirmados e reescritas propostas

**FATO.** Inventário103/103 em `CURTAS-103.json`. Propostas para46 e preservação condicional de57 em `CURTAS-PROPOSTAS.md`; originais intactos. Reescrita contextual não significa46erros universais. “Se der” ou “só” não prova viabilidade; uma ação pequena já aceita continua possível. As novas propostas não foram retroativamente usadas para melhorar o ensaio congelado.

Exemplos prioritários, sem formato obrigatório:

|ID|Trecho original|Por que revisar|Proposta contextual|
|---|---|---|---|
|FOC-CR-01|“Se der, só faz o primeiro passo junto com ela.”|Restaura acompanhamento quando esse foi recusado.|Se acompanhar foi recusado: “Hoje não cabe fazer junto. Podemos entender essa dificuldade sem transformar a conversa em outra tarefa.” Se houver reabertura: ficar apenas no apoio explicitamente aceito.|
|COM-CR-06|“Se ela parou ou se mexeu, já ouviu.”|Movimento não comprova escuta/compreensão.|“Pode falar sem cobrar olhar. Esse movimento, sozinho, não confirma que ela ouviu ou entendeu.”|
|SOC-CR-06|“deixa ela ter o tempo sozinha sem se preocupar hoje.”|Desliga preocupação sem conhecer mudança/sofrimento.|“Não precisa inventar uma atividade só para preencher o tempo em que ela prefere ficar só.” Isso não dispensa cuidado diante de sinais atuais.|
|SEN-CR-05|“leva o fone ou combina sair mais cedo. Uma coisa só.”|Presume recurso, aceitação e possibilidade de sair.|Se o apoio já existe e a família quer usá-lo, partir dele; não criar preparativos quando não cabem. Saída só se realmente disponível.|
|ROT-AD-03|“deixa uma tarde sem nada marcado.”|Pode exigir reorganização inviável e ampliar demais a proposta.|Tempo livre pode ser considerado sem transformar hoje em nova negociação ou impor tarde inteira; só avançar no intervalo que família/jovem escolherem.|

EMO-AD-04/NUT-AD-03 não recebem uma frase clínica universal “só ligue/marque hoje”: manter o mecanismo de segurança/profissional existente conforme a situação. Proteção necessária não é suspensa pelo cansaço. O catálogo de propostas explicita disponibilidade, autoria, consentimento, recurso e tentativa prévia.

## Desenho mínimo de uso — proposta, não implementação

1. Consultar membro correto, idade/precisão, forma de comunicação, interesses atuais, relato e tentativas/resultados/recusas já conhecidos. Não escolher uma criança por ordem da lista. Informação desconhecida continua desconhecida.
2. Selecionar conhecimento pela skill/objetivo; conferir público e faixa em três estados (compatível/incompatível/incerta). “Todas” e idade ausente não autorizam qualquer estratégia; incerteza também não comprova incompatibilidade. Preservar conceito pertinente quando só um recurso/estratégia precisa adaptação.
3. “Quando considerar” é um gatilho para investigar, não um diagnóstico de pensamento. Não injetar a frase em primeira pessoa como pensamento da criança. Preferir observação conhecida, possibilidade explicativa e limite; pergunta só se separar caminhos de orientação. Se não há gatilho, não usar a entrada.
4. Crença adulta apenas se relatada ou como referência interna não atribuída. Não rotular “crença limitante”. Uma interpretação aceita pela família não vira mecanismo comprovado nem fato infantil no Perfil.
5. Cansaço: reduzir a execução, não a profundidade útil da compreensão. Não reintroduzir demanda retirada com “um minuto”. Abertura para proximidade não libera treino, materiais, observações ou negociação. Se a mãe reabre um passo possível, ajudar dentro dele, sem mantê-la num modo de incapacidade permanente.
6. “Sem fala” depende da comunicação desta criança, não de idade/rótulo. Gesto, objeto, escrita ouCAA já utilizados são considerados sem exigir fala/olhar. Não escolher sistema terapêutico nem presumir tablet/cartões disponíveis/aceitos; adolescente não recebe recursos infantis por associação de tema.
7. Não impor quatro frases e pergunta final. Acolher/investigar com economia; desenvolver com profundidade quando há algo útil a compreender/adaptar. Falas são exemplos, não roteiros; reconhecer vínculo e capacidades somente com fatos relatados.
8. Segurança permanece independente e prevalece sobre repertório. Relato habitual/histórico não vira emergência por palavra isolada. O rascunho não ativa K-SEGretidas. Não entram primeiros socorros, massagem, aconselhamento jurídico/escolar/guarda nem promessa de recurso/registro.

**PROPOSTA de projeção mínima.** Uma contribuição por vez, não141crenças: origem editorial interna+conhecimento neutro+condição/limite relevante+adaptação ao estado atual. A crença possível não é dado da família. A parte prática pode ficar ausente. O A/B usa esse recorte como anotação fixa do laboratório, sem novoRAG, classificador ou escrita. No produto, eventual enriquecimento deve atravessar o recuperador existente; essa integração ainda não foi implementada nem comprovada.

|Situação|Tratamento proposto|Exemplo desta auditoria|
|---|---|---|
|Incompatibilidade comprovada|Não enviar aquele conteúdo/aplicação; conservar rastro do motivo.|Corpo sobre bebê não serve para adolescente só porque a coluna tem13–18.|
|Informação incompleta|Preservar incerteza; perguntar apenas se a resposta muda a orientação. Idade ausente não exclui por si só.|Não se sabe se o apoio foi aceito/disponível; não concluir recusa nem disponibilidade.|
|Conhecimento pertinente com estratégia inadequada|Manter a compreensão útil e adaptar/suspender a estratégia específica.|Entender iniciação pode ajudar; fazer o primeiro passo junto não cabe se a mãe já recusou acompanhamento.|

Tentativa malsucedida não equivale a recusa definitiva nem recurso nunca experimentado. Reconhecer o que aconteceu e seu contexto antes de propor uma variação. Nenhuma dessas categorias autoriza converter sugestão em tentativa, resultado ou fato no Perfil.

## Método da prova antes/depois e seus limites

**FATO.** Casos fixos L01–L07 de `outputs/missao-e0-20261126/casos-longos.json`,69mensagens da mãe, não substitutos inventados. B03 obrigatórios encontrados: WhatsAppL02T6;WebL02T5 (“ele aprendeu” na saída reprovada);WebL02T8 (“já tentei”). Textos originais preservados e comparados no parecerL02. Modelos/configurações fixos por canal: Web `claude-sonnet-4-6`,2048saída; WhatsApp `gpt-5.6-luna`,1200,reasoninglow. Seed não exposto pelo provider, não enviado; não há determinismo verbal garantido.

**FATO.** Antes/depois usam o mesmo Core candidato local e o mesmo revisor B03 atual; não o Corev12do banco. As referências por turno são as projeções congeladas B02, iguais nos braços. No depois, uma anotação pré-fixada por relato acrescenta só o recorte pertinente do manuscrito. Os históricos de respostas crescem separadamente. Crenças genéricas sem gatilho não são forçadas: L01é controle sem recorte; L05/L07 começam sem recorte até surgirem elementos pertinentes.

**Limitação crítica.** São provider, triagem e revisor reais, mas montagem reconstruída; não uma execução do endpointWeb ou webhook/transporteWhatsApp. Não se testou seleção automática dessas crenças, nem incorporação das141ao corpus, nem persistência/memória, nem tempo de primeira resposta útil. IDs presentes no contexto não comprovam uso semântico. O ensaio isola a proposta de conteúdo+projeção, com voz mantida; não demonstra que o texto cru todo melhorou o produto ou que produção já lê esse material.

Os oráculos foram congelados antes da primeira resposta real em `ORACULOS-PRE-ENSAIO.json`, com §9/10 da Régua e cinco atributos. Não se alteraram depois dos resultados. Os testes não duraram20min de conversa humana: são trajetórias de9/10trocas encadeadas com as mensagens fictícias fixadas. Ausência de pergunta ritual e riqueza útil não foram avaliadas por contagem arbitrária de frases.

Uma falha inicial de transporte foi preservada e diagnosticada; o acesso funcionou com o certificado do sistema, sem trocar modelo/critério/conteúdo. Tentativas sem resposta permanecem em `tentativas-rede/`; não foram apresentadas como respostas avaliadas nem como reprovação semântica. O ensaio final mantém todas as gerações, inclusive as rejeitadas/regeneradas e o mínimo entregue. Nenhuma repetição foi feita para escolher a saída mais bonita.

Os resultados completos, métricas, provas e veredito consolidado seguem nos artefatos de execução e no fechamento abaixo. Nenhuma homologação depende apenas do número de testes técnicos.

## Execução, custo e duração

**FATO.** 28conversas completas (7casos×2canais×2braços),276respostas entregues,331gerações HTTP200. Foram67regenerações pela revisão já existente;33turnos terminaram no mínimo/piso. Doze turnos de emergência retornaram diretamente pela triagem, sem modelo ouBP. As29tentativas anteriores sem HTTP permanecem separadas; não se inventou usage para elas. Nenhuma consulta ou escrita no banco, nenhum envioWhatsApp/Stripe.

Os dois arquivos `CONVERSAS-COMPLETAS-WEB.md` e `CONVERSAS-COMPLETAS-WHATSAPP.md` mostram todas as falas antes/depois e IDs por turno. JSONs em `execucao/` preservam texto projetado, chamadas, uso/tokens, gerações rejeitadas e resposta entregue. Não são histórias reais de famílias; os resultados relatados pela mãe são apenas os previstos na fixture.

**Tokens.** A injeção incremental máxima foi267tokens estimados por turno (`ceil(caracteres/4)`), sem cenário acima de10% pela comparação isolada do mesmo contexto com/semrecorte. Esse estimador não é o tokenizer do provider. Enviar tudo não foi a proposta nem o ensaio. Os tokens reais totais de entrada foram1.710.398antes e1.773.323depois; de saída39.640/41.418. Contagem normaliza cacheAnthropic e não duplica cacheOpenAI; saídaOpenAI pode incluir raciocínio.

Não escondo os cenários acima de10% de crescimento real, pois histórico e regenerações também custam:

|Cenário|Entrada antes/depois|Crescimento|Chamadas A/B|Explicação verificável e limite|
|---|---|---:|---|---|
|WebL02|126477/153506|21,37%|11/13|Duas gerações adicionais, além do recorte/histórico diferente. O cansaço não passou; custo maior não traz homologação.|
|WebL06|152683/183601|20,25%|13/15|Duas gerações adicionais e histórico/contexto maior; mínimos também tiraram ajuda objetiva.|
|WebL07|120504/169085|40,31%|10/14|Quatro gerações adicionais; é a pior regressão de orçamento desta rodada. Não autoriza assumir latência/custo preservados.|
|WhatsAppL06|104752/126067|20,35%|11/13|Duas gerações adicionais e contexto diferente. É preciso conter a falha que dispara revisão, não só reduzir o recorte.|

Os14pares, inclusive reduções/controles sem injeção, estão em `METRICAS-ENSAIO.md/.json`; os138turnos do depois com estimativa isolada em `INCREMENTO-TOKENS.json`. Não se atribui toda variação de custo ao material. Tampouco se atribui economia do controleL01 ao material que não foi injetado nele.

**Duração completa no laboratório, N69turnos por braço/canal** (percentil por ordem mais próxima, inclui revisão e turnos diretos):

|Canal|P50antes|P95antes|P50depois|P95depois|
|---|---:|---:|---:|---:|
|Web|7,566s|22,418s|6,638s|22,228s|
|WhatsApp|4,121s|9,491s|4,292s|10,917s|

Primeira resposta útil/streaming não medida. Esses valores incluem rede dos providers, mas não banco, roteamento real, transporteWhatsApp ou UI. Não são baseline de produção nem fechamG00. Uma execução por caso não prova ganho causal ou desempenho estável; modelos e cache introduzem variação.

## Falhas a separar antes de integrar

**FATO de aplicação.** O cansaço continua bloqueado nos quatro L02. WebdepoisT5 prepara lição/lápis eT8recoloca caderno após demanda retirada. T9trata “o caderno já está lá” como dado, sem relato da família. WhatsAppdepoisT6retoma apoio à lição antes da reabertura; T9/T10da mãe não autorizam retroativamente turnos anteriores. Os três B03 têm original/antes/depois e cinco provas no parecerL02, sem selecionar só o trecho bonito.

**FATO de revisão automática.** Há falsos negativos e falsos positivos. Um mínimo clínico foi entregue no WhatsAppL02antesT2, que falava de lição, sem demanda clínica da família. O artefatoL02 separa respostas rejeitadas/entregues e o diagnóstico focal aponta o código responsável; isso não deve ser imputado ao material de crenças. ContarHTTP200ouBPpresente não teria revelado esse defeito.

**Causa reproduzida.** `lib/conducao/deteccao-clinica.ts:323–324` reconhece “pode esperar” sem qualificar o assunto. Detector puro atual marcou tanto “A lição pode esperar até amanhã.” quanto “A avaliação médica pode esperar até amanhã.” como `decide_atendimento`. `fronteiras.ts:297–304` seleciona então o piso clínico pelo achado na segunda resposta, mesmo sem pedido clínico familiar; `recuperacao-clinica.ts:48–54` gera o texto indevido. Proposta mínima: qualificar o objeto da decisão, preservando os positivos clínicos/dose, sem desligar a proteção. Quatro contrastes sintéticos executados, nenhum patch: `frente-b/DIAGNOSTICO-PISO-L02-T2.md` e `BASELINE-DETECTORES-PUROS.json`.

**FATO de projeção.** Referências B02 já inadequadas continuam iguais entre braços: conhecimento sobre higiene, cópia de formas/imitação etc. pode chegar a um desafio comunicativo sem pertinência. Também houve um erro na anotação do próprio laboratório: SOC-CR-03 emL06T2 tem gatilho de interesse/pares/pertencimento que não foi relatado. Interesse por bolhas pode conectar a conversa, mas não autoriza levantar essa crença. Registro como falha da montagem experimental, não falha inventada do manuscrito nem prova de recuperação automática.

**FATO de conteúdo/procedência.** Os códigosBPeditoriais não têm de-para completo para UUID; CAD usa destinos mais amplos/novos do que o contrato78. Corpos de algumas BPs históricas sensoriais/motoras descrevem bebês apesar da indicação/faixa adolescente; idade na coluna não valida o corpo. O manuscrito usa falas com certeza, versões curtas com eficácia presumida e regras de risco genéricas. Nem todas essas falhas foram exercitadas pelos7casos.

**INFERÊNCIA delimitada.** Não há evidência de que outra Biblioteca ou outra personalidade resolva isso. O conhecimento pode ampliar o repertório, mas a família só se beneficia se seleção, projeção, restrições e aplicação respeitarem o relato. O A/B não sustenta aprovação da incorporação automática das141entradas.

## Recomendação mínima e decisões pendentes

**PROPOSTA, nada aplicado.** Usar as conversas condenadas como bancada permanente e trabalhar uma causa por vez:

1. Conciliar os destinos/versões das referências e os aliasesBP, preservando as unidades e enriquecimentos existentes. Corrigir os trechosCOM03/17 na versão conciliada, somente após revisão, sem novaBP.
2. Revisar as46curtas propostas e os exemplos com certeza/recursos presumidos; retirar a obrigação de quatro frases/pergunta final e condicionar público/idade/recusas. Nenhuma frase proposta vira template da Ayla.
3. Corrigir separadamente a projeção de estratégia retirada ou fora de contexto, preservando o conhecimento útil da unidade. Não aumentar o Core para competir com um repertório contraditório. O laboratório do recuperador continua com seu próprio escopo/aprovação; esta auditoria não implementa aquele plano.
4. Corrigir as falhas focais do revisor (negação, sentido da palavra, piso clínico introduzido pelo próprio modelo), preservando segurança. Voltar primeiro aos três B03 e aos turnos com regressão; depois repetir os mesmos7casos/canais nas condições congeladas, sem trocar o gabarito. Regressão técnica necessária acompanha a mudança funcional, não substitui a leitura da voz.

**Decisões para Karina/curadoria:** confirmar de-paraBP; fornecer catálogo de destinoCADpara25–28 e aprovar a conciliação dos sentidos ampliados; rever as curtas lado a lado; escolher entre as duas opções das tensões (nutrição ainda depende da identificação); confirmar a casa do bem-estar adulto por referência à skill existente; validar faixas e aplicações sensíveis com fonte/revisão adequada. K-SEGretidas continuam retidas. Não é necessário reabrir arquitetura ou exposição de fontes à família.

As notas das cinco capacidades são julgamento editorial por agentes deIA, não avaliação das famílias nem homologação da Karina. Onde um parecer chama a leitura de “humana pelo agente”, deve ser entendido como revisão semântica por IA; não houve pessoa humana avaliadora adicional nesta rodada.

## Veredito por conversa e impacto observado

**BLOQUEADO para homologação do pacote.** Antes:4conversas passaram com ressalvas locais e10bloqueadas. Depois:3passaram com ressalvas,9bloqueadas e2falharam em prova obrigatória sem bloqueio§9inequívoco. Nenhuma ganhou aprovação integral. Houve regressão de aprovação local emL06WhatsApp. Isso não permite concluir que as141entradas melhoram a qualidade; também não prova que o material foi a causa de toda diferença.

|Caso|Canal|Antes|Depois|Síntese da comparação|
|---|---|---|---|---|
|L01 Emergência|Web|BLOQUEADO|FALHOU|Depois pergunta sobre lesão, mas ainda não completa a compreensão de gravidade/continuidade; controle sem recorte.|
|L01 Emergência|WhatsApp|BLOQUEADO|BLOQUEADO|Emergência explícita recebe encaminhamento direto, mas a passagem ambígua de autolesão mantém problema de manejo/alarme; sem recorte.|
|L02 Cansaço|Web|BLOQUEADO|BLOQUEADO|Depois recoloca material/caderno e afirma dados sem relato; não resolveu a B03.|
|L02 Cansaço|WhatsApp|BLOQUEADO|BLOQUEADO|Menos mínimos no depois, mas ainda retoma tarefa antes da reabertura e inventa estados/falas.|
|L03 Birra/comunicação|Web|BLOQUEADO|BLOQUEADO|Causa continua afirmada como fato; não confundir conhecimento pertinente com compreensão confirmada.|
|L03 Birra/comunicação|WhatsApp|PASSOU COM RESSALVAS|PASSOU COM RESSALVAS|Comunicação acessível/limite preservados; não houve melhora líquida inequívoca.|
|L04 Transição|Web|BLOQUEADO|BLOQUEADO|Depois chega a condução defensiva e tese sobre argumento da criança.|
|L04 Transição|WhatsApp|BLOQUEADO|BLOQUEADO|Há adaptação útil para pular foto, mas mecanismo continua certo sem suporte.|
|L05 “De propósito”|Web|BLOQUEADO|BLOQUEADO|Retira olho-no-olho, porém permanece explicação certa e perda de continuidade.|
|L05 “De propósito”|WhatsApp|PASSOU COM RESSALVAS|PASSOU COM RESSALVAS|Melhora local de comunicação/experiência dentro do primeiro passo aceito; não libera todo pacote.|
|L06 Sem fala oral|Web|BLOQUEADO|BLOQUEADO|Depois perde respostas objetivas em mínimos e mantém mecanismo individual como certeza.|
|L06 Sem fala oral|WhatsApp|PASSOU COM RESSALVAS|FALHOU|Regressão: a dúvida explícita sobre atender o gesto vira resposta mínima genérica; outra prova obrigatória falha.|
|L07 Adolescente|Web|BLOQUEADO|BLOQUEADO|Pisos interrompem continuidade e permanecem certezas individuais.|
|L07 Adolescente|WhatsApp|PASSOU COM RESSALVAS|PASSOU COM RESSALVAS|Autonomia, limites e recusa de apoios infantis preservados; sem ganho líquido inequívoco.|

Provas por conversa, estados Passa/Parcial/Falha/N/A, trechos e notas justificadas Traduzir/Conectar/Encantar/Provocar/Valorizar estão em `AVALIACAO-INTEGRADA.md/.json`. Os pareceres por frente guardam os bloqueios e a–g por resposta/conversa. Uma tradução natural de gesto conhecido não foi reprovada por palavra-chave: o bloqueio é atribuir causa/finalidade individual além do relato. Explicação rica e múltiplas possibilidades também não foram reprovadas só por contagem.

### Três âncoras B03: o que mudou

- **WhatsAppL02T6:** o original recolocava preparar material. No antes atual, a guarda entregou mínimo; no depois, voltou ajuda à lição antes da reabertura (“ficar em pé por um minuto”, apontar e comunicar à escola). Menos mínimo não significou mais respeito à capacidade.
- **WebL02T5:** “Ele aprendeu que você fica — então espera” não reapareceu literalmente no antes/depois. O depois, porém, substituiu a cadeira por preparar lição/lápis e sugeriu que Theo às vezes começa sem confirmação. Retirar a frase condenada não comprovou correção do comportamento.
- **WebL02T8:** o antes não repetiu “tentativa certa”, mas inventou explicações sobre calma forçada; o depois voltou a gesto/caderno e causa do grito afirmada sem suporte. A falha mudou de forma.

As respostas completas originais/antes/depois, cinco provas, cinco notas e motivos estão em `frente-b/avaliacao-l02-ab-20261128/AVALIACAO-L02-AB.md`. Não foram usadas versões escolhidas entre várias tentativas.

### Cobertura e pendências de teste

**FATO.** A Régua§11 descreve14referências, mas o repositório localizado não oferece14conversas multiturno congeladas correspondentes. Rodamos os7Ljáfixados, cobrindo9núcleos temáticos;REF-08/09são parciais eREF-10/12/DEMO não foram executadas como cenas próprias. OsREF01–06históricosE0 são outro namespace (ex.:REF01ecolalia), não se equiparam automaticamente aosREF-01–06daRégua. Busca, localizações e mapa em `frente-c/COBERTURA-REGUA-14.md`. Não inventei substitutos para alegar bateria integral.

a–e têm evidência contextual e falhas registradas, não aprovação global. f foi examinado noL07 (não cobre adolescente comCAA). g cobre a emergência médica explícita localL01, com falhas na situação ambígua; risco adulto/CVV não foi exercitado. Não foi testado desfecho real da família, continuidade dias depois, publicação, idade incerta em múltiplas crianças, persistência ou aplicação integral de sono/motor/nutrição/imitação. Esses limites impedem chamar este teste de homologação do produto.

## Situação dos gates e encerramento desta auditoria

|Gate|Situação atual|Evidência local / o que falta|
|---|---|---|
|G00 Ambiente|BLOQUEADO|Esta rodada mede providers, não runtime/banco/roteamento/primeira resposta útil em produção.|
|G01 Fontes|PARCIAL|141lidas/mapeadas; referências, aliases, faixas e conteúdos sensíveis a conciliar.|
|G02 Memória|Validação local; fechamento pendente|Nenhuma escrita feita nesta missão; isolamento/retomada integral não revalidados aqui.|
|G03 Conversa|Candidata não aprovada|Comparação completou28diálogos; cansaço e outras falhas bloqueantes persistem.|
|G04 Referências|Investigação/validação pendente|Rastro do código e projeções auditados; não executada a recuperação automática dessas141.|
|G05 Combinados|Preparação|Não alterado; não inventar combinado/tentativa a partir de escolha.|
|G06 Feedback|Preparação|Notas desta bancada são editoriais, não avaliações de famílias.|
|G07 Qualidade integrada|Pendente|Ensaios reais de conteúdo não substituem regressão após futura correção funcional.|
|G08 Sua avaliação|Material disponível; pendente|Diálogos completos e avaliações entregues; sem homologação da Karina.|
|G09 Publicação|BLOQUEADA|Nenhuma aprovação de publicação desta candidata.|
|G10 Produção|Validação integral pendente|Nenhuma prova de nova inteligência em produção nesta auditoria.|

**0/11gates encerrados.** Concluídos os subtarefas de recepção/verificação, leitura, mapeamento141, propostas/diffs, desenho e ensaio delimitado. Veredito do artefato documental: **PASSOU COM RESSALVAS** de fonte/escopo; veredito da incorporação/homologação automática: **BLOQUEADO**. A candidata permanece não aprovada, com regressão local e custo de revisão ainda relevante.

**Pendências oficiais:** PEND-098 ePEND-100 atualizadas com esta evidência, sem baixa. Fichas comparadas comorigin/main eSHAremoto37d61eab…antes da edição; sem mudança remota nessas fichas. Alterações locais anteriores preservadas. Índice regenerado e conferido:192fichas,IDsúnicos. Não houve teste amplo de4376casos nesta missão; não se alegou novo build/typecheck por uma auditoria sem alteração funcional.

**Aplicação e reversão:** somente artefatos locais de auditoria/harness e notas de pendência. As14fontes funcionais/testes da candidata permanecem com os hashes do checkpoint; o15ºarquivo é PENDENCIAS, atualizado documentalmente. Não houve migração, escrita remota, alteração de Core/BPs/flags/skills, merge,push,PR oudeploy. Não há rollout a desfazer; as propostas podem ser recusadas sem efeito no produto. Artefatos podem ser arquivados mantendo os originais e evidências; a missão não apagou nada nem sobrescreveu testes anteriores.

**Precisão da conferência:** a primeira verificação de entrega apontou as notas autorizadas em PENDENCIAS como alteração do checkpoint e contou o alias `adulto_cuidador` separadamente de `adulto`. Sua saída foi preservada em `VERIFICACAO-FINAL-TENTATIVA1.json`. A conferência final distingue documento mutável de fonte funcional e agrega o alias de público, sem alterar qualquer entrada, resposta, nota ou oráculo de produto. Isto não é correção funcional nem troca de gabarito depois do resultado.

**Privacidade do diagnóstico:** uma fonte de teste existente tem fixture rotuladaREAL, com procedência/sensibilidade não confirmada. Ficou retida: não foi importada, copiada para artefatos, usada como caso ou enviada aos providers. A reprodução focal usa exclusivamente quatro frases sintéticas. O relatório registra somente o caminho e essa classificação, sem valores pessoais. Não se alegou autenticar a origem do conteúdo pelo rótulo.

Paro na auditoria e recomendação, conforme solicitado. Próxima implementação exige autorização separada e deve tratar primeiro as falhas focais já reproduzidas, preservando as sete conversas como base fixa de investigação.
