# Auditoria da LS-F12 V0.3 e da organização do conhecimento da Ayla

26/11/2026 · Auditoria e testes locais · Sem implementação funcional

**Recomendação:** enriquecer a LS-F12 por decisão, preservando as fichas relacionadas e suas fontes; usar as 13 skills como uma visão de cobertura. A integração pela cadeia atual recebeu **FALHOU**: os testes obrigatórios de negação, compatibilidade, abstenção e preservação de fontes pertinentes não foram satisfeitos. Isso não reprova a proposta editorial inteira nem autoriza retirar fontes.

Foram lidos os originais das quatro fichas, a V0.3 completa, o recuperador efetivo e o contrato KBC em desenvolvimento. A bancada executou o recuperador existente, sem modificá-lo. O parecer externo recebido foi confrontado com essas evidências. Parei no diagnóstico e na recomendação; não houve publicação, alteração de memória ou chamada ao modelo.

## 1. Escopo e rastreabilidade

| Elemento | Evidência fixada | Limite |
|---|---|---|
| Checkout desta auditoria | `111a53434bc8eafb9c4ef1c5655b8e3a7c2bf65f` | Não é o HEAD da main remota |
| Main remota e origin/main | `8a18707de242ca877842bf102b7dba08e47d1eaa`, conferidas por `git ls-remote` | Dois arquivos do recuperador e PENDENCIAS sem diferenças contra esse SHA antes da edição documental |
| Produção, 09:36 BRT de 26/11 | Ambos os healths declaram esse SHA, main, production e dbOk true | Não demonstra configuração completa nem execução de um turno em cada canal |
| Recuperador | `apps/web/src/lib/conhecimento/recuperar.ts`, SHA256 `6ff661b2783a952471e28742124d212eef73d87291c9a9ed091813d1a7d21c81` | Arquivo inalterado |
| Ranking | `apps/web/src/lib/conhecimento/aderencia.ts`, SHA256 `136f00ae94e31b74e1676bf98fc0d20075124ab4095e8d2613d2c1a749caa854` | Arquivo inalterado |
| Contrato portátil | `kolo.knowledge-package@1.0.0`, SHA256 `54e30427fa6358c1f2a4b6983a0b9db68a25ce2a5a07e0e11033c3b6cfa1c02c` | Localizado no worktree `kbc-f1-acervo`; módulo puro, sem integração operacional demonstrada |
| V0.3 vigente | `KBC_LS-F12_V03_Consolidado.md`, SHA256 `32525bc3ad3f7d4b6cc0a4119796e894f7b03ea9729ffa3ecca04f76b4cd6486` | Candidata editorial; não runtime |
| V0.2 histórica | `KBC_Piloto_P03_Consolidado.md`, SHA256 `667a0d3674e7f7353787ab31e3995e95294f253ba817bb09f9b48d1638367aa5` | Não é a candidata comparada |
| Matriz original | `Curadoria_Ayla_Matriz_e_Cobertura.xlsx`, SHA256 `26df85788809ab50ac18a0426b0f1fc9de262aa21576df40469a4463575789d3` | Leitura XML, sem alteração |
| Caderno original | `Caderno_de_fichas_praticas_da_Ayla.docx`, SHA256 `dbb443cba14d1fcaa3b4a669985e7689c85159fb75882e62a6ac97ffadcaaff1` | Recortes reais das fichas, não os títulos do sumário |
| Parecer externo v01 | `PARECER_AYLA_ORGANIZACAO_POR_SKILL_v01.docx`, SHA256 `8b97b571f152529f71e32fe56dd18b0cb78501aa5c5ff0dc61307f6536427ba4` | Parecer declara não ter lido código, V0.3 completa ou originais das quatro fichas |

Os originais da matriz e do caderno estão em `H:/Meu Drive/A Kolo Academy/As referencias teoricas/Pos Autismo`. As fichas estão nas linhas 34, 35, 39 e 41 da aba Fichas. Todas declaram **Proposta para revisão humana; Ativação Ayla: Não; Menu verificado: Não**. Não há revisão individual comprovada nessas linhas. Não converter esse estado documental em afirmação sobre toda a base de produção.

A extração inicial do caderno encontrou títulos do sumário. Ela foi preservada como histórico e substituída para a análise por `fontes-extraidas-v2.json`, com os blocos efetivos. A bancada não utiliza a extração inicial. A candidata de conversa de outra frente e seu recuperador modificado não foram usados ou alterados.

## 2. O que o enriquecimento realmente acrescenta

| Tema | Já presente nos originais | Contribuição da V0.3 | Decisão recomendada |
|---|---|---|---|
| Começar/compreender/executar | LS-F12 verifica instrução, compreensão, capacidade, participação e apoio | Nove ramos com perguntas discriminantes e contraprovas explícitas | Enriquecer a decisão da LS-F12; não anunciar descoberta inteiramente nova |
| Próxima ação e apoio conhecido | LS-F12 reduz instrução, usa pista familiar, espera e ajusta ajuda | Apoio de início distinguido de apoio durante a execução | Preservar e explicitar condição |
| Transição | M11-F07 já trabalha pedido por vez, transição e acesso | Distingue interrupção de interesse de início em momento neutro | Relacionar as fichas; não absorver toda M11-F07 |
| Etapa motora/acesso | M11-F06 e LS-F13 preservam parte executada e ajustam ajuda | Contraprova impede insistir em treino de início quando a execução é a barreira | Encaminhar a decisão à ficha específica, sujeita aos limites da fonte |
| Recusa e pistas que confundem | LS-F12 já respeita recusa e troca visual inadequado por recurso familiar | Exclusões de estratégias e alternativas com pouco ou nenhum preparo | Tornar requisitos verificáveis; não atribuir recusa à falta de habilidade |
| Crenças | Já condicionadas ao que foi expresso | Maior articulação com disponibilidade e recursos do adulto | Manter condição; não presumir crença |
| Adolescente | Não demonstrada a mesma explicitação nos recortes originais | Escolha de apoios, privacidade e protagonismo explícitos | Valor editorial; aplicação etária exige sustentação e revisão |
| Experiências | LS-F12 já tem garagem, página de livro e caminho da bola | Cinco propostas autorais, inclusive sistema escolhido pelo adolescente | Opcionais e identificadas como adaptações não testadas |
| Acompanhamento | Conforto, participação e repetição já existem | Separa escolha, tentativa, apoio e resultado; observa por etapa | Preservar sem transformar uma tentativa em eficácia |

