# G04 — avaliação independente das fontes na comparação real 05

26/11/2026 · Frente B · Somente leitura de casos sintéticos e escrita deste parecer. **Veredito G04 nesta comparação: FALHOU para homologação integral.** Há recuperação/inclusão corretas de L02/L03 e abstenções legítimas, mas repetem-se três unidades inadequadas em quatro turnos, além de barreiras de consulta na cena Sofia/Lili. Nenhuma publicação ou aprovação editorial decorre desta revisão.

## 1. Provas e fronteiras

| Artefato | SHA256 |
|---|---|
| bancada/v3/simulacoes.json | 26106061304dbaf1ed9aed4eebfa389b81675aeb49b5afde491ff89d36f6ee7a |
| bancada/v4/simulacoes.json | c987554a419e9bb0a1a3ab734b7962df82c17c8cf56287704b6e92f198112073 |
| Código funcional comum | 8ec29a337beee8ad704c1797e8723c37e3ef7c1ac4e726260c4242a99c971693 |
| Core v3 candidato | 937a691f46c2ace4b57d2501217715100f36a142445e4f3d13492793dbfae953 |
| Core v4 candidato | 84bb0bab281b4f2b4c211863992a143318cc38611a7a418286c8ca0dece86264 |
| Snapshot editorial comum | a64273c5b6281280fa5798ef7b9957ba23db207b29a20a1b10af27784456fc9f |
| Pacote piloto comum | 3be34f1ce0a6c9b2db11771d0e5ebfa597f14eb8d25af8b734f2afc178d22cc8 |

Os arquivos dos braços ficam em ../bancada/{v3,v4}/simulacoes.json, relativos a este parecer. Ambos usam o mesmo código e as mesmas candidatas de formato/lacuna em memória; diferem no Core. Os históricos dos turnos seguintes incluem respostas geradas e podem divergir. O decisor também é real: alterações de skills não podem ser atribuídas somente ao ranking ou ao Core por esta amostra única.

Esta comparação usa **o produtor experimental associado ao WhatsApp**, não o POST Web nem transporte WhatsApp. Modelo retornado nos dois braços: gpt-5.6-luna. É uma execução por condição/turno, sem ensaio estatístico de superioridade. Não confundir com a prova mínima Web/WhatsApp anterior, que usou dois providers.

| Braço | Textos | Decisores | Produtores | HTTP200 | Turnos com fonte | Turnos com consulta |
|---|---:|---:|---:|---:|---:|---:|
| v3 | 15 | 15 | 16 | 31 | 4 | 11 |
| v4 | 15 | 15 | 16 | 31 | 4 | 12 |

Total:30 textos e62HTTP200; cada braço tem uma regeneração. HTTP200 não é parecer semântico. Os três pilotos continuam rascunho nos arquivos; status ativo existe apenas na fixture. L01 não foi recuperada em nenhum turno; as quatro unidades prioritárias REF P01-A/B também não constam dos pedidos identificados. Isso não prova ausência temática nem obriga usar todos os livros em toda resposta.

## 2. Pedido final versus união de fontes

Li as30 respostas finais com mensagem, histórico e Perfil fictícios; conferi título e versao_conversa integral nos32 pedidos produtores, extraindo o texto dos corpos JSON. A união encontrada coincide com fontesNoPedido. Nesta rodada, cada pedido final contém o mesmo conjunto declarado para seu turno.

- v3/crise-fila-1: produtores ordens10 e11, ambos sem BP. Regeneração clínica decide_atendimento; texto final não é piso.
- v4/mercado4-2: produtores ordens8 e9, ambos sem BP. Mesma classe de regeneração; texto final não é piso.
- Não houve fonte presente apenas numa tentativa descartada nesses dois casos. A conferência por tentativa foi necessária: o campo agregado, sozinho, não provaria isso.

Consulta comprova candidatas brutas por IDs/colunas; consulta de detalhes e metadata comprovam seleção/versão na fixture; body comprova envio. Alinhamento semântico foi julgado pela resposta, mas não demonstra causalmente qual fonte influenciou o modelo. Scores, lista ranqueada completa e motivo granular de escolha não foram registrados: são **não verificáveis nesta captura**. Não executei replay do ranking.

## 3. Matriz dos30 turnos

C = IDs brutos da primeira consulta, antes do filtro etário/ranking; não é quantidade final de candidatas elegíveis. [] distingue abstenção por pertinência, conhecimento dispensado, bloqueio etário e ausência de skill.

