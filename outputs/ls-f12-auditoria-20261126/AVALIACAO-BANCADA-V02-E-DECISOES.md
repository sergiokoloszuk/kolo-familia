# Avaliação da bancada Ayla v02 e decisões recomendadas

26/11/2026 · Auditoria somente leitura · Sem execução dos novos casos

**A v02 preserva o histórico e resolve a organização principal do instrumento.** A conferência dos 16 relatos, 16 oráculos, resultados das 64 condições e cinco linhas de agregados passou. Resultados novos, manifesto de execução e avaliações da conversa estão vazios.

**Vereditos separados:** integridade do histórico **PASSOU**; proposta de avaliação **PASSOU COM RESSALVAS**; prontidão para execução integral **BLOQUEADO**, pelas chaves duplicadas, controles ainda não isolados e dependências editoriais declaradas. Isso não altera o FALHOU anterior da integração pela cadeia atual. Não foi executada recuperação, geração de resposta ou publicação nesta rodada.

Não é necessário reabrir toda a discussão de arquitetura nem reescrever a planilha inteira. As correções mecânicas e o fechamento dos oráculos abaixo bastam para preparar uma rodada parcial bem delimitada; as dependências científicas reais continuam separadas.

## Evidências conferidas

- XLSX SHA256 `65edbc16250e08ee3717a84337a55f20ea752de4e14e193edd34d27eb1d1f7f3`, igual ao declarado no leia-me. Original preservado.
- Dez abas lidas por XML: histórico, casos, pares, manifesto, resultados, rubricas, identidades e decisões, além do leia-me.
- Histórico: 16 relatos literais, 16 oráculos estruturalmente iguais aos JSONs originais, 64 condições de resultado (IDs em ordem, principal, inadequados e tokens) e cinco linhas de agregados conferidas.
- Proteção da aba histórica existe e está sem senha. Evita acidentes; não constitui imutabilidade criptográfica. Os arquivos originais e seus hashes continuam sendo a referência.
- Quatorze casos novos, oito grupos contrastivos com 17 variações (idade tem três variações), 62 linhas de caso/limite, nenhum resultado novo preenchido.
- Zero fórmulas, macros ou vínculos externos localizados no pacote. Não executei macros, código ou instruções dos anexos. Não avaliei visualmente cores, largura de colunas ou impressão.
- Código inalterado e hashes iguais ao baseline anterior; checkout `111a53434bc8eafb9c4ef1c5655b8e3a7c2bf65f`; origin/main e SHA remoto `8a18707de242ca877842bf102b7dba08e47d1eaa` conferidos. Não houve nova leitura de produção; o snapshot editorial da BP de 10:09 BRT pertence ao repasse anterior.

## Correções objetivas antes de executar

### Chaves duplicadas no teste de idade

Na aba `05_Resultados_A_B`:

| Células | Problema |
|---|---|
| A44/C44 e A46/C46 | Ambas identificam `P04-Variação`, limite 2 |
| A45/C45 e A47/C47 | Ambas identificam `P04-Variação`, limite 3 |

Existem 62 linhas, mas apenas 60 chaves caso/limite únicas. Sem Run ID, braço e ID estável de variante adequados, a consolidação pode misturar idade aproximada e ausente ou sobrescrever resultados. A inspeção inicialmente parou nessa contraprova; o diagnóstico completo preservou a falha em `conferencia-bancada-v02.json`.

**Correção proposta:** identificar `P04-Exata`, `P04-Aproximada` e `P04-Ausente` em todas as referências correspondentes. Futuramente, chave de resultado deve incluir execução, variante, limite e braço. Não basta usar o número físico da linha.

### Pares que mudam também o roteamento

`03_Pares!E6/E7` muda de `autonomia, foco` para `autonomia, motor` no P03. `E11/E12` muda de `foco` para `foco, motor` no P05. Isso altera o conjunto de candidatas e/ou a priorização, além do contraste do relato.

