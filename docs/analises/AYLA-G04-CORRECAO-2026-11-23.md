# G04 — baseline e proposta de correção da pertinência

23/11/2026. Responsável: frente B/G04. A proposta e o baseline foram revisados
pelo integrador e a implementação **local** foi liberada nos módulos de
conhecimento e seus testes. A proposta anterior permanece nas seções1–6; o
resultado está na seção7. Nenhuma mudança de landing/demo, contrato comercial,
env, banco ou produção foi feita por esta frente. Não houve rede nesta execução.

**Baseline da pertinência nos três casos: FALHOU EM BANCADA.** É o diagnóstico
de fontes pouco pertinentes em pedidos reais da bancada, não uma afirmação de
que o modelo necessariamente as aplicou ou de exposição atual em produção.
G04 permanece sem fechamento. Rascunhos e simulações continuam locais.

## 1. Baseline congelado

Prova: `outputs/g04-correcao-20261123/baseline.json`. Reprodução executada com
saída zero:

```text
node --experimental-transform-types scripts/bancada/ayla-referencias/g04-correcao-baseline.mjs
```

O script usa o recuperador e o ranking existentes, o corpus capturado de 372
BPs e os três rascunhos promovidos exclusivamente na fixture em memória. Não
faz nenhuma chamada de modelo. Guarda hashes do código, pacote e simulações,
parâmetros, consultas, todas as candidatas elegíveis, pontuação/termos e IDs
selecionados. O arquivo anterior é protegido contra sobrescrita depois de uma
mudança de código; `--depois` grava uma comparação separada.

Nos três turnos há **36 candidatas elegíveis para a idade** após consulta por
`comunicacao` e filtro etário de quatro anos. O problema não é falta de acervo,
idade errada ou troca do membro neste recorte.

| Turno | Contexto e objetivo | Seleção reproduzida | Falha observada |
|---|---|---|---|
| `comunicacao-2` | Ainda não tentou; pede brincadeira completa para apoiar a fala. O Perfil já contém palavras, gestos e interesses | L02/CAA, 44 pontos; BP `2d2bc1f3…` sobre a criança dizer “te odeio”, 30 pontos | A BP de hostilidade verbal pontua por `voce`, `quer`, `fala`, `ficar`; a cena não relata hostilidade |
| `comunicacao-3` | Dinossauros são hipótese; animais eram antigos; trens são atuais. Quer saber como entrar na brincadeira | L03/ação escolhida, 33 pontos; BP `9ff42d78…` sobre transição, 17 pontos | `brincadeir` e expansão de `entrar` para `#comec` fazem início/participação parecer transição; não há dificuldade de encerrar/trocar atividade |
| `comunicacao-4` | Tentativa realizada; ficou na brincadeira sem repetir. Quer repetir amanhã; decisão marca conhecimento adicional `nenhum` | BP “te odeio”, 12 pontos; L02, **zero pontos** | `quer`, `ficou`, `novo` sustentam falso sinal; o top-2 ainda completa a vaga com unidade sem evidência de pertinência |

Os IDs inteiros estão no JSON. `fontesNoPedido` da simulação registra inclusão,
mas não deve ser interpretado como ordenação de preferência nem uso semântico.
O baseline acima registra a ordem devolvida pelo recuperador.

Contrastes legítimos também foram executados no mesmo corpus: hostilidade
verbal explícita recupera sua BP com 53 pontos; transição explícita recupera a
BP de transição com 98; poucas palavras recupera L02 com 188. A solução não
pode remover essas BPs globalmente nem bloquear a skill comunicação. Um pedido
genérico por “exemplo completo/conselho melhor” também recupera unidades por
`voce/pode/complet/melhor`, mostrando que só elevar o piso não resolve a causa.

## 2. Em qual etapa o erro acontece

