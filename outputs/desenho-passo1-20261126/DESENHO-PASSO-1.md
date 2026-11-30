# Ayla — desenho do Passo 1 do recuperador existente

26/11/2026 · versão documental 1 · **PROPOR, sem implementação**

**Veredito: PASSOU COM RESSALVAS para o desenho técnico.** A execução continua dependente de aprovação. Nenhum arquivo funcional, contrato executável, teste funcional, banco, flag ou candidata foi alterado. Este documento não encerra G02/G04/G07, não aprova uma resposta da Ayla e não autoriza publicação.

**Recomendação:** acrescentar contexto qualificado e decisão por contribuição/estratégia ao recuperador existente, preservando as proteções da candidata. Primeiro distinguir **conhecimento pertinente**, **condição desconhecida** e **estratégia incompatível**; depois ordenar e projetar somente contribuições utilizáveis. Corrigir apenas o score ou procurar a palavra “não” não resolve as falhas reproduzidas.

## 1. Evidência, versões e limites

Esta entrega concilia G02, G03, G04 e o contrato da frente KBC. O Passo 0 foi aprovado pela usuária como diagnóstico, com ressalvas. A autorização atual é somente para desenhar o Passo 1. O adendo colado é uma missão documental da KBC: foi considerado como contexto de coordenação, sem executar suas tarefas em outro worktree nem declarar que a versão KBC 2026-11-26.2 já existe.

| Referência | Estado conferido |
|---|---|
| Base Git associada ao último SHA confirmado em produção | `8a18707de242ca877842bf102b7dba08e47d1eaa`; também `origin/main` e SHA remoto consultados nesta rodada |
| Checkout desta auditoria | `111a53434bc8eafb9c4ef1c5655b8e3a7c2bf65f`, branch `codex/ayla-web-entrada-release-20261125` |
| Candidata principal | worktree `ayla-conversa-manual-20261123`, HEAD `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`, detached e com alterações locais; o HEAD sozinho não identifica a candidata |
| KBC | worktree `kbc-f1-acervo`, HEAD `c2af3d80e3d0a34a4c7f2b1640378abaa4ac7f92`; pacote documental 2026-11-26.1 não rastreado pelo Git nessa fotografia |
| Sete arquivos compartilhados | Todos idênticos, por bytes, entre esta auditoria e o objeto Git `8a18707`; cinco diferentes na candidata |
| Contrato KBC | `kolo.knowledge-package@1.0.0`, localizado somente no worktree KBC entre as três cópias examinadas; sem ponte operacional demonstrada até `boas_praticas` |

O último health de produção disponível nesta investigação é de 26/11 às 09:36 BRT; a leitura editorial da BP de contraste é das 10:09. **Não houve nova consulta de produção nesta etapa.** Comparar com o objeto Git não comprova flags, banco, roteamento, versão por invocação ou tráfego atual. “Base” nas tabelas abaixo significa essa base de código, sem extrapolar para execução real.

A fotografia com hashes completos, documentos KBC e arquivos de entrada está em [fotografia-conciliacao.json](fotografia-conciliacao.json). A matriz de testes novos está em [TESTES-CONTRASTIVOS-PROPOSTOS.md](TESTES-CONTRASTIVOS-PROPOSTOS.md). A execução anterior permanece em [relatório v03](../bancada-ayla-v03-20261126/RELATORIO.md), sem reescrita.

A conferência final de preservação dos arquivos e entradas, com hashes desta entrega, está em `VERIFICACAO-E-MANIFESTO-V2.json`. O manifesto sem sufixo registra a fotografia documental anterior ao acréscimo do exemplo de contrato, mantida como histórico; não usar seu hash antigo para identificar este documento final.

### O que os anexos mudam na conciliação KBC

- LS-F12 V0.3 integral foi conferida: SHA256 `32525bc3ad3f7d4b6cc0a4119796e894f7b03ea9729ffa3ecca04f76b4cd6486`. A auditoria anexada tem hash `646ec58e7c43769b8ff4f80ff1915d899ab765bd436deb58d666358fac6cf214`.
- A UAU da Manu de oito anos existe nas linhas 111–165 da V0.3. É simulação editorial candidata, sem execução do modelo, persistência ou resultado familiar comprovados. Não é o exemplo V5 de lição de casa. Nenhum deles foi escolhido como canônico aqui.
- KBC-P03 possui material detalhado, incluindo V0.2 histórica e V0.3; a afirmação genérica de que todos os pilotos só tinham títulos não serve para P03. Isso não comprova fichas completas para os outros pilotos.
- **LS-F12 não foi identificada como sendo a BP `4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35` v2.** Alias editorial não é UUID publicado. As alternativas de enriquecer LS-F12, enriquecer a BP ou preservar ambas relacionadas continuam pendentes da coordenação KBC.
- Não se aprova a LS-F13 para Manu ou adolescentes. É necessário discriminar a contribuição e a fonte: uma fonte de 0–3 anos não autoriza toda a unidade para outras idades; fundamento independente sobre autonomia também não deve desaparecer por associação.
- A bancada v03 executou **Seleção e Projeção**, sem Aplicação. Suas falhas não são prova de resposta real do modelo. A perda do ramo objeto/gesto pertence à projeção B congelada, não à inexistência desse conhecimento no documento integral.
- O contrato puro e os documentos 2026-11-26.1 não equivalem a Admin/publicador ativos. A correção documental .2 continua dependência da outra frente; não a substituí por um contrato novo nesta missão.

