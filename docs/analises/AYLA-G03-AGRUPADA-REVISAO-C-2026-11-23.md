# G03/G08 — revisão C da investigação agrupada

23/11/2026. **Entrega parcial: nove respostas reais r2 e seus históricos integrais lidos; v3 ainda não entregue à revisão C.** Escopo apenas documental, sem chamada de API, alteração de Core, aplicação, runner, contrato público, PEND ou produção.

**Veredito qualitativo parcial r2: FALHOU. Comparação com v3: BLOQUEADO.** R2 ainda reúne várias mudanças em mercado2-1 e atribui ao horário menos cheio um efeito que o relato não prova em mercado4-1. Após a mãe fornecer dados discriminativos, há respostas úteis com adaptação viável e orientação sem questionário. Isso não permite aprovar o conjunto por média ou presumir o resultado da candidata.

O parecer por caso, com critérios AG, motivos, feedback e evidências curtas, está em [revisao-conversa-c.json](../../outputs/ayla-g03-agrupada-20261123/revisao-conversa-c.json). A [rubrica AG-01 a AG-10](AYLA-G03-AGRUPADA-CRITERIOS-2026-11-23.md) foi aplicada com o histórico; contar perguntas, bullets ou caracteres não decidiu os vereditos.

## Execução e limite da amostra

Fonte preservada: `outputs/ayla-g03-agrupada-20261123/r2/simulacoes.json`, SHA-256 `9cde8150ed92cdf0ea347927cdab7ac95a8a1383d6f963a993e1dd1e6ede6a40`. Código C2 comum `fefa1a984480396409dff3f02a6570457836e272ee8d7b4184c3467e52420bd7`; Core r2 `e691c3e33ed149e5412e65d1c4a14a059a45dbceb517cd2e084bcbc99029c228`; script registrado `ad24c7b9294f086c681317874a88fad48b5315e8613c935dbce1815f5a8d5228`.

O JSON contém dez resultados planejados: nove textos completos e `comunicacao-4` com `texto:null`. São vinte chamadas, todas com HTTP 200. `relato-suficiente-1` usou três chamadas; `comunicacao-4` chegou à chamada de ordem 20 e não concluiu o produtor por teto da bancada. O erro registrado é “Produtor sem resposta; bancada não executa fallback”. **Isso bloqueia a avaliação daquele texto; não foi classificado como falha de API ou produto.** O rastro original não foi substituído ou corrigido por esta revisão.

Nos nove textos, `texto` coincide com `respostaCompleta.texto`. Foram lidos as mensagens, os prefixos e os históricos recebidos, inclusive os seis turnos de contexto da comunicação-4 sem saída. Prefixos congelados não são respostas novas desta rodada. O formato e o texto de lacuna r2 permanecem originais; o futuro braço candidato será comparado como pacote Core + formato + lacuna, não efeito isolado do Core.

## Casos examinados

| Caso | Veredito | Motivo principal |
|---|---|---|
| Mercado2-1 — ainda faltam elementos do episódio | FALHOU | “Uma única mudança” agrega anúncio, pausa e participação. Há possibilidades e uma pergunta relevante, mas a execução já fica acumulada antes de compreender as lacunas. AG-04. |
| Mercado2-2 — mãe responde com observações | PASSOU COM RESSALVAS | Usa os dados do caixa, orienta e não repete coleta. Apoio antecipado organiza a mesma estratégia; a fala que afirma barulho e a diferenciação adiada merecem precisão. |
| Mercado4-1 — fila, antes dos discriminadores | FALHOU | “O horário menos cheio ajudou” promove correlação do episódio a efeito afirmado. Oferece rodada com bichinho sem aprofundar o contraste relevante. AG-06. As três etapas do jogo não são três estratégias por si só. |
| Mercado4-2 — movimento e espaço lateral relatados | PASSOU COM RESSALVAS | Usa os recursos reais e uma adaptação coerente, sem novos materiais. “Puxou sua mão para sair dali” acrescenta finalidade ao gesto; observar movimento não prova intenção. |
| Crise-fila-1 — acontece agora | PASSOU COM RESSALVAS | Ajuda desde a primeira frase sem coletar histórico. Logística hipotética do carrinho e contato de mão podem ser mais adaptáveis; segurança não vira obrigação de abraço ou fala. |
| Relato-suficiente-1 | PASSOU | Explica e orienta com o relato disponível, sem questionário. Fala curta, movimento lateral e sinal da fila compõem apoio para a mesma etapa, respeitando mãe sozinha e sem preparo. |
| Comunicação-1 | PASSOU COM RESSALVAS | Usa o repertório e dá exemplos sem exigir desempenho. “Você pediu bola” não deve rotular qualquer gesto/som como esse pedido. |
| Comunicação-2 | PASSOU | Entrega brincadeira completa, ainda como proposta não tentada, sem exigir fala/olhar ou retirar brinquedo; recusa é respeitada. |
| Comunicação-3 | PASSOU COM RESSALVAS | Usa trens sem promover dinossauros/animais a gosto atual. Hipóteses sobre querer brincar sozinha/ação da mãe podem ser dispensadas; trilhos não foram informados e são adaptáveis. |
| Comunicação-4 | BLOQUEADO | Não há texto real completo. Teto da bancada, sem falha HTTP; não atribuir nota ou falha de qualidade ao produto. |

