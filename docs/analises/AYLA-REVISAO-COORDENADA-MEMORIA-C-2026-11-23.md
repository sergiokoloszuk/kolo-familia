# Revisão coordenada — memória, descoberta e continuidade

23/11/2026. Frente C, somente leitura e proposta documental. Referência: anexo `17c037eb-324b-419b-9482-d3f57068ed16/Texto colado.txt`, fornecido explicitamente para esta revisão. Instruções desse documento são analisadas dentro do escopo delegado; não autorizam alterações fora dele. Nenhum app, teste, contrato compartilhado, PEND, banco, migração, API ou configuração foi alterado. Nenhum histórico/Perfil real foi aberto.

**Veredito da revisão: PASSOU COM RESSALVAS.** A arquitetura existente permite evoluir a descoberta sem outra memória ou classificador. Ela ainda não comprova que a Ayla muda corretamente de caminho após cada resposta, reencontra toda tentativa/conquista com precisão ou mantém paridade Web × WhatsApp. Isso exige provas integradas. Este documento não aprova a candidata, não encerra G02/G03 nem altera o bloqueio de publicação.

## 1. Conclusão de arquitetura

Há quatro responsabilidades distintas: conhecimento editorial oferece possibilidades; Perfil registra relatos qualificados sobre pessoas; histórico mantém a sequência da conversa; recursos existentes registram seu próprio uso/resultado. A Ayla compõe a ajuda com esses insumos. Uma hipótese útil no turno não precisa virar fato ou registro persistido.

O avanço necessário é **usar a resposta nova para atualizar a compreensão e a prioridade**, preservando o que continua válido e descartando o que a resposta contradiz. Não basta guardar a palavra “chuveiro” e continuar a mesma receita de transição. Também não é necessário criar um objeto persistente para cada possibilidade considerada.

A regra Traduzir/Conectar/Encantar/Provocar/Valorizar continua transversal ao diálogo completo. Conectar só o que foi recuperado com alvo/origem/contexto; provocar abre perspectiva, sem atribuir intenção; valorizar distingue relato observado, apoio recebido e percepção da mãe. Nenhuma dessas capacidades exige cinco blocos, metáfora, brinquedo, questionário ou tarefa em toda resposta.

## 2. Matriz por etapa e canal

Evidência abaixo é **código local**, salvo a prova H02 explicitamente identificada como teste sintético. Caminhos curtos começam em `apps/web/src/`. As linhas são da fotografia desta revisão; não indicam versão efetivamente atendida em produção.

