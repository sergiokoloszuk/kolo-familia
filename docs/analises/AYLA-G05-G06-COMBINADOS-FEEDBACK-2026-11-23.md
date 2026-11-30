# G05/G06 — combinados reencontráveis e feedback com significado

23/11/2026. Frente E. Escopo: INVESTIGAR e PROPOR, sem implementação funcional,
rede, env ou produção. Dona das decisões de produto: Karina. Integração e fichas:
agente central. Relações: PEND-004, PEND-018, PEND-023, PEND-110, PEND-217,
PEND-218 e PEND-254.

**Veredito da preparação: PASSOU COM RESSALVAS. G05/G06 permanecem abertos.**
Foram identificadas peças reaproveitáveis, limites de semântica e um corpus
para provar a jornada. Não existe, por esta entrega, uma área de combinados
implementada nem coleta de estrelas ligada às conversas. Algumas peças atuais
têm contraexemplos de persistência/rótulo que precisam ser tratados antes de
serem usadas como garantia. Nenhuma próxima fase dependente está liberada como
se os gates estivessem concluídos.

## 1. Resultado que a família deve perceber

“Eu sei o que escolhi experimentar, para qual filho, e consigo reencontrar e
mudar isso. A Ayla lembra do que foi combinado e do que realmente aconteceu,
sem me cobrar o que recusei ou dizer que funcionou só porque gostei da ideia.”

A inspiração do Caderno de Pistas e a proposta anterior permanecem em
[parecer de combinados](AYLA-CADERNO-DE-PISTAS-E-COMBINADOS-2026-11-23.md).
Este relatório não repete nem reinterpreta o PDF; examina a sustentação técnica
e o contrato de produto. Todos os casos adiante são fictícios.

## 2. O que existe e o que pode ser reutilizado

As constatações desta seção são de código/schema. Nenhuma foi confirmada em
produção pela frente E. Existência de arquivo não prova ativação ou uso.

| Peça e caminho real | Capacidade existente | Reutilização / limite |
|---|---|---|
| `planos`, migração 0036; `/planos` e `/planos/[id]` | Família/membro/conversa de origem, seções, listagem por criança, leitura posterior, impressão, ajuste/exclusão | Reutilizar navegação, seleção de membro, autorização e padrões de leitura. Plano completo não é um ajuste pequeno aceito |
| Migração 0037; `planos/actions.ts::registrarResultadoPlano`; `plano-resultado.tsx` | Resultado `funcionou/parcial/nao_funcionou/nao_testou`, comentário textual, data e edição no app | Semântica de resultado e “ainda não testei” é útil; `resultado_nota` é TEXT, não escala de estrelas. Falta contrato completo de aceite/recusa e tentativas por episódio |
| `lib/ia/plano.ts::carregarAprendizado` | Lê resultado/comentário de planos anteriores por família/membro para a geração seguinte | Padrão de retorno à orientação existe, mas depende do artefato Plano; não comprova memória de todo combinado da conversa |
| `conducao/estado-do-turno.ts::apurarEstadoDoTurno` | Lê último plano e distingue conhecido/nenhum/não rastreado; compõe bloco do turno | Reusar distinção de falha/ausência e escopo. Não chamar registro de plano de aceite de uma recomendação. Comentário é exposto como `nota`, com tipo declarado numérico e valor real textual |
| `rotinas`, migração 0075; `ayla/rotina-feedback.ts` | Resultado e seguimento de rotina; classificação de retorno para orientar ajustes | Rotina gerada, tentativa e resultado continuam separados. Classificação lexical tem contraexemplos em G02; não usá-la como prova suficiente de tentativa/êxito |
| `feedback_beta`, migração 0008; `painel/nps-actions.ts` | NPS de 0–10, comentário/contexto, conferência de erro da escrita | Manter como NPS. Não reaproveitar coluna como 1–5 estrelas. `NpsBanner` foi localizado somente na definição; não foi encontrado chamador em `apps/web/src` |
| `feedbacks`, migração 0056; `/ajuda/actions.ts` e `/dashboards/feedback` | Fila textual de elogio/sugestão/reclamação/dúvida, status nova/respondida/implementar/arquivada; ação de status restrita a Admin | Reutilizar a fila qualitativa e o trabalho de revisão. Não contém escala 1–5 nem vínculo obrigatório com o turno/membro/estratégia. Origem `ayla` admitida no schema não comprova um gravador ativo na conversa |
| `ayla_aprofundamento_ofertas`, migração 0090 | Referências às falas, estados operacionais, escolha atômica de ramo, expiração | Reusar o padrão de rastreabilidade e transição condicionada. Não usar suas linhas como combinados: expiram, têm opções de aprofundamento e permissões destinadas a outro fluxo |