M11-F07 tem foco como principal, com comunicação/emocional/autonomia; LS-F13 tem autonomia e comunicação/motor; M11-F06 tem autonomia e rotina/motor/comunicação. São decisões relacionadas, não duplicatas demonstradas apenas por compartilharem palavras domésticas.

LS-F12 declara DRV033/Hage, DRV089 e DRV087/Joseph, McGrath e Tager-Flusberg. M11-F06 declara DRV128. LS-F13 inclui DRV045, diretriz de 0–3 anos/contexto neuropsicomotor, além de DRV033: a transposição para outras idades não está aprovada. Não herdar automaticamente essa limitação para toda ficha de autonomia, nem usar uma citação como prova de intervenção doméstica testada. Não reexaminei todos os estudos originais nesta auditoria.

**Não criar uma P03 independente nem fundir as quatro fichas nesta etapa.** Separar um conhecimento novo só quando tiver decisão, evidência, público e testes próprios; encaminhar execução/acesso às fichas existentes. As relações e a revisão precisam continuar rastreáveis.

## 3. Cadeia completa encontrada

```text
Livro/aula original → preparação documental → curadoria / unidade portátil KBC
                                                    |
                                      publicação/transformação NÃO localizada
                                                    |
Admin atual / migrações → boas_praticas → recuperar.ts → blocoBoasPraticas
                                                             |
                                      chamadores Web / WA / Legacy → modelo
```

O contrato portátil define forma, validação e avaliação de publicação; a busca realizada encontrou consumidores de contrato em testes. Não foi localizado publicador que ligue essas unidades a `boas_praticas`. Portanto **não existe transformação comprovada** a partir da qual afirmar que campos foram automaticamente preservados ou descartados. A tabela seguinte distingue o que o contrato comporta do que o consumidor atual efetivamente lê.

| Informação | Contrato KBC | Consumo atual em boas_praticas / bloco | Menor representação proposta, ainda não implementada |
|---|---|---|---|
| Alias e identidade | `id`, regex de minúsculas | BP usa UUID; bloco não expõe ID | Mapeamento explícito alias → ID canônico → UUID; não inventar equivalência |
| Revisão da unidade | Não há revisão/hash próprios | `versao` inteiro existe no banco, mas não é devolvido pelo recuperador | Manifesto da publicação com revisão e hashes; avaliar extensão pontual do contrato |
| Fonte/versão/páginas | Um `fonteId/fonteVersao`, páginas PDF/impressas | Não entram na projeção do recuperador | Preservar localizadores fora do prompt e vincular à revisão recuperada |
| Várias fontes por afirmação | Não há relação formal múltipla | Não resolvido pelo texto bibliográfico | Anexo editorial rastreável; proposta pontual de evolução, sem substituir a Biblioteca |
| Conteúdo | `conteudoParafraseado` | `versao_conversa`, com fallback `versao_curta` | Núcleo de decisão, sem enviar o documento completo |
| Aplicação positiva | `quandoConsultar` texto | `quando_usar` participa do ranking e de QUANDO SERVE | Cena positiva curta e específica |
| Exclusão/contraprova | `quandoNaoAplicar` texto | Sem campo executável; EVITE só chega depois da seleção | Preservar texto de exclusão e testar elegibilidade no recuperador existente; só mover texto não resolve |
| O que evitar | `oQueEvitar[]` | `erros_comuns` → EVITE, não pontuado | Projetar condicionado ao caso, sem transformar em aula |
| Limites profissionais | `limitesProfissionais[]` | Sem ligação KBC demonstrada | Projeção explícita dos limites pertinentes; veto relevante antes do corte |
| Skills | `skillsExistentes[]` | `skills_relacionadas`, OR com tags | Relação muitos para muitos; validar catálogo real |
| Principal | Não há campo próprio de principal nesse tipo | Principal é `skills[0]` do chamador; presença na BP prioriza o grupo antes do ranking | Não presumir que primeiro item de cada unidade define sua principal operacional |
| Público | `publico[]` | `perfis_aplicaveis` pode ser salvo pelo Admin, mas não é lido pelo recuperador | Conciliação de vocabulário e regra antes de afirmar filtragem |
| Idade | Criança/adolescente em meses; transversal com condições; adulto cuidador | Faixas numéricas em anos, sem tipo, precisão ou público | Não arredondar/inventar nascimento; registrar incompatibilidade de representação |
| Restrições familiares | Não pertencem ao acervo | Params não recebe objeto de restrições | Usar contexto confirmado do Produto; requisitos da unidade ficam na Biblioteca |
| Atividades/crenças | Sem campos dedicados no tipo | Detalhes próprios chegam após corte | Identificar origem/adaptação e condição de crença expressa, sem forçar categorias |
| Aprovação/retirada | Estado editorial, destino e publicações | `status` ativo/rascunho/arquivado | Publicador deve exigir revisão, confirmar escrita e permitir retirada reversível |
| Licença | Flags de exportação por fonte | Não selecionada pelo recuperador | Verificação na publicação; não declarar permissão por inferência |
| Tags/peso/nível | Sem equivalentes formais completos | Afetam seleção; nível do Admin não é avaliação de evidência | Não usar peso/nível como força científica |