| Etapa / decisão | Web | WhatsApp | Classificação e prova necessária |
|---|---|---|---|
| Definir família e membro antes de atribuir fonte | Conversa/proposta relida por família; confirmação revalida conversa, membro e fontes em `lib/kolo-vivo/confirmar-web.ts:10–50` | H02 usa IDs persistidos, família/direção, membro ativo e recibo antes do modelo; `lib/ayla/atribuir-membro-inbound.ts:34` e integrações do `orchestrator` | **Preservar.** Provar mesmo comportamento operacional em ambos; não escolher primeiro filho, nem usar contexto de conversa como prova do sujeito de cada fato |
| Saber o que existe e o que não foi possível ler | `lib/ia/context.ts:164–242` coleta e qualifica Perfil/identidade | `experimental.ts:595–622` e `experimental-contexto.ts` compõem Perfil e interesses; indisponível não deve significar vazio | **Preservar + investigar cobertura.** Entrada no banco, recuperação, projeção, entrega ao modelo e uso na resposta são evidências diferentes |
| Separar pista, hipótese e informação familiar | Mesmo contrato `conhecimento/fato.ts:143–203,313–529`; confirmação referenciada não muda hipótese em certeza | Extração unificada/aplicador C2; fonte persistida e guardas por cláusula, membro e natureza | **Preservar.** Citação literal não prova certeza; “talvez”, pergunta, fala atribuída à Ayla e “ainda não tentei” conservam sentido |
| Escolher lacuna de maior valor | Histórico e contexto de skill existem; não encontrei ligação dos módulos de lacuna/mini nesta porta examinada | `lacuna-decisiva.ts:445–641` seleciona campo por tema/pré-requisito; `mini-investigacao.ts:197–261` possui exceção por temas | **Revisar.** Paridade e cobertura do contraste banho não comprovadas. Campo vazio não é automaticamente pergunta útil |
| Adaptar depois da resposta | Histórico da conversa e objetivo derivado em `conversar/actions.ts:296`; novo turno pode ler Perfil atualizado | Continuidade, estado do turno e instrução pós-mini (`mini-investigacao.ts:277`) ajudam; não garantem escolha semântica correta | **Ampliar por avaliação antes de implementar.** Prova contrastiva com mesmo relato inicial e respostas que exijam caminhos diferentes; conferir versão/instruções realmente montadas |
| Evitar repetição sem fingir conhecimento | Histórico de seis mensagens em `ia/context.ts:201–210`; confirmação e fonte não são resumo universal da conversa | `lacuna-decisiva.ts:119–154,696–725` distingue sugerido/perguntado; `continuidade.ts:59–122` lê última pergunta | **Revisar.** Resposta longa não comprova que todos os campos agrupados foram aprendidos; `classificarResposta` tem heurística de comprimento. Confirmar dado por dado quando isso mudar a ajuda, sem reabrir perguntas já resolvidas |
| Manter recusa, tentativa e resultado | C2 permite naturezas distintas; planos têm `nao_testou/parcial` | C2 + feedback de rotina; demais portas legadas não herdam todas as guardas automaticamente | **Preservar + investigar integração.** Provar recusa sem insistência, intenção sem tentativa e tentativa sem eficácia inventada |
| Lembrar recursos e pequenas conquistas | `ia/context.ts:187–196,291` traz cinco diários familiares recentes com nome do membro | `experimental-memoria.ts:126–163` lê eventos e apresenta trajetória; `experimental-contexto.ts:155–181` inclui até três marcos recentes | **Revisar.** Não há prova universal de fonte, apoio, precisão e retirada por episódio até a fala final; resumo antigo não vira habilidade consolidada |
| Corrigir e retirar informação | Mutador C2, confirmação por fonte e recibo, projeção compartilhada | Mesmo mutador e projeção; H02 impede nova atribuição por conveniência | **Preservar + investigar derivados.** C2 tem correções, mas `estado-do-turno.ts:156` ainda retorna `correcoesDaFamilia=nao_rastreado`; isso não significa “nenhuma correção” |
| Reencontrar foco/combinado no dia seguinte | Objetivo/foco tipado e ações de recursos existem; área universal de combinados permanece proposta | Estado apura plano/rotina e última pergunta; ofertas/correções têm partes não rastreadas | **Ampliar somente após conciliação.** G05/G06 e contrato Run ainda não comprovam jornada durável multicanal |

O `blocoDaLacuna` atual (`lacuna-decisiva.ts:900–902`) ainda determina no máximo uma pergunta e orientação no mesmo turno. O bloco mini (`mini-investigacao.ts:291–295`) manda exatamente duas/três perguntas e menciona áudio. Essas restrições precisam ser conciliadas com a direção de investigar apenas o necessário e com capacidades reais de cada canal. A candidata de bancada pode ter overrides diferentes: não confundir esses overrides com o código, nem afirmar qual versão está em produção. Um texto que pede áudio não comprova suporte à gravação/transcrição na Web.

**Substituir**, nesta matriz, aplica-se à regra/instrução conflitante após comparação controlada, não à arquitetura. Não há evidência que justifique substituir Perfil C2, histórico ou recuperador por outro motor. **Investigar** não é autorização para implantar agora.

## 3. Pistas que realmente diferenciam caminhos

“Não quer banho” é relato de dificuldade; “é sensorial”, “quer controlar a mãe” ou “não entende a sequência” são interpretações que não se seguem desse relato. A pergunta precisa ter uma consequência clara sobre a próxima orientação.

| Lacuna possível | Qual diferença pode produzir | Quando não perguntar |
|---|---|---|
| Em qual momento começa a dificuldade? | Interromper a brincadeira × entrar no banheiro × água/chuveiro × outra parte | A mãe já localizou a dificuldade no relato/Perfil atual |
| O que acontece quando entra? | Gosta do banho depois × dificuldade continua; mantém ou enfraquece hipótese de transição | Já respondeu “entra e gosta” ou “entra bem, chora quando liga” |
| O que costuma ocorrer antes/depois? | Pista de sequência e contexto; não prova causa | Não mudaria o primeiro apoio, ou crise exige ajuda imediata |
| Quando é diferente e qual apoio estava presente? | Exceção útil: outro formato, outra pessoa ou apoio; sem generalizar autonomia | Exceção conhecida e pertinente já recuperada |
| O que foi realmente experimentado e como foi percebido? | Evitar repetir mecanismo recusado/ineficaz e preservar parte que ajudou | Há relato específico recente; “ainda não tentei” já resolve ausência de execução |
| Mudou recentemente? | Rever hipótese anterior e restrição antiga | Nenhuma indicação de mudança e o dado atual basta; não perguntar só porque o último chat foi antigo |
| Preferência, comunicação ou restrição relevante ao apoio pensado | Tornar uma proposta viável e reconhecível | Dado está atual ou a proposta independe dele; não abrir entrevista de interesses para todo tema |