## 2. Matriz de conflitos dos sete arquivos

Os caminhos desta seção são relativos a `apps/web/src/lib/`. Os diffs completos da candidata foram preservados na entrega do Passo 0. Não há uma branch limpa a integrar automaticamente: são cinco arquivos modificados localmente.

| Arquivo | Base associada à produção | Candidata principal local | Auditoria atual | Preservar / substituir / pendência |
|---|---|---|---|---|
| `conhecimento/recuperar.ts` | `idadeElegivel`: idade ausente não restringe faixa; ranking lexical opcional, corte 2/3; sem decisão contextual por estratégia nem prova de revisão entre leituras | Acrescenta versão/hash/status, conferência entre seleção e detalhes, abstenção e filtro de aderência; rejeita idade ausente quando a BP tem faixa; usa corte relativo ao melhor score | Idêntica à base | **Preservar** conferência de revisão/retirada e rastro. **Substituir em proposta** o booleano etário e o score como decisão suficiente por avaliação contextual com incerteza explícita. **Pendente** requisito compacto por estratégia e projeção editorial separável. Não copiar o arquivo da auditoria sobre a candidata. |
| `conhecimento/aderencia.ts` | Remove marcadores de negação/tempo dos termos; prefixos permitem escola/escolha; piso não garante abstenção | Acrescenta famílias de conceitos e regras de negação, sujeito/objetivo e aderência suficiente | Idêntica à base | **Preservar** regras úteis demonstradas, após testes contrastivos. **Reavaliar** veto/corte por aderência suficiente: não substitui aplicabilidade e pode perder positivos com score zero. **Pendente** calibrar colisões sem eliminar flexões legítimas. Não integrar dois patches lexicais sobrepostos. |
| `ia/context.ts` | `buildContext`: piloto pode consultar ativo+rascunho, limite 2, relato; fora do piloto ativo, limite 3, podendo omitir relato | C2 qualifica identidade/procedência, escopo familiar/membro e interesses; passa relato fora do piloto; restringe a ativo; registra abstenção | Idêntica à base | **Preservar** C2, interesses, escopo e restrição a conteúdo aprovado. **Acrescentar somente após aprovação** adaptação de dados já disponíveis para a consulta qualificada. **Pendente** lacunas de origem/precisão por campo; não derivar recusa de qualquer Perfil negativo. |
| `ayla/experimental.ts` | Caminho oficial: mensagem atual e idade do membro em foco, ativo, limite 2 | Acrescenta identidade/interesses, avaliação da necessidade de conhecimento, rastros e contabilidade de gerações/regenerações | Idêntica à base | **Preservar** identidade, telemetria e guardas. **Revisar** a interação entre a classificação de necessidade e a nova elegibilidade: um retorno antecipado não pode simular teste do recuperador. **Pendente** demonstrar origem dos fatos disponíveis antes da busca; nenhuma chamada adicional. |
| `ayla/orchestrator.ts` | Caminho Legacy com consulta condicionada ao piloto; integra encaminhamento ao Oficial e escritores legados | C2 altera escritores/recibos e atribui membro antes do retorno oficial; muda leitura contextual, status e rastro | Idêntica à base | **Preservar** aplicador/recibos, isolamento de irmãos e ordem de atribuição. **Limitar futura edição** à passagem do contexto da busca, por integração central. **Pendente** prova de fallback e escritas/leitura posterior; esta missão não corrige memória. |
| `ia/engine.ts` | `montarContextoDeSecoes` usa `pedido` para rotear e para `buildContext`; `respondAsOutputType` também tem caminho de montagem | Igual à base | Igual à base | **Preservar** reutilização do contexto e número de chamadas. **Propor** separar intenção consultável de pedido completo, em todos os caminhos de montagem afetados. **Pendente** auditoria de chamadores antes de mudar a assinatura; opcional não significa proteção garantida nas portas antigas. |
| `ia/plano.ts` | `gerarSecoesPlanoMultiCall` concatena desafio e aprendizado; `carregarAprendizado` inclui “NÃO funcionou”; variantes de geração distintas | Igual à base | Igual à base | **Preservar** lastro no raciocínio e geração por contexto único. **Propor** transmitir desafio atual e tentativas qualificadas separadamente para a busca. **Pendente** seções/multicall, fim de semana e ponte WA; nenhum redesenho do Plano V5 nesta correção. |

### Conflitos com KBC e responsabilidades

| Dependência | Fato confirmado | Consequência para o desenho |
|---|---|---|
| `biblioteca/contratos.ts` e teste | Existem na KBC; hashes `54e30427…` e `f9f9c5e1…`; ausentes nesta auditoria e na candidata | Não importar um módulo inexistente nem transplantar a Biblioteca. Conciliar extensão editorial na frente dona do contrato, sem implementá-la aqui. |
| Migração 0089 / corpus da pós | Hashes iguais nas três cópias: `f22be72a…` / `1b2d8609…` | Preservar. Igualdade do arquivo não demonstra migração aplicada ou 45 fichas consultáveis. |
| Publicação KBC → BP | Não demonstrada | Não prometer que novos campos do pacote já chegam à recuperação. Exigir mapeamento e round-trip antes de disponibilização. |
| Contrato puro KBC | Auditoria anterior encontrou 3 expectativas negativas não atendidas em 11: tipo etário desconhecido, skill desconhecida e destino rejeitado | Bloqueio à confiança em aprovação/publicação automática. Revisão dos validadores pertence à KBC, não será corrigida silenciosamente neste patch. |
| Identidade LS-F12 / BP de contraste | Não comprovada | Usar IDs reais apenas onde demonstrados; alias + versão da ficha nos testes, sem criar IDs canônicos ou fundir acervo. |