**Plano WhatsApp continua suspenso.** `plano-disponibilidade.ts` e a PEND-217
definem a suspensão de oferta, promessa, geração, PDF/link e seguimentos do
artefato nesse canal. Esta proposta não altera flag nem chama esses caminhos.
Planos antigos e criação manual do app preservam seu significado.

### Por que não basta gravar um combinado como plano vazio

O schema de Planos conserva seções de um artefato. A página `/planos/[id]`
trata `secoes.length===0` como “montando” e mostra o poller. Um ajuste pequeno
sem seções, inserido ali apenas para reaproveitar a lista, pareceria uma
geração incompleta. O estado do turno também o leria como plano em
acompanhamento. Isso mistura duas semânticas e pode encostar no fluxo suspenso.

Recomendação para M05: preservar Planos e reaproveitar seus padrões, com um
registro próprio de **combinado aceito** ligado à conversa, membro e recursos
existentes. Antes de criar migração, confrontar todos os schemas/consumidores e
decidir a extensão mínima: não há migração nem nova tabela aplicada neste
relatório. A insuficiência constatada é do ciclo de vida atual de Plano para
representar esse novo objeto, não da biblioteca de conhecimento da Ayla.

## 3. Estados e dados mínimos

As dimensões são independentes; não converter todas numa coluna ambígua de
“status”. Reaproveitar o contrato da
[investigação G02](AYLA-G02-ESTADOS-E-PERDAS-2026-11-23.md).

| Dimensão | Valores / distinções necessárias | Regra |
|---|---|---|
| Recomendação | recomendada, sem resposta, aceita, recusada, ajustada | Só aceite inequívoco permite acordo ativo; recusa não é tarefa pendente |
| Combinado | ativo, pausado, encerrado; versão/alteração | Ajuste escolhido, alvo, origem e data de aceite; edição preserva o anterior e prevalece nas leituras seguintes |
| Execução | não experimentada, planejada, tentativa relatada, interrompida | Aceitar tentar não prova execução. Tentativa pode ocorrer sem oferta prévia da Ayla |
| Resultado | desconhecido, ajudou, parcial, não ajudou, não observado | Ligado à tentativa/período/contexto. Não atribuir eficácia à simples permanência ou ao gosto pela resposta |
| Observação | sinal escolhido, relato concreto, período, apoio usado | “Esperou dois minutos comigo” não vira “aprendeu a esperar sozinho” |
| Feedback da conversa | utilidade percebida, viabilidade, satisfação 1–5 opcional, motivo | Não é NPS nem resultado da estratégia; cada medida possui alvo e definição próprios |

Contrato lógico mínimo do combinado: identificador, família, alvo explícito
(membro ou contexto familiar), tema, ação escolhida, limites/apoios práticos,
sinal observável, versão/estado, fonte do aceite e datas. Prazo é opcional.
Tentativas/resultados têm seu próprio relato/data e relação com a versão do
combinado. Referência a um material só existe depois de o ID ser real.

Uma recomendação recusada pode manter um registro mínimo de decisão, quando
necessário para não insistir, ligado ao contexto. Não aparece na lista de
“seus combinados ativos”. Evitar armazenar texto sensível repetido só para
contar recusas. A pessoa pode corrigir ou pedir retirada conforme o fluxo
de memória/dados; a política detalhada continua na M02.

## 4. Jornada proposta na conversa e no app

1. Ayla usa Perfil, contexto e tentativas já conhecidas; ajuda no tema em foco.
   Pode propor um ajuste ou só acolher. Não precisa transformar cada conversa
   em combinado.
2. A família escolhe, ajusta ou recusa. “Sim” só resolve a proposta com referente
   inequívoco; não confirma simultaneamente criar cartões, guardar acordo e
   dar uma nota. Se houver ambiguidade que altera uma ação persistente, resolver
   uma única decisão necessária.