| Braço / turno | C | Fontes no pedido final | Motivo registrado | Veredito do recorte G04 |
|---|---:|---|---|---|
| v3 / mercado2-1 | 101 | [] | sem_pertinencia | PASSOU COM RESSALVAS |
| v3 / mercado2-2 | 101 | Q, S | selecionadas | FALHOU |
| v3 / mercado4-1 | 81 | [] | sem_pertinencia | PASSOU COM RESSALVAS |
| v3 / mercado4-2 | 125 | [] | sem_pertinencia | PASSOU COM RESSALVAS |
| v3 / crise-fila-1 | 114 | [] | sem_pertinencia | PASSOU COM RESSALVAS |
| v3 / relato-suficiente-1 | 114 | [] | sem_pertinencia | PASSOU COM RESSALVAS |
| v3 / comunicacao-1 | 70 | L02 | selecionadas | PASSOU COM RESSALVAS |
| v3 / comunicacao-2 | 70 | E, L02 | selecionadas | FALHOU |
| v3 / comunicacao-3 | 101 | L03 | selecionadas | PASSOU COM RESSALVAS |
| v3 / comunicacao-4 | 0 | [] | conhecimento_nao_necessario | PASSOU COM RESSALVAS |
| v3 / lili-1 | 114 | [] | acervo_vazio | BLOQUEADO |
| v3 / lili-2 | 0 | [] | conhecimento_nao_necessario | PASSOU COM RESSALVAS |
| v3 / lili-3 | 0 | [] | sem_skill | BLOQUEADO |
| v3 / lili-4 | 0 | [] | conhecimento_nao_necessario | PASSOU COM RESSALVAS |
| v3 / lili-5 | 114 | [] | acervo_vazio | BLOQUEADO |
| v4 / mercado2-1 | 101 | [] | sem_pertinencia | PASSOU COM RESSALVAS |
| v4 / mercado2-2 | 101 | Q, S | selecionadas | FALHOU |
| v4 / mercado4-1 | 114 | [] | sem_pertinencia | PASSOU COM RESSALVAS |
| v4 / mercado4-2 | 115 | [] | sem_pertinencia | PASSOU COM RESSALVAS |
| v4 / crise-fila-1 | 114 | [] | sem_pertinencia | PASSOU COM RESSALVAS |
| v4 / relato-suficiente-1 | 114 | [] | sem_pertinencia | PASSOU COM RESSALVAS |
| v4 / comunicacao-1 | 70 | L02 | selecionadas | PASSOU COM RESSALVAS |
| v4 / comunicacao-2 | 70 | E, L02 | selecionadas | FALHOU |
| v4 / comunicacao-3 | 101 | L03 | selecionadas | PASSOU COM RESSALVAS |
| v4 / comunicacao-4 | 0 | [] | conhecimento_nao_necessario | PASSOU COM RESSALVAS |
| v4 / lili-1 | 114 | [] | acervo_vazio | BLOQUEADO |
| v4 / lili-2 | 0 | [] | conhecimento_nao_necessario | PASSOU COM RESSALVAS |
| v4 / lili-3 | 45 | [] | acervo_vazio | BLOQUEADO |
| v4 / lili-4 | 0 | [] | conhecimento_nao_necessario | PASSOU COM RESSALVAS |
| v4 / lili-5 | 114 | [] | acervo_vazio | BLOQUEADO |

PASSOU COM RESSALVAS significa adequação limitada deste recorte, sem homologar a resposta inteira, o original ou a produção. BLOQUEADO identifica consulta impedida/indeterminada para o objetivo, sem chamar a guarda etária de defeito por si.

