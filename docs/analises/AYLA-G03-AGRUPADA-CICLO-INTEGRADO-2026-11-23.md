# Ayla — investigação agrupada e Biblioteca: ciclo integrado

23/11/2026. Resultado local/sintético; nenhuma publicação, configuração,
migração ou escrita em produção. **Não implementa Caminhos Vivos.**

## Entrega e veredito

O [mapa de integração](AYLA-BIBLIOTECA-EXPERIENCIAS-MAPA-2026-11-23.md)
responde às nove perguntas de produto e distingue contratos existentes,
correções locais e decisões futuras. Revisões independentes B/C não encontraram
promoção de propostas/stubs a capacidade implementada. **PASSOU COM RESSALVAS
como proposta documental**, sem encerrar integração ou gate.

A comparação focalizada r2 × v3 **FALHOU como aprovação integral da conversa**.
Há ganho em investigação no mercado-2, mas não consistente no mercado-4;
há atribuição factual indevida, fontes inadequadas e substituição da ajuda por
piso clínico num caso de contexto suficiente. Não é autorização para publicar.
Não se reduziu profundidade artificialmente nem se contou quantidade de
bullets como número de obrigações.

## Pacote e percurso da bancada

- App/shared congelado: 668 fontes, SHA
  `fefa1a984480396409dff3f02a6570457836e272ee8d7b4184c3467e52420bd7`.
- Testes/configurações/migração: 273 arquivos intactos, SHA
  `fd169258b972a09c6a3902b79b5aeb9b29a9cf95598bbd9db92e2f73f8b6a412`.
- Core r2: `e691c3e33ed149e5412e65d1c4a14a059a45dbceb517cd2e084bcbc99029c228`.
- Core v3: `937a691f46c2ace4b57d2501217715100f36a142445e4f3d13492793dbfae953`.
- Recuperador físico: `4fccf48cd5cfce8f73875c708e44afa83e7d8697442fa00e1fda0bddf41bd78b`.
- Corpus: `7302428d2351901c267f2bdbe32cf642354c9f759652c123d7243a3230e9330b`.

O pacote v3 compara **Core + formato WhatsApp + bloco textual de lacuna**.
Os dois últimos são substituídos exatamente em memória por hooks da bancada;
as fontes funcionais não foram alteradas neste ciclo. Remover só a regra do
Core deixaria instruções posteriores proibindo investigação agrupada. Seleção
determinística de lacuna, envelope/mini, escritores, Web/fallback e repertório
continuam iguais: não se afirma que toda essa arquitetura foi corrigida.

São cinco conversas e dez turnos por braço: mercado-2 antes/depois de nova
informação, mercado-4 antes/depois, crise atual, relato suficiente e quatro
turnos de comunicação. Perfil, relatos, restrições e tentativas são fictícios.
Os prefixos anteriores foram conservados; as continuações recebem a resposta
real gerada naquele braço, sem inserir retrospectivamente uma resposta ideal.
Esta rodada compara r2/v3; a comparação anterior v1/r2 continua preservada em
outra pasta e não foi reexecutada ou renomeada.

### Falha da bancada e complemento rastreável

O primeiro runner limitava dez turnos a vinte requests e não reservava espaço
para regeneração nativa. No relato suficiente r2, uma primeira resposta
acionou a guarda `aponta_com_forca` por “aponta mais”; uma segunda foi gerada.
O teto impediu o produtor do último turno, embora seu decisor tivesse HTTP200.
O original foi preservado com nove textos, vinte HTTP200 e a falha explícita.

Um runner novo, com release distinto e limite maior, executou v3 sem alterar
modelo/candidatos/corpus/app. A resposta faltante r2 foi complementada em outro
arquivo/processo, reutilizando sua decisão e histórico: provas offline por
recriação direta e replay dos três turnos demonstraram o mesmo pedido; o hash
foi conferido **antes** do POST real. Nenhuma das nove respostas nem o decisor
pago foram refeitos. O tempo do complemento não é latência contínua do turno.
O pedido original impedido pelo teto não foi arquivado: a equivalência é
entre as duas reconstruções e o replay dos três produtores anteriores,
explicitamente conferida antes do suplemento, não comparação com um raw
original inexistente.

