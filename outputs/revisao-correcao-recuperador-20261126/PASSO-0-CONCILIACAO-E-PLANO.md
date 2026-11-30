# Passo 0 Conciliação da recuperação de conhecimento da Ayla

26/11/2026 · Somente investigação e proposta · Passos 1, 2 e 3 não implementados

**Veredito: PASSOU COM RESSALVAS para o diagnóstico e plano local.** As dependências de produção e de autoria exclusiva que não puderam ser comprovadas estão explicitadas. Não há autorização de integração funcional, migração, alteração de flags ou publicação.

**Recomendação central:** corrigir o recuperador existente preservando três tratamentos: excluir a aplicação incompatível, esclarecer informação incompleta quando necessário e adaptar uma estratégia quando o conhecimento continua pertinente. Não usar um único booleano para confundir pertinência do conhecimento, suficiência do contexto e viabilidade da estratégia.

## 1. Diagnóstico e limites confirmados

O código da bancada coincide com os hashes citados nos anexos: recuperar.ts `6ff661b2783a952471e28742124d212eef73d87291c9a9ed091813d1a7d21c81`; aderencia.ts `136f00ae94e31b74e1676bf98fc0d20075124ab4095e8d2613d2c1a749caa854`. Checkout `111a53434bc8eafb9c4ef1c5655b8e3a7c2bf65f`; origin/main e SHA remoto `8a18707de242ca877842bf102b7dba08e47d1eaa` conferidos nesta rodada. Não equivalem à confirmação de configurações por invocação em produção.

O diagnóstico da v03 permanece: recusa/indisponibilidade viram atração lexical; faltam requisitos e estado temporal estruturados antes do corte; abaixo do piso a lista não desaparece e acima dele também não há exclusão por pertinência; idade nula é elegível; rótulos de atividade/crença são inadequados. O falso positivo C10b B ultrapassa o piso e mostra que aumentar pontuação mínima não basta.

**Não adotar corte por pontuação como única elegibilidade.** Há positivos legítimos com score zero no corpus; Web/Legacy fora do piloto podem nem fornecer relato ao ranking. Pontuação ajuda a ordenar, mas não substitui contexto, requisitos e propósito. Também não fixar a proibição absoluta de usar qualquer limiar futuro: qualquer regra de relevância terá de demonstrar preservação dos positivos e dos caminhos sem relato.

A perda de objeto/gesto foi confirmada **na projeção B congelada**, não como truncamento por blocoBoasPraticas, nem como prova de que o livro ou todo o documento V0.3 não contenha o conhecimento. A revisão editorial dessa projeção fica separada do patch do recuperador; sua pendência permanece rastreável.

Novo caminho confirmado por leitura: plano.ts:546–564 concatena desafio e aprendizado anterior em desafioComLastro; engine.ts:226 usa pedido para rotear e :252–257 também o envia como relato de buildContext. O bloco de aprendizado inclui “NÃO funcionou” (:684–700). No piloto esse conteúdo pode afetar o ranking lexical como sinal positivo. **Não remover histórico do raciocínio da Ayla para corrigir o ranking:** separar consulta atual e histórico qualificado, preservando tentativas e resultados no contexto completo.

O gerador de Plano por seções existe nesta cópia. A ponte do WhatsApp chama gerarPlano (:350, :430, :491), que escolhe fluxo de seções conforme a variante. Frequência real de cada percurso não foi medida. O parecer sobre inexistência de todo o Plano V5 deve ficar restrito à cópia/versão examinada; não prova ausência em qualquer branch, protótipo ou frente paralela. Não abro uma implementação de Plano V5 nesta missão.

## 2. Três tratamentos para preservar profundidade e criatividade

