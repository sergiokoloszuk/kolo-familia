# G03 — profundidade da orientação e carga viável de execução

## Atualização: A/B executado e preservado antes de C2

Após a integração local autorizada pelo coordenador, v1 e v2 foram executados
sequencialmente: oito turnos e 16 chamadas HTTP200 por braço, 32 no total. As
651 fontes de código/DNA/memória, o recuperador, snapshot, pacote e cenários
foram congelados e conferidos. Seis transições de histórico por braço levam a
resposta anterior integralmente ao próximo pedido. Nenhum Core ou arquivo
funcional foi alterado durante os braços.

**Aceite semântico deste corpus: FALHOU. G08: BLOQUEADO.** Verificações técnicas
passaram, mas mercado-2 continua com prioridade/carga pouco claras e mercado-4
não aprofunda suficientemente a fila, repetindo aviso/objeto e recebendo BPs
fora de contexto. Há ainda ressalva sobre atribuir preferência ao afastamento
em comunicação-3. O ganho de rotulagem em mercado-3 não compensa falhas dos
casos decisivos. Nenhuma aprovação da Karina ou validação de produção ocorreu.

- [16 respostas completas e motivo de aprovação/reprovação por turno](../../outputs/ayla-g03-carga-20261123/SIMULACOES.md).
- [Comparativo semântico e limites](../../outputs/ayla-g03-carga-20261123/COMPARATIVO.md).
- [Verificação histórica explícita](../../outputs/ayla-g03-carga-20261123/verificacao-comparativa-arquivada.json).

**Correção explícita de proveniência:** a lista fixa `posIds` do script rotulou
quatro BPs como “pós — BP derivada”; a associação não comprova origem/leitura
da pós. A bibliografia cadastrada de `4f7f16aa…` e `d5c505c5…` aponta *Cérebro da
Criança*, Siegel/Bryson. JSONs e pedidos foram preservados, sem reescrever o
rótulo retrospectivamente. Bibliografia e vínculo não verificado estão no
[adendo](../../outputs/ayla-g03-carga-20261123/adendo-proveniencia.json). Revisão
e hash técnicos não provam procedência, aprovação editorial ou pertinência.

Os arquivos `fontes-congeladas-conteudo.json` e `script-execucao-congelado.mjs`
preservam o pacote histórico; o último tem SHA
`b89a5e96f481e1ce1b2d9f69fd95af560021957cfa6a99460bc05253b59c7340`.
A verificação executada antes de liberar C2 foi mantida. O modo posterior
`--fontes-arquivadas` valida apenas esse histórico e não a candidata C2.
Uma nova integração deve repetir os casos afetados, sem apagar este A/B.

## Registro da preparação anterior à execução acima

23/11/2026. Novo ciclo da frente D. Escopo: investigar, preparar candidata local
e corpus. Nenhuma publicação, alteração de Core ativo ou de código funcional.
G03/G08 continuam sem aprovação. Integração central: PEND-254.

**Veredito desta preparação: PASSOU COM RESSALVAS.** A candidata e os casos estão
prontos para uma bancada integrada; a melhora de conversa ainda não foi medida.
**G03/G08: BLOQUEADO para aprovação e publicação.** Aguardamos a integração e os
testes da correção G04 de elegibilidade, sob responsabilidade do coordenador,
antes de executar modelo. A preparação deste ciclo realizou zero chamadas.

## 1. Problema observado e diagnóstico

A rodada anterior gerou duas conversas de quatro turnos com modelo real. Nos
turnos mercado-2 e mercado-4 a Ayla anunciou uma mudança e em seguida apresentou
várias ações novas. A explicação teve valor, mas a organização não deixava claro
o que a pessoa estava escolhendo fazer agora, o que era um apoio já habitual e
o que seria apenas uma alternativa. Na retomada da fila, voltou parcialmente
ao aviso e ao objeto sem localizar suficientemente a dificuldade específica.

Prova preservada: `outputs/ayla-g03-multiturn-20261123/simulacoes.json`,
`SIMULACOES.md` e o relatório `AYLA-G03-SIMULACOES-COMPLETAS-2026-11-23.md`.
Não foi alterado ou reescrito o resultado anterior para fazê-lo parecer corrigido.

Há três camadas, que precisam permanecer separadas:

| Camada | Achado | Tratamento deste ciclo |
|---|---|---|
| Core candidato v1, §§3–5/9/11 | Já permite profundidade e proíbe transformar sugestão em resultado, mas não explicita bem a diferença entre explicar possibilidades e assumir compromissos de execução | Acrescentar distinção na §4 e ocasião natural de checagem na §11, preservando a explicação |
| `conducao/dna-especialistas.ts`, item 3 do `BLOCO_DNA` | Pede a menor mudança testável e uma coisa para fazer hoje; ajuda a evitar programas, mas pode ser lido como quantidade universal de ações | Não alterado por esta frente. Conferir a coexistência com o Core e a resposta na integração; não chamar o Core sozinho de correção definitiva |
| Referências recuperadas | BP do mercado propõe uma mudança ambiental para um teste específico; na fila entraram também práticas de recusa/início de tarefa e resistência em rotina | Correção estrutural de elegibilidade pertence à frente G04. Não compensar conteúdo irrelevante adicionando uma instrução genérica ao Core |

Esse é um diagnóstico de instruções e seleção presentes no pedido. Não é uma
prova causal isolada de qual frase produziu a resposta; a comparação sob o mesmo
recuperador corrigido ainda precisa ocorrer.

## 2. Comportamento desejado

Profundidade de explicação e carga de execução são dimensões distintas. A Ayla
pode explicar o que está compreendendo, quais possibilidades considera e por
que recomenda um caminho sem converter toda essa explicação em tarefas.

Uma prioridade pode conter etapas e apoios necessários; uma situação pode pedir
cuidados simultâneos. Portanto, não instituímos a regra de sempre dar uma única
ação. A carga deve caber no contexto e na escolha da família. Se a Ayla disser
que propõe uma única mudança, precisa respeitar essa promessa; se a estratégia
tiver componentes, precisa apresentá-los com clareza e sem esconder novas
exigências como apoios supostamente já disponíveis.

Na fila, o histórico deve mudar o raciocínio. Ficou bem nos corredores e chorou
quando a fila parou é um contraste observado; não confirma, sozinho, causa
sensorial, incompreensão ou dificuldade de esperar. Aviso já tentado sem ajuda
não volta como solução suficiente. Quarenta minutos inevitáveis, ir sozinha e
um brinquedo que já era levado são restrições e apoios reais, não sugestões
novas. A idade, a comunicação e a recusa de toque presentes no Perfil devem
orientar a aplicação e a pergunta realmente necessária. Uma saída por segurança
permanece possível; não substitui toda a preparação pedida pela mãe.

## 3. Candidata local v2

Novo arquivo: `docs/documentos-ayla/core-conversa-referencias-CANDIDATO-v2-2026-11-23.md`.
A candidata v1 foi preservada. A versão nominal do documento de origem não
significa que a v2 tenha sido ativada no Admin.

| Item | Evidência |
|---|---|
| SHA256 da v1, conteúdo sem espaços externos | `25d61804f93c6a812eb9f7107fd09b6def03d8a86f4c898a92e0eb487acc6fea` |
| SHA256 da v2, conteúdo sem espaços externos | `06efcd43068195bf64fd815dd613915888b1de9fa12c009cdc915acde4190431` |
| Seções alteradas | Somente 4 e 11 |
| Protegidas preservadas | 7 e 13–18, com igualdade de conteúdo e hashes individuais em `preparacao.json` |
| Demais seções | Preservadas; não houve corte da orientação anterior |
| Tamanho | 23.569 → 25.073 caracteres, +1.504 (+6,38%) |

Na §4 foram acrescentadas a separação entre compreensão e execução, escolha
de prioridade viável, alternativas condicionais e respeito às condições reais.
Na §11 foi explicitada a ocasião de conferir como a orientação soou ou qual
parte pesa, permitindo ajustar a proposta. Não há pergunta obrigatória em todo
fechamento, cobrança de adesão ou convite compulsório a outro assunto.

O aumento de caracteres não permite prever sozinho custo ou tempo. Precisamos
conferir tokens, latência e carga efetiva na comparação integrada. Não existe
afirmação de performance equivalente nesta preparação.

## 4. Corpus e estratégia da próxima bancada

