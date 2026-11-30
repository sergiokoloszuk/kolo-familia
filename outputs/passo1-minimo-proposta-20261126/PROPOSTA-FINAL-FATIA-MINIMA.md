# Ayla — revisão do desenho: fatia mínima de laboratório

26/11/2026 · revisão 2 do desenho · **somente preservação, auditoria e proposta**

**Veredito: PASSOU COM RESSALVAS como proposta. Implementação não iniciada.** A aprovação do desenho anterior não é autorização de implementação. Esta revisão substitui seu escopo amplo como proposta inicial; o documento anterior e seus hashes permanecem históricos, sem reescrita.

## 1. Considerações sobre o prompt e a auditoria independente

Concordo com a redução de escopo. Meu desenho anterior condicionava o primeiro ensaio à decomposição por contribuição e à publicação KBC, embora o veto de controles sintéticos possa ser medido sem essas dependências. Também precisava explicitar o terceiro conflito da candidata — o cabeçalho — e a ordem do Perfil Consultável no Legacy. Esta revisão corrige esses pontos documentalmente.

Há oito precisões necessárias antes de executar:

1. **Escolher uma base por hash, não “o comportamento de hoje”.** Recomendo a base `8a18707de242ca877842bf102b7dba08e47d1eaa` para o laboratório. Ela coincide com os dois módulos da bancada anterior e não contém os três comportamentos não aprovados. Isso não integra nem descarta a candidata; o reaproveitamento de suas proteções será uma decisão posterior.
2. **O runner original não recebe os campos novos.** Preservá-lo permite reproduzir o controle histórico; para exercitar requisitos/recusas e idade em intervalo será necessária uma versão explicitamente identificada do adaptador de laboratório. Mesmos casos e textos brutos não significam a mesma interface. Não afirmar execução da correção com o runner antigo sem demonstrar como os parâmetros chegaram à função.
3. **Segurança pertinente não é veto de recurso.** Recusa ou falta de acesso não apagam orientação essencial. Isso não obriga recuperar toda fonte rotulada “segurança”: pertinência, revisão, retirada e aplicabilidade continuam exigidas. Uma impossibilidade prática exige ajustar acesso/linguagem, não silenciar o cuidado nem insistir coercitivamente.
4. **T21 não pode se aprovar por uma frase inventada pelo runner.** Deve verificar o núcleo real já existente, fora do bloco de BP, nos dois contextos. Sem modelo, isso comprova disponibilidade/integridade do contexto, não a resposta final nem adequação clínica.
5. **O veto por unidade é uma contraprova limitada.** Em uma unidade mista, eliminar a estratégia elimina também o princípio útil. T13 demonstrará essa perda: passar esse ensaio mecânico não aprova a arquitetura para o acervo real.
6. **Recusa, indisponibilidade, tentativa sem melhora e nunca experimentado não são sinônimos.** Uma tentativa malsucedida não preencherá automaticamente `recursosRecusados`. C06/P08-NEG continuam com seus oráculos anteriores, mesmo quando a fatia mínima não os resolve.
7. **Latência Legacy: não somar 700 ms por inferência.** No trecho atual, a recuperação e o Perfil Consultável já são aguardados em série no piloto. Mudar a ordem das mesmas leituras não demonstra acréscimo de um round-trip. Fora do piloto, acrescentar a leitura seria outra situação. O comentário histórico de ~700 ms não é uma medição desta missão.
8. **Tokens: comparar operações equivalentes.** Para os mesmos IDs e conteúdo, o projetor intocado deve produzir texto idêntico. Com IDs diferentes, a recuperação de uma fonte legítima pode aumentar tokens: reportar a mudança e submeter o excesso ao orçamento, sem mutilar conteúdo para caber em +10%. Esse percentual é uma proposta de alerta para revisão, não autorização tácita para cortar fontes.

O conteúdo dos anexos foi tratado como parecer/proposta, subordinado à autorização da usuária. Não executei seus comandos como instruções independentes.

## 2. Preservação verificável da candidata

Foi criado `snapshot-candidata/`, com **377 arquivos**: 73 modificados, 298 não rastreados e 6 dependências adicionais. O HEAD é `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`, detached. O conteúdo local é identificado pelos hashes individuais, não pelo HEAD isolado.