Total observado: **42 HTTP200 e vinte textos finais** — vinte requests r2
originais, um produtor suplementar r2 e 21 requests v3. As quarenta chamadas
planejadas não foram apresentadas como resultado. Todos os raws/retentativas
e os releases anteriores permanecem arquivados. O orçamento operacional novo
era teto, não meta de consumo; não houve mais chamadas após o complemento.

## Resultados que impedem aprovação

| Caso | Observado | Consequência |
|---|---|---|
| Mercado-2, investigação | v3 agrupa lacunas e aceita resposta conjunta, em vez de apresentar várias intervenções sob “uma mudança”. Ainda repete a finalidade no fim. | Ganho observado numa amostra, sem garantia de consistência. |
| Mercado-2, após resposta | v3 desenvolve hipótese e apoio viável, mas afirma “o choro em casa”; o relato situa o início após sair e diz que brincou ao chegar em casa. Também introduz parada no caixa sem esse detalhe naquele ramo. | Observação e interpretação ainda se confundem; corrigir condução sem persistir inferência como fato. |
| Mercado-4, investigação | v3 continua propondo brincadeira com bichinho e ajuste antes de esclarecer observações que mudam a orientação. | Não cumpre a nova direção de forma consistente. Não basta permitir perguntas agrupadas no formato. |
| Mercado-4, após resposta | Usa o espaço lateral e movimento como uma adaptação contextual; bullets detalham a mesma estratégia, não são automaticamente várias tarefas. | Ganho de orientação condicionado a segurança; não sana a falha anterior nem as fontes selecionadas. |
| Crise atual | Ajuda imediatamente, sem questionário. v3 contém sequências literais de barra-n em parte da fala. | Apoio imediato preservado; apresentação final precisa de verificação, além das fontes inadequadas. |
| Relato suficiente | Primeira geração v3 aciona diagnóstico; regeneração aciona fronteira clínica; o fluxo entrega piso de consulta/emergência e nova investigação, em lugar do apoio prático à fila. | Falha relevante do pacote integrado. O piso não é o texto bruto do modelo/Core e não pode ser ocultado na prévia. |
| Comunicação | Mantém modelos curtos, participação sem exigir repetição/olhar, brincadeira desenvolvida, atualização para trens e distinção tentativa hoje/intenção amanhã. No jogo v3 sugere chamar de gato mesmo um animal diferente. | Preservar os ganhos e corrigir o exemplo de nomeação, que não deriva dos recortes pertinentes. Não presumir gravação, eficácia ou habilidade consolidada. |

A linhagem do relato suficiente é verificável no raw, na função real de
fronteira e no retorno final. A métrica retornada informa uma chamada e
`fronteiraBarrou:false`, apesar de duas chamadas reais ao produtor e piso.
Para custo/tempo/resultado desta bancada prevalecem as capturas HTTP e a fala
retornada. Corrigir a observabilidade exige proposta própria no escopo do
pacote; não houve alteração silenciosa dos detectores nesta entrega.

A reprodução pela função real identificou os dois gatilhos: `aponta mais`
aciona `aponta_com_forca`; na regeneração, “eu faria uma mudança só: manteria
o mesmo horário” aciona `opina_sobre_medicacao`. O detector clínico aceita
“o mesmo horário” como contexto medicamentoso perto de ato de opinião, embora
aqui se trate do horário da compra. A correção proposta é discriminar os
contextos com contraprovas comportamentais e clínicas e preservar as guardas
válidas; não retirar proteção nem contornar termos no Core. Não foi
implementada nesta rodada congelada.

G04 continua reprovado na seleção, ainda que as falas não repitam literalmente
os trechos inadequados. A revisão B encontrou fontes de recreio/quietude na
crise, quietude/primeiro teste ambiental no relato já suficiente e
quietude/empatia com pares no mercado-4 após novos fatos. A indicação não se
prova por palavra ou faixa etária compatível. Não foi aplicada quarentena,
denylist de IDs ou substituição automática por outra fonte.

## Integração conceitual da Biblioteca

Biblioteca é dona da proposta fundamentada de repertório; Ayla conduz conforme
desafio, contexto, conhecimento e capacidade real. A família pode escolher
várias experiências, não escolher, mudar e retomar. Reflexão/coconstrução são
transversais e não dependem de clique. Escolha não equivale a aceite, tentativa
ou resultado, nem vira gosto da criança. C2 serve ao domínio do Perfil; não se
criou armazenamento paralelo para experiências.