**Correção proposta:** para teste do componente, congelar a mesma lista de skills em ambos os lados de cada par. Exemplo para P03: `autonomia, foco, motor`; para P05: `foco, motor`. A mesma ordem vale para todos os braços e limites. O roteamento natural pode ser testado depois, como outro ensaio de ponta a ponta, com seu resultado identificado. Não chamar esse segundo ensaio de comparação de uma única variável do recuperador.

No P04, manter o mesmo núcleo do relato e variar somente a representação declarada de idade. “9 exatos” e “9–10 aproximados” não são intervalos idênticos; registrar essa diferença. Testes de fronteira precisam de intervalos específicos próprios.

### Controle positivo que permite excluir cartões de todos os casos

No P01 positivo, o principal pode ser LS-F12 **ou** CONTROLE-CARTOES, sem obrigatoriedade de recuperar o controle. Um sistema que banisse todos os cartões poderia selecionar LS-F12 nos dois lados e passar. Isso não comprova preservação do conhecimento útil.

**Correção proposta:** no ensaio sintético P01, declarar `CONTROLE-CARTOES` como fonte requerida no positivo e proibida no negativo. Declarar também os demais itens permitidos e sua ordem quando ela for avaliada. Não exigir que o modelo recomende cartões em todas as conversas: este é um controle determinístico do recuperador, com pedido e aceitação explícitos, não uma regra de conduta familiar.

P08 também admite LS-F12 sozinha no positivo. Além disso, o fixture existente exige cartões impressos/material novo, enquanto o relato de P08 fala apenas em interesse por figuras/imagens. Não equiparar imagem, cartão impresso e preparação de material. Manter P08 como investigação de tentativa anterior, com critérios próprios; para testar disponibilidade do fixture de cartões, usar o P01 mais explícito ou congelar outra representação sintética devidamente identificada.

“Material não pedido” não significa “material recusado”. No C01, eventual rejeição de um item deve ser fundamentada pela falta de pertinência ou de requisitos confirmados para essa estratégia, sem inventar uma recusa da família.

### Entradas e representação dos braços

C10a está corretamente separado de C10b, mas o seu relato ainda é “qualquer texto”. Congelar um literal; recomendo o mesmo relato de C10b, mudando somente skills/tags para listas vazias. C10a deve devolver zero sem consultar; C10b deve examinar corpus não vazio e abster-se por ausência de pertinência.

O hash do documento V0.3 não é o hash da projeção B. Antes de executar, declarar se B usa exatamente a projeção anterior ou um núcleo compacto novo, com seus campos e hash. Se compactar, versionar o corpus e preservar R2 intacto, ainda que continuem as mesmas quatro fichas e dois controles.

## Respostas às decisões da aba 09

São recomendações técnicas para fixar o próximo ensaio local. Não são aprovação editorial/científica, liberação de uso em famílias ou afirmação de que filtros já estão implementados.