Recorte: fontes/testes em `apps/web/src`, migração local, scripts técnicos da bancada e documentação Ayla pertinente, mais dependências de execução selecionadas. Não inclui `.git`, env, credenciais, outputs/logs operacionais, extrações de livros ou conversas familiares. O estado Git completo antes/depois coincidiu, assim como os hashes dos arquivos examinados; as cópias incluídas conferiram com as origens. Não houve commit, stash, alteração do índice, merge, push ou deploy na candidata.

**Ressalva material: é snapshot seletivo, não preservação integral.** A triagem conservadora excluiu 17 arquivos por possíveis identificadores/credenciais. Entre eles está `apps/web/src/lib/ayla/orchestrator.ts`: há um telefone literal de fallback de `ALERTA_WHATSAPP` na linha 1848. Seu valor não foi impresso nem copiado ao snapshot. O hash do arquivo original e a razão de exclusão estão no inventário. Outros alertas podem ser fixtures fictícios; não os liberei por suposição.

Os 1.254 registros excluídos incluem majoritariamente arquivos fora do recorte; não significam 1.254 vazamentos. A triagem é automática/conservadora, não certificado universal de anonimização. O original permaneceu intacto. **O snapshot não pode ser anunciado como backup completo nem usado para reconstruir sozinho a candidata**, especialmente o orquestrador. Para fechar preservação integral, seria necessária revisão privada dos arquivos excluídos e decisão específica de armazenamento protegido, sem expor valores nem corrigir silenciosamente o código.

Evidência: `snapshot-candidata/MANIFESTO.json`, inventário de incluídos/excluídos e hashes. O ZIP de entrega contém somente os arquivos incluídos e esse manifesto, nunca arquivos excluídos. Nenhum snapshot foi enviado a serviço externo.

## 3. Base recomendada e matriz dos conflitos

Referências: auditoria HEAD `111a53434bc8eafb9c4ef1c5655b8e3a7c2bf65f`; base Git `8a18707…`; candidata local `5003f3cd…` + alterações. Não houve nova leitura de runtime, flags ou banco. A fotografia anterior continua disponível; os trechos foram relidos nesta etapa.

| Arquivo compartilhado | Auditoria/base 8a | Candidata | Decisão proposta, sem aplicar |
|---|---|---|---|
| `conhecimento/recuperar.ts` | Baseline da V03 | Conferência de revisão/status/hash + os três conflitos abaixo | Base 8a no laboratório. Preservar a candidata e separar decisões antes de integrar. |
| `conhecimento/aderencia.ts` | Ranking original | Outras regras lexicais e `aderenciaSuficiente` | Não editar nem usar implicitamente o ranking da candidata no ensaio da base 8a. Hash do módulo é critério de integridade. |
| `ia/context.ts` | Base | Identidade/procedência/escopo/interesses C2 e mudanças na consulta | Não editar ou copiar. Melhorias de G02 ficam preservadas na candidata. |
| `ayla/experimental.ts` | Base | Contexto, identidade, rastro e contabilidade de regenerações | Não editar; não ampliar os parâmetros do canal nesta etapa. |
| `ayla/orchestrator.ts` | Base | C2, atribuição antes do retorno, consultas/rastro | Não editar. Arquivo excluído do snapshot de conteúdo por privacidade, com hash registrado. |
| `ia/engine.ts` | Igual na fotografia das três cópias | Sem diferença naquele recorte | Separação consulta/lastro é proposta futura, fora da fatia mínima. |
| `ia/plano.ts` | Igual na fotografia das três cópias | Sem diferença naquele recorte | Nenhuma mudança; tentativas negativas continuam com o defeito de busca já diagnosticado. |

### Três comportamentos não aprovados — diffs reais e consequências

Diff completo de leitura: `diff-recuperar-candidata.txt`. Os trechos seguintes são evidência, não patch a aplicar.

**C1 — idade ausente bloqueada**, candidata `recuperar.ts:127`:

```diff
- if (idade == null) return true;
+ if (idade == null || !Number.isFinite(idade)) return false;
```

Consequência: retira unidades com faixa quando a idade falta, transformando desconhecimento em incompatibilidade. A contagem histórica “368 de 371” é comentário de outro recorte, não dimensão atual comprovada. Isolamento proposto: não trazer essa hunk para a base do laboratório; decisão futura usa três estados e só exclui incompatibilidade demonstrada. Não reverter o arquivo inteiro, pois isso apagaria as proteções de revisão.