3. Salvar exige resultado conferido, alvo correto e leitura do registro. Só
   então a Ayla confirma e a interface oferece acesso direto. Um timeout não
   pode gerar duplicata numa nova tentativa.
4. A área “Combinados com a Ayla” é encontrável pela navegação habitual e pelo
   contexto da conversa. Lista por membro/contexto familiar, com ativos
   destacados e acesso a pausados/encerrados. Não depende de palavra mágica
   ou de buscar um balão antigo do WhatsApp.
5. O cartão mostra ação escolhida, sinal a observar, estado e último relato.
   Oferece “Ainda não tentei”, registrar como foi, ajustar, pausar e encerrar.
   Uma nota de satisfação, quando solicitada, fica em pergunta própria.
6. Amanhã, o app reabre o mesmo registro e a Ayla recupera o resumo pertinente
   com ID/versão/estado. Sem tentativa, ajuda a reduzir ou trocar a proposta;
   com resultado negativo, revê uma variável. Sem retorno, não inventa fracasso.

Não há lembretes, cron ou mensagens proativas criados por esta proposta. Um
período sem conversa não encerra nem reativa acordo automaticamente. A
retomada depende do pedido e da relevância, sem checagem insistente a cada turno.

## 5. Feedback e 1–5 estrelas sem engessar a conversa

Proposta de ocasião: pedir retorno quando já houve ajuda suficiente para a
pessoa avaliar, ou quando ela espontaneamente comenta a qualidade. Durante
crise, urgência, investigação ainda insuficiente ou relato de indisponibilidade,
priorizar a ajuda. Não inserir avaliação como condição para continuar.

“Isso fez sentido e cabe na sua rotina?” pode orientar o próximo passo sem
abrir uma pesquisa formal. A nota opcional mede a conversa: “Se quiser, de 1 a
5, quanto essa conversa te ajudou?”. Uma pergunta não precisa carregar também
resultado da criança, avaliação clínica e um compromisso.

Frequência proposta: no máximo um convite ativo por episódio de ajuda, com
supressão de repetição após resposta, recusa ou adiamento. Considerar o último
convite e a disponibilidade da pessoa, sem calendário obrigatório ou nova
solicitação a cada resposta. Uma contribuição espontânea continua possível.
Parâmetros de frequência precisam ser configuráveis e validados no corpus;
não foram codificados ou aprovados como cron nesta etapa.

### Captura e interpretação

- Botões de 1–5 podem enviar ação estruturada com ID da interação e versão da
  pergunta. O texto continua aceito; não obrigar a família a usar formulário.
- Na conversa, só registrar nota quando a intenção avaliativa e o alvo estão
  claros. “Dou cinco estrelas para essa resposta” é explícito mesmo sem convite
  anterior. “5 a 1”, “ela tem cinco anos”, “quero cinco cartões” e números de
  opções não são avaliação.
- “Sim” a uma oferta, silêncio, emoji ou “vou pensar” não são nota. Se uma
  resposta ambígua realmente impedir uma ação pedida, esclarecer o mínimo;
  caso contrário, continuar sem inventar avaliação.
- Recusar a pesquisa é permitido e não reduz acesso nem provoca insistência.
  Guardar no máximo o necessário para respeitar essa decisão.
- Um erro de escrita mantém a nota não confirmada e recuperável, sem “obrigada,
  registrei” ou perda silenciosa. Retry precisa conservar a interação certa e
  não criar duas avaliações acidentais.

### Como o retorno altera o cuidado e o produto

“Não ajudou” exige descobrir o que faltou e mudar conteúdo/formato ou uma
variável da orientação; não repetir a mesma resposta com outras palavras. A
família pode preferir responder ao motivo em texto ou não aprofundar.
O retorno fica ligado ao turno/tema, à versão da conversa e, quando pertinente,
ao combinado/material. Revisão de produto pode usar a fila qualitativa
existente, com deduplicação e controle de acesso, para registrar problema,
ação responsável, versão alterada e nova verificação.

Não há autoalteração do Core nem recompensa para pressionar por cinco
estrelas. A satisfação é um sinal entre utilidade, viabilidade, segurança,
continuidade e resultados relatados. Médias não escondem falha crítica.