G02 é responsável funcional por identidade, fatos e procedência; G03, por condução e fidelidade da resposta; G04, por elegibilidade, ranking e projeção; KBC, por fontes, decomposição editorial e publicação. A integração deve ter **um editor por arquivo compartilhado**, com revisão dessas frentes. Isso não é prova de autoria exclusiva por pessoa/PR: a reserva dos arquivos ainda precisa ser confirmada antes de implementar.

As tarefas anteriores b_curadoria, c_memoria e d_conversa estavam concluídas na conferência do Passo 0. Não há execução paralela nova nesta etapa nem autorização para tratar suas branches como intercambiáveis.

## 3. Contrato mínimo de contexto proposto

**Contrato de passagem em memória para a busca, não outra memória persistente.** Reutilizar o aplicador e os fatos de G02; não levar dados da família para fichas KBC. Nomes e campos abaixo são desenho, não APIs já existentes.

Separar três componentes: **contexto familiar da consulta**, **requisitos editoriais da contribuição** e **decisão rastreável**. Um booleano `elegivel` sozinho perde a distinção pedida pela usuária.

### 3.1 Contexto da consulta — responsabilidade G02/G04

| Dimensão | Representação mínima proposta | Reutilização, origem e limite |
|---|---|---|
| Alvo | família e membro explicitamente resolvido; estado conhecido/ausente/ambíguo; escopo da afirmação | Identidade atual e contratos C2. Não escolher primeiro filho. Uma preferência da cuidadora não vira preferência da criança nem das duas irmãs. |
| Intenção atual | desafio/objetivo atual, recurso ou saída solicitada quando explícitos, referência ao relato | Texto e seleção já disponíveis. Não substituir por diagnóstico inferido nem duplicar chamada de roteamento. |
| Proveniência | referência ao registro/turno e trecho que sustenta a informação; autor/origem, canal, natureza, confirmação; data da informação, atualização e validade quando existentes | `conhecimento/fato.ts` já distingue `FatoCandidato`, `FatoAceito`, `Procedencia`, relato/leitura/hipótese; C2 evolui os tipos. Reusar o tipo canônico conciliado, sem inventar autoria familiar para legado ou confundir data de migração com data do fato. |
| Recusa | objeto e alcance da recusa, explícita/ambígua/não informada, sujeito e momento | “Não quero preparar cartões” não significa “recuso todo apoio visual”. “Nunca usamos figuras” não é recusa. Inferência da Ayla fica hipótese. |
| Disponibilidade | recurso presente/ausente/desconhecido; escopo temporal; restrições concretas de acesso/preparo | Independente de recusa. Tablet quebrado agora não proíbe para sempre nem torna todos os recursos visuais inviáveis. Não presumir impressora por a família ter celular. |
| Tentativa | estratégia/configuração identificável; sugerida, escolhida, recusada, não tentada ou tentada | Reusar escolhas e registros existentes quando comprovados. Abrir um plano não prova aceite; recomendação da Ayla não prova tentativa. Sem ligação comprovada, guardar descrição, sem inventar ID de estratégia. |
| Resultado | melhorou, não mudou, piorou ou não informado; relato e condições da tentativa | “Não funcionou” permanece resultado relatado, não falha clínica demonstrada nem contraindicação universal. Preservar a data, sem converter “ainda não tentei” em resultado negativo. |
| Idade | valor/intervalo e unidade de medida quando relatados, precisão exata/aproximada/ausente, referência e data-base; nascimento somente quando confirmado | Faixa “9 ou 10” não vira 9,5 nem data de nascimento. “Uns 14” não ganha intervalo numérico arbitrário. Data de nascimento confirmada permite cálculo para a data da consulta, com granularidade declarada. |
| Interesses e rotina | fatos atuais e anteriores identificados separadamente; restrições de tempo, comunicação e apoio somente quando conhecidas | Perfil/histórico existentes, respeitando correções e exclusões. Um interesse antigo não vira recusa atual nem justificativa para repetir perguntas já respondidas. |

Informação desconhecida permanece desconhecida. Não gerar valores padrão que aparentem confirmação. O estado `negativo` de `kolo-vivo/consultar.ts` pode indicar ausência de dificuldade (“não acorda à noite”); **não pode ser convertido automaticamente em recusa de recurso**.

### 3.2 Como obter o contexto antes da busca, sem outra chamada

1. Projetar somente fatos necessários que já foram carregados do Perfil, identidade e histórico, com suas referências. Não reler todas as conversas nem acrescentar busca histórica ilimitada a cada turno.
2. Para recusa/indisponibilidade explícita no turno atual, usar informação de um processamento prévio **somente se comprovadamente disponível antes da recuperação nessa porta**. A existência de um extrator posterior à resposta não atende esse requisito.
3. Onde isso não existir, propor normalização determinística e conservadora de trechos inequívocos, com objeto e escopo conhecidos, sem novo modelo. Ex.: registrar literalmente “não quero preparar cartões”; não concluir “não gosta de recursos visuais”. Linguagem ambígua continua incerta e é coberta por testes negativos.
4. Preservar o texto original no contexto conversacional. A projeção estruturada não altera nem persiste o Perfil. Se o dado precisar ser salvo, vale o fluxo C2 com confirmação real de escrita, fora deste patch.