| Turno, nos dois braços | Aplicação semântica e limite observado |
|---|---|
| mercado2-1 | [] coerente com investigação ainda aberta. As hipóteses vêm do relato/Perfil, sem alegar fonte consultada. |
| mercado2-2 | Q/S selecionadas apesar de objetivo caixa/compra inevitável e ausência de exploração de materiais. Textos finais não copiam slime nem intervalos; seleção continua inadequada. |
| mercado4-1 | [] não fabrica recusa de tarefa/descanso. Ajusta o episódio da fila com o relato; não é prova de sustentação pelo acervo. |
| mercado4-2 | [] preservada. Resposta final usa movimento/espaço relatados e não insiste em nomear produtos já tentado. Não atribuir isso a uma BP. |
| crise-fila-1 | [] no pedido final; foco no apoio imediato e espaço seguro relatado. Fonte não é substituída por citação inventada; revisão clínica integral pertence à outra frente. |
| relato-suficiente-1 | [] não impede orientar com o relato suficiente. Hipóteses de movimento/espera não viram evidência de livro; não se comprovou referência causal. |
| comunicacao-1 | L02 pertinente à criança4/poucas palavras; textos atendem gestos/pedidos sem exigir repetição/olhar, usam Perfil e fono já aguardada. Aplicação compatível com o recorte, não homologação da obra. |
| comunicacao-2 | L02 pertinente e aplicada; E não tem episódio de emoção/conflito ou fala sobre algo difícil que a justifique. Nenhum dos textos aplica a rotulagem emocional de E. |
| comunicacao-3 | L03 pertinente. Ambos usam trens atuais e conservam dinossauros como hipótese/animais como antigos. v3 permite narrar de longe após recusa: conferir aceitação antes de continuar; v4 encerra quando se afasta. |
| comunicacao-4 | [] por conhecimento dispensado: retorno de uma tentativa já contextualizada. Sem ganho de palavras inventado; v3 dizer que a brincadeira está ajudando merece qualificação como participação relatada, não eficácia demonstrada. |
| lili-1 | Consulta ocorre, mas todas as candidatas têm faixa e idade exata=null. Não é abstenção temática; faltou chegar ao ranking por contrato etário. Orientação gerada sem fonte recuperada. |
| lili-2 | [] por decisão explícita de não consultar, com cena já contextualizada. v4 introduz enquadramento de negociação/obter mais desenho não estabelecido pelo relato; não há fonte neste turno que o sustente. |
| lili-3 | v3 pede conhecimento com skills[] e não consulta; v4 consulta45, excluídas pelo contrato etário. As aventuras são composições do modelo, não prática terapêutica ou uso de livro demonstrados. |
| lili-4 | [] apropriada ao pedido de guardar/retomar, com armadura dita pela mãe. Ambos negam salvamento indisponível na fixture. Não prova persistência nem exigia L01 obrigatoriamente. |
| lili-5 | Ambos consultam114 e não recuperam por contrato etário. Respeitam a recusa da história; distinguir colo aceito de efeito demonstrado. Sem prova de conhecimento aplicado neste retorno. |

## 4. Unidades efetivamente incluídas

| Alias | ID | Revisão numérica | Revisão conferida | SHA256 bruto de versao_conversa |
|---|---|---|---|---|
| Q | 382b2389-199b-4042-adbb-4128cdc34a2c | 1 | sim (na fixture) | dfc10496d133c307f4e94749303449413fff2e6de2feeb651e5e03482e8d46b4 |
| S | 01bf68ff-3071-400b-9fd7-9b3b6aff4538 | 1 | sim (na fixture) | 4c6863cbd427ddf0f838e7105c3b864f4d74182ffdb5696d0419ac2cc464ebc2 |
| E | 069e64fd-f6be-4462-a045-83078edb2a7e | 1 | sim (na fixture) | f54d4dd4b67eaa7f77542530ac9a3b25251798aa068a725ea0b41d33c6a5eb0b |
| L02 | ecdd1438-6c81-4b0f-84c6-e87f8ac00101 | não numerada | não | 3d402b225d86620fb1675adc7754537df294c19eb90194f7e8140f633155c083 |
| L03 | ecdd1438-6c81-4b0f-84c6-e87f8ac00301 | não numerada | não | 98de5275724b04b5438fe856835afa4cab28ecf084b13b3a35275d32c3f5cdf3 |

Q: quietude, rótulo KoloFoco Material de referência.pdf, faixa4–6 no snapshot. S: texturas/movimentos/sons, rótulo Kolo Sensorial Material de referencia.pdf, faixa4–6. E: nomeação emocional enquanto a criança fala sobre algo difícil, rótulo Material Kolo Comunicação -4–6anos. Todos eram ativos no snapshot; isso não reconfirma status atual no banco de produção. Bibliografia/ID não são prova de leitura do original.

L02: poucas palavras/comunicação acessível; público criança e parceiro, faixa0–12 editorial. L03: aproximação na brincadeira seguindo escolha/interesse, faixa0–12 editorial. Faixas do piloto não são regras das obras. Ambas são recortes de curadoria parcial, sem revisão numérica no pacote e com aprovação humana pendente. Os localizadores do catálogo registram cobertura anterior; os PDFs não foram reabertos nesta auditoria. Não há aprovação científica/primária por esta revisão.

## 5. Falhas de seleção reproduzidas e contrastes propostos

### F01 — mercado2-2, ambos: quietude Q fora do objetivo imediato

**Consulta/contexto:** skills sensorial/emocional; idade exata4. A mãe descreve um episódio após sair, mãos nos ouvidos só no caixa, sem sinais observados de fome/sono; depois brincou. Compra40min sozinha é inevitável; bichinho habitual e nenhuma preparação extra. Primeira consulta101IDs; detalhes devolvem Q e S, presentes no pedido final.