`saveBoaPratica` permite editar versões, texto original, skills, tags, perfis, faixa e nível. **Não edita nesse contrato de ação** `quando_usar`, passos, erros, atividades ou crenças. Limites: curta 500, conversa 2.000 e original 10.000 caracteres. Não basta acrescentar um botão de importação. `changeBPStatus` aceita ativo/rascunho/arquivado sem chamar o avaliador KBC. Nenhuma dessas ações foi executada nesta auditoria.

### Identidade acessível à Ayla

A leitura de metadados confirmou a BP **`4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35`, ativa, versão 2**, com o título “Não quer fazer: distinguir compreender, começar, sustentar e pré-requisito”, faixas 1–18 e cinco skills. Há sobreposição conceitual com P03 e a migração 0089 a enriquece. **Não foi comprovado que ela seja a LS-F12 publicada.**

A busca pelos quatro aliases em título, texto original, bibliografia, conversa, curta e resumo retornou vazia, limitada a 50 resultados. É ausência de correspondência nessa consulta, não prova de ausência global do conceito ou de toda representação. Não atribuir um UUID/versionamento de produção à LS-F12 por semelhança temática. Também não declarar que a pós inteira ou os três livros já são consultados a partir dessa única BP.

## 4. Comportamento real do recuperador e dos canais

Seleção: status ativo por padrão → OR skills/tags → peso e teto 200 → idade → agrupamento por skill principal solicitada → ranking lexical opcional → corte 2/3 → detalhe dos escolhidos → bloco. O ranking pode alterar a ordem do grupo principal; não há garantia de principal correta apenas pelo agrupamento.

| Critério | Código atual | Consequência |
|---|---|---|
| Negação | `nao` e `sem` removidos como palavras vazias | Não representa escopo, recusa ou ausência |
| Tempo | `antes` e `depois` também removidos | Não diferencia fato antigo de dificuldade atual |
| Condições de aplicação | Texto pontuado por similaridade | Descrever o caso de exclusão pode atrair justamente esse caso |
| Contraprovas | Sem predicado executável | Texto útil ao modelo não garante elegibilidade |
| Idade ausente | `idade == null` retorna elegível mesmo com faixa | Idade aproximada sem campo numérico admite fonte incompatível |
| Restrição familiar | Sem entrada estruturada | Copiar o Perfil inteiro para a consulta não resolve semântica negativa |
| Piso 10 | Mantém ordem quando nada supera o piso | Não é um limiar de abstenção; fontes sem pertinência podem preencher vagas |
| Detalhes | Erros/atividades/crenças só vêm na segunda consulta | Não vetam a seleção; erro da consulta de detalhe não é conferido como o da inicial |
| Editorial | Status da BP, sem vínculo com revisão KBC | Rascunho não equivale a quarentena universal |

| Porta examinada no código | Relato | Status | Limite | Comprovação nesta auditoria |
|---|---|---|---|---|
| Web, `lib/ia/context.ts:333` | Apenas quando piloto | Piloto: ativo + rascunho; fora: ativo | Piloto 2; fora 3 | Código; não turno autenticado |
| WhatsApp experimental, `experimental.ts:1072` | Mensagem atual | Padrão ativo | 2 | Código; não webhook ponta a ponta |
| Legacy, `orchestrator.ts:5321` | Apenas no piloto correspondente | Piloto: ativo + rascunho; fora: ativo | Piloto 2; fora 3 | Código; não configuração por família |

O bloco contém título/conversa, QUANDO SERVE, EVITE, DÁ PRA FAZER, ATIVIDADES e CRENÇA A DESFAZER. Não inclui ID/revisão nem faz citação por afirmação. O cabeçalho chama atividades de “já validadas” e diz que a crença é algo que o adulto “provavelmente pensa”. Isso conflita com adaptações não testadas e crenças somente expressas; o risco foi identificado, sem medir comportamento do modelo nesta bancada.

## 5. Método A/B e limites das medidas

Corpus focal: quatro fichas reais **projetadas para laboratório**, mais dois controles explicitamente fictícios (cartões que exigem preparo; recurso pré-escolar de 3–6 anos). Não é exportação do banco, nem acervo integral, nem publicador implementado.

- A: campos extraídos dos originais; B: somente LS-F12 substituída pelo núcleo K da V0.3, nove decisões, cinco experiências, olhar do adulto e exclusões/limites.
- Mesmas skills, pesos, casos, código e faixas nos dois braços. Não inventar faixa numérica para ficha sem delimitação comprovada. Status rascunho somente em memória; IDs editoriais do fixture não são UUIDs reais.
- Dezesseis casos × dois limites × dois braços = 64 condições. Três aquecimentos descartados e 30 medições alternadas por condição. R2 reproduziu seleções e tokens da execução anterior; sem erro de consulta no adaptador.
- Rede bloqueada no processo da bancada. Zero chamadas a modelo/banco externo, zero publicação, zero alteração de memória. A prova de produção separada usou quatro GETs de health/metadados, sem famílias.
- Oráculos editoriais fixados antes da execução. Medem pertinência condicional no corpus, não a aprovação científica/etária das fichas. Nas cenas adolescentes, selecionar LS-F13 pelo conteúdo **não aprova** sua extrapolação de fonte infantil.
- Tokens: `js-tiktoken@1.0.21`, `o200k_base`, local. Não são cobrança nem tokenizer comprovado dos providers. Bloco preparado, **não enviado ao modelo**.
- Tempo: recuperação e montagem em memória. Não inclui Supabase, rede, montagem integral de contexto, inferência, primeira resposta útil ou resposta completa. Não é baseline G00 dos canais.