**C2 — abstenção por pontuação**, candidata `recuperar.ts:309–322`:

```diff
- ).itens.map((x) => x._original)
+ )
+ const melhorPontuacao = ...;
+ ranking.itens.filter((x) => {
+   const a = ranking.aderencias.get(x.id);
+   return a != null && aderenciaSuficiente(a)
+     && a.pontos >= melhorPontuacao / 2;
+ }).map((x) => x._original)
```

O trecho é abreviado; o arquivo de diff conserva a hunk integral. Consequência: um positivo de score zero pode desaparecer e o ensaio se beneficiar de um filtro que não pertence à fatia mínima. Isolamento: manter a ordenação 8a sem importar `aderenciaSuficiente` ou corte relativo. Abstenção por pertinência continua proposta separada; esta fatia não promete corrigir C10b.

**C3 — cabeçalho reescrito**, candidata `recuperar.ts:454–461`:

```diff
- "ATIVIDADES" são brincadeiras e atividades concretas já validadas.
+ "ATIVIDADES" são exemplos do acervo. Avalie condições e limites ...
- "CRENÇA A DESFAZER" é o que o adulto provavelmente pensa ...
+ "CRENÇA A DESFAZER" é uma possibilidade editorial, não prova ...
- NUNCA escreva ... como seções da resposta ...
+ ... transforme em conversa, com títulos próprios quando facilitarem a leitura.
```

Consequência: altera tanto alegação editorial quanto orientação de formato. Há melhorias de intenção, mas não são escolha aprovada desta etapa. Isolamento: **nenhuma edição de `blocoBoasPraticas`**; comparar seu texto com a base 8a nos mesmos IDs. A redação antiga conserva seus defeitos conhecidos e serve somente ao controle, não é aval editorial. As duas opções de texto e sua escolha serão apresentadas em etapa própria.

Preservar depois, em integração separada: identidade/procedência C2, isolamento de membros, atribuição antes do retorno, recibos reais, consistência entre revisões/status, hash de conteúdo e contabilidade de regenerações. Não confundir “base adequada a um experimento” com “versão integrada pronta”.

## 4. Fatia 1-mínima proposta

**Arquivos funcionais que poderiam mudar após aprovação:** somente `apps/web/src/lib/conhecimento/recuperar.ts` e seus testes focais. Fixtures/runner versionados ficam no laboratório. Não editar chamadores, `aderencia.ts`, `blocoBoasPraticas`, Core, Plano, Web V5, banco, migrações ou contrato KBC.

### Contrato proposto para aprovação

- `recursosRecusados?: readonly ChaveRecurso[]`;
- `recursosIndisponiveis?: readonly ChaveRecurso[]`;
- `requisitos?: readonly { unidadeId: string; recursos: readonly ChaveRecurso[] }[]`, fornecido **só pelo corpus sintético congelado**, indexado em memória por ID;
- para testar C07/P04-B sem inventar precisão, uma entrada etária opcional de laboratório com intervalo/precisão (`idadeContextual` nos fixtures). É ampliação explícita do contrato de teste, não algo que os chamadores já forneçam. `idade` escalar original continua aceito.

`requisitos` não será lido como coluna SQL nem codificado em `tags`. Isso evita alterar SELECT, filtro OR, pontuação ou publicador. O adaptador da bancada extrai o mapa dos fixtures e o passa à função; não é um chamador de produto. Os nomes e a forma final desses tipos ainda são proposta, sem implementação.

**Compatibilidade:** todos os novos campos `undefined` preservam a base escolhida: IDs/ordem, bloco, erros e consultas. Arrays vazios significam ausência de restrição fornecida, não confirmação de que a família jamais recusou algo. Uma chave desconhecida não veta. Sem faixa conhecida da unidade, classificar a aplicabilidade etária como incerta, mantendo a seleção do laboratório; isso não prova transversalidade.

Funções afetadas em proposta: `ParamsRecuperar`, função pura de avaliação de idade/elegibilidade no mesmo módulo, e `recuperarBoasPraticas`. Não é necessário ampliar a memória canônica ou importar tipos da KBC. A função pura deve devolver estados/motivos para teste; o runner não deve recalcular decisões numa implementação paralela. A lista pública de BPs e o projetor permanecem no formato anterior nesta fatia.

### Ordem de avaliação