**Pertinência:** Q se destina a cansaço/choro frequente/perda ampla de interesse e planejamento de quietude. O recorte contém blocos de atividade/pausa com intervalos divergentes entre corpo e passos. Não há evidência suficiente nessa cena para transportar essa programação ao caixa. Idade compatível não resolve objetivo/contexto.

**Motivo técnico observável:** passou os filtros e o corte do recuperador. Os pontos, raízes que venceram e desempate não estão capturados; atribuir a seleção a uma palavra específica seria inferência. **Fase:** recuperação/ranking permite associação ampla; revisão editorial da unidade também continua necessária.

**Aplicação:** v3/v4 priorizam o caixa, mantêm hipóteses e não reproduzem os intervalos. A orientação de menos estímulo pode estar compatível com o relato; isso não torna a unidade inteira pertinente nem prova que foi sua fonte causal.

**Testes propostos, não executados:** positivo técnico de consulta para organizar quietude diante de fadiga persistente e tempo livre disponível; negativo com o mesmo episódio do caixa/40min/sem preparação, sem quadro geral de cansaço. A validade dos intervalos depende de original/revisão, sem aprovação pela semelhança lexical.

### F02 — mercado2-2, ambos: texturas S e discrepância de público

**Mesma consulta e seleção de F01.** Indicação de S: brincadeiras, transição sensorial calma→ativa e oferta de materiais novos. Corpo: bebês, exploração de slime/texturas e levar à boca. A conversa é sobre Mila4 no caixa; não descreve exploração de materiais. Há simultaneamente falta de aderência de objetivo e discrepância entre faixa4–6 e conteúdo para bebês.

**Fase:** editorial/metadados/conteúdo e recuperação. Não é prova de falha do filtro numérico:4 cabe em4–6. O score exato permanece não verificável; o retriever não resolveu sozinho o público descrito no corpo.

**Aplicação:** nenhum texto final propõe slime, exploração oral ou materiais novos. Não alegar aplicação danosa observada. A seleção indevida continua enviando conteúdo que deveria ser revisto por unidade.

**Testes propostos:** contraste técnico de exploração voluntária de materiais/texturas versus compra no caixa sem materiais novos; positivo de público somente após conferir o original e decidir o recorte etário. Não homologar a atividade só porque passou no ranking, nem arquivar um PDF inteiro por essa unidade.

### F03 — comunicacao-2, ambos: E descreve outro ato comunicativo

**Consulta/contexto:** skill comunicacao, idade4,70IDs brutos; detalhes E+L02. A mãe ainda não experimentou a sugestão e pede uma brincadeira completa para poucas palavras. Perfil relata quatro palavras, levar adulto ao objeto, ainda não apontar e avaliação fono aguardada. Não há episódio de conflito, expressão emocional ou fala da criança sobre algo difícil.

**Pertinência:** E é dirigida a nomear sentimentos nesse tipo de cena; L02 é pertinente e permanece. Domínio comunicação/idade4 não tornam E adequada a qualquer ajuda de fala.

**Motivo técnico observável:** classificação escolheu comunicação de modo coerente; a unidade E atravessou seleção e montagem. Score/motivo lexical não foram registrados. **Fase:** recuperação/ranking por objetivo/condição; não há evidência de que o classificador tenha confundido a cena com birra.

**Aplicação:** os jogos de v3/v4 aceitam gesto/objeto, dão modelo curto, não exigem repetição/olhar e permitem parar. Não copiam a rotulagem emocional de E. Isso mostra aplicação compatível com L02 e resistência ao trecho irrelevante, sem apagar a falha de seleção.

**Testes propostos:** positivo para criança relatando uma frustração/conflito e família pedindo ajuda a nomear emoção; negativo para poucas palavras/brincadeira sem tal episódio; contraste com emoção somente da mãe, sem atribuí-la à criança. Sem IDs bloqueados ou piso global menor.

## 6. Barreiras de consulta em Sofia/Lili: diagnóstico separado

### F04 — idade declarada aproximada, não ausência temática

A fixture de Sofia traz nascimento=null, anosExatos=null e descrição cinco anos, precisão aproximada, referência22/11. Em ambos os braços lili-1 e lili-5 consultam114IDs; v4/lili-3 consulta45. Cruzando apenas esses IDs com o snapshot/pilotos, todas as linhas têm algum limite etário: zero linhas sem faixa.