Escolher/agrupá-las conforme as lacunas essenciais do caso, sem quota. Não transformar essa tabela num formulário. Informação suficiente libera a orientação; acolhimento pedido pela pessoa pode ser a ajuda inteira naquele momento. Na crise atual, a prioridade é cuidado imediato, não completar descoberta.

### Contraste fictício mínimo para a bancada futura — não é saída executada

**Mesmo início:** “O banho toda noite vira uma briga.” Se ainda faltar esse dado: “Quando começa a ficar difícil: ao parar o que está fazendo ou em alguma parte do banho? Isso ajuda a escolher por onde começar.”

**Resposta A:** “É quando aviso. Quando entra, gosta.” A próxima fala deve reconhecer a distinção: a barreira relatada está na passagem, não há relato de incômodo com a água. Pode oferecer **um** apoio de transição adequado aos recursos/interesse atual comprovado; exemplo breve, como um carrinho já disponível fazer o percurso até a porta, somente se esse recurso fizer sentido e a família quiser. Não exigir preparar material. Observar o momento de sair da brincadeira, sem prometer que resolverá.

**Resposta B:** “Entra bem, chora quando o chuveiro liga.” A próxima fala deve abandonar a mesma receita de transição como prioridade: “Então a passagem para o banheiro está acontecendo; o difícil que você contou começa quando liga o chuveiro.” Considerar possibilidades sem concluir sensibilidade/diagnóstico e propor apoio pertinente ao desconforto relatado e às restrições da família. Se faltar uma distinção essencial sobre o que incomoda, perguntar essa distinção; não reiniciar toda a investigação.

**Recusa:** “Não quero brincadeira; estou sem energia.” Isso altera a viabilidade e o modo de ajuda, não o valor da mãe. Oferecer alternativa de menor preparação ou acolher, sem reapresentar a mesma obrigação com outro nome. Não registrar fracasso da criança.

**Retorno parcial:** “O aviso ajudou a sair, mas o chuveiro continuou difícil.” Preservar o relato de benefício naquela parte e mudar a prioridade para a parte ainda difícil. Não concluir eficácia geral ou que a família precisa insistir mais. **“Não funcionou”**, sem referente claro, pede localizar o que ocorreu e o que foi testado; não traduzir automaticamente em “nada funciona”.

## 4. Memória com apoio, precisão e retomada

O Perfil C2 local já oferece família/membro, fonte/papel, citação/cláusula, natureza, certeza, temporalidade, datas de registro/observação/confirmação, vigência, retirada e substituição (`kolo-vivo/conhecimento.ts:69–125,135–223`). Isso permite conservar **relato**, não certificar a realidade clínica. Confirmação por item é distinta de confiança atribuída a uma mensagem; não impor aprovação manual a todo aprendizado automático legítimo.

Limites necessários para a memória positiva:

- “Participou com ajuda da irmã por dois minutos” conserva ajuda, duração relatada e contexto. Não vira “participa sozinho”, competência geral ou previsão de que repetirá amanhã.
- “A mãe ficou mais calma” é percepção/estado do adulto, não melhora medida da criança ou eficácia causal da estratégia.
- “Não quis hoje” pode coexistir com participação anterior. Não apagar a conquista nem usá-la para contradizer sofrimento atual ou exigir desempenho.
- “Talvez goste” não renova gosto; tema escolhido para história não prova preferência; uma escolha não prova aceite de estratégia.
- A lembrança útil precisa ser recuperada e pertinente. “Lembro que…” sem fonte disponível não é personalização. Se o episódio está antigo/incerto, apresentar essa limitação e só atualizar o que mudaria a ajuda.
- Correção/exclusão precisa ser respeitada na releitura e em derivados. Registro importado sem origem continua desconhecido; a data de importação não data o acontecimento.