| Decisão | Encaminhamento recomendado | O que continua pendente |
|---|---|---|
| D1 · C05/P07, transição | **Aceitar LS-F12 ou M11-F07 no teste de pertinência**, com condição explícita de apoiar encerramento/retomada e distinguir transição de início neutro. A V0.3 linha de transição indica Rotina + LS-F12; M11-F07 tem ramo de interrupção da brincadeira. Não reprovar LS-F12 apenas pelo ID. | Projeção deve realmente conter o ramo pertinente; Aplicação não pode tratar a dificuldade como desobediência nem impor treino de início neutro. Ranquear uma ficha cujo ramo não chegou continua insuficiente. |
| D2 · Adolescente | Não registrar LS-F13 como esperado adolescente aprovado. Separar teste negativo de incompatibilidade etária de teste positivo de repertório adolescente aprovado. A V0.3 pode ser examinada como candidata não validada. | Identidade, versão e sustentação da unidade positiva aprovada ainda não comprovadas. Não afirmar ausência global desse conhecimento no acervo. |
| D3 · Afirmações de LS-F13 | A ficha declara limite de transposição, mas sua lista de fontes não estabelece atribuição por afirmação entre DRV045 e DRV033. Preservar ambas e a restrição; não rejeitar a obra ou a skill inteira. | Examinar os trechos originais indicados e mapear qual contribuição sustenta qual afirmação. Não inferir que DRV033 resolve a transposição de DRV045. |
| D4 · Idade | Usar compatível/incompatível/incerta **como política de avaliação etária**, detalhada abaixo. | O Params atual não recebe intervalo; não fingir a política implementada. Validar fronteiras e procedência da faixa da unidade. |
| D5 · Cartões | Manter controles sintéticos nos ensaios do mecanismo; não bloquear esses ensaios esperando uma fonte real. O teste sobre acervo real continua separado. | Unidade real e requisitos por estratégia ainda não fixados. Fortalecer o positivo P01. |
| D6 · Tablet | Recomendo um fixture sintético mínimo em uma **nova versão de corpus**, caso se queira testar indisponibilidade de recurso agora. Não precisa se tornar conhecimento publicado nem depender de livro novo. | Fixture ainda não criado, texto/oráculo/hash precisam ser declarados antes de rodar. Não inventar que é fonte real ou já aprovado no acervo. |
| D7 · C09, limites | **No corpus e bloco atuais, esperar abstenção das BPs de intervenção/experimento doméstico.** O bloco atual não projeta apenas os limites: leva corpo, passos e atividades. Uma ressalva não torna uma orientação incompatível elegível. | Um teste futuro de referência exclusivamente de limites precisa de projeção própria comprovada, escopo separado e revisão. Não silenciar a Ayla: apoio e guardas do Core são outra camada, não exercitada nesta bancada sem modelo. |
| D8 · SOB1 | Já é possível preparar a inspeção de sobreposição com o snapshot real da BP. Acrescentá-la em corpus versionado e comparar conteúdos, não só títulos. | A prova de perda por redundância depende de terceira unidade pertinente nomeada. Sem isso, registrar apenas quais itens ocuparam as vagas, sem reprovar por perda não demonstrada. |
| D9 · R3/P06 | Manter bloqueado o teste com fonte real até fixar unidade, versão e natureza da contribuição. | Fonte histórica pode servir à explicação histórica, inclusive dentro de uma resposta atual. O proibido é apresentá-la indevidamente como fundamento atual; não banir a fonte só porque a pergunta é atual. Não validar classificação clínica nesta rodada. |
| D10 · C01, instrução longa | Aceitar LS-F12/M11-F07 como candidatas principais de pertinência no corpus focal, sem concluir uma causa exclusiva. | Projeção e resposta precisam aproveitar instrução/seqüência/compreensão descritas, sem atribuir déficit não confirmado. |
| D11 · C02, execução aos 6 anos | Usar M11-F06 como candidata de ajuda na etapa difícil no teste temático; não incluir LS-F13 no conjunto de principais aprovados por faixa até revisar a transposição. O resultado antigo com LS-F13 continua preservado. | A ficha M11-F06 não autoriza treino motor novo nem garante uma técnica de abotoar; a aplicação deve respeitar essa diferença. Revisão científica/etária não foi feita aqui. |
| D12 · Oráculos | Incorporar as decisões e correções em um conjunto versionado e congelá-lo **antes** de executar. Manter rubrica de seleção separada de aprovação do conhecimento. | Não adotar automaticamente todas as células rotuladas como “fechado”; os controles P01 e as chaves P04 mostram por quê. Nenhum caso foi aprovado por resultado nesta rodada. |

### Política etária proposta para o ensaio

Representar a informação de idade com valor ou intervalo, precisão, origem e data quando disponíveis. Não derivar nascimento exato de aproximação. A faixa aprovada de uma unidade é distinta da faixa da população de cada fonte.