| Situação | Decisão proposta | Exemplo e limite |
|---|---|---|
| Incompatibilidade demonstrada | Excluir a afirmação/estratégia nesse contexto, com motivo. Excluir a unidade inteira apenas quando ela não tiver contribuição pertinente utilizável. | Família recusa preparar cartões: não sugerir estratégia que exige cartões. Isso não invalida o conhecimento sobre facilitar o início. |
| Informação incompleta | Manter incerteza. Usar o que já está confirmado; perguntar somente se a resposta mudar a orientação. Pode oferecer ajuda imediata que não dependa dessa lacuna. | Não sabemos se a dificuldade é compreender ou iniciar: aproveitar a habilidade relatada e investigar um contraste pertinente, sem assumir incapacidade. |
| Conhecimento pertinente, estratégia inadequada | Preservar o princípio e escolher alternativa sustentada, adequada a interesses, comunicação, rotina e recursos disponíveis. | O tablet quebrou: apoio ao início pode continuar pertinente com um recurso habitual disponível. Não inventar que a alternativa foi testada ou terá o mesmo efeito. |

A adaptação tem limites: não ultrapassa evidência, revisão editorial, segurança ou consentimento; não transforma fonte de uma população em orientação automaticamente aprovada para outra. Brincadeira autoral continua adaptação editorial, não intervenção comprovada. Hipótese da Ayla não vira relato familiar.

**Idade:** compatível/incompatível/incerta continuam estados distintos. Incerta não é automaticamente elegível nem automaticamente incompatível. O prompt recebido acrescenta “nunca vira veto”; não adoto isso como liberação de uso irrestrito. Podemos recuperar fundamento para investigação ou usar conhecimento transversal aprovado, enquanto uma estratégia dependente da faixa fica condicionada até esclarecer o necessário. Faixa nula não demonstra transversalidade e faixa conhecida da BP não resolve sozinha a população da fonte.

**D7:** a abstenção atinge intervenções domésticas inadequadas. Não interrompe orientação imediata de segurança, avaliação ou encaminhamento. A efetividade desse caminho requer Aplicação e revisão humana; não foi comprovada pela bancada sem modelo.

## 3. Responsáveis e conciliação das frentes

O inventário de agentes foi consultado. As tarefas b_curadoria, c_memoria e d_conversa estão concluídas, não executando edições em paralelo neste momento. Isso não prova autoria exclusiva dos arquivos ou inexistência de outra conversa de desenvolvimento.

| Frente | Última responsabilidade comprovada | Responsabilidade de decisão na próxima integração |
|---|---|---|
| G02 — identidade e memória | c_memoria: reconciliação documental v14; pacote C2 e seus contratos são dependências locais | Origem, membro, precisão/data, correção, recusa atual versus ausência, hipótese versus fato. Não criar outra memória no G04. |
| G03 — conversa | d_conversa: avaliação semântica e diálogos v3/v4, reprovados integralmente | Profundidade, investigação útil, adaptação, crença condicional, segurança e sobrecarga. |
| G04 — referências | b_curadoria: replay offline de seleção, sem publicação; rodada v03 conduzida pelo agente principal | Pertinência, elegibilidade por estratégia, ranking, projeção e rastreabilidade de revisão. |
| Integração | Agente principal desta missão | Um único responsável por editar/integrar cada arquivo compartilhado, após aprovação. Revisões funcionais de G02/G03/G04 preservadas por commit/hash. |

Esses são responsáveis funcionais de conciliação, não atribuição automática de autoria de todo o código. A propriedade exclusiva por pessoa/PR ainda não foi comprovada; antes de integrar, será necessário reservar explicitamente os arquivos e conferir novamente o working tree.

### Diferenças existentes — não integrar por cópia

Comparei os sete arquivos solicitados com a candidata principal em `ayla-conversa-manual-20261123`. O Git confirmou cinco modificados nela; os hashes e os diffs de conteúdo foram registrados sem edição.

| Arquivo | Relação com a candidata | Conflito e dono da decisão |
|---|---|---|
| conhecimento/recuperar.ts | Diferente | Já tem metadados/hash/revisão, conferência entre duas leituras, abstenção por aderência e regra de idade mais restritiva. G04 decide elegibilidade/projeção; idade depende de G02. |
| conhecimento/aderencia.ts | Diferente | Já tem tratamento lexical de negações/objetivos/sujeitos e nova aderência suficiente. Não aplicar outro patch sobreposto nem presumir que essas regras resolvem os novos contrastes. G04. |
| ia/context.ts | Diferente | C2 usa identidade_proveniencia, escopo familiar/membro e qualificação do Perfil; também força status ativo e passa relato fora do piloto. G02 fornece dados, G04 define consulta; integração central. |
| ayla/experimental.ts | Diferente | Identidade/interesses, disponibilidade de conhecimento, rastro e contagem de gerações/regenerações. G02/G03/G04 compartilham o arquivo. |
| ayla/orchestrator.ts | Diferente | Escritores C2, atribuição de membro antes do retorno, leitura contextual, status/rastro. Não misturar com mudanças da escrita de memória. Integração central com revisão de G02. |
| ia/engine.ts | Igual | Ainda é afetado pela separação pedido completo/consulta de conhecimento. G04 com revisão de G03, sem retirar lastro da resposta. |
| ia/plano.ts | Igual | Constrói desafioComLastro e chamadas de geração. Alteração futura restrita à transmissão da consulta; não reimplementar Plano. |