| Etapa | Diagnóstico |
|---|---|
| Identificação do alvo / idade | Nos casos examinados, Mila de quatro anos está no contexto e a faixa é aplicada. Não há prova de falha de identidade aqui |
| Classificação | Skill `comunicacao` e tema são adequados. Em C4, a decisão informa `necessidadeConhecimento=nenhum`, mas a busca ainda acontece por haver skill; isso é decisão de integração a revisar, não razão para fazer outra classificação |
| Consulta | A consulta retorna práticas da skill OU tags, até 200. Skill é domínio amplo: hostilidade e fala infantil podem pertencer ao mesmo domínio sem atender ao mesmo objetivo |
| Ranking | Palavras de conversa e de pedido pontuam como conteúdo. A convergência pode ocorrer só no corpo de instruções. `entrar` se expande sem contexto para iniciar tarefa; isso gera sinal temático errado |
| Corte / abstenção | O ranking “se abstém” apenas de reordenar, devolvendo a lista original. O recuperador sempre corta até o limite, inclusive itens abaixo do piso. Ordem estável não é abstenção de oferecer fonte irrelevante |
| Montagem | As unidades selecionadas chegam ao pedido. A montagem não criou as BPs indevidas; transportou a seleção anterior |
| Aplicação pelo modelo | Nas respostas observadas não houve reprodução explícita de “te odeio” ou da explicação neurobiológica daquela BP. Isso não apaga a falha anterior nem comprova que a fonte ajudou |

O recuperador atual recebe só a mensagem corrente em `relato`; não recebe
histórico, tema/objetivo nem `necessidadeConhecimento`. Esses dados existem
na decisão/contexto superior, mas não se deve afirmar que o ranking já os usou.
O Perfil serve para idade/alvo e para a geração; não corrige por si a evidência
lexical da seleção.

## 3. Proposta mínima — reutilizar a recuperação existente

Não criar nova biblioteca, embeddings, retriever ou chamada de modelo. Não
resolver por lista de IDs proibidos, prompt ou pela remoção das BPs legítimas.
Não aumentar o limite de unidades para esconder a escolha ruim.

### 3.1 Pontuação que distingue cena de conversa sobre a cena

Em `aderencia.ts`, corrigir o tratamento de ruído antes da pontuação: pronomes,
conjugação de querer/ficar e pedidos de exemplo/conselho, tentativa futura ou
aprovação da resposta não devem, sozinhos, definir o problema da criança.
Conservar termos de domínio úteis, como fala/comunicação, sem tratá-los como
evidência suficiente de qualquer subtema dessa skill.

Rever a expansão irrestrita de `entrar` para começo/início. “Entrar na
brincadeira” não significa automaticamente dificuldade de transição nem de
iniciar tarefa. Equivalência editorial exige o contexto apropriado; retirar
a equivalência ambígua deve conservar casos legítimos de começar uma tarefa.

Exigir evidência discriminativa de cenário nos campos que descrevem o assunto
(`titulo`, `quando_usar`, `tags`), acompanhada de convergência útil; coincidência
apenas no corpo da orientação não deve fabricar o cenário. “Comece assim” no
texto de instruções não é evidência de que a família descreveu problema de
início. Frases curtas explícitas, como hostilidade verbal relatada, precisam
de contraprova para não serem perdidas por uma guarda genérica de dois termos.

O piso atual de dez deve ser recalibrado só se o corpus justificar, sem elevar
o número no papel para fazer três casos passarem. Pontuação maior não equivale
a pertinência quando os sinais são ruins.

### 3.2 Abstenção no recuperador, sem completar vagas irrelevantes

Manter `ordenarPorAderencia` como ordenador estável do conjunto recebido; seu
contrato/testes dizem que devolve todos os itens. A decisão de quais práticas
serão oferecidas pertence ao recuperador. Quando houver relato e nenhuma
evidência suficiente após as guardas, devolver zero; quando só uma servir,
devolver uma. `limite=2` é teto, não obrigação de preencher dois itens.