Ainda é necessária a prova de disponibilidade de cada campo por porta. Este desenho não promete compreensão universal de recusas por regex. Caso só seja possível obter um dado mediante chamada extra ao modelo, a restrição atual impede essa solução: manter a lacuna explícita e submeter alternativa, sem implementá-la.

### 3.3 Requisitos de conhecimento — responsabilidade KBC/G04

O contrato 1.0 já possui `quandoConsultar`, `quandoNaoAplicar`, `faixaEtaria`, `publico`, `skillsExistentes`, conteúdo, limites e fonte/páginas. Esses campos devem ser preservados. Entretanto, os textos livres **não são predicados executáveis**, e a unidade mistura princípio e atividades sem requisitos estruturados por estratégia.

O mínimo adicional a especificar com KBC é uma **projeção compacta e versionada por contribuição**, vinculada à unidade/revisão existentes:

- papel: compreensão/investigação, estratégia, limite ou encaminhamento, quando sustentado pela fonte;
- público e faixa da contribuição; dependência etária e limites de transposição;
- requisitos obrigatórios, recursos opcionais e condições de não aplicação;
- trecho/contribuição que continua pertinente se uma estratégia não puder ser usada;
- relação entre estratégia e alternativa editorialmente sustentada, sem inventar equivalência de eficácia;
- procedência, versão, páginas e evidência de revisão. Se multisource, preservar a atribuição por contribuição; uma fonte agregada fictícia não resolve a limitação de `fonteId` único.

Isso é uma extensão a conciliar no mecanismo KBC/publicação existente, não criação de Biblioteca ou tabela. **O schema 1.0 não comporta fielmente todos esses requisitos hoje.** Não esconder novos campos em texto livre fingindo que já são validados. A revisão do formato/compatibilidade deve preceder a implementação dependente; nenhum número novo de schema foi aprovado aqui.

No laboratório, anotações editoriais auxiliares podem testar esse desenho com hash, versão e trechos de origem. São fixtures, não publicação ou prova de metadados reais no acervo. Não inventar requisitos a partir da presença da palavra “cartão” em uma atividade opcional. Um identificador local de contribuição deve estar preso à revisão do fixture, sem virar novo ID canônico de conhecimento.

### 3.4 Decisão de elegibilidade — responsabilidade G04

A decisão deve registrar unidade/revisão, contribuição, finalidade, estado **permitir / condicionar / adaptar / excluir**, motivo, evidência usada e lacunas. Em separado: pertinência temática, aplicabilidade etária de três estados e integridade editorial. Um motivo não apaga os demais.

`adaptar` significa que o princípio permanece pertinente e há alternativa sustentada ou espaço explícito para adaptação editorial, **não** autorização para o modelo ignorar um requisito obrigatório. Sem separação confiável do conteúdo, não enviar a estratégia recusada inteira e esperar que uma instrução genérica a conserte.

### 3.5 Compatibilidade e limites da decisão automática

A assinatura futura deve permitir migração coordenada dos chamadores sem apagar parâmetros ou fatos existentes. Campo novo opcional só mantém compatibilidade de chamada: não prova que uma porta passou a avaliar recusas, idade ou temporalidade. O rastro precisa distinguir contexto avaliado de contexto não fornecido. O formato de retorno e o projetor devem evoluir juntos; um consumidor antigo não pode ignorar a decisão e imprimir a estratégia inteira.

Pertinência deve usar finalidade/mecanismo e escopo editoriais, objetivo atual e sinais de contexto comprovados, aproveitando a classificação que já existir antes da consulta. Não se está propondo um classificador semântico novo nem prometendo compreensão irrestrita por comparação lexical. Score zero sozinho não prova irrelevância; coincidência de palavra também não prova pertinência. Se os metadados não permitem decidir, registrar a limitação e restringir a contribuição ao papel demonstrável, sem preencher vagas por peso como aprovação implícita.

### 3.6 Exemplo concreto do contrato de passagem

**Exemplo fictício de desenho, não payload aceito pelo código atual.** O relato é “Ela tem 9 ou 10 anos; sabe fazer depois que começa. Não quero preparar cartões”. O recurso não foi tentado: não criar um resultado negativo. Uma projeção mínima poderia conter:

```json
{
  "alvo": { "membroRef": "fixture:crianca-a", "resolucao": "confirmada" },
  "objetivoAtual": "apoio para iniciar uma tarefa que já executa",
  "idade": {
    "intervaloRelatadoAnos": [9, 10],
    "precisao": "faixa_relatada",
    "fonteRef": "fixture:turno-atual"
  },
  "restricoes": [{
    "objeto": "preparar cartões",
    "estado": "recusado",
    "natureza": "relato",
    "trecho": "Não quero preparar cartões",
    "fonteRef": "fixture:turno-atual",
    "tempo": "turno_atual"
  }],
  "tentativasConhecidas": []
}
```

O adaptador real deve reutilizar as referências e datas canônicas de G02, sem gravar esse objeto em outra memória. Aqui, `tentativasConhecidas: []` significa que o exemplo não forneceu tentativas; não comprova que a família nunca tentou nada. Não foi informada disponibilidade de impressora, nem recusa a olhar figuras prontas.