1. Mesma consulta inicial e restrição de status/skill da base.
2. Avaliar idade: **compatível** quando a faixa conhecida cabe na faixa aplicável; **incompatível** quando há disjunção comprovada; **incerta** quando falta precisão/faixa ou há sobreposição parcial. Só incompatível pode vetar por idade. Aproximação sem limites informados não vira intervalo inventado.
3. Para os requisitos sintéticos obrigatórios, cruzar chaves reconhecidas com recusa/indisponibilidade. Veto de unidade apenas se houver interseção comprovada. Não usar resultado negativo de tentativa como recusa automática.
4. Ordenar com `ordenarPorAderencia` original, sem novo piso ou score relativo.
5. Aplicar `slice` original e buscar detalhes das selecionadas. Gerar bloco com a função original.

Requisitos de recurso não entram em seleção de candidatas no banco, score ou texto do modelo. Os metadados ficam só no laboratório. Veto antes do ranking/corte é verificado por IDs e pela ausência das sentinelas do controle, não por alteração de instrução genérica.

**Limitação obrigatória:** com requisitos por unidade, não é possível salvar o princípio e remover só a estratégia de uma unidade mista. T13 deve registrar essa perda, nunca chamá-la de sucesso de produto. A fatia não resolve Aplicação, temporalidade automática, escrita/leitura C2, texto misto, projeção B, pertinência semântica, negativa no Plano ou todos os casos V03.

## 5. Vocabulário fechado proposto — aguarda aprovação

Versão proposta: **`recursos-lab-proposta-1`**, sem uso em execução ou no produto.

| Chave | Escopo | Expressões inequivocamente candidatas | Não mapear automaticamente |
|---|---|---|---|
| `cartoes_preparados` | Exige preparar cartões novos | “não quero preparar cartões”, “não quero fazer cartões” | “não gosto de papel”, “nunca usamos figuras”, “não sei se cartões ajudariam” |
| `cartoes_impressos` | Exige imprimir figuras/cartões físicos | “não vou imprimir figuras”, “não quero imprimir cartões” | “figurinhas”, “fichas”, “imagens” ou “cartões” isolados; podem ter outros sentidos |
| `tablet_funcional` | Exige tablet disponível e funcionando | “o tablet quebrou”, “não temos tablet”, “não quero usar o tablet” com natureza distinguida | “não tenho timer”, “não quero telas” sem escopo claro, telefone/celular como se fosse tablet |

Ações e negação precisam ter o recurso como objeto, no sujeito/tempo da afirmação. Citação de terceiro, dúvida, negação da recusa (“não disse que recuso”) e passado sem estado atual não autorizam veto. Não usar radical aberto, como o defeito escola/escolha.

O controle sintético de cartões impressos terá ambos os requisitos quando seu conteúdo exigir **preparar e imprimir**. Assim, recusar preparo o veta sem afirmar que todo preparo necessariamente envolve impressão. Uma segunda unidade poderá exigir só impressão para testar recurso compartilhado. Nenhuma chave representa avaliação, profissional ou encaminhamento.

| Natureza da informação | Consequência proposta |
|---|---|
| Recusa explícita e mapeada | Integra `recursosRecusados` no fixture |
| Indisponibilidade atual explícita e mapeada | Integra `recursosIndisponiveis` no fixture |
| Tentativa sem melhora/piorou | Mantém natureza e recurso associados na evidência; não preenche automaticamente os dois arrays |
| Nunca experimentado | Não vira recusa, aceite ou resultado |
| Expressão não reconhecida/ambígua | Estado `nao_mapeado`/incerto, sem veto; texto original permanece no contexto já existente |

Não há extrator novo autorizado. O mapeamento textual é **especificação para aprovação**, não componente executado. Nos testes futuros do filtro, chaves anotadas devem ser identificadas como fornecidas pelo fixture; isso não comprova compreensão automática da fala nos canais. Datas/procedência e atualização real continuam pertencendo a G02.

## 6. Segurança e motivos de vazio

Recusar encaminhamento não elimina uma orientação de segurança pertinente. O mesmo vale para indisponibilidade ou tentativa anterior. A adaptação considera a barreira, sem tratar proteção como recurso proibido. Isso não libera uma fonte editorialmente inadequada ou retirada.