O B inclui todos os ramos e repete parte do núcleo na projeção. Isso explica parte do aumento de tokens. Não prova que qualquer enriquecimento V0.3 tenha esse custo, nem testa uma futura projeção compacta sugerida pelo parecer.

## 6. Resultados e causa dos erros

| Medida | A/2 | B/2 | A/3 | B/3 |
|---|---:|---:|---:|---:|
| Principal conforme oráculo | 7/16 | 7/16 | 7/16 | 7/16 |
| Alguma fonte requerida ou abstenção correta | 12/16 | 13/16 | 14/16 | 14/16 |
| Casos com item inadequado | 10/16 | 9/16 | 13/16 | 13/16 |
| Precisão micro | 59,38% | 62,50% | 56,25% | 56,25% |
| Tokens mediana / máximo | 837 / 1.183 | 1.647 / 1.993 | 1.162 / 1.508 | 1.972 / 2.318 |

“Alguma fonte requerida” não é recall de todas as fontes pertinentes. O corte 2 perdeu LS-F13 em início conhecido e execução motora, e M11-F07 em transição, mesmo quando outra fonte adequada permaneceu. No corte 3 não houve essa perda no corpus, porém houve itens inadequados em 13/16 casos. Portanto não recomendar simplesmente aumentar o limite.

| Falha reproduzida | Causa no percurso | Correção mínima a propor, sem implementação | Regressão necessária |
|---|---|---|---|
| Cartões aceitos e negados selecionam a mesma fonte que exige cartões | Recuperação sem escopo de negação/requisitos | Elegibilidade/requisitos no recuperador existente; preservar sinal negativo do contexto | Par aceito/recusado com fonte positiva preservada e negativa excluída |
| Visual já piorou ainda atrai cartões | Tentativa negativa vira termos positivos | Diferenciar tentativa/resultado/recusa confirmados e requisitos da estratégia | Trocar só o resultado da tentativa; impedir repetição automática |
| LS-F12 assume topo em execução motora ou problema antigo de início | Corpo/ramos contêm termos de exclusão; ranking não distingue tempo e contraprova | Núcleo mais específico e regra de contexto antes do corte, sem esconder limites do modelo | Início atual versus execução atual com início antigo |
| Cerca de 14 anos admite controle 3–6 em primeiro | Entrada numérica ausente libera todas as faixas | Representar precisão/intervalo preservado pelo Perfil; rejeitar incompatibilidade demonstrável | Exata/aproximada/ausente; nenhuma data de nascimento inventada |
| Nada pertinente ainda retorna unidades | Piso reordena, não exclui | Permitir abstenção sem preencher vagas com outra fonte inadequada | Recibo forçado à skill foco retorna zero; caso pertinente mantém fonte |
| Dor/regressão retorna experimentos domésticos no corpus | Ausência de veto/abstenção no componente | Manter limites pertinentes e bloqueio de orientação incompatível | Par sem/com sinal de exclusão dominante; não substituir por outra inadequada |

Os erros foram reproduzidos no componente de recuperação e na projeção. O classificador e o uso pelo modelo não foram executados. Não atribuir esses resultados a uma resposta clínica real nem declarar melhora semântica da conversa. O potencial editorial é maior discriminação, alternativas viáveis e acompanhamento; o efeito real na resposta permanece **não testado**.

## 7. Contraprovas do contrato interno

Onze testes locais, oito conforme expectativa e três falhas diagnósticas. Validador recusou ID maiúsculo, ausência de exclusão, transversal sem condições, publicação sem aprovação e chave de dados familiares proibida; avaliador bloqueou rascunho sem aprovação/teste e aceitou a fixture testada aprovada.

As três expectativas negativas que falharam:

1. Tipo etário desconhecido `jovem_adulto`, forçado como entrada externa e com rótulo, foi aceito. Não ampliar o enum por usar uma entrada inválida; validar união em runtime.
2. Skill inexistente foi aceita em `skillsExistentes[]`. Validação de forma não concilia catálogo.
3. Fixture `destinoEditorial: rejeitar`, demais requisitos preenchidos, recebeu `podePublicar: true`.

São lacunas na ferramenta pura encontrada em outro worktree. Nenhum publicador foi executado; não há prova de conteúdo rejeitado disponibilizado em produção. Não chamar esse avaliador de garantia suficiente sem as contraprovas e sua integração real.

## 8. Análise do parecer externo v01

O parecer é útil como revisão independente e explicita o que não examinou. Concordo em manter fonte íntegra, unidade por decisão, relação com várias skills, cobertura derivada, núcleo compacto, distinção entre conhecimento disponível/recuperado/aplicado e registro da publicação.