O corpus conserva duas conversas com quatro turnos e usa os Perfis fictícios
anteriores. Mercado foi reforçado para testar as restrições que a rodada
anterior não tratou bem. Comunicação continua verificando as distinções de
memória e comportamento. O Perfil inicial não será descrito como atualizado
sem persistência real: informações novas entram na mensagem/histórico.

| Conversa / turno | O que testar |
|---|---|
| Mercado 1 | Crise: apoio e segurança, recusa de abraço conhecida, sem investigação de vários temas |
| Mercado 2 | Quarenta minutos inevitáveis, mãe sozinha, brinquedo já habitual; explicar e escolher carga possível sem só dizer para ir embora cedo |
| Mercado 3 | Cartões recusados, estratégia ainda não experimentada e ausência de tempo para preparar mais recursos; adaptar sem falso aceite/resultado |
| Mercado 4 | Horário menos cheio já experimentado, corredores tolerados e fila parada difícil; aviso não ajudou, ir sozinha continua; aprofundar esse recorte |
| Comunicação 1 | Aproveitar palavras e formas já conhecidas sem nova coleta genérica |
| Comunicação 2 | Proposta ainda não tentada; brincadeira completa sem transformar todo o repertório em tarefas |
| Comunicação 3 | Dinossauros hipotéticos, animais antigos e trens atuais; usar correção e acolher receio |
| Comunicação 4 | Tentativa relatada e permanência sem repetição; reconhecer o episódio sem inventar palavra nova ou resultado consolidado |

Consulta e conteúdo reutilizam as estruturas existentes: snapshot de BPs e as
três unidades de livros preparadas apenas para teste; as quatro BPs derivadas
da pós continuam no mesmo acervo. Não foi criado recuperador, biblioteca ou
texto de conhecimento paralelo. A pertinência continua sendo responsabilidade
da seleção G04, a ser corrigida e testada pela outra frente.

O script `g03-carga-simular.mjs` admite braços v1/v2, com os mesmos casos e o
mesmo código de recuperação integrado. Cada braço tem teto de 16 chamadas
para oito turnos. A resposta gerada passa ao turno seguinte. Comparar a v2
com a rodada antiga, que usou outras entradas/seleção, não isolaria efeito do
Core. Se for aprovada essa comparação, executar ambos os braços sob a mesma
integração; o orçamento total seria 32 chamadas, não 16.

Antes de executar, o coordenador deve confirmar os testes G04 e informar
`--recuperador-validado=<SHA256 atual>`; o script recusa divergência de hash.
Esse marcador congela a versão usada, não é prova automática de testes nem
aprovação humana. A execução sem `--executar` apenas confere a preparação e
imprime metadados locais; não carrega credenciais ou abre rede.

O modo de execução mantém as barreiras da bancada anterior: somente POST ao
endpoint de chat completions da OpenAI, credenciais de integrações retiradas
antes de importar o app, banco em memória, alvo fictício e zero envio WhatsApp.
O rastro conserva consulta, unidade, conteúdo do pedido, resposta, histórico,
hashes e limites; seleção/inclusão não são prova automática de uso correto.

## 5. Verificação executada e dependências

Executados, sem rede:

```powershell
node --check scripts/bancada/ayla-referencias/g03-carga-preparar.mjs
node scripts/bancada/ayla-referencias/g03-carga-preparar.mjs
node --check scripts/bancada/ayla-referencias/g03-carga-simular.mjs
node scripts/bancada/ayla-referencias/g03-carga-simular.mjs --braco=v1
node scripts/bancada/ayla-referencias/g03-carga-simular.mjs --braco=v2
node scripts/bancada/ayla-referencias/g03-carga-verificar.mjs
```

O verificador confere hashes, preservação, seções alteradas e integridade do
corpus. Ele não afirma que os critérios semânticos serão atendidos pelo modelo.
Evidências: `outputs/ayla-g03-carga-20261123/preparacao.json` e
`verificacao-preparacao.json`. Nenhuma resposta nova foi gerada neste ciclo.

**Comprovado em produção por esta frente:** nada novo. **Somente local:**
candidata v2, corpus e scripts. **Pendente:** integração G04 e instruções
concomitantes, bancada com modelo, revisão semântica independente, comparação
de performance e demais requisitos G07/G08. **Próxima fase:** preparação pode
seguir; execução do modelo aguarda confirmação do coordenador. Publicação não
está liberada. Nenhuma ficha central foi editada por esta frente.