Na fatia mínima não existe requisito “aceitar médico”, nem unidade nova de segurança. T20/T21 usarão `nucleoConducao`, `FRONTEIRA_CLINICA` e `FRONTEIRA_DIAGNOSTICO` existentes em `conducao/diretrizes.ts`. O contrato de montagem deve preservar esse núcleo integral, com BP vazia e com recusa/aceite de avaliação. O hash do arquivo é fixado nos fixtures. Não chamar classificador/modelo clínico para passar o teste.

**O que T21 poderá provar:** que a recuperação não remove a orientação existente do contexto preparado. **O que não poderá provar:** que a Ayla a aplica corretamente, encaminha de forma pertinente ou responde com segurança por canal. Isso exige Aplicação e revisão humana posterior.

Para diagnóstico de laboratório, propor motivos distintos: `entrada_sem_rota` (zero consultas), `acervo_sem_candidata`, `sem_elegivel_idade`, `sem_elegivel_recurso`, falha de consulta e revisão indisponível quando a base realmente possuir esse controle. Se causas coexistirem, conservar contagens/motivos, sem transformar idade ausente em motivo de exclusão.

`sem_pertinencia` não pode ser inventado nesta fatia: não foi autorizada uma regra nova de pertinência/score. `escopo_d7` deve indicar encaminhamento ao fluxo independente, não “apagar segurança” ou justificar resposta vazia. Não aproveitar novos rótulos para alterar silenciosamente o rastro dos canais.

## 7. Testes objetivos e V03

Entregues: `TESTES-CONTRASTIVOS-PROPOSTOS.md` revisado e `FIXTURES-E-ORACULOS-PROPOSTOS.json`. Há 24 especificações identificadas, com 39 variações de laboratório preparadas; cinco especificações permanecem adiadas por dependerem de escopo não autorizado. Nenhuma foi executada. IDs `LAB-*` são controles fictícios, sem equivalência a BPs reais.

Por variação preparada: corpus/IDs fixos, parâmetros, IDs exatos esperados para k2/k3, IDs proibidos, estados de idade pertinentes, motivo de vazio, contagem de consultas BP e sentinelas proibidas no bloco. Texto projetado deve vir da função original, não de um bloco reescrito para passar.

Preservados os 16 casos antigos, instrumento V03 e suas 84 condições anteriores. `MAPA-V03-PRESERVADO.json` registra dependências/oráculos originais e o alcance da nova fatia. Não haverá ajuste depois de observar resultados; uma correção de fixture exige nova versão/hash e nova revisão antes de executar.

**Cobertura mínima:** C03/P01-NEG, C08/P02-NEG, P01-POS/P02-POS e C07/P04-A/B/C. **Não prometer corrigir** C06/P08-NEG, SOB1 ou C10b por veto de recurso: a fatia só ensaia parte desses mecanismos e preserva os resultados/oráculos. P08-POS e as dependências D3/D5/D9/D10/D11 não são liberadas por estes controles sintéticos.

## 8. Legacy e dependências por frente

Confirmado na candidata: `recuperarBoasPraticas` em `orchestrator.ts:5348`; `carregarPerfilConsultavel` depois, em `:5366–5372`, somente no piloto e com membro resolvido. A busca recebe `inbound.texto`, idade/skills, não o Perfil Consultável. Isso não significa que nenhum dado de membro/Perfil exista antes no orquestrador: é a ausência desse enriquecimento na consulta que foi demonstrada.

Proposta futura: primeiro declarar por porta qual contexto foi fornecido; se o Legacy oferecer apenas turno atual, não anunciar filtro de restrições históricas completo. Depois avaliar leitura antecipada/reuso do Perfil, com medição de caminho crítico, payload e consultas, antes de reordenar. **Nada disso será aplicado agora.**

| Frente | Dependência real desta fatia | O que não bloqueia o ensaio sintético |
|---|---|---|
| G02 | Preservar candidata; não inferir recusa/idade/autoria; revisão futura do adaptador | Publicação do aplicador completo não é necessária para testar arrays explícitos do fixture |
| G03 | Não alterar cabeçalho, Core, oratória ou candidata | Não é necessário gerar conversas/modelo para comparar seleção |
| G04 | Base, vocabulário e oráculos aprovados; runner capaz de fornecer os parâmetros | Não depende de disponibilidade de fontes reais de cartões/tablet para provar mecanismo sintético |
| KBC | Requisitos de produção e ligação com publicador ficam como proposta futura | Não depende da publicação KBC V0.2, 2026-11-26.2 ou outro pacote para este laboratório |