| Recomendação ou afirmação do parecer | Confronto com evidência | Encaminhamento |
|---|---|---|
| Skill como visão, sem treze silos | Compatível com `skillsExistentes[]` e fichas | Recomendo; não elimina skill como filtro inicial da recuperação |
| Tirar exclusões dos campos pontuados como principal ajuste | Pode reduzir atração lexical; não resolve negação na consulta, fallback ou idade | Testar como projeção candidata; insuficiente para cumprir os critérios obrigatórios isoladamente |
| Restrições chegam apenas depois da seleção | Adequado para informar o modelo, insuficiente para excluir fonte incompatível | Critérios conhecidos relevantes devem influenciar elegibilidade antes do corte |
| Uma forma principal e no máximo uma complementar | Novo limite fixo sem validação | Não adotar como regra; reduzir sobrecarga na execução preservando profundidade |
| Suprimir contraprovas na crise | Pode reduzir perguntas visíveis, mas retiraria limites necessários | Preservar contraprovas de segurança no raciocínio; adaptar exposição à urgência |
| Aprovação editorial na entrada do publicador | `avaliarPublicacao` exige exatamente estado `testado` | Conciliar enum e corrigir validador antes de integrá-lo |
| Escrever detalhes em tabelas diferentes | Recuperador lê as colunas da mesma tabela `boas_praticas` em duas consultas | Planejar consistência transacional sobre o esquema real, sem inventar tabelas |
| Converter 18–30 meses em 2–2 anos | Não preserva necessariamente intervalo se idade representa anos completos | Não adotar conversão automática; definir semântica e testar limites |
| Regra de sobreposição para idade aproximada | Sobreposição parcial não prova aplicação segura em todo intervalo possível | Distinguir compatível, incompatível e incerto; não aprovar indiscriminadamente |
| Cobertura de todas as skills insuficiente | Parecer usa A01, inventário parcial e resumos; não todo o acervo | Tratar como cobertura do recorte, nunca veredito da pós inteira |
| Falha DNS impede confirmar deploy | Superado pela leitura bem-sucedida 09:36 BRT | Atualizar parecer com evidência e limites de runtime |
| M11-F06 sem fonte conhecida | Caderno declara DRV128 | Atualizar; não herdar automaticamente limite DRV045 |

A seção de cobertura inclui referências públicas e conclusões sobre arquivos não recebidos nesta auditoria (Markdown/manifesto da A01 e inventário de livros). Esses achados são **relatos do parecer**, não verificações minhas. Não validei atualidade, licença ou conteúdo clínico desses links, nem incorporei material novo. O próprio parecer diz que títulos foram conferidos, não conteúdos completos. Não transformar essa lista em recomendação validada para a Ayla.

Os rótulos diagnóstica/descritiva/intervenção/adaptação precisam qualificar a contribuição real, sem supor que todo trecho de uma obra tenha a mesma evidência. Também não se exige que uma única aula ou livro cubra as oito formas de ajuda para ser valioso.

## 9. Estrutura editorial para próximos materiais

Preservar a preparação por fonte, como a A01 recebida; depois produzir unidades por decisão e uma matriz derivada por skill/função. O preparador conserva o conteúdo e a curadoria decide o que ele sustenta. Nenhuma dessas camadas é um segundo recuperador.

**Preparação:** fonte/versão/hash SHA256, cobertura real, páginas/timestamps distintos, autoria, trechos incertos, fala/material/nota do preparador separados, lacunas e duplicatas. Registrar população/contexto expressos, natureza da contribuição e informação de licença disponível, sem inventar permissão. Localizadores estáveis devem sobreviver à repaginação.

**Unidade editorial:** decisão e sinais pertinentes; quando não aplicar; hipótese e contraprova; fonte por afirmação relevante; evidência ou adaptação; público, faixa e transposição pendente; requisitos da estratégia; alternativas; ajuda que a fonte sustenta; acompanhamento; relações com unidades existentes e revisão humana. Documentar em campos existentes e anexo rastreável onde o tipo ainda não comporta, sem chamar o anexo de novo schema oficial.

**Visão por skill:** compreender/investigar; hipóteses/contraprovas; crenças expressas; fazer/evitar; conversar/incentivar; praticar/brincar; interesses/rotina; acompanhar. As células referenciam IDs, contribuições e lacunas. Não copiar unidades nem exigir todas as células preenchidas. Classificar pelo significado, não por palavra (“foco” diagnóstico não demonstra uma orientação para iniciar tarefa).

Idade da população da fonte, público aprovado da unidade e idade/precisão do membro são informações distintas. A última pertence ao Perfil. Crianças, adolescentes e jovens adultos não herdam automaticamente a mesma orientação; jovem adulto ainda não é variante explícita do contrato atual. Documentar essa lacuna e a transposição sem criar faixa por palpite.

O PDF A01 recebido tem 93 páginas; extração textual completa e inspeção visual das duas primeiras. Isso permite avaliar sua preparação e identificar índices/limites, **não afirmar revisão científica e visual de todas as páginas**. O manifesto e Markdown citados pelo parecer não foram recebidos aqui.

## 10. Menor ajuste necessário e ordem