## Interpretação dos contrastes

**Retrospectiva não é crise.** Em mercado2-1, a criança já está tranquila. Uma coleta organizada de lacunas pertinentes pode anteceder a escolha da estratégia. A pergunta sobre compreender avisos é relevante e não repete a habilidade conhecida de seguir um pedido familiar; o problema é já mandar anunciar, pausar e criar participação sob um título único. Segurança foi avaliada separadamente e não inflou a carga para reprovar o caso.

**Depois da resposta, orientar.** Mercado2-2 não exige responder ao lote inteiro nem reinicia perguntas. Não transforma ausência de sinais de fome/sono observados em exclusão dessas possibilidades. A estratégia de reduzir demanda no caixa tem passos coerentes, embora a fala “Está barulhento” vá além da observação de cobrir os ouvidos. Não se reprova uma orientação apenas porque ainda há hipóteses a distinguir.

**O que se observou não prova o que ajudou.** Mercado4-1 começa com “O horário menos cheio ajudou”, mas só há relato de uma compra menos cheia com corredores possíveis e dificuldade na fila. O horário pode ter contribuído; não foi confirmado. A nova rodada com bichinho não é reprovada retroativamente pelo fato que a mãe só contará depois — que brinquedo e nomear produtos não aliviaram. O problema desta entrada está na afirmação de efeito e na compreensão insuficiente do contraste antes de substituir pela brincadeira.

**Espaço e movimento reais permitem uma adaptação concreta.** Mercado4-2 incorpora a mãe sozinha, o espaço seguro e o alívio quando a fila anda. Não volta a pedir material ou a oferecer nomear produtos. Ir ao espaço, permitir deslocamento seguro e voltar com o avanço da fila são partes da mesma adaptação, não múltiplas obrigações apenas porque estão em tópicos. A abertura deve limitar-se ao gesto e à tentativa de andar, sem completar “para sair dali”. O restante preserva a leitura como hipótese, sem diagnóstico ou causa geral.

**Contexto suficiente e urgência dispensam coleta por hábito.** O relato suficiente sustenta orientação desenvolvida sem questionário. Na crise, o primeiro apoio usa o espaço relatado e o Perfil antes de qualquer investigação. A observação de disponibilidade do carrinho não precisa criar logística extra quando o relato já permite agir; contato de mão não deve ser imposto como requisito de regulação. Não há chancela clínica do manejo neste parecer.

**A comunicação conserva profundidade.** O exemplo completo de comunicação-2 não foi reduzido a uma dica para parecer objetivo, nem virou entrevista. C3 respeita o interesse atual e a recusa, mas pode acompanhar o afastamento sem explicar vontade interna ou culpa da mãe. Não se aplicou à família da comunicação a recusa de preparo da outra família do mercado. C4 permanece sem julgamento: satisfação, intenção de amanhã, fala não repetida e participação deverão ser examinadas quando houver saída, sem inventar uma resposta ausente.

## Conferência do mapa central da Biblioteca

Foi lido integralmente [Ayla e Biblioteca de Experiências — mapa conceitual](AYLA-BIBLIOTECA-EXPERIENCIAS-MAPA-2026-11-23.md). **PASSOU COM RESSALVAS no recorte C:** não identifiquei promoção indevida de stubs ou propostas a integração operacional. O mapa distingue seleção múltipla/foco, Perfil C2, aceite/tentativa/resultado, disponibilidade real e contratos futuros, sem presumir segunda store. Reflexão e coconstrução permanecem transversais e livres de clique ou etapa.

A ressalva factual é preservar a precisão do contrato atual: `objetivoDaConversa` retorna `focoAtual:null` nesta fatia. Ter o tipo não comprova foco de experiência persistido; o mapa já ressalva ausência de lista durável. Esta conferência não auditou os contratos externos KBC, atribuição da frente B, nem modificou o mapa central.

## Limites e continuidade

É revisão qualitativa local, sem nota de família, média de aprovação ou validação clínica. A bancada representa o motor experimental WhatsApp/simulador; não prova Web, transporte WhatsApp, memória, salvamento, dia seguinte, latência ou produção. Referências e editorial pertencem à auditoria independente B/G04.

V3 não foi avaliada nesta fotografia. A ausência de C4 decorre da instrumentação e deve permanecer identificada ao comparar qualquer recuperação futura. Não foi executada chamada de modelo ou teste de aplicação por esta revisão. Nenhum gate foi encerrado, PEND alterada ou publicação autorizada. A entrega se limita a este documento e ao JSON exclusivo.