**Dois conflitos concretos com as direções atuais:** a candidata rejeita idade nula em unidade com faixa e filtra por aderência suficiente/pontuação relativa. Ambos precisam ser reconciliados com o estado incerto e com a preservação dos positivos de score zero. Não aceitar a candidata ou o patch novo por inteiro.

As conferências de versão/status entre as duas leituras e a telemetria existentes são possíveis reaproveitamentos, sujeitos a revisão e testes. Reverter/copiar o arquivo inteiro poderia apagar essas proteções, a memória C2 ou a contagem de regenerações. Nenhum desses trechos foi integrado ou revertido nesta etapa.

## 4. Arquivos previstos e contrato mínimo a propor

Não há diff funcional aplicado. A forma definitiva depende da conciliação com os tipos canônicos de G02.

| Mudança prevista | Antes | Proposta para revisão |
|---|---|---|
| ParamsRecuperar e retorno | Skills/tags/idade escalar/relato; retorno de BPs sem elegibilidade | Contexto de consulta qualificado e decisões rastreáveis por unidade/estratégia: permitir, condicionar, adaptar ou excluir. Os nomes são proposta, não schema existente. |
| recuperarBoasPraticas | Idade → ranking opcional → slice → detalhes | Avaliar incompatibilidade/requisitos antes do corte; usar incerteza sem convertê-la em aprovação; permitir menos itens; manter detalhes/revisões consistentes. |
| aderencia.ts | Termos genéricos e prefixos podem convergir indevidamente | Corrigir colisões como escola/escolha preservando flexões legítimas; continuar ordenando candidatas qualificadas. Não colocar toda a elegibilidade no score. |
| context.ts / experimental.ts / orchestrator.ts | Contexto rico chega mais ao prompt que ao recuperador | Adaptador comum de consulta, sem copiar o Perfil inteiro, sem selecionar primeiro filho e sem nova chamada ao modelo. Cada porta precisa demonstrar de onde vêm os fatos antes da busca. |
| engine.ts / plano.ts | pedido completo com “NÃO funcionou” também alimenta a busca | Separar texto/objetivo atual da consulta e contexto histórico qualificado, conservando o lastro na geração. Não simplesmente apagar as tentativas que falharam. |
| blocoBoasPraticas | Rótulos fixos de validação e crença | Alteração textual separada, com opções para revisão editorial e comparação do conteúdo preservado. Não implementada. |
| Metadados de requisitos | Campos atuais de atividade são texto, sem requisito executável por estratégia | Conciliar requisitos compactos por estratégia e revisão no contrato existente. Não presumir requisito de toda a unidade a partir de uma atividade opcional. Nenhuma tabela/migração criada agora. |

Campos a conciliar com G02: alvo familiar/membro; referência à fonte da informação; natureza e confirmação; temporalidade; precisão de idade; recursos disponíveis/indisponíveis/recusados; tentativas e resultados. Contratos canônicos já existem em conhecimento/fato.ts, mas a candidata evolui esses tipos. Não duplicá-los para o recuperador nem importar um tipo da candidata como se já existisse na main.

**Estado negativo do Perfil não significa recusa de recurso.** O código atual pode marcar “não acorda à noite” como negativo; isso é ausência de dificuldade, não uma proibição. Não mapear todo negativo para recursosRecusados. Dados legados sem origem suficiente não ganham autoria familiar ou data por inferência.