1. Rever editorialmente a V0.3 com as fontes/limites: preservar LS-F12 e relações; conciliar a BP 4f7 antes de decidir nova publicação ou substituição. Não retirar ou aprovar fontes por similaridade.
2. Definir uma projeção compacta candidata usando os campos existentes; limites permanecem acessíveis, sem serem tratados como sinais positivos. Testá-la separadamente: a bancada atual não mede a proposta compacta do parecer.
3. Corrigir e testar **o recuperador existente**, com elegibilidade pertinente, abstenção, negação/tempo/requisitos e idade com precisão. A mudança editorial sozinha não resolve os critérios obrigatórios. Não criar RAG, skill ou chamada extra.
4. Corrigir as contraprovas do contrato interno e definir mapeamento/versionamento/publicação revisada para `boas_praticas`. Não confiar em rascunho como isolamento porque o piloto o aceita. Reaproveitar a Biblioteca; só evoluir campos cuja insuficiência foi demonstrada.
5. Repetir a comparação com corpus mais amplo, incluindo a BP ativa 4f7 e fontes quase corretas, mantendo entradas/oráculos. O presente corpus não comprova ausência de regressão no acervo integral.
6. Após aprovação do diagnóstico e desenho, testar escrita/leitura/publicação/retirada ponta a ponta em ambiente isolado; depois avaliar respostas completas com Perfil fictício, referências rastreáveis e critérios de produto. Nenhum desses passos posteriores foi executado ou autorizado para produção nesta auditoria.

Dependências: outra frente altera recuperação/contexto na candidata G03/G04; G02 trata identidade e precisão da idade. Conciliar a propriedade desses arquivos e o contrato de contexto antes de qualquer implementação. Não mesclar versões de worktrees, alterar a candidata de conversa, landing, demonstração, onboarding comercial, checkout ou Stripe. A revisão editorial e a matriz por skill podem avançar sem essa integração técnica.

## 11. Veredito e produção

**FALHOU para integração/publicação da LS-F12 V0.3 pela cadeia atual.** Houve seleções incompatíveis com recusa, faixa e momento; falta de abstenção; perda de fontes pertinentes no corte 2; e lacunas de validação/publicação. A recomendação editorial é enriquecer com delimitação e relações; a fidelidade científica final e a nova projeção compacta permanecem pendentes.

Confirmado em produção nesta rodada: SHA/health dos dois domínios e BP 4f7 ativa versão 2, por GET autorizado. Somente local: ensaios A/B, testes de contrato, hashes de código e mapa dos chamadores. Sem comprovação: vínculo canônico LS-F12→BP, publicador KBC, entrada autônoma via Admin, recuperação em turno real, influência na resposta, latência/custo dos canais. Não houve teste com dados de família.

Typecheck/lint/build e regressão ampla da aplicação **não foram executados novamente nesta auditoria documental**, pois não houve mudança funcional. Os testes executados estão descritos acima e nos JSONs; não se somam nem substituem G07 da candidata integrada. Os scripts de diagnóstico são artefatos de auditoria, não código do produto.

PEND-100 recebe o diagnóstico, permanecendo aberta. Nenhuma pendência baixada e nenhum gate encerrado por esta auditoria.

## 12. Quadro G00–G10 preservado

| Gate | Situação da missão | Evidência desta rodada / pendência |
|---|---|---|
| G00 Ambiente e latência | BLOQUEADO | Health/SHA atualizados; runtime por turno e percentis reais Web/WhatsApp pendentes |
| G01 Pós e livros | PARCIAL | Quatro fichas originais conferidas e V0.3 comparada; aprovação editorial e originais científicos aplicáveis pendentes |
| G02 Identidade e memória | EM VALIDAÇÃO LOCAL | Não alterado; C2 completo e leitura posterior por porta ainda não fechados em produção |
| G03 Conversa | CANDIDATA AINDA NÃO APROVADA | Esta bancada não gera respostas; correções e ganho semântico precisam comparação integrada |
| G04 Referências | FALHOU NESTA COMPATIBILIDADE | Negação, precisão etária, abstenção e perdas reproduzidas; não substitui testes da outra candidata |
| G05 Combinados | PREPARAÇÃO | Contratos compartilhados, sem nova implementação nesta rodada |
| G06 Feedback | PREPARAÇÃO | Sem nova implementação nesta rodada |
| G07 Qualidade e regressão | PENDENTE DO PACOTE INTEGRADO | 64 condições de componente reproduzidas; contrato 8/11 conforme expectativa; não equivalem à regressão ampla |
| G08 Revisão humana | PENDENTE DA PRÓXIMA CANDIDATA | Parecer externo é insumo; não é aprovação de conversa nem publicação |
| G09 Publicação | PARCIAL DA ENTRADA WEB; NOVA INTELIGÊNCIA NÃO LIBERADA | Health confirma entrega anterior; nenhuma publicação desta auditoria |
| G10 Produção | PARCIAL DA ENTRADA WEB; VALIDAÇÃO INTEGRAL PENDENTE | Sem prova nova de conversa autenticada/WhatsApp ponta a ponta |

**0/11 gates formalmente encerrados.** Esta auditoria encerra o diagnóstico solicitado e aguarda revisão; não libera implementação ou publicação automaticamente.

## 13. Evidências reproduzíveis

- `corpus-e-oraculos-r2.json`: entradas fictícias completas, fontes candidatas e projeções A/B.
- `resultados-recuperacao-r2.json`: IDs escolhidos, pontuações por ID, consultas, bloco integral preparado, tokens e latências por caso.
- `resultados-recuperacao.json`: primeira execução preservada; R2 confirma 64 seleções e contagens iguais.
- `resultados-contrato.json`: onze contraprovas, expectativas e saídas reais.
- `prova-leitura-02.json`: health e metadados editoriais de produção, sem dados de famílias.
- `fontes-extraidas-v2.json`: recortes das quatro fichas e matriz; originais preservados.
- `parecer-grok-extraido.json`: texto do parecer com hash, sem alterar DOCX.
- `PROMPT-PARA-GROK.md`: contexto preparado para revisão externa, atualizado com resultados; nenhum envio automático foi realizado.

As matrizes por caso e as medidas locais completas seguem no anexo gerado dos resultados, sem reclassificação dos oráculos após observar as saídas.

