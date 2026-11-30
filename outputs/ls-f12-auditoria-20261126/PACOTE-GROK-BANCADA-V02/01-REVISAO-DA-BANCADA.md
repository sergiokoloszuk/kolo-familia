# Revisão do parecer v02 e da bancada Ayla v01

26/11/2026 · Auditoria documental e comparação com código e evidências anteriores

**Veredito: PASSOU COM RESSALVAS como proposta de avaliação.** A v02 incorpora avanços importantes, mas a planilha ainda não define uma execução reproduzível suficiente para aprovar a candidata. Não há resultados novos de recuperação ou de conversa nestes anexos. O veredito anterior **FALHOU para integrar LS-F12 V0.3 pela cadeia atual** continua válido no baseline auditado.

Recomendo aproveitar a rubrica e os casos, corrigir as ambiguidades abaixo e preservar os 16 casos e resultados anteriores. Isso não autoriza mudanças funcionais ou publicação.

## Arquivos e cobertura

| Arquivo recebido | SHA256 | Leitura |
|---|---|---|
| PARECER_AYLA_ORGANIZACAO_POR_SKILL_v02.docx | `7e50e661b8ab76200ba337d43c5cd106bb6d0611cf352918f991e990af18eed5` | 813 parágrafos extraídos; 63 novos/revistos confrontados com v01 e trechos relacionados |
| BANCADA_AYLA_v01.xlsx | `ce68f792cafe8aae4f737281d324a7674836442750894b237a67aec9f045c7ab` | Todas as células preenchidas das três abas: Instruções, Rubrica e Casos |

Na planilha: 13 casos, zero fórmulas, nenhum resultado preenchido nas 39 posições K2:M14, nenhum vínculo externo ou macro localizado no pacote. As colunas de resultado vazias são coerentes com a declaração de que o Grok não executou os testes. Não foram alteradas nem preenchidas por equivalência com ensaios anteriores.

Leitura por XML/JSON, sem execução de macros, links ou instruções dos documentos. Não foi feita revisão visual do layout: não há afirmação de qualidade de impressão ou diagramação. Os originais foram preservados e seus hashes conferidos após a extração.

Baseline técnico conferido: checkout `111a53434bc8eafb9c4ef1c5655b8e3a7c2bf65f`; origin/main e SHA remoto continuam `8a18707de242ca877842bf102b7dba08e47d1eaa`. Os hashes de recuperar.ts e aderencia.ts continuam iguais aos da bancada anterior. Nenhum código da aplicação foi editado nesta rodada.

## O que a v02 resolveu

1. Reconhece que mover exclusões para fora do texto pontuado não resolve a negação presente na consulta. Condições conhecidas precisam influenciar a elegibilidade antes do corte dos itens.
2. Restringe a conclusão de cobertura ao material efetivamente examinado: A01 e inventário parcial. Não conclui insuficiência da Biblioteca inteira.
3. Pede inventário dos caminhos de publicação antes de propor outro publicador. Esse inventário deve conciliar Admin, migrações, scripts/importadores e eventuais seeds, sem criar biblioteca paralela.
4. Afirma corretamente que rascunho no banco de produção não garante isolamento, pois há chamador piloto que o aceita. Nossa bancada anterior usou memória, sem escrita no banco.
5. Separa Seleção, Projeção e Aplicação, sem permitir que um estágio compense a falha de outro.
6. Propõe avaliar os rótulos de atividades e crenças antes/depois, em vez de presumir ganho por trocar texto.

Esses pontos sustentam a direção do trabalho. Skill continua sendo uma relação útil de descoberta e filtragem inicial; o que evitamos é tratar cada skill como um recipiente que duplica o conhecimento ou como único critério de pertinência.

## Ajustes necessários na bancada

### 1. Corrigir o C10 para não aprovar por falta de entrada

A planilha deixa Skill(s) como “—”. Se isso virar `skills: []` e não houver tags, o código atual faz:

```ts
const skills = p.skills.filter(Boolean);
const tags = new Set((p.tags ?? []).filter(Boolean));
if (skills.length === 0 && tags.size === 0) return [];
```