Também não depender do extrator de memória que só roda depois da resposta para resolver uma recusa do turno atual. O Passo 1 precisará comprovar qual informação já é obtida antes da recuperação em cada porta e, se necessário, estender a saída de um processamento já existente. Não está demonstrado que os três chamadores hoje produzam automaticamente os campos necessários. Sem isso, não prometer veto completo sem custo ou chamada extra.

### Exemplos de decisão a preservar nos testes

- “Não quero preparar cartões”: excluir a estratégia que exige preparo; manter orientação pertinente e alternativas independentes.
- “Nunca usamos figuras”: não equivale a recusa, resultado negativo ou aceitação confirmada de imprimir cartões.
- “Tentamos e piorou”: preservar a tentativa como histórica e seu resultado; não proibir toda modalidade para sempre nem repetir a mesma configuração automaticamente.
- “Antes gostava de dinossauros; agora prefere espaço”: não usar o interesse antigo como preferência atual nem inventar rejeição a dinossauros.
- “Ela tem uns 9 ou 10”: intervalo/precisão preservados; sem nascimento exato e sem concluir aplicabilidade de toda fonte.

## 5. Efeito por canal e percurso

| Porta | Baseline confirmado em código | Efeito a validar se a mudança for aprovada |
|---|---|---|
| Web piloto | Relato, ativo+rascunho, limite 2 no baseline | Consulta contextual sem exposição de material não aprovado; preservar Perfil e origem. Candidata já altera status/relato: conciliar explicitamente. |
| Web fora do piloto | Pode omitir relato e usar ativo/limite 3 | Não esvaziar repertório por ausência de score; contexto faltante fica identificado. Não declarar implantação geral por teste do modo piloto. |
| WhatsApp oficial/experimental | Mensagem atual, idade em foco, ativo, limite 2 | Considerar restrições anteriores confirmadas e tentativa atual antes da busca, sem nova chamada; preservar identidade, retorno, telemetria e regenerações. |
| WhatsApp Legacy | Relato/status/limite variam com piloto | Mesmo contrato e semântica, com testes próprios para queda do Oficial e estado incompleto. Não tornar fallback um segundo recuperador. |
| Plano via ponte / geração por seções | Ponte chama gerarPlano; texto com lastro entra no contexto e, no piloto, no ranking | Preservar o aprendizado na geração e a consulta coerente com o desafio atual. Verificar também caminho de fim de semana, que usa contexto diferente. |

Esses são percursos do código. A distribuição real de tráfego e as flags efetivas em produção não foram comprovadas nesta etapa.

## 6. Perguntas abertas e prova disponível

| Pergunta | Resposta do Passo 0 |
|---|---|
| Flags e quantidade de famílias no piloto | **Não comprovadas.** Código identifica KOLO_PILOTO_4A, KOLO_PILOTO_4A_FAMILIAS e a seleção do Oficial; não li env de produção nem enumerei famílias. Valor local/comentário não é prova. |
| Rascunhos chegam a famílias hoje? | **Possibilidade em código**, não entrega real comprovada: baseline piloto aceita rascunho; candidata local aceita só ativo. Falta configuração efetiva e rastro de invocação autorizado. |
| Status em produção das quatro fichas | Aliases editoriais não foram ligados a UUIDs comprovados. Arquivos dizem proposta/não ativada; consulta anterior de aliases sem match não prova ausência global. Não afirmar que já chegam nem que nenhuma representação existe. |
| Faixas reais do acervo | Fichas do laboratório têm faixa nula por falta de evidência numérica, não por exportação fiel de quatro linhas do banco. Comentário antigo de 368/371 é outro recorte/data. Não há contradição de dados demonstrada só por essa comparação. Snapshot BP 4f7 v2 tinha faixa 1–18. |
| BP de segurança no acervo ativo | **Não comprovada.** O corpus do teste não possui essa unidade; isso não prova inexistência no banco. Há diretrizes/estado de segurança fora das BPs, sem Aplicação comprovada nesta rodada. |
| Donos e estado das frentes | Últimas tarefas/entregas e cinco conflitos confirmados. Autoria exclusiva por arquivo/PR não comprovada; matriz funcional de responsabilidade e integração central definida acima. |
| Plano no WhatsApp | Ponte→gerarPlano e variantes confirmados em código; participação real de cada percurso não medida. |
| Tipos de passos_praticos/tags | Fixtures e snapshot BP 4f7 têm arrays; não comprovam todo o acervo. Ranking ignora valores não-array em certos campos. Normalização e falha de tipo precisam de testes; não presumir uniformidade global. |