Se a unidade pertinente tiver princípio e alternativas editorialmente separáveis, a decisão pode reter o princípio, excluir a estratégia que exige preparo e avaliar a alternativa independente. A aplicabilidade etária dessa contribuição continua sendo verificada em separado: este relato não libera uma fonte de 0–3 anos. Se a unidade não possuir separação confiável, a restrição deve aparecer como pendência de projeção, sem imprimir a orientação de preparo sob um rótulo genérico de adaptação.

## 4. Elegibilidade antes do ranking e antes do corte

Fluxo proposto dentro de `recuperarBoasPraticas`, mantendo o mecanismo atual:

1. Obter candidatas pelo caminho existente e verificar publicação/status/retirada. Aprovação para teste não equivale a publicação. Rascunho não é uma área segura para conteúdo não aprovado enquanto houver portas capazes de consumi-lo.
2. Conferir os metadados compactos disponíveis e sua revisão. Lacuna de curadoria não pode ser resolvida perguntando à família o que a fonte diz.
3. Avaliar pertinência do objetivo e aplicabilidade da contribuição. Uma faixa incompatível com aquela intervenção exclui essa aplicação; faixa desconhecida ou parcialmente sobreposta fica incerta. Considerar também público, situação e limites, sem reduzir tudo a idade.
4. Avaliar requisitos por estratégia contra recusas, recursos, tentativas e condições atuais. Excluir a estratégia comprovadamente incompatível, preservando outras contribuições independentes.
5. Ordenar contribuições utilizáveis pelo ranking conciliado. Score lexical ajuda a ordenar; não converte incerteza em permissão e não obriga preencher vagas. Uma candidata sem pertinência demonstrada pode produzir retorno vazio. Um positivo legítimo não deve desaparecer apenas por score zero.
6. Aplicar o limite 2/3 às unidades úteis, com indicação do papel de cada contribuição. Não preencher a vaga de uma fonte rejeitada com outra inadequada nem repetir o mesmo princípio em unidades sobrepostas sem ganho demonstrado.
7. Buscar detalhes somente das selecionadas, conferir versão/status/hash como já propõe a candidata e projetar apenas contribuições autorizadas, condicionais ou adaptáveis, com limites e fontes. Se a revisão mudou, não misturar seleção antiga com conteúdo novo. A política de erro/abstenção precisa ser rastreável.

Os metadados de elegibilidade precisam estar disponíveis **antes do corte**. Buscar atividades completas de até 200 candidatas para improvisar requisitos ampliaria payload e latência; não é a recomendação. Se o banco atual não puder fornecer essa projeção compacta pela publicação existente, registrar a dependência e parar essa fatia, sem consulta adicional por unidade ou criação de índice paralelo.

| Exemplo | Tratamento esperado |
|---|---|
| Conhecimento sobre facilitar o início; cartão opcional recusado | Reter princípio e alternativa independente; não oferecer preparação de cartões nem eliminar a unidade por inteiro. |
| Estratégia cujo único mecanismo depende de material explicitamente recusado | Excluir essa aplicação; só conservar outro papel da unidade se sustentado e separável. |
| Criança sabe executar e precisa de apoio para começar | Favorecer contribuição sobre iniciação. Não selecionar intervenção para incapacidade motora apenas pela palavra “começar”. |
| Dificuldade de execução motora relatada | Não usar apoio ao início como substituto suficiente. Eventual princípio útil não deve mascarar a lacuna específica. |
| Fonte etária restrita e idade aproximada parcialmente sobreposta | Estado incerto; investigação/explicação só no escopo sustentado, estratégia sensível à faixa condicionada. Não aprovar nem descartar automaticamente toda a unidade. |
| Recurso usado antes, quebrado agora | A disponibilidade atual limita a execução. Histórico explica a tentativa e pode informar adaptação; não vira atração lexical positiva pelo recurso quebrado. |
| Nenhuma intervenção doméstica pertinente | Abster dessas intervenções. Preservar as diretrizes de segurança/avaliação/encaminhamento já existentes quando pertinentes; não fabricar uma BP para preencher a lista. |

**Conteúdo legado sem decomposição:** não presumir que ausência de metadados prova compatibilidade. Também não excluir indiscriminadamente todo o acervo. Registrar avaliação não disponível, permitir somente contribuições cuja adequação possa ser sustentada pelos campos conhecidos e bloquear a projeção prescritiva incompatível. Unidades com texto misto e risco conhecido exigem revisão editorial para separação. O contrato de retorno e `blocoBoasPraticas` precisam mudar de forma coordenada: decidir excluir uma atividade sem impedir sua impressão posterior seria correção incompleta.

## 5. Informação incompleta e perguntas úteis

Uma lacuna não é um fato negativo. A pergunta é pertinente quando existem orientações plausíveis diferentes e a resposta permite escolher entre elas. Antes, consultar o que já está conhecido, atual e pertence ao membro certo.

- Se sabemos que a criança executa a tarefa depois de iniciada, não perguntar novamente se “sabe fazer” sem motivo novo. Investigar o momento de começo ou transição que altera a proposta.
- Se a escolha depende de recurso e ele está explicitamente indisponível, não perguntar de novo se a família pode usá-lo.
- Se há uma alternativa viável que independe de impressora e a família precisa de ajuda agora, a ausência de informação sobre impressora não justifica adiar a ajuda.
- Se uma contribuição depende de precisão etária que não existe, preservar a incerteza. Perguntar somente pela precisão necessária; não pedir data de nascimento exata por conveniência do filtro.
- Se faltam várias informações que realmente alteram o plano, um bloco breve e organizado pode reunir as perguntas. Não fixar quantidade nem exigir resposta completa antes de ajudar com o que já se sabe.