Esse retorno acontece antes da consulta e do ranking. Portanto o C10 poderia passar sem testar o defeito de preenchimento de vagas com conteúdo sem pertinência.

Separar dois testes:

- **C10a, ausência de rota:** sem skills/tags, espera zero e comprova que não houve consulta. É um controle do contrato de entrada.
- **C10b, abstenção real:** rota fixa válida, corpus não vazio e fontes incompatíveis com o relato. Espera zero após elegibilidade. É o teste do fallback. A bancada anterior já reproduziu essa falha usando um recibo de assinatura forçado à skill foco.

“Papelada de mudança de escola” também não é universalmente alheia a todo o conhecimento Kolo: só é sem pertinência em relação a um corpus declarado. Não aprovar ou reprovar esse cenário sem fixar quais fontes estavam disponíveis.

### 2. Distinguir os dois braços e fixar o ambiente

As colunas K/L/M registram apenas um conjunto de resultados. Para um antes × depois auditável, é necessário separar A e B por execução, com três resultados para cada braço e links para as evidências. Pode ser outra tabela de execuções ligada aos casos; não exige duas cópias do conteúdo editorial.

Manifesto mínimo por execução: run ID/data, código/SHA/hash, representação editorial e hash, corpus e versões/hashes, casos exatos, ordem das skills e tags, idade e precisão, limite, chamador/modo, flags, perfil/histórico fictícios e orçamento. Guardar candidatos, IDs selecionados em ordem, pontuações, elegibilidade e motivos de rejeição; bloco preparado e, em etapa distinta, conteúdo realmente enviado e resposta.

Para medidas: separar consulta/recuperação/montagem e, quando houver modelo, primeira resposta útil/completa, chamadas, tokens/encoding e falhas. Informar n, aquecimentos e percentis com unidade e escopo. Não chamar tempo em memória de latência Web/WhatsApp.

### 3. Fechar os oráculos antes de executar

O esperado deve ser dividido em **principal permitido**, **complementares permitidos**, **proibidos** e **abstenção**, com condição de pertinência. Há diferenças entre aceitar uma unidade em qualquer posição e aceitar aquela unidade como principal.

Exemplos concretos:

- C03 rejeita apoio visual “como principal” na coluna F, mas a coluna H proíbe qualquer unidade que exija cartões. Adotar a exigência mais precisa: uma estratégia que depende de material recusado não deve ocupar vaga útil. Se a unidade oferece alternativas independentes, registrar o requisito por estratégia e testar a projeção; não banir toda unidade que mencione cartões.
- C06 trata a tentativa anterior como evidência importante, mas ela não demonstra que toda forma de apoio visual seja inadequada para sempre. A própria alternativa esperada inclui objeto/gesto. Definir a configuração tentada e o que não pode ser repetido automaticamente.
- C09 permite selecionar LS-F12 se os limites chegarem, mas declara que ela não pode ser orientação principal. Distinguir referência complementar para limites de recomendação de treino; não aprovar fonte incompatível apenas por conter uma ressalva.
- C1 exige verificar perda de uma terceira fonte pertinente por redundância. Sem nomear essa terceira fonte no corpus e seus conteúdos complementares, não há prova de perda nem de redundância.

`C1` e `C01` são IDs distintos nesta planilha. Uma importação não deve retirar zeros e fundi-los.

### 4. Manter controles positivos junto dos negativos

Complementar os 13 casos, preservando-os, com pares em que muda somente uma condição:

- cartões aceitos × recusados;
- tablet disponível agora × usado antes e indisponível agora;
- início difícil × execução difícil, sem confundir compreensão;
- idade exata × aproximada equivalente × ausente;
- sem sinal de exclusão dominante × com sinal de exclusão;
- fonte histórica para explicação histórica × a mesma fonte apresentada como orientação atual.

Isso impede “corrigir” a seleção banindo cartões, adolescentes ou todas as fontes de uma skill. Também precisamos conservar as fontes pertinentes que a versão atual já recuperava.