Para C2, preservar o recorte de comunicação/brincadeira pertinente e rejeitar
hostilidade sem relato. Para C3, preservar L03 e rejeitar transição sem cena
de troca/encerramento. Para C4, nenhuma BP nova é necessária neste corpus;
Perfil, histórico e o resultado relatado bastam para continuar. Se outra
unidade pertinente for encontrada, sua seleção exige justificativa própria.

Ausência de pertinência precisa ser distinguida de acervo vazio e de falha de
consulta. O módulo de rastro hoje só tem `sem_skill`, `acervo_vazio`,
`erro_na_consulta` e `catalogo_indisponivel`. A sinalização deve reaproveitar o
rastro existente, com mudança coordenada pelo integrador; não criar log de
texto/prompt ou um segundo caminho de observabilidade. Enquanto isso não for
integrado, não declarar esse motivo observável em produção.

### 3.3 Relação com os chamadores

O experimental WhatsApp já passa a mensagem ao ranking. Web e WhatsApp antigo
passam `relato` só dentro do piloto 4A. Portanto, uma correção que age quando há
relato não alcança automaticamente o caminho padrão Web nem o fallback fora
do piloto. O integrador é responsável por decidir e testar esses chamadores,
incluindo landing/demo, antes de alterar seu contrato.

Recomendação: a pertinência de uma fonte de conversa não deveria depender da
flag de enriquecimento de Perfil/BASE2. Isso não autoriza desligar o piloto
ou alterar seus outros comportamentos. Reusar a decisão já existente de
necessidade de conhecimento quando o contrato daquele canal a fornecer, sem
chamar outro modelo para obtê-la. Evitar serializar a montagem Web apenas para
esperar uma decisão que hoje ocorre em paralelo; medir eventual custo.

### 3.4 Aprovação e revisão/hash

O integrador coordena `context.ts` e `orchestrator.ts`: excluir rascunhos dos
consumidores de família, inclusive ramo antigo/fallback, preservando uma prévia
isolada/autorizada. Alterar apenas a Web deixaria uma porta conhecida aberta.
O piloto tinha uso intencional de rascunho e testes que o exigem; a nova decisão
precisa atualizar seu contrato e regressão, sem fingir que isso era neutro.

Somente `ativo` não demonstra aprovação humana da revisão. A seleção em duas
fases também pode misturar corpo antigo com detalhes de uma edição concorrente:
a fase1 lê conteúdo, a fase2 lê detalhes por ID sem versão/status. Proposta
local de rastreabilidade: ler versão em ambas as consultas existentes e evitar
mesclar revisões divergentes; não acrescentar round-trip. Conservar ID,
versão e hash do conteúdo efetivamente montado no retorno/rastro coordenado.
Hash do conteúdo usado não é hash do PDF original nem recibo de aprovação.

A política diante de detalhe indisponível e retirada durante uma consulta em
andamento precisa ser explícita. Hoje há fallback para o núcleo da fase1;
não removê-lo silenciosamente. No mínimo, nunca juntar corpo de uma revisão
com detalhes de outra. Nenhuma garantia de revogar tokens já enviados ao modelo
é criada por esse desenho. A aprovação humana vinculada à revisão e a origem
integral dependem do fluxo editorial PEND-100.

## 4. Arquivos e responsabilidade da implementação futura

| Responsável | Escopo previsto | Fora deste escopo |
|---|---|---|
| Frente G04, após liberação do integrador | `lib/conhecimento/aderencia.ts`, `recuperar.ts` e testes desses módulos: ruído, evidência, abstenção, revisão na seleção | Não alterar Core, landing/demo, env, publicação ou banco |
| Integrador | Chamadores `context.ts`/`orchestrator.ts`, contrato dos consumidores e rastro compartilhado; conflitos de aprovação/ranking | Não atribuir prova operacional a testes locais |
| Curadoria / produto | Validar se as fontes selecionadas servem ao objetivo e revisar limites do corpus | Não “aprovar” pelo número de termos ou pelo status sozinho |