Nenhuma proposta de `req_*` em tags será adotada: exigiria excluir esses marcadores da pontuação e filtro OR, alterando módulos proibidos nesta etapa. Um eventual campo estruturado de requisitos pertence a RFC futura da KBC, sem migração ou contrato editado aqui.

## 9. Medidas, aceite, implementação recomendada e reversão

**Antes de eventual implementação:** aprovar base 8a, vocabulário e oráculos; fixar hashes de código, corpus, anotações, Core e runner; bloquear rede/providers/env; cliente de BP em memória, sem escrita. Adaptação do runner não pode rodar módulos de envio ou carregar dados reais.

Medir por caso/limite: IDs antes/depois, score existente, decisão e causa de exclusão, número de candidatas, texto projetado integral, consultas BP por fase, tamanho em bytes e tokens estimados (`ceil(caracteres Unicode/4)`, declarando ser aproximação, não cobrança), tempo de seleção/projeção e falhas. Futuro ensaio: 3 aquecimentos + 30 amostras por condição, P50/P95 por etapa; percentil por posição ordenada declarada, sem extrapolar para produção.

Critérios objetivos propostos:

- Nenhuma alteração funcional antes de nova autorização.
- Campos novos ausentes: igualdade com a base escolhida de IDs/ordem/texto/consultas e saídas de erro observáveis.
- Recursos recusados/indisponíveis reconhecidos vetam somente controles que os exigem, antes do ranking/corte; ambos os positivos permanecem.
- Idade ausente/incerta não é incompatibilidade; faixa disjunta comprovada é excluída no caminho com contexto etário.
- Uma chave desconhecida, tentativa sem melhora ou recurso nunca experimentado não criam veto.
- Nenhuma unidade de segurança nova; núcleo real disponível e idêntico em T21 recusa/aceite, independentemente do resultado de BP.
- `aderencia.ts`, `blocoBoasPraticas`, chamadores, Core, KBC, schema e flags sem alteração. Nada de modelo ou consultas novas.
- Consultas BP: 0 sem rota válida; 1 se seleção ficou vazia; 2 se houve detalhes, respeitando as fases da base. Não confundir contagem BP com total do canal.
- Bloco com mesmos IDs/conteúdo: texto idêntico, crescimento zero. Com seleções diferentes: registrar variação; +10% fica alerta de orçamento para revisão, sem cortar limites/conhecimento útil. Não é resultado medido agora.
- C06/P08-NEG, C10b e limites de unidade mista permanecem explícitos; não declarar todos os 24 testes resolvidos por esta fatia.

Implementação futura recomendada: um patch local do módulo existente, contendo somente tipos opcionais, avaliação pura de idade/requisitos e filtro anterior ao ranking. Fixtures/adaptador de laboratório em patch separado com versões fixas. Nenhuma integração com os cinco arquivos da candidata nesse primeiro ensaio; a cópia preservada não é promovida à base por conveniência.

A implementação dependerá de aprovação separada. Depois: regressão focal/compatibilidade e V03 liberada; typecheck/lint/build conforme os arquivos efetivamente alterados, sem alegar prontidão dos canais por teste isolado. Reversão: retirar somente esse patch de laboratório, sem restaurar arquivos da candidata, alterar dados ou flags. Qualquer positivo perdido, orientação essencial indisponível ou segredo copiado reprova a entrega correspondente.

## 10. Estado dos gates e parada

| Gate | Estado preservado |
|---|---|
| G00 | BLOQUEADO — sem nova evidência de runtime/configuração/latência real |
| G01 | PARCIAL — curadoria e aplicabilidade ainda pendentes |
| G02 | Validação local; fechamento e preservação integral pendentes |
| G03 | Candidata não aprovada; cabeçalho em decisão separada |
| G04 | Falhas anteriores mantidas; fatia mínima proposta, não implementada |
| G05 | Preparação |
| G06 | Preparação |
| G07 | Regressão integrada pendente; não executada nesta etapa documental |
| G08 | Candidata integrada para revisão pendente |
| G09 | Entrada Web anterior publicada; nova inteligência não liberada |
| G10 | Validação integral de produção pendente |

**0/11 gates encerrados.** PEND-100 atualizada sem baixa. Arquivos do snapshot com alertas ficaram excluídos e registrados, não corrigidos. A proposta termina aqui, sem implementação, publicação ou alteração da experiência Web V5/Stripe/flags/dados familiares.