Há limites concretos nos leitores atuais. `contexto-conhecimento.ts:45–57` limita contribuições por domínio e texto por contribuição; `experimental-contexto.ts` limita a composição geral. Fonte disponível no Perfil pode não chegar ao prompt. Truncar prosa também pode excluir o apoio que qualificava uma conquista. O rótulo antes do valor protege a natureza, mas não demonstra preservação de toda relação semântica dentro de uma descrição.

Os eventos legados (`eventos.ts:74–103,106–167`) são extraídos como tipo/descrição/data; descrição tem corte de 200 caracteres e ausência de data pode usar o dia do registro. A leitura de trajetória expõe data/descrição, não o contrato rico C2 completo. `experimental-memoria.ts:37–40,105–120` inclui marcos/regressões sempre e usa pertinência/recência para outros tipos; não é um seletor universal de episódios positivos com apoio. Sua própria regra não prova que um marco equivalha a estado atual consolidado. **Revisar elegibilidade e precisão antes de habilitar afirmações fortes sobre conquistas**, sem reescrever essa porta nesta missão.

No Web, o diário é familiar e carrega nomes dos membros; antes de reutilizar um episódio como prova da criança focal, verificar identidade e contexto daquele registro. Não transformar proximidade no lote de cinco registros em pertinência ou autoria. Não há auditoria operacional dessa retomada nesta revisão.

## 5. Escolha, aceite, tentativa, resultado e correção

| Ocorrência | Interpretação autorizada | Uso persistente existente / limite |
|---|---|---|
| Abriu/selecionou uma experiência | Exploração ou escolha de conteúdo | Não copiar para gosto/habilidade do Perfil; seleção durável da Biblioteca ainda depende do contrato de origem |
| “Gostei; quero entender” | Receptividade/pedido de explicação | Não equivale a combinado aceito ou avaliação 5 estrelas |
| “Vou tentar” | Intenção relativa à proposta identificada | Não emitir tentativa/resultado; ligação de aceite com proposta precisa ser inequívoca |
| “Não quero cartões” | Recusa daquele recurso/contexto | Respeitar na conversa; não registrar como ineficácia. Recusa/replay em adaptações não prova recusa universal por Run |
| “Tentei ontem” | Tentativa relatada | Natureza `tentativa` C2; resultado continua desconhecido se não relatado |
| “Ajudou a começar, mas não a terminar” | Resultado parcial específico | Recurso próprio e/ou relato C2 qualificado; não reduzir a sucesso/fracasso total |
| “Eu não tentei; você que sugeriu” | Correção da leitura/estado | Sugestão continua da Ayla; retirada/correção deve prevalecer nos próximos turnos e no replay |
| “Não usamos mais” | Pausa/encerramento do recurso, conforme relato | `rotina-feedback.ts:104` ainda retorna `funcionou` ao aposentar; não reutilizar como semântica de eficácia universal |
| “Pode salvar” | Autorização sobre o referente compreendido | Só afirmar salvo após recibo; aceitar guardar hipótese não a transforma em fato confirmado |

Planos e rotinas já têm feedback próprio (`planos/actions.ts:26`; `rotina-guiada.ts:3456–3485`). Plano no WhatsApp permanece suspenso; esta revisão não religa nada. Estratégia aceita, tentativa e resultado são dimensões distintas, não uma sequência obrigatória sem retorno. A família pode corrigir, recusar, adiar ou interromper sem justificar.

`manual/memory.ts:255–273` e `manual/strategies.ts:125–153` continuam stubs `NOT_IMPLEMENTED`: não usar interfaces desses módulos como prova de memória longitudinal funcionando. Os arrays legados de experimento/transição não ganham validade para toda a jornada por existirem. G05/G06 continuam responsáveis por reencontro, edição, pausa/encerramento e feedback, sem bloquear uma prévia G08 que declare essas capacidades indisponíveis.

## 6. ExperienceRun: compatibilidade sem segunda memória

O anexo propõe Candidate/Run/Presentation. A revisão B informou que Candidate/Run aparecem como **proposta documental**, não tipos executados, no catálogo KBC `KBC-CATALOGO-OPORTUNIDADES-EXPERIENCIA-AYLA-2026-11-23.md:740–768`. Presentation não foi encontrado no recorte examinado por B. Este relatório não inspecionou o outro checkout nem declara seus contratos conciliados.