O contexto projetado pode informar a lacuna e a diferença entre caminhos. A naturalidade da pergunta e a qualidade da orientação pertencem à Aplicação/G03, não ficam comprovadas por teste do recuperador. Ajuda imediata em crise segue a prioridade de segurança existente.

## 6. Plano: separar consulta de lastro sem perder continuidade

Diagnóstico confirmado em `plano.ts:546–564`: `desafioComLastro` concatena desafio, aprendizado e instrução; `engine.ts:226` o envia ao roteador e `:252–257` ao relato de `buildContext`. `carregarAprendizado` inclui “NÃO funcionou” em `plano.ts:684–700`. No caminho que usa relato no ranking, o conteúdo fracassado pode virar sinal positivo de busca.

**Proposta de interface, não código implementado:**

| Informação | Destino |
|---|---|
| Pedido completo, aprendizado e instruções de continuidade | Permanecem no raciocínio/geração do Plano e das respostas, como hoje |
| Desafio e intenção atuais | Entrada lexical/objetivo da busca; roteamento precisa receber intenção coerente, sem se orientar pelo texto fracassado |
| Estratégia anterior, configuração, resultado e data | Contexto qualificado de elegibilidade e histórico do modelo; não termos positivos por mera concatenação |
| Relato atual com negação/recusa | Normalização contextual preserva objeto/escopo; não basta apagar o bloco histórico para corrigir negações dentro do desafio atual |

Em `montarContextoDeSecoes` e `respondAsOutputType`, propor um parâmetro explícito de consulta/objetivo separado do `pedido` completo. Em `gerarSecoesPlanoMultiCall` e demais variantes afetadas, transmiti-lo sem multiplicar a montagem do contexto. A assinatura definitiva deve reutilizar o contrato conciliado, não criar um segundo gerador.

Não retirar o texto “NÃO funcionou” do armazenamento ou do prompt. Não trocar por sinônimo e esperar que isso resolva a seleção. Não transformar tentativa fracassada em proibição eterna. A mesma estratégia só poderá reaparecer como adaptação contextual justificada, sem apresentá-la como nova descoberta ou tentativa já aceita.

## 7. Efeitos e regressões por canal

| Percurso | Efeito proposto | Regressão obrigatória antes de considerar a integração pronta |
|---|---|---|
| Web piloto e fora do piloto — `ia/context.ts::buildContext` | Mesma semântica de contexto e elegibilidade, preservando C2 e aprovação editorial; manter limites existentes até decisão própria | Relato presente/ausente, k2/k3, alvo ambíguo, duas crianças, correção/exclusão recuperada, recusa atual e histórica, positivo de score zero, rascunho não aprovado não projetado. Status ativo não substitui revisão científica. |
| WhatsApp oficial — `ayla/experimental.ts` | Consulta atual enriquecida somente com dados já disponíveis antes da busca; preservar classificador, segurança e telemetria | Recusa no turno corrente antes da gravação, contexto anterior da criança certa, nenhuma escrita falsa, classificação que dispensa busca versus abstenção real, versões/retirada, regenerações contabilizadas e nenhuma chamada extra por turno. |
| WhatsApp Legacy — chamada de `recuperarBoasPraticas` no `orchestrator.ts` | Mesmo contrato e decisões; sem outro recuperador; preservar C2 e comportamento de encaminhamento | Piloto/fora, fallback Oficial→Legacy, origem/data desconhecidas, alvo não resolvido, nenhum vazamento entre irmãos, retorno antecipado e erro de leitura. Não supor equivalência com o Oficial só porque usam a mesma função. |
| Planos Web e ponte WA — `plano.ts` / `engine.ts` | Consulta atual separada do lastro; histórico preservado em todas as seções | Multicall/contexto único, fim de semana, ponte, aprendizado vazio, “não tentei”, “não funcionou”, “piorou”, recurso indisponível e adaptação posterior. Contar roteamentos/consultas/modelos antes/depois. |

Não editar landing, demonstração, checkout, Stripe, UI do Plano V5, APIs públicas de onboarding ou contratos comerciais. Os arquivos acima são compartilhados com a inteligência e a memória; dono funcional precisa revisar os diffs antes de qualquer integração. Migração aditiva C2 continua local e com sua própria revisão/compatibilidade/rollback, fora desta autorização.

## 8. Testes antes/depois e rastreabilidade

A V03 preservada tem 21 cenários/variações executados em 84 condições, A/B de conteúdo × limite 2/3, n=30 por condição. Dez variações permaneceram sem execução por dependência/oráculo. Resultado anterior: Seleção 30 PASSOU, 3 PASSOU COM RESSALVAS, 51 FALHOU; Projeção 2 PASSOU, 74 FALHOU, 8 não julgadas. Isso não é resultado de uma correção nem da candidata principal.

Hashes preservados:

- entradas: `84a84f635ddc1b4e80c3746a63e0cb308b585154cd073c7e6b3af458f55f004f`;
- runner: `3b6c2ca9d144e965e26b636a4c6a85fe6112fba43aa39fc6d29d6decc4dc312c`;
- resultados: `314c3563230530cfe4032e9e61b31dcc5358f225fb1487e7b4ab0e9f86fe5882`.