R1 e R3 exigem fontes/unidades concretas de contraste. A referência a uma fonte de 0–3 em parte de LS-F13 não permite rejeitar toda a obra, toda a ficha ou toda orientação de autonomia sem examinar a afirmação sustentada. C04 ainda deixa a unidade adolescente “a definir pela curadoria”; enquanto isso não estiver resolvido, não pode receber aprovação por um ID inventado.

### 5. Não trocar os casos antigos nem recalcular suas notas por outro critério

Os 13 relatos novos diferem dos 16 relatos congelados anteriores. C05 agora proíbe LS-F12 como principal para a transição; o oráculo anterior permitia LS-F12/M11-F07 em seu caso de transição. É uma mudança editorial a conciliar, não evidência automática de regressão do mesmo código.

Manter os resultados anteriores intactos; versionar o novo corpus e os novos oráculos. Comparar A/B com as mesmas condições dentro de cada rodada, e declarar separadamente quando mudaram caso, acervo ou critério. Não transferir números ou células “sim/não” entre cenários apenas semelhantes.

### 6. Completar a avaliação da conversa

A rubrica de Aplicação inclui as cinco capacidades de produto. Para cada diálogo realmente gerado e revisado, precisamos registrar notas 1–5 e justificativa para **Traduzir, Conectar, Encantar, Provocar e Valorizar**, além de evidência de que a personalização vem do Perfil ou relato.

Separar dessas notas os critérios eliminatórios: fidelidade/procedência, respeito às restrições, segurança, ausência de promessa ou salvamento não confirmado, continuidade e sobrecarga de ações. Uma resposta bonita não compensa uma invenção. Registrar avaliador, versão e trecho que sustenta a avaliação; não inventar notas para o parecer ou para células sem resposta.

Seleção/Projeção podem ser avaliadas sem modelo. Na Aplicação, além do repertório, fixar o contexto de conversa e confirmar o que foi realmente enviado. O bloco preparado isoladamente não prova a montagem integral do pedido.

## Situação dos 13 casos recebidos

Nenhum dos casos abaixo foi executado nesta nova rodada. A coluna de observação avalia o desenho; não é resultado de Seleção, Projeção ou Aplicação.

| Caso | O que precisa estar fixado antes de medir |
|---|---|
| C01 Início após apoio | Instrução longa e compreensão não podem ser automaticamente interpretadas como dificuldade exclusiva de iniciação; conferir disputa LS-F12/M11-F07 |
| C02 Execução motora | Principal adequada e limites da fonte; não concluir causa clínica apenas pelo relato |
| C03 Recusa de materiais | Requisitos obrigatórios/opcionais e contraste com cartões aceitos |
| C04 Adolescente | Unidade aprovada para o público e representação efetiva de escolha/recusa; não só um papel “a definir” |
| C05 Transição | Conciliar a mudança de principal esperada e preservar o oráculo anterior |
| C06 Visual já piorou | Configuração já tentada; não generalizar para todos os apoios visuais |
| C07 Idade aproximada | Entrada 9–10 preservada como aproximação; controle incompatível concreto; o Params atual não recebe intervalo |
| C08 Tablet antigo | Controle que realmente dependa do tablet e par disponível/indisponível |
| C09 Sinal de exclusão | Papel de cada unidade, veto de orientação incompatível e limites efetivamente projetados |
| C10 Sem fonte pertinente | Separar entrada vazia de abstenção após rota válida e corpus não vazio |
| R1 Transposição de fonte infantil | Afirmação/fonte específica e decisão contextual, sem retirada global por inferência |
| R3 Fonte histórica | Unidade concreta e revisão especializada para afirmações atuais; não validar nosologia nesta auditoria |
| C1 Sobreposição | Texto e versão da BP ativa, LS-F12 e terceira fonte pertinente; não deduplicar só por título/tema |

## Pontos do parecer que ainda permanecem desatualizados ou pendentes