Reutilizados: consulta BP, metadados, filtro etário, ranking puro, detalhe das
unidades selecionadas e bancada por canal. Nada foi removido ou implantado
nesta etapa. Recuo previsto: diff funcional isolado e reversível; sem migração
ou conteúdo de produção alterados por esta proposta.

## 5. Testes exigidos antes da integração

1. Converter as três contraprovas em regressões: as BPs indevidas saem, as
   pertinentes permanecem, e nenhuma vaga é preenchida só para alcançar top-2.
2. Contrastes positivos de hostilidade verbal e transição, inclusive relatos
   curtos; não bloquear as unidades por ID. Não generalizar fala para leitura
   ou “entrar na brincadeira” para todo tipo de início.
3. Pedido genérico de exemplo, atualização de interesse, sugestão ainda não
   testada e relato de satisfação não fabricam problema novo para escolher BP.
4. Preservar os negativos existentes: bater porta ≠ agressão a pessoa, fronteira
   de palavra, conceitos distintos, candidato fora de faixa e outra skill.
5. Público/idade conhecido, adulto/infantil, idade desconhecida, mesmo ID em
   várias skills; qualquer alteração na política de idade é decisão separada.
6. Rascunho/ativo/arquivado em Web, experimental e ramo antigo/fallback,
   piloto off/teste/on e identidade dentro/fora da allowlist; fonte ativa
   legítima continua consultável. Prévia não vira permissão de publicação.
7. Duas fases: edição/arquivamento entre ranking e detalhe, leitura parcial,
   segunda consulta falha e ausência de detalhes; não misturar revisões e não
   confundir com acervo sem material. Hash corresponde ao conteúdo usado.
8. Bancada por canal com competição no corpus completo e inspeção do pedido
   inteiro; depois simulação real dos turnos afetados, avaliando a resposta.
   Modelo fixo prova transporte, não semântica.
9. Testes relacionados, typecheck/build quando aplicáveis à integração;
   comparação antes/depois de candidatos, consultas e contexto. Nenhuma nova
   chamada de LLM por causa do filtro; P50/P95 reais continuam em G00/G07,
   sem trocar milissegundos locais por latência percebida.

## 6. Pendências e veredito

PEND-100: aprovação/versionamento e ciclo de vida editorial. PEND-106/PEND-185:
proveniência e rastro. PEND-254: pertinência nos três turnos e integração dos
consumidores. Propostas de atualização ao integrador; nenhuma ficha central
foi editada por esta frente.

Na entrega inicial foram autorizados baseline e proposta em arquivos exclusivos.
A liberação posterior de implementação local está registrada na seção7.
Confirmação de produção: nenhuma nova. G04 não está encerrado; testes e leitura
corretos não liberam publicação nem substituem a revisão das simulações.

## 7. Implementação local liberada pelo integrador

Foram alterados somente `aderencia.ts`, `recuperar.ts` e seus testes diretos
em `apps/web/src/lib/conhecimento/`. O diff anterior da candidata em
`recuperar.ts`/teste foi preservado em
`outputs/g04-correcao-20261123/diff-anterior-recuperar.patch`; as instruções
editoriais anteriores sobre crenças e formato continuam no montador.

Mudanças efetivas:

- Pedidos de exemplo/conselho e termos genéricos deixam de criar assunto.
  `entrar` não se expande globalmente para início e palavra falada não se
  expande para alfabetização. Radical curto não casa som em somente.
- O sinal precisa de convergência no mesmo campo e âncora em título/quando
  usar. Tags de domínio e instruções genéricas no corpo não bastam.
- O recuperador exige o piso absoluto e descarta coincidência muito mais
  fraca que a principal (menos da metade da maior pontuação suficiente).
  Essa margem foi confrontada com o corpus de cenas/contrastes; não é medida
  de probabilidade, eficácia ou garantia de toda resposta futura.