Não houve consulta a conversas identificáveis, produção, flags ou banco real nesta etapa. Essas pendências ficam explícitas e não impedem o plano/testes locais permitidos, mas impedem alegar equivalência de produção ou fechar G00/G04.

## 7. Ordem de integração proposta

1. **Antes de editar:** reservar os arquivos, confirmar novamente os hashes das duas frentes e separar proteção útil já existente de regra conflitante. Não fazer merge integral de candidato sujo/detached nem restaurar arquivos para obter diff limpo.
2. **Contrato e contexto:** conciliar com G02 os fatos, idade/precisão e estados temporais; G04 define requisitos por estratégia e resultado de elegibilidade; G03 revisa efeito sobre perguntar/adaptar. Campos desconhecidos não viram fatos ou aprovações.
3. **Patch mínimo do recuperador, quando aprovado:** implementar avaliação e abstenção no mecanismo atual, preservando controle de revisões. Ordenação permanece responsável por ordenar. Uma atividade incompatível não apaga o princípio útil da unidade.
4. **Chamadores e Plano:** levar o mesmo contrato às três portas; separar consulta do lastro sem perder memória, tentativas ou preferências. Não considerar concluído com apenas a função isolada.
5. **Rótulos, em patch separado e texto revisado:** não afirmar validação científica e não atribuir crença não expressa. Revisar também a preservação de conteúdo da projeção candidata, em trilha editorial própria.
6. **Regressão e Aplicação:** só depois dos testes locais e da aprovação da etapa própria, testar resposta integrada e segurança com modelo/contexto fictício congelados. Nenhum passo implica publicar.

A autorização atual termina no Passo 0. Essa ordem não é uma execução automática dos passos seguintes nem cria uma exigência de pedir autorização para cada comando operacional dentro de uma etapa que venha a ser aprovada.

## 8. Testes antes e depois propostos

Linha de base congelada: entradas v03 SHA256 `84a84f635ddc1b4e80c3746a63e0cb308b585154cd073c7e6b3af458f55f004f`; runner `3b6c2ca9d144e965e26b636a4c6a85fe6112fba43aa39fc6d29d6decc4dc312c`. Todos os hashes dos sete arquivos/testes estão em inventario-frentes.json. Nenhum teste foi reexecutado agora sem mudança que o justificasse; a bancada anterior permanece intacta.

| Camada | Antes/depois necessário |
|---|---|
| Elegibilidade | Positivo/negativo cartões e tablet; recurso ausente versus recusado; hipótese versus relato confirmado; estratégia opcional incompatível sem eliminar conhecimento pertinente. |
| Informação incompleta | Idade ausente, sobreposição parcial, fonte sem faixa, comunicação desconhecida; decisão condicional sem aprovação ou exclusão automática. Pergunta só quando muda a ajuda. |
| Contexto temporal | Recurso usado antes e indisponível agora; tentativa não testada versus resultado negativo; preferência antiga versus atual; atualização não contamina irmão. |
| Abstenção | C10a sem consulta; C10b corpus válido sem item pertinente; C09/P05-NEG sem intervenção inadequada e com futuro requisito positivo de segurança preservado na Aplicação. |
| Ranking | Escola/escolha e palavras genéricas; flexões legítimas; relato ausente; positivos com score zero; regras não ajustadas só aos casos conhecidos. |
| Dados e revisões | Arrays/texto/null; erro da consulta inicial versus detalhe; versão/status diferentes entre leituras; retirada de conteúdo; rastros sem alegar revisão conferida quando desconhecida. |
| Portas e Plano | Web piloto/fora, Oficial, Legacy e fallback, fim de semana e seções; mesma fonte contextual e alvo; não voltar a inferir idade exata de aproximação. |
| Conteúdo | Requisitos/limites chegam com a estratégia; ramo objeto/gesto continua na revisão editorial; texto do lastro permanece no raciocínio e não vira sinal positivo de estratégia fracassada. |
| Compatibilidade | Contexto novo ausente identifica capacidade não avaliada; não declarar o contrato completo enquanto uma porta só reproduz o comportamento legado. |