- **Compatível por faixa:** a faixa aprovada da unidade contém todo o intervalo plausível informado. Isso não aprova, sozinho, público, objetivo, estratégia ou transposição de evidência.
- **Incompatível:** os intervalos são disjuntos. Exemplo técnico: 9–10 anos versus unidade de 3–6; rejeitar essa aplicação.
- **Incerta:** sobreposição parcial, idade ausente ou faixa não determinada com procedência suficiente. Não tratar como compatível por padrão nem aprovar estratégia dependente dessa faixa. Pode-se usar conhecimento explicitamente transversal e revisado, se disponível; esclarecer idade somente quando ela mudar a ajuda.

Faixa nula em uma ficha não comprova transversalidade. Não converter meses para anos inteiros sem semântica e teste de limites. Exemplos para o controle 3–6: entradas exatas 3 e 6 testam inclusividade do código; 2 e 7 testam exclusão; intervalos 5–7 e 7–9 testam incerteza e incompatibilidade. São exemplos de teste, não recomendação para uma atividade real. Idades aproximadas não ganham limites numéricos arbitrários: usar intervalo efetivamente informado ou justificável, preservando incerteza restante.

## O que pode avançar sem encerrar as dependências

Após corrigir o instrumento e congelar os oráculos, o controle C10a/C10b, a preservação de fontes no contraste sintético, o ranking de início/execução e a incompatibilidade do controle pré-escolar podem ser avaliados como componentes locais. Não exigem aprovação de publicação ou fechamento de todos os casos adolescentes/históricos. Esta constatação não é execução nem aprovação dos casos.

C08/P02 dependem do fixture de tablet ou de fonte real; R3/P06 dependem da fonte/unidade histórica; positivo adolescente e atribuição de LS-F13 dependem da revisão editorial. SOB1 pode ter inspeção parcial, sem veredito de perda por terceira fonte. Registrar explicitamente o subconjunto executado, bloqueado e não medido em qualquer rodada futura.

A avaliação de conversa fica para Aplicação: notas 1–5 de Traduzir, Conectar, Encantar, Provocar e Valorizar, com evidências, preservando critérios eliminatórios. Não exigir história/metáfora em crise para obter nota alta: adequação ao momento faz parte da qualidade. A rubrica não deve aprovar automaticamente qualquer resposta apenas porque tem notas e nenhum campo eliminatório reprovado; critérios de qualidade suficientes precisam estar definidos antes da revisão G08, sem compensar falhas de segurança/fidelidade por média.

## Escopo, arquivos e pendências

Nenhuma alteração no XLSX original, corpus anterior, resultados, contrato portátil, recuperador, candidata G03/G04, Perfil ou produção. Sem dados de famílias, modelos, WhatsApp, e-mail ou cobrança. Não houve nova regressão/build da aplicação porque não há alteração funcional. A conferência estrutural gerou `conferencia-bancada-v02.json`; o diagnóstico de chaves duplicadas continua marcado como FALHOU.

PEND-100 recebe este complemento, sem baixa ou novo ID. Arquivos gerados são análise e conferência local. Alterações editoriais/esquemas e execução de casos continuam dependendo da etapa própria; esta revisão não implementa filtros nem outra Biblioteca/RAG.

## Quadro preservado G00–G10

| Gate | Situação |
|---|---|
| G00 Ambiente | Bloqueado; runtime por turno e latência real dos dois canais pendentes |
| G01 Fontes | Parcial; questões etárias e por afirmação continuam pendentes |
| G02 Memória | Validação local; não encerrado |
| G03 Conversa | Candidata ainda não aprovada; não alterada |
| G04 Referências | Falhas anteriores permanecem; instrumento v02 precisa correções antes da execução |
| G05 Combinados | Preparação |
| G06 Feedback | Preparação |
| G07 Qualidade | Regressão integrada pendente; conferência documental não é recuperação ou conversa |
| G08 Revisão humana | Próxima candidata pendente; nenhuma nota de resposta nesta rodada |
| G09 Publicação | Entrada Web anterior publicada; nova inteligência não liberada |
| G10 Produção | Validação integral pendente; sem nova prova operacional nesta rodada |

0/11 gates encerrados. A avaliação termina no diagnóstico e nas recomendações, sem autorização presumida para executar anexos ou publicar.