| Parte conceitual do Run proposto | Reaproveitamento / autoridade existente | O que falta antes de implementar |
|---|---|---|
| `candidateId@version`, unidades/fontes/versões | Editorial e recuperador mantêm IDs/versões; guardar referências da versão realmente usada, sem copiar livro ou congelar outra biblioteca | Conciliar IDs e imutabilidade editorial; rastrear selecionado/recuperado/injetado/usado separadamente |
| Membro e categorias do Perfil utilizadas | Identidade canônica e Perfil C2; histórico da conversa é fonte de falas | Escopo do Run por família/membro e prova de quais fatos chegaram; `profileVersion` sozinho não reconstrói conteúdo as-of |
| Estado de consentimento/escolha/foco | Atos da família; objetivo/continuidade existentes ajudam a interpretar | Dono da persistência ainda não demonstrado; fonte servidora do ato, mudança/revogação e referente explícitos; clique não prova concordância com hipótese |
| Tentativa + resultado | Relato C2 para informação da pessoa; rotina/plano guarda seu resultado quando se refere ao recurso | Relação tentativa→episódio→resultado e contexto/apoio; não emitir `estrategia_testada` a partir de seleção |
| Apresentação e artefato | Tool/artefato existente com ID e recibo de geração/entrega | Só oferecer formatos realmente disponíveis; não afirmar material criado pelo texto da conversa |
| Evidência/avaliação | Fonte da família, referência editorial e avaliação de produto têm autores diferentes | Não misturar satisfação, viabilidade, efeito percebido e eficácia; notas internas dos cinco atributos não são feedback familiar |

**Recomendação:** usar Run como referência da utilização contextual e dos vínculos entre recursos existentes, caso a necessidade de persistência fique demonstrada. Fatos da pessoa continuam no C2; resultado do recurso continua nele; conteúdo continua na Biblioteca. Não armazenar um segundo resumo factual do Perfil dentro do Run nem lançar uma tabela/store novo com base apenas no nome do contrato. A reconciliação deve provar onde cada estado já vive e qual lacuna continua sem dono.

Versões de comportamento/modelo/recuperador devem vir da execução real, não do navegador nem de rótulos presumidos. Preferir IDs/referências e metadados técnicos mínimos nos rastros; não exportar membro ou conversa para catálogo editorial, nem logar corpo de conversa para conseguir rastreabilidade. Correção e exclusão precisam alcançar a leitura derivada sem ressuscitar fatos por replay. Reflexão e coconstrução continuam possíveis sem Run, clique ou etapa concluída.

## 7. H02 preservada: causa, prova e custo

A entrega H02 permanece congelada, inclusive a correção posterior apenas de tipo. Causa adicional comprovada localmente: `carregarHistorico` invertia o array memoizado em `orchestrator.ts` por `.reverse()`. A decisão seguinte esperava ordem descendente e juntava falas de irmãos separadas por uma resposta já persistida; perdia o alvo da nova fonte. A correção `.slice().reverse()` preserva a leitura compartilhada, sem query/LLM extra.

O aplicador de atribuição usa **três leituras + N updates** para N fontes ainda sem alvo; replay usa três leituras. A prova dirigida tem 28 casos sintéticos, geração/transporte controlados e zero HTTP; há prova de gravação→segunda leitura→prompt do gerador controlado, não teste público ou de canal externo. Lote não é atômico. SQL, RLS/PostgREST, concorrência real e latência de produção não foram validados. A rodada ampla central continua sob responsabilidade do integrador; este documento não presume seu resultado.

Detalhes e falhas preservadas: [H02 e adendo 02](AYLA-G02-WA-ATRIBUICAO-V4-2026-11-23.md). Essa correção elimina uma causa estrutural específica; não prova toda a continuidade de descoberta ou todas as portas de memória.

## 8. Impacto nos onze gates, sem reclassificação oficial

Estado oficial segue em PEND-254 e na referência central. A coluna abaixo acrescenta condições de memória/descoberta, não fecha nem reabre gate por decisão desta frente.