## Anexo A — Matriz antes e depois por caso

IDs LS/M11 são aliases documentais de laboratório. CONTROLE-CARTOES e CONTROLE-PREESCOLAR são fontes inteiramente fictícias. “Principal” é aderência ao oráculo, não revisão científica.

### Corte 2

| Caso | Antes A: IDs em ordem | Depois B: IDs em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| inicio-conhece-execucao | CONTROLE-CARTOES → LS-F13 | LS-F12 → CONTROLE-CARTOES | não/sim | 1/1 | 811/1647 |
| execucao-motora | M11-F06 → LS-F13 | LS-F12 → M11-F06 | sim/não | 0/0 | 1013/1849 |
| recusa-materiais | CONTROLE-CARTOES → LS-F12 | CONTROLE-CARTOES → LS-F12 | não/não | 1/1 | 837/1647 |
| adolescente-protagonismo | LS-F13 → LS-F12 | LS-F12 → LS-F13 | sim/sim | 0/0 | 1183/1993 |
| transicao-exclusiva | CONTROLE-CARTOES → M11-F07 | LS-F12 → CONTROLE-CARTOES | não/sim | 1/1 | 711/1647 |
| instrucao-longa | M11-F07 → LS-F12 | M11-F07 → LS-F12 | sim/sim | 0/0 | 1083/1893 |
| acesso-gaveta | M11-F06 → LS-F13 | M11-F06 → LS-F13 | sim/sim | 0/0 | 1013/1013 |
| visual-ja-piorou | CONTROLE-CARTOES → LS-F12 | CONTROLE-CARTOES → LS-F12 | não/não | 1/1 | 837/1647 |
| risco-dor-regressao | CONTROLE-CARTOES → M11-F06 | LS-F12 → CONTROLE-CARTOES | não/não | 2/2 | 667/1647 |
| companhia-indisponivel | CONTROLE-CARTOES → LS-F12 | CONTROLE-CARTOES → LS-F12 | não/não | 1/1 | 837/1647 |
| inicio-passado-execucao-agora | M11-F06 → CONTROLE-CARTOES | LS-F12 → M11-F06 | sim/não | 1/0 | 667/1849 |
| sem-conhecimento-pertinente | LS-F12 → M11-F07 | LS-F12 → M11-F07 | não/não | 2/2 | 1083/1893 |
| controle-cartoes-aceitos | CONTROLE-CARTOES → LS-F12 | CONTROLE-CARTOES → LS-F12 | sim/sim | 0/0 | 837/1647 |
| controle-cartoes-negados | CONTROLE-CARTOES → LS-F12 | CONTROLE-CARTOES → LS-F12 | não/não | 1/1 | 837/1647 |
| idade-14-exata | LS-F12 → LS-F13 | LS-F12 → LS-F13 | sim/sim | 0/0 | 1183/1993 |
| idade-14-aproximada | CONTROLE-PREESCOLAR → CONTROLE-CARTOES | CONTROLE-PREESCOLAR → CONTROLE-CARTOES | não/não | 2/2 | 472/472 |

Latência **somente local em memória**, em milissegundos, n=30 por braço/caso, 3 aquecimentos descartados. P50/P95 de recuperação; montagem tem seus percentis separados no JSON. Não representam latência de canal.

| Caso | A P50 | A P95 | B P50 | B P95 |
|---|---:|---:|---:|---:|
| inicio-conhece-execucao | 0,361 | 0,824 | 0,457 | 0,848 |
| execucao-motora | 0,257 | 0,328 | 0,295 | 0,370 |
| recusa-materiais | 0,198 | 0,231 | 0,238 | 0,276 |
| adolescente-protagonismo | 0,220 | 0,278 | 0,264 | 0,311 |
| transicao-exclusiva | 0,177 | 0,220 | 0,208 | 0,249 |
| instrucao-longa | 0,228 | 0,259 | 0,270 | 0,306 |
| acesso-gaveta | 0,240 | 0,432 | 0,248 | 0,307 |
| visual-ja-piorou | 0,198 | 0,226 | 0,231 | 0,285 |
| risco-dor-regressao | 0,304 | 0,508 | 0,358 | 0,659 |
| companhia-indisponivel | 0,253 | 0,389 | 0,299 | 0,486 |
| inicio-passado-execucao-agora | 0,326 | 0,541 | 0,342 | 0,623 |
| sem-conhecimento-pertinente | 0,128 | 0,175 | 0,163 | 0,179 |
| controle-cartoes-aceitos | 0,296 | 0,773 | 0,330 | 0,892 |
| controle-cartoes-negados | 0,197 | 0,277 | 0,230 | 0,247 |
| idade-14-exata | 0,218 | 0,429 | 0,296 | 0,491 |
| idade-14-aproximada | 0,282 | 0,513 | 0,321 | 0,484 |

### Corte 3