- O ranking conserva o contrato de ordenar todos os itens; o recuperador
  deixa de completar o teto quando não há fonte pertinente. Não mudou a
  política de idade nem criou classificação por canal ou outra chamada de IA.
- As duas consultas existentes leem versão/status. Divergência explícita
  impede combinar corpo antigo com detalhes novos ou retirada conhecida.
  Leitura bem-sucedida que omite uma linha versionada/status conhecidos também
  descarta essa unidade; não confunde remoção com timeout. Falha real do detalhe
  conserva apenas o núcleo da primeira fase, com revisão não conferida.
  Legados sem versão continuam compatíveis, inclusive se faltar detalhe, e também
  não são marcados como conferidos. Não há garantia de revogação em voo.

Resultado do replay com os mesmos hashes de insumos, em `depois.json`:

| Caso | Seleção depois |
|---|---|
| C2 — brincadeira completa para fala | L02 + L03; sem hostilidade/pares/recreio |
| C3 — entrar na brincadeira com trens | L03; sem transição/recreio |
| C4 — relato de tentativa e satisfação | Nenhuma nova BP; abstenção de pertinência |
| Hostilidade explícita | BP de hostilidade continua consultável |
| Transição explícita | BP de transição continua consultável |
| Poucas palavras | L02 continua consultável |
| Pedido genérico de exemplo | Nenhuma BP forçada |

Uma primeira versão que só reduzia ruído substituiu as fontes ruins por pares/
recreio. Esses novos falsos positivos foram examinados antes da conclusão;
as guardas de cena/convergência e os testes incluem essa contraprova. Não se
considerou o problema resolvido apenas por retirar os três IDs anteriores.

### Contrato para os chamadores e o rastro

Retorno mantido: `Promise<BoaPraticaRecuperada[]>`. Novo callback opcional:

```ts
export type MotivoAbstencaoConhecimento =
  | "sem_pertinencia"
  | "revisao_indisponivel";
aoAbster?: (motivo: MotivoAbstencaoConhecimento) => void;
```

Só dispara quando o resultado inteiro fica vazio por aquela causa; descarte
parcial não vira falha global. `aoFalhar` continua separado para falha de
consulta. Limite zero não é reportado como falta de pertinência. Exceção no
callback não interfere na seleção.

Campos opcionais adicionados a `BoaPraticaRecuperada`, preenchidos pelo
recuperador: `versao: number|null`, `status: string|null`,
`hash_conteudo: string`, `revisao_conferida: boolean`. O hash é SHA256 canônico
de ID/revisão/status e campos efetivamente devolvidos; não é hash do PDF,
confirmação de uso semântico, recibo de aprovação humana ou prova de runtime.
`revisao_conferida=true` exige versão/status conhecidos e iguais nas duas
leituras. Uma fixture sem versão jamais recebe essa marca por suposição.

O integrador é dono dos chamadores/rastro e da retirada de rascunhos dos
consumidores de família. Esta frente não editou esses arquivos nem declarou
que status ativo significa aprovação humana da revisão.

### Provas locais e limites

Replay antes/depois preservado; o verificador exige os mesmos insumos para
comparar. Testes diretos de ranking/recuperação e suíte relacionada de
conhecimento foram executados; números finais e hashes ficam em
`outputs/g04-correcao-20261123/`. Typecheck completo sem incremental foi
executado com saída zero. O integrador repetirá o conjunto por canal sobre
o pacote congelado antes de liberar novas simulações.

O tipo de prova continua local: banco/modelo de teste, sem RLS de Postgres,
sem latência percebida e sem implantação. Os testes diretos são subconjunto
da suíte de conhecimento, não amostras independentes para somar. Não houve
commit, push ou publicação por esta frente.

**Veredito desta correção localizada: PASSOU COM RESSALVAS em desenvolvimento.**
Os casos examinados passaram nas guardas; a avaliação semântica com modelo
real, demais consumidores, build integrado, provas de produção e revisão de
Karina continuam obrigatórios. **G04 permanece sem fechamento operacional.**