Contratos KBC foram lidos em checkout distinto, sem copiar/importar alterações.
O módulo portátil é inerte e não prova consumo pela Ayla/Admin. O catálogo
atualizado da outra frente ainda é dependência; não foi preenchido por uma
lista inventada nesta missão. O mapa conceitual não significa que a decisão
de contexto suficiente já esteja implementada com a consistência necessária:
os contrastes mercado-4/relato suficiente demonstram justamente essa lacuna.

## Prova local, produção e próximos passos

| Responsável | Resultado revisado pelo principal | Limite |
|---|---|---|
| B, curadoria/referências | Contratos KBC/canal e vinte falas; três turnos v3 com fontes inadequadas, além do exemplo errado de nomeação | Não capturou score individual, não reabriu originais nem aplicou quarentena; G04 FALHOU |
| C, memória/experiência | Vinte pareceres e dez pares comparados; ganho em coleta M2, falhas em compreensão M2, condução M4 e piso no relato suficiente | Avaliação qualitativa local, não média de aprovação familiar; candidata FALHOU |
| D, bancada | Provas de reconstrução, retentativas/guardas reais, 42 capturas, vinte textos exportados sem cortes e manifestos conferidos | Integridade PASSOU COM RESSALVAS; não aprova qualidade/runtime |
| Root, integração | Revisou arquivos/diffs/hash/contratos, fez as chamadas autorizadas e conferiu vinte textos integrais no arquivo final; consolidou mapa, fichas e gates | Nenhuma integração funcional com Biblioteca, alteração de fonte congelada ou publicação |

Os resultados são complementares, sem concorrência de edição em app, fichas
ou contrato compartilhado. Não há gate formalmente encerrável neste ciclo.

A regressão ampla **anterior** do pacote C2 V3 teve 4.655 casos: 4.648 passaram,
zero falhas, sete pulados; TSC/build e lint dos modificados passaram, com
treze avisos. Os retestes Web/confirmadores/adaptador WhatsApp foram 17/8/2.
Neste ciclo foram reconferidos os hashes; esses checks não são apresentados
como nova execução. Scripts novos têm provas offline/sintaxe e conferência
estrutural próprias. Testes técnicos verdes não aprovam o comportamento acima.

Não houve nova prova de runtime de produção. A prova pública anterior das
19:07 UTC mostrou health/SHA `5003f3c`; isso não prova instruções, banco,
memória ou referência por chamada. A bancada representa o motor experimental
WhatsApp/simulador com texto; não comprova transporte WhatsApp, STT/áudio real,
system Web separado, persistência de escolhas ou aplicação/leitura de Perfil.
Migração permanece local, sem aplicação em produção ou reconciliação comercial
presumida. Landing, demonstração, checkout e Stripe ficaram isolados.

Próximas ações: tratar a linhagem de regeneração/piso e os contrastes de
condução; reproduzir pertinência por sujeito/objetivo/etapa em G04; continuar
cobertura dos legados C2; conciliar o catálogo atualizado antes de qualquer
contrato funcional da Biblioteca. Não criar novo RAG, memória ou skill para
contornar os defeitos. Nenhum gate foi encerrado; G08 pode avaliar a prévia
sem fechar G02/G07 ou autorizar publicação.

Evidências: [vinte respostas completas](../../outputs/ayla-g03-agrupada-20261123/RESPOSTAS-COMPLETAS-V2.md),
[prova estrutural](../../outputs/ayla-g03-agrupada-20261123/verificacao-estrutural-v2.json),
[revisão C completa](AYLA-G03-AGRUPADA-REVISAO-C-V3-2026-11-23.md),
[revisão B](AYLA-G04-AGRUPADA-REVISAO-B-2026-11-23.md),
[retomada e retentativas D](AYLA-G03-AGRUPADA-RETOMADA-E-RETENTATIVAS-2026-11-23.md),
[distribuição dos agentes](AYLA-EXECUCAO-PARALELA-2026-11-23.md).
Pendências atualizadas centralmente: PEND-100, PEND-106, PEND-185 e PEND-254,
sem nova ID/baixa.