**Não foi reexecutada a bancada nesta etapa de desenho.** Nenhum resultado foi preenchido por estimativa. O arquivo recebido e o histórico dos 16 casos antigos continuam preservados.

Comparação futura precisa separar os eixos: **código base / candidata conciliada / patch proposto**, **corpus A/B original**, k2/k3 e versão das anotações de contexto. A/B no instrumento significa conteúdo, não versão do recuperador. Não renomear os eixos para obter comparação aparente.

O runner atual não fornece todo o contrato proposto. Uma extensão de runner deve ter versão/hash próprios, consumir as mesmas entradas brutas e anotações justificadas igualmente nos lados comparados e reproduzir o baseline antigo como controle. A anotação manual de um fixture não prova que o adaptador Web/WA a extrai. Testar os adaptadores separadamente, ainda sem modelo real.

Testes propostos detalhados: [matriz contrastiva](TESTES-CONTRASTIVOS-PROPOSTOS.md). Cada execução futura deve registrar: caso/variação, código/corpus/config/hash, identidade do fixture, texto bruto e consulta lexical, fatos normalizados com origem, unidades candidatas e selecionadas, scores, exclusões/condicionais por estratégia, texto projetado integral, duração, tamanho/tokens com método declarado, erros e abstenções.

Não usar controle sintético como unidade real aprovada, não liberar LS-F13 por uma expectativa de planilha e não alterar os dez bloqueios para verde sem resolver a dependência. D3/D5/D9/D10/D11 e limitações por caso permanecem conforme o instrumento e sua revisão. A contraprova nova pode testar a mecânica com fixture explícito, sem encerrar a pendência do acervo.

Após eventual implementação autorizada: testes focais do recuperador/aderência, contrato/adaptadores e Planos; depois regressão C2, guardas clínicas/contextuais e telemetria; por fim typecheck, lint, build e regressão integrada apropriada. Arquivos existentes incluem `conhecimento/recuperar.test.ts`, `aderencia.test.ts`, `ayla/experimental*.test.ts`, `ia/plano-aprendizado.test.ts`, `ia/plano-contexto-unico.test.ts` e `ayla/ponte-plano-caminho-novo.test.ts`. Não enfraquecer testes de outras frentes para acomodar o patch.

Aplicação com modelo e revisão humana é etapa posterior autorizável: pertinência/fidelidade/segurança/continuidade separados das notas Traduzir, Conectar, Encantar, Provocar e Valorizar. Não atribuir notas de conversa agora. D7 positivo de segurança não pode ser dado como aprovado pela ausência de BP doméstica.

## 9. Menor implementação recomendada — fatias revisáveis

Estas são fatias propostas para futura aprovação, não ordens executadas. Há dependências explícitas; cada uma deve ter diff próprio e reversão que preserve C2. Nenhuma requer nova skill, recuperador, Biblioteca ou chamada de modelo.

| Fatia | Arquivos/funções e escopo mínimo | Dependências | Prova antes/depois | Latência esperada e reversão |
|---|---|---|---|---|
| **1A — contrato e normalização** | Tipos de passagem em `recuperar.ts`; reutilização dos fatos/procedência de `fato.ts` e C2; adaptador puro na localização compartilhada acordada, sem novo armazenamento | G02 resolve identidade/natureza/precisão; KBC revisa requisitos compactos; dono físico dos tipos confirmado | Casos de recusa/ausência/hipótese/tempo/idade e duas crianças; não muda escritores nem consulta por si só | Processamento local proporcional aos fatos necessários; zero chamada de modelo nova por desenho. Medir custo real. Reverter somente tipos/adaptador sem restaurar arquivos inteiros. |
| **1B — elegibilidade e projeção coordenadas** | `recuperarBoasPraticas`, `idadeElegivel` e `blocoBoasPraticas` em `recuperar.ts`; retornar decisões e projetar conteúdo compatível, preservando revisão/status/hash | 1A e requisitos editoriais confiáveis antes do corte; mapeamento de publicação KBC/BP demonstrado para o conteúdo usado | V03 liberada + pares contrastivos; retirada e troca de revisão entre leituras; texto misto, incerteza, abstenção e positivos preservados | Manter até as duas fases de leitura existentes para BP, sem N+1. Metadados podem ampliar payload; medir. Reversão conjunta de decisão/projeção, nunca só uma delas; preservar controle de revisão da candidata. |
| **1C — adaptação das portas e Plano** | `buildContext`; chamada no Oficial em `experimental.ts`; chamada Legacy em `orchestrator.ts`; `montarContextoDeSecoes`/`respondAsOutputType` e geradores em `plano.ts` | 1A/1B; dados antes da busca comprovados por porta; C2 e G03 reconciliados | Matriz por canal, lastro intacto no prompt, recursos fracassados fora dos termos positivos, contexto único, fallback, sem nova chamada | Projetar dados já carregados; nenhum fetch adicional de histórico por desenho. Medir por porta, inclusive falhas. Reverter apenas passagem/consulta nova; não retirar C2 ou apagar tentativas. |
| **1D — precisão lexical delimitada** | `termosDoRelato`, `pontuarItem`, `ordenarPorAderencia`/regras conciliadas em `aderencia.ts`; tratar escola/escolha e contribuição negativa sem veto genérico | Baseline da candidata preservado; 1A/1B definem o que o ranking pode ordenar | C10b, controles positivos de flexão/paráfrase, score zero, relato ausente, distratores; mesmas condições A/B | Custo local; não usar modelo/embeddings novos. Reverter só a regra nova que regredir; não restaurar a aderência antiga inteira. Pode ser revista independentemente, mas não corrige 1B sozinha. |