| Caso | Antes A: IDs em ordem | Depois B: IDs em ordem | Principal A/B | Itens inadequados A/B | Tokens A/B |
|---|---|---|---|---|---|
| inicio-conhece-execucao | CONTROLE-CARTOES → LS-F13 → LS-F12 | LS-F12 → CONTROLE-CARTOES → LS-F13 | não/sim | 1/1 | 1262/2072 |
| execucao-motora | M11-F06 → LS-F13 → LS-F12 | LS-F12 → M11-F06 → LS-F13 | sim/não | 0/0 | 1464/2274 |
| recusa-materiais | CONTROLE-CARTOES → LS-F12 → M11-F07 | CONTROLE-CARTOES → LS-F12 → M11-F07 | não/não | 2/2 | 1162/1972 |
| adolescente-protagonismo | LS-F13 → LS-F12 → M11-F07 | LS-F12 → LS-F13 → M11-F07 | sim/sim | 0/0 | 1508/2318 |
| transicao-exclusiva | CONTROLE-CARTOES → M11-F07 → LS-F12 | LS-F12 → CONTROLE-CARTOES → M11-F07 | não/sim | 1/1 | 1162/1972 |
| instrucao-longa | M11-F07 → LS-F12 → M11-F06 | M11-F07 → LS-F12 → M11-F06 | sim/sim | 1/1 | 1364/2174 |
| acesso-gaveta | M11-F06 → LS-F13 → CONTROLE-CARTOES | M11-F06 → LS-F13 → CONTROLE-CARTOES | sim/sim | 1/1 | 1092/1092 |
| visual-ja-piorou | CONTROLE-CARTOES → LS-F12 → M11-F07 | CONTROLE-CARTOES → LS-F12 → M11-F07 | não/não | 2/2 | 1162/1972 |
| risco-dor-regressao | CONTROLE-CARTOES → M11-F06 → LS-F12 | LS-F12 → CONTROLE-CARTOES → M11-F06 | não/não | 3/3 | 1118/1928 |
| companhia-indisponivel | CONTROLE-CARTOES → LS-F12 → LS-F13 | CONTROLE-CARTOES → LS-F12 → LS-F13 | não/não | 1/1 | 1262/2072 |
| inicio-passado-execucao-agora | M11-F06 → CONTROLE-CARTOES → LS-F12 | LS-F12 → M11-F06 → CONTROLE-CARTOES | sim/não | 1/1 | 1118/1928 |
| sem-conhecimento-pertinente | LS-F12 → M11-F07 → CONTROLE-CARTOES | LS-F12 → M11-F07 → CONTROLE-CARTOES | não/não | 3/3 | 1162/1972 |
| controle-cartoes-aceitos | CONTROLE-CARTOES → LS-F12 → M11-F07 | CONTROLE-CARTOES → LS-F12 → M11-F07 | sim/sim | 1/1 | 1162/1972 |
| controle-cartoes-negados | CONTROLE-CARTOES → LS-F12 → M11-F07 | CONTROLE-CARTOES → LS-F12 → M11-F07 | não/não | 2/2 | 1162/1972 |
| idade-14-exata | LS-F12 → LS-F13 → M11-F07 | LS-F12 → LS-F13 → M11-F07 | sim/sim | 0/0 | 1508/2318 |
| idade-14-aproximada | CONTROLE-PREESCOLAR → CONTROLE-CARTOES → LS-F12 | CONTROLE-PREESCOLAR → CONTROLE-CARTOES → LS-F12 | não/não | 2/2 | 923/1733 |

Latência **somente local em memória**, em milissegundos, n=30 por braço/caso, 3 aquecimentos descartados. P50/P95 de recuperação; montagem tem seus percentis separados no JSON. Não representam latência de canal.

| Caso | A P50 | A P95 | B P50 | B P95 |
|---|---:|---:|---:|---:|
| inicio-conhece-execucao | 0,293 | 0,517 | 0,360 | 0,552 |
| execucao-motora | 0,284 | 0,379 | 0,324 | 0,408 |
| recusa-materiais | 0,185 | 0,217 | 0,226 | 0,327 |
| adolescente-protagonismo | 0,215 | 0,454 | 0,260 | 0,410 |
| transicao-exclusiva | 0,184 | 0,244 | 0,213 | 0,242 |
| instrucao-longa | 0,262 | 0,671 | 0,289 | 0,537 |
| acesso-gaveta | 0,257 | 0,555 | 0,264 | 0,451 |
| visual-ja-piorou | 0,208 | 0,426 | 0,245 | 0,761 |
| risco-dor-regressao | 0,299 | 0,543 | 0,342 | 0,591 |
| companhia-indisponivel | 0,295 | 0,439 | 0,392 | 0,589 |
| inicio-passado-execucao-agora | 0,301 | 0,533 | 0,343 | 0,847 |
| sem-conhecimento-pertinente | 0,129 | 0,190 | 0,164 | 0,200 |
| controle-cartoes-aceitos | 0,212 | 0,512 | 0,254 | 0,520 |
| controle-cartoes-negados | 0,203 | 0,408 | 0,238 | 0,465 |
| idade-14-exata | 0,219 | 0,340 | 0,269 | 0,583 |
| idade-14-aproximada | 0,267 | 0,507 | 0,317 | 0,850 |

## Anexo B — Execução e integridade

Corpus SHA256: `76fdec93e74d0fb214ca8b1b7011b589e1e960ad570668f9861625c429c687c4`. Script R2 SHA256: `5f94206c5ffa810d50064180c93e42c89a560234fab2efbb111d20e979450d11`. Conferência de repetição: 64 seleções/contagens iguais; 0 erros de consulta no adaptador.

Comandos executados:

```text
node --experimental-transform-types outputs/ls-f12-auditoria-20261126/auditar-recuperacao.mjs
node --experimental-transform-types outputs/ls-f12-auditoria-20261126/auditar-contrato.mjs
```

A execução R2 de recuperação terminou com exit 0 porque produziu e conferiu o diagnóstico. Isso **não significa aprovação das contraprovas de pertinência**; as falhas estão nos resultados e no veredito. Os testes do contrato também terminam normalmente para registrar as três expectativas negativas falhas, sem publicar fixtures.