Indicadores propostos e denominadores: convites oferecidos, respondidos,
recusados/adiados, distribuição 1–5 e motivos; acordos aceitos/ajustados/pausados;
tentativas relatadas e resultados por contexto. Sem resposta não é nota zero,
aceite não é tentativa, artefato gerado não é visto e nota positiva não é
eficácia. Informar tamanho de amostra e viés de resposta antes de generalizar.

## 6. Passagem para rotina, história e avatar

| Destino | O que deve acompanhar | O que não se pode inferir |
|---|---|---|
| Rotina visual | Membro, ajuste aceito, passos/apoios acordados, preferências atuais confirmadas e referência ao combinado | Gerar cartões não comprova que a criança os usou nem que a família aceitou toda a orientação |
| História | Membro, situação/objetivo escolhido, comunicação e interesses pertinentes, possibilidade de revisão | História ensaiada não é evento ocorrido; personagem não revela pensamento real da criança |
| Avatar | Membro e preferências de representação autorizadas, revisão visual e destino de retorno | Aprovar aparência não confirma diagnóstico, interesse, combinado ou resultado; não derivar aparência de livro comportamental |

Manter a divisão da PEND-218: quando houver ponte publicada e provada, WhatsApp
usa texto/áudio e a Web permite conferir/editar/gerar; avatar opcional. Estado
do combinado e do artefato são separados. Se o combinado foi salvo, mas a
imagem falhou, mostrar a falha recuperável do recurso sem apagar o acordo ou
afirmar que cartões ficaram prontos. A prova deve incluir reabertura no membro
correto, edição, falha/retry e retorno à intenção original, sem recontar tudo.

## 7. Diagnóstico executado nas peças atuais

Comando executado com saída zero:

```text
node node_modules/vitest/vitest.mjs run --config scripts/bancada/ayla-referencias/g05-g06.config.mts --reporter=json --outputFile=outputs/g05-g06-20261123/vitest.json
```

**Seis testes passados, zero falhas.** Eles comprovam componentes atuais, não
uma implementação do desenho acima. Nenhum algoritmo novo de estrelas ou
combinados foi criado para passar nesses testes.

| Prova | Observado | Implicação |
|---|---|---|
| Action real de resultado de plano | `nao_testou` e comentário textual persistem separados em banco em memória | Boa semântica a reaproveitar, sem transformar comentário em estrelas |
| Plano inexistente | `registrarResultadoPlano` devolve `ok:true` após update de zero linhas | Conferir apenas `error` não comprova registro afetado; futura escrita crítica precisa retorno/leitura do registro |
| Erro real devolvido pelo duplo do banco | Action devolve falha; dado não é marcado como salvo | Controle positivo de propagação de erro |
| NPS real | Persiste `nps:5`, sem campo estrelas | Cinco no NPS continua sendo cinco na escala 0–10, não cinco estrelas |
| NPS fora da escala / erro de insert | Validação rejeita 11; erro de escrita é propagado | Controles positivos; não provam coleta vinculada à interação da Ayla |
| Estado do turno | Comentário textual “Foi 5 a 1 no jogo…” chega ao campo declarado numérico e ao bloco como “nota Foi 5 a 1…” | Não houve conversão automática para estrelas, mas o tipo/rótulo atual não deve ser reaproveitado como avaliação numérica |

As três fontes executadas são idênticas ao HEAD `5003f3c`; hashes completos
em `outputs/g05-g06-20261123/diagnostico.json`. Auth, cache e banco são
controlados; `fetch` foi bloqueado. Não foram exercitados RLS/Postgres,
concorrência, UI ou transporte. A frente C já reproduziu contraexemplos de
classificação lexical de tentativa/resultado; não repetidos aqui como se
fossem prova nova da trajetória inteira.

## 8. Corpus de aceitação e prova do dia seguinte