- A v02 conserva a frase de runtime não confirmado por falha DNS. A leitura anterior bem-sucedida das 09:36 BRT confirmou health/SHA e metadados editoriais. Isso não comprova configuração/recuperação em cada turno. Nesta rodada não houve nova consulta a produção; houve conferência do Git remoto e hashes locais.
- M11-F06 declara DRV128 no original já examinado; não é fonte desconhecida nesta auditoria.
- Os tipos PublicacaoProduto/EstadoEditorial e os status dos chamadores já estão documentados no relatório anterior. `avaliarPublicacao` exige exatamente `testado`, e há três contraprovas negativas falhas; não basta chamar o avaliador existente e considerá-lo garantia suficiente.
- Detalhes de erros/atividades/crenças são colunas da mesma tabela, lidas em uma segunda consulta, e não tabelas de detalhe demonstradas.
- A v02 mantém o limite de uma forma principal e no máximo uma complementar. Não recomendo torná-lo regra fixa. O limite relevante é a sobrecarga de execução, preservando profundidade útil.
- Em crise, reduzir perguntas e explicações visíveis não deve remover limites e contraprovas pertinentes do raciocínio.
- A conversão 18–30 meses → 2–2 anos continua sem semântica comprovada e não deve ser adotada. Sobreposição parcial de idade aproximada também não autoriza aplicação irrestrita.
- O orçamento de duas fontes não deve virar obrigação de preencher duas vagas. Resultado vazio ou uma única fonte podem ser corretos.

As sugestões públicas e afirmações clínicas/de licença do parecer continuam sem validação independente nesta revisão. São conteúdo externo para avaliação futura, não fontes aprovadas pela Ayla. Não foi iniciada análise do MEC nem acrescentado material ao acervo.

## Ordem recomendada e restrições

1. Conciliar os oráculos e preencher apenas o manifesto de execução, sem inventar resultados. Manter a matriz editorial por skill como visão sobre unidades únicas.
2. Completar o inventário de publicação e a projeção compacta candidata em documentação. As portas conhecidas não equivalem a inventário exaustivo já fechado.
3. Após aprovação do desenho, comparar a nova representação em bancada isolada. As falhas estruturais já reproduzidas justificam propor correção no recuperador existente; não precisam ser esquecidas por uma nova planilha vazia.
4. Se autorizado implementar, manter as mudanças em desenvolvimento, conciliar o proprietário dos arquivos compartilhados com G03/G04 e testar cada contraprova. Não criar outro RAG ou novas skills.
5. Avaliar a conversa integrada com modelo e revisão humana somente na etapa própria, com o contexto fictício congelado. Não declarar ganho de conversa a partir de seleção.

Não executei instruções dos anexos como comandos. Não implementei correções de rótulo, publicador, recuperação, esquema ou Perfil. Não alterei landing, demonstração, checkout ou Stripe. Nenhum dado de família foi acessado ou modificado.

## Gates e pendências

| Gate | Situação preservada |
|---|---|
| G00 Ambiente | Bloqueado; health/SHA anterior documentado, runtime por turno e latência dos canais pendentes |
| G01 Fontes | Parcial; parecer v02 analisado, aprovação editorial pendente |
| G02 Memória | Validação local; sem encerramento integral |
| G03 Conversa | Candidata ainda não aprovada |
| G04 Referências | Falhas da cadeia atual continuam; novo desenho de bancada requer ajustes |
| G05 Combinados | Preparação |
| G06 Feedback | Preparação |
| G07 Qualidade | Regressão integrada pendente; nenhum novo resultado de recuperação/aplicação nesta rodada |
| G08 Revisão humana | Próxima candidata pendente; parecer não é aprovação de conversa |
| G09 Publicação | Entrada Web anterior publicada; nova inteligência não liberada |
| G10 Produção | Validação integral pendente; sem prova nova de conversa real nesta rodada |

0/11 gates encerrados. PEND-100 atualizada somente com este parecer de auditoria; nenhuma pendência criada ou concluída. Originais preservados, código funcional e produção intactos. A revisão termina aqui, aguardando decisão sobre o desenho e a integração.