Os arquivos de teste existentes a conciliar incluem recuperar.test.ts, aderencia.test.ts, experimental.test.ts, experimental-contexto.test.ts, plano-aprendizado.test.ts, plano-contexto-unico.test.ts e ponte-plano-caminho-novo.test.ts, além dos testes de identidade/memória da candidata. Não mudar todos por regex ou enfraquecer critérios para fazê-los passar.

**Contrato novo exige runner explícito:** o runner atual não fornece requisitos/recusas tipados. Preservar as entradas originais, criar eventual anotação/normalização auxiliar com fonte literal, versão e hash, e fornecê-la igualmente ao antes/depois. Se o runner precisar mudar, registrar a versão nova; não dizer “mesmo runner e entradas” quando a interface efetivamente mudou. A anotação do fixture não prova que Web/WhatsApp já extraem esses campos: essa é uma verificação adicional do adaptador.

## 9. Regressão, latência e reversão

Riscos principais: corte excessivo de referências por informação incompleta; manutenção indevida de estratégia incompatível; confundir negativo com recusa; perfil de outro membro; campo novo ainda ausente no banco; retirada de lastro; exposição de rascunhos; perda de conferência de revisão; edição conflitante da candidata; falsos encaminhamentos por palavras comuns.

Não planejar nova chamada de modelo ou busca extra por turno. Metadados compactos de elegibilidade devem estar disponíveis antes do corte, sem carregar todas as atividades detalhadas de 200 itens. Isso depende da curadoria/publicação e do contrato de dados; se exigir esquema novo, a proposta precisa apresentar compatibilidade/migração/rollback antes de qualquer aplicação. Não há migração autorizada agora.

Medir antes/depois no mesmo ambiente: seleção e montagem, consultas/payload, tokens do bloco e falhas; depois TTFT/primeira resposta útil e completa por canal na etapa autorizada. A latência submilissegundo em memória da v03 não antecipa resultado de rede/modelo. Não afirmar “sem impacto” antes de medir.

Reversão proposta: patch/commit isolado por responsabilidade, sem flags alteradas nesta missão e sem limpeza de working tree alheio. Se houver regressão, retirar somente a mudança nova revisada, preservando C2, rastro de revisões e trabalho das outras frentes. Nenhuma exclusão de unidades, correção de família real ou migração destrutiva como rollback. Critérios de interrupção: positivo legítimo perdido, segurança suprimida, mistura de membros, fonte retirada usada ou regressão de latência sem justificativa.

## 10. Fechamento deste Passo 0

Foram produzidos somente documentos, hashes e diffs de leitura. A consulta Git em outro worktree precisou de acesso de leitura fora do sandbox; foi autorizada e não alterou seu conteúdo. Nenhum código funcional, banco real, flag, conversa, landing, checkout, Stripe ou produção foi modificado. Nenhum modelo foi chamado, agente novo criado, merge feito ou teste de Aplicação executado.

PEND-100 atualizada com diagnóstico/plano; nenhuma pendência criada ou concluída. A execução dos Passos 1–3 continua sem autorização. Parei aqui para avaliação da próxima etapa.

| Gate | Status preservado |
|---|---|
| G00 | BLOQUEADO; runtime/configuração e latência real por canal sem fechamento |
| G01 | PARCIAL; curadoria e aplicabilidade por afirmação pendentes |
| G02 | Validação local; contratos C2 a conciliar, sem alteração |
| G03 | Candidata não aprovada; avaliação semântica preservada |
| G04 | Falhas da v03 permanecem; Passo 0 concluído com ressalvas, correção não implementada |
| G05 | Preparação |
| G06 | Preparação |
| G07 | Regressão integrada pendente; nenhum teste novo nesta etapa documental |
| G08 | Revisão da candidata integrada pendente |
| G09 | Entrada Web anterior publicada; nova inteligência não liberada |
| G10 | Validação integral pendente; nenhuma prova nova de produção |

**0/11 gates encerrados.** PASSOU COM RESSALVAS refere-se somente ao Passo 0 local, sem aprovação do recuperador ou da conversa.