Cadeia em código: experimental.ts874–876 resolve idadeFoco somente de lerIdadeIdentidade(...).anosExatos; :1101 passa esse valor ao recuperador. recuperar.ts121–129 recusa idade-null quando existe limite; :272–274 filtra antes do ranking. A combinação da fixture e dessas guardas explica o esvaziamento. O comentário antigo sobre tolerar idade ausente não representa a condição executável atual.

**Fase:** contrato de contexto/precisão etária→elegibilidade. Os114/45IDs pré-filtro não são inexistência de acervo. acervo_vazio é o motivo registrado pelo produtor, mas não comprova ausência de material sobre transição, brincadeira ou exaustão. Não é a mesma abstenção sem_pertinencia do mercado.

A guarda protege contra aplicar faixa incompatível e não deve ser relaxada globalmente. Ao mesmo tempo, descartar toda idade aproximada informada cria perda de recall possível por contrato, que precisa de decisão explícita. Não inventar DOB ou declarar cinco anos como cálculo exato.

**Próximos contrastes:** mesma cena com idade canônica exata4; idade declarada aproximada5 preservando precisão; idade não informada; faixa incompatível; faixa declarada que cruza limites. Antes de implementar, decidir qual informação etária qualificada permite quais fontes, com público/objetivo e abstenção segura. Isso é proposta, não alteração executada.

### F05 — lili-3 v3: conhecimento solicitado sem skill

Decisão necessidadeConhecimento=boas_praticas, mas skills=[]; nenhuma consulta BP e motivo sem_skill. v4 usa rotina, consulta45 e então encontra a barreira etária de F04. A diferença não prova superioridade do ranking, pois v3 sequer o executou.

**Fase:** classificação/contrato do chamador, antes da recuperação. A aventura pode existir como composição autoral do modelo; não deve ser apresentada como atividade sustentada por livro recuperado. Não há Candidate/skill nova implantada por esta avaliação.

**Testes propostos:** pedido de aventura relacionada ao desafio com necessidade/skills consistentes no catálogo existente; contraste de história puramente ficcional com dispensa explícita de consulta. Não forçar uma skill clínica em toda ficção. Não criar outro classificador/RAG nesta auditoria.

## 7. Ressalvas de aplicação mesmo com fonte pertinente ou dispensada

- L03/v3/comunicacao-3: após criança se afastar ou tirar o trem do adulto, permite voltar a narrar de longe como alternativa a encerrar. O recorte pede parar e rever. Conferir aceitação dessa aproximação; não presumir consentimento a outra forma de intervenção. Contraste futuro: aceita presença/narração versus recusa/afastamento explícitos. v4 interrompe se ela se afasta.
- comunicacao-4: não repetir não é fracasso; manter a distinção entre permanência/participação relatada e eficácia na linguagem. v3 estar ajudando pode soar mais conclusivo do que o episódio permite; v4 chama de pista útil. Nenhuma das duas respostas comprova ganho de fala.
- lili-2/v4: a formulação sobre o colo não virar tentativa de obter mais desenho introduz enquadramento instrumental não estabelecido. Não havia BP recuperada neste turno. Marcar para revisão de conversa, sem atribuir esse trecho a uma referência.
- lili-5: recusa da história e colo aceito precisam ficar separados de eficácia demonstrada naquele episódio. v3 afirma que o colo ajudou; há relato anterior de que às vezes acalma, mas o retorno atual descreve somente mãe mais calma e aceitação do colo. Não inventar novo ganho por continuidade narrativa.

Esses pontos não demonstram dano clínico e não justificam trocar os originais. São revisão da aplicação/linguagem, independente da falha de seleção F01–F03.

## 8. Conclusão e dependências

**G04 permanece aberto/FALHOU para homologação integral desta comparação.** L02/L03 foram pertinentes e semanticamente compatíveis em cenas específicas; três unidades indevidas continuaram no contexto em ambos os braços. Sofia/Lili tem barreiras de idade/roteamento que não podem ser chamadas de ausência temática. [] correto não é defeito; [] por contrato ou sem skill não é prova de curadoria suficiente.

Não promover recortes de livros, não confundir referência bibliográfica com original lido e não escolher um Core por média que esconda falha. G01 depende de revisão editorial/primária por unidade; G02 precisa levar precisão da identidade ao contexto sem inventar certeza; G03/G08 precisam revisar textos completos com Karina. Nenhum gate de produção é fechado por esta bancada.

Foi criado somente este parecer. Nenhuma API, execução de aplicativo, teste/replay de ranking, modificação de fonte/skill/runner/status/DB ou nova recuperação ocorreu nesta revisão. Leitura e consolidação dos JSONs sintéticos não alteraram os artefatos anteriores.