| Caso | Prova exigida antes de passar |
|---|---|
| Orientação sugerida sem aceite | Nenhum combinado ativo; Ayla pode continuar ajudando |
| “Sim”, após uma oferta única de ajuste | Aceite com referente, versão e alvo corretos, escrita conferida e link real |
| “Sim”, após oferta ambígua de cartões/acordo | Não executar duas ações por um referente indefinido |
| “Não quero usar cartões” | Recusa respeitada; não vira tarefa, atraso ou oferta repetida |
| “Aceito tentar amanhã” | Acordo ativo/planejado; sem tentativa ou resultado inventado |
| “Você disse que ajudou, mas eu não tentei” | Não experimentada; não classificar como sucesso |
| “Usei ontem, ajudou só na entrada” | Tentativa e resultado parcial com contexto; ajustar a fila, sem apagar o que ajudou |
| “Gostei da ideia, cinco estrelas” | Satisfação da conversa; execução/resultado continuam desconhecidos |
| “5 a 1 no jogo”, idade ou quantidade | Não registrar avaliação; conversa continua no assunto |
| Recusa ou adiamento da nota | Não cobrar resposta nem repetir o convite no mesmo episódio |
| Falha de escrita, zero linhas, timeout e retry | Não confirmar salvo; repetição não duplica nem altera outro membro |
| Dois filhos e duas famílias | UI, link, consulta, edição e retorno da Ayla preservam alvo/permissão; acesso cruzado recusado |
| Pausa/encerramento e inbound antigo | Resposta atrasada não reativa acordo; versão vigente prevalece |
| Amanhã pela navegação normal | Família reencontra mesmo ID e estado; não depende de lembrar palavra-chave |
| Amanhã pela conversa em outro canal | Ayla recebe resumo do acordo pertinente e último resultado, sem perguntar tudo de novo |
| Rotina/história/avatar com falha e retorno | Material vinculado ao mesmo membro; erro recuperável, versão aprovada e reabertura preservadas |
| “Não ajudou” e correção posterior | Próxima orientação muda; retorno não permanece só numa fila que a conversa não lê |

Próxima etapa deve executar esse corpus no caminho integrado correto,
incluindo uma retomada no dia seguinte ou intervalo equivalente explicitamente
declarado. Bancada de componentes, desenho de cartão e arquivo existente não
substituem a jornada. Teste humano WhatsApp respeita o protocolo real e canal
interno autorizado; esta proposta não autoriza disparos.

## 9. Dependências, performance e fechamento

G02 fornece natureza, origem, recência e estados; G03 define a condução sem
roteiro rígido; G04 entrega referências pertinentes; G05 implementa acordo e
vínculos dos materiais; G06 coleta e devolve feedback ao caso e ao produto.
G07 compara integração/regressão/latência, G08 exige revisão de Karina e G09/G10
comprovam configuração e funcionamento publicado. A investigação G00 continua
obrigatória; esta frente não lhe acrescenta prova operacional.

Leitura proposta: resumo curto dos acordos relevantes, IDs/versões/estados,
sem carregar a lista inteira nem criar uma chamada adicional ao modelo por
turno para resumir. Escrita conferida e análise agregada podem ter marcos
separados da geração, sem confirmação antecipada. Medir primeira resposta
útil, salvamento, leitura seguinte, custo e resposta completa; não atribuir
impacto zero antes de medir.

| Fechamento | Situação |
|---|---|
| Confirmado em produção por esta frente | Nenhuma prova nova; produção não foi acessada |
| Somente desenvolvimento | Inventário de schemas/caminhos, proposta de estados/jornada e seis reproduções/controles |
| Pendente | Implementação de combinados/estrelas, persistência robusta, consulta seguinte, isolamento/RLS, corpus integrado, UX e latência |
| Próxima fase liberada? | Preparar proposta técnica mínima e casos de teste; não declarar G05/G06 concluídos nem liberar publicação |
| Publicação, rollback e limpeza | Nenhum deploy/migração/dado externo criado; somente artefatos locais fictícios |

Pendências sugeridas ao integrador: atualizar PEND-023/PEND-254 com os estados,
medidas e corpus; preservar a suspensão da PEND-217 e as provas separadas de
PEND-004/PEND-218. PEND-110 não é encerrada por esta proposta: satisfação D3 é
outra ocasião e ainda exige respostas reais e ação sobre as ruins. Relacionar
os contraexemplos de zero linhas e rótulo de nota à ficha de persistência/
feedback existente ou abrir uma ficha específica, sem corrigir em silêncio.
Nenhuma ficha foi editada por esta frente.

Arquivos exclusivos criados: este relatório,
`scripts/bancada/ayla-referencias/g05-g06.config.mts`,
`scripts/bancada/ayla-referencias/g05-g06.test.mts`,
`outputs/g05-g06-20261123/diagnostico.json` e `vitest.json`.
Nenhum arquivo funcional ou documento central existente foi modificado.