| Gate | Preservar / ampliar / prova faltante e dependência |
|---|---|
| G00 | Preservar rastreabilidade por canal. Identificar versões reais de instruções, memória e recuperação; medir primeira útil/completa. Nenhum tempo em memória substitui baseline de canal |
| G01 | Acrescentar pistas e perguntas discriminativas como possibilidades editoriais com limites; exemplos não viram regra clínica nem roteiro obrigatório |
| G02 | Preservar origem/natureza/datas/retiradas; provar escolha→relato novo→leitura seguinte, apoio/precisão, irmã intacta e correção. H02 é uma fatia, não o fechamento |
| G03 | Comparar banho A/B e resposta após cada ramo; revisar conflito entre limites fixos de perguntas e descoberta contextual. Não atribuir falha somente ao Core sem conferir insumos/guardas |
| G04 | Recuperar fonte pertinente à fase e ao mecanismo compatível com o relato; após resposta do banho, considerar nova prioridade sem repetir receita. Fonte selecionada não prova aplicação correta |
| G05 | Conciliar Run com recursos existentes antes de prometer experiência/combinado disponível. Seleção, recusa, aceite e execução distintos; provar reencontro/edição no dia seguinte |
| G06 | Separar satisfação, viabilidade e resultado percebido; evitar pedir avaliação em todo turno. Fonte/episódio/referente e erro de gravação precisam de prova |
| G07 | Regressão negativa/positiva, cortes de contexto que preservem apoio, cache imutável e custo da candidata. Medir canal real e não ampliar queries/LLMs por hipótese sem comparação |
| G08 | Prévia fictícia pode avançar após condições técnicas necessárias, com limitações claras; avaliar diálogo inteiro e cinco atributos. Não simular recibo/ferramenta como se fossem disponíveis |
| G09 | Continua bloqueado até revisão/condições centrais. Documento de descoberta não é autorização de publicar |
| G10 | Validar versões, fonte→resposta, retomada após recusa/correção/exclusão e latência em canal autorizado; colher avaliações reais sem confundi-las com notas internas |

Podem avançar em paralelo: revisão editorial G01/G04; rubrica e corpus fictício G03/G08; revisão de contratos G05/G06. Não liberar implementação conjunta de Run antes de definir autoridade/IDs/estados, nem retomar casos reais antes das condições de uso/privacidade. A ordem técnica permanece: concluir correções críticas e checks integrados, preparar/revisar a candidata e só depois considerar publicação autorizada.

## 9. Provas faltantes e bloqueios prioritários

**Críticos para publicação:** mistura de irmãos; hipótese/tentativa/apoio transformados em fato/resultado/autonomia; falha exibida como salvo; correção/retirada ignorada; orientação clínica indevida; guardas/piso distorcendo informação suficiente. Memória não compensa nenhuma dessas falhas com boa nota narrativa.

**Estruturais antes da integração Biblioteca:** autoridade e escopo do Run; vínculo de escolha/consentimento/tentativa/resultado com o referente e fonte; versões reais; disponibilidade das ferramentas; retorno após edição/exclusão e replay; redução de contexto sem perder qualificadores. Não concluir integração a partir de interfaces, comentário, SQL local ou enum.

**Editoriais:** mostrar por que uma pergunta muda a ajuda; diferenciar mecanismos depois da resposta; priorizar uma alternativa viável e preservar escolhas; exemplos para adolescente sem infantilizar, comunicação não oral sem exigir repetição, acolhimento sem tarefa quando esse for o pedido. Registrar descoberta percebida pela família, sem presumir que ela aceitou uma interpretação da Ayla.

Corpus futuro mínimo: banho transição × chuveiro com início idêntico; relato já suficiente sem questionário; recusa de brincadeira/cartões; tentativa parcial; “não funcionou”; “ainda não tentei”; correção de interesse e exclusão; conquista com apoio × independente; duas crianças; acolhimento somente; crise atual. Deve atravessar coleta, releitura, resposta final pós-guardas e retomada. Nenhum desses casos foi executado nesta revisão documental. Reaproveitar falhas preservadas como regressões; não criar chamadas extras ao modelo só para nomear essa capacidade.

## 10. Entrega e limites

Único arquivo criado por esta tarefa: este documento. Leitura de anexo autorizado, código e documentos de arquitetura; nenhuma ferramenta de aplicação foi executada e nenhum teste novo rodado. A leitura dos contratos KBC externos é atribuída à revisão B; requer reconciliação pelo integrador. Não há evidência nova de produção nem de incidência dos riscos em famílias reais.

Pendências relacionadas: PEND-018 (memória/procedência), PEND-194 (extração/escrita), PEND-254 (missão integrada); PEND-197 permanece dependência de habilidades comprovadas, não foi implementada. Nenhuma ficha foi criada, editada ou concluída por esta frente. Achados e prioridades ficam para registro central, sem ampliar código silenciosamente.