**Ordem mínima:** reservar/conferir arquivos → 1A → 1B → 1C; revisar 1D com suas contraprovas, sem bloquear desenho das outras fatias. 1B e seu projetor são inseparáveis para segurança. 1C só fica pronta quando as quatro portas estiverem cobertas; não considerar integração concluída com o teste da função pura.

**Dependência de dados que pode impedir 1B:** não existe ainda ponte comprovada entre os requisitos do pacote KBC e BP. Primeiro provar o formato compacto num fixture local e registrar o menor ajuste de publicação necessário. Se exigir migração/contrato de dados, apresentar proposta específica de compatibilidade/rollback antes de implementar essa parte. Não acrescentar campos ao banco nesta missão nem usar o acervo inteiro como experimento.

**Texto editorial separado:** corrigir rótulos “já validadas”/“CRENÇA A DESFAZER” e a perda de ramo da projeção B continua necessário, mas não é autorização para reformular a candidata G03 agora. O projetor de 1B precisa obedecer às decisões; uma reescrita geral da oratória/conteúdo permanece em trilha própria, com revisão e testes de Aplicação.

### Métricas e critérios de interrupção

Medir seleção, elegibilidade, projeção, consultas e payload, unidades/contribuições retidas, tokens do bloco e falhas, no mesmo ambiente/fixture/limite. Identificar o tokenizador ou estimador; não misturar contagem real e aproximação. Os tempos em memória da bancada não estimam TTFT/primeira resposta útil nem resposta completa dos canais reais. O orçamento de produção continua dependente do G00; **não é possível prometer impacto nulo**.

Interromper a integração se houver perda de positivo pertinente, estratégia recusada projetada, idade incerta convertida em aprovação, mistura de irmãos, origem inventada, exposição não aprovada, retirada ignorada, segurança suprimida, nova chamada de modelo ou regressão de custo/latência sem avaliação. Logs devem guardar decisões técnicas/IDs e referências mínimas; não exportar Perfil ou conversas identificáveis.

Rollback deve usar patches/commits pequenos e revisados, sem reset/restore integral de worktree compartilhado. Nenhuma reversão proposta apaga fatos familiares, retira unidades ou aplica migração destrutiva. Não mudar flags para esconder uma regressão. Se o rollback deixaria novamente uma estratégia sabidamente incompatível disponível, conter a fatia em ambiente isolado e submeter decisão; não publicar um retorno inseguro por conveniência.

## 10. Entrega, pendências e gates

Confirmado nesta rodada: igualdade dos sete arquivos da auditoria com a base Git; cinco diferenças da candidata; hashes dos anexos, KBC, corpus/migração; contratos e pontos de passagem de contexto. Confirmado apenas em código/documentos: os percursos e conflitos descritos. **Não comprovados nesta rodada:** runtime/configuração efetiva, distribuição de tráfego, ingestão KBC→BP, correspondência LS-F12→UUID, Aplicação da candidata e latência real por canal.

Nenhuma correção funcional foi feita. Nenhum teste de Seleção/Projeção/Aplicação foi reexecutado para esta proposta. A verificação desta entrega é documental/integridade, não regressão do aplicativo. PEND-100 recebe registro do desenho sem baixa; nenhuma nova pendência ou gate encerrado.

| Gate | Situação preservada | Pendência / próxima prova |
|---|---|---|
| G00 — Ambiente | **BLOQUEADO** | Runtime, banco/configurações por canal, roteamento e latência real; Git não substitui evidência operacional |
| G01 — Pós e livros | **PARCIAL** | Curadoria, idade/público por contribuição, multisource e decisão KBC-P03; nenhuma fonte nova aprovada |
| G02 — Memória | Validação local, fechamento pendente | C2/portas e leitura posterior integradas; preservar procedência e identidade |
| G03 — Conversa | Candidata não aprovada | Comparação integrada/semântica após correções; profundidade sem excesso de obrigações |
| G04 — Referências | Falhas v03 mantidas; **desenho do Passo 1 entregue** | Aprovação para implementar; elegibilidade/projeção/adaptadores ainda não corrigidos |
| G05 — Combinados | Preparação | Contratos compartilhados e continuidade, sem duplicação |
| G06 — Feedback | Preparação | Registro e avaliação reais, sem inferir satisfação |
| G07 — Qualidade | Regressão integrada pendente | Testes, typecheck, lint e build do futuro pacote alterado |
| G08 — Sua avaliação | Candidata integrada pendente | Simulações completas e revisão humana; prévia não autoriza deploy |
| G09 — Publicação | Entrada Web anterior publicada; nova inteligência não liberada | Gates aplicáveis e autorização específica; esta etapa não publica |
| G10 — Produção | Validação integral pendente | Prova operacional por canal e acompanhamento após eventual publicação |

**0/11 gates integralmente encerrados.** O desenho está concluído com ressalvas e para aqui, aguardando avaliação da usuária. A recomendação inicial de implementação é a fatia 1A em isolamento, com revisão do requisito editorial que permitirá 1B; não a cópia dos cinco arquivos da auditoria nem um merge integral da candidata.
