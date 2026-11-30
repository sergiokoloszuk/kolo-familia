# G02 — diário Web: baseline e proposta antes de alterar a ação

23/11/2026. Frente D, após a preparação congelada do Core v2-r2. Escopo desta
entrega: investigação e seis reproduções/controles em memória. Nenhum arquivo
funcional foi alterado; implementação aguarda revisão/liberação do coordenador.
Nenhum env, modelo, rede ou produção foi usado.

**Veredito dos controles de produto examinados: FALHOU.** A ação permite
substituir o relato por polimento, não comprova linhas afetadas em updates e
não valida o pertencimento do membro antes das tentativas de escrita. Os seis
testes passaram porque reproduzem os comportamentos e controles descritos;
isso não significa que G02 tenha passado.

## 1. Caminho real e fonte preservada da investigação

`app/(app)/registrar/diario/actions.ts::registrarDia` valida o formulário,
autentica família/acesso, procura e escreve check-in; depois classifica áreas
com `polir:true`, troca conquista/desafio pelos textos limpos, procura duplicata
e insere/atualiza o diário. Por fim agenda analytics e revalida páginas.

Função executada: SHA256
`c61d8d602d051035ec385d5fb1a0280e8f8e8ec9ee1a13436f804210a17ef0c2`.
O fragmento foi preservado em
`outputs/ayla-g02-diario-baseline-20261123/registrarDia-antes.ts.txt`; o
diagnóstico guarda também hash do arquivo completo. A função permaneceu igual
durante os testes. Outras funções do arquivo compartilhado não foram alteradas.

## 2. Seis provas executadas

Comando com saída zero:

```powershell
node node_modules/vitest/vitest.mjs run --config scripts/bancada/ayla-referencias/g02-diario-baseline.config.mts --reporter=json --outputFile=outputs/ayla-g02-diario-baseline-20261123/vitest.json
```

**6 testes passados, zero falhas de execução.** A classificação é controlada;
não estamos afirmando que o modelo real fez as inversões abaixo em produção.

| Caso | Observado na ação real | Veredito do controle |
|---|---|---|
| Polimento altera significado | “Não repetiu” pode ser gravado como “repetiu três palavras”; “ainda não experimentei” como “experimentou e ajudou”, quando o classificador devolve essa limpeza. RAW não fica em nenhum campo do registro gravado | FALHOU preservação de origem; prova de possibilidade no pipeline, sem estimativa de frequência |
| Fallback sem texto limpo + dois irmãos | Sem limpeza retornada, preserva conquista/desafio originais. IDs explícitos de Mila e Luna são mantidos nas respectivas linhas | PASSOU no limite do duplo; não prova resolução semântica de nomes ou RLS |
| Erro de escrita | `error` retornado pelo banco é propagado. Falha ao gravar diário pode deixar check-in já gravado | PASSOU propagação do erro; não há atomicidade entre os dois objetos |
| Update check-in com zero linhas | Remover a linha entre lookup e update deixa zero check-ins, mas a ação resolve, grava diário e revalida páginas | FALHOU recibo de escrita; ausência de erro não comprova alteração |
| Update diário com zero linhas | Remover a duplicata entre lookup e update deixa zero diários, mas a ação resolve e revalida páginas | FALHOU recibo de escrita; não retorna ID do diário salvo |
| Membro de outra família | A ação não consulta `membros_atipicos` antes de escrever. Com armazenamento controlado, tenta gravar família autenticada com ID de membro estrangeiro | FALHOU validação no limite da ação; não comprova exploração ou gravação no Postgres/produção |

Os cenários de zero linhas representam uma exclusão entre leitura e update no
duplo; não foram apresentados como transação/concorrência real testadas. O
arnês foi adaptado para `match`; o caso de duplicata usa os três campos não
nulos para não fingir validação da semântica SQL de null. Auth, Next/cache,
analytics, classificador e banco são controlados; `fetch` foi bloqueado.

As políticas 0002 lidas filtram por família nos registros. Isso não substitui
a validação explícita de que o membro pertence à mesma família; tampouco essa
leitura do schema é prova de um incidente em produção. Nenhuma família real
foi consultada.

## 3. Proposta concreta para revisão central

O coordenador delegou futuramente o arquivo inteiro `actions.ts` e os dois
consumidores `diario-form.tsx`/`registro-rapido.tsx`; nenhum deles foi editado
neste baseline. A liberação de implementação ainda será explícita depois da
revisão destas provas. Não há concorrência de edição do mesmo arquivo.

### Registrar o dia: origem, alvo e recibo

1. Validar/autenticar e conferir membro ativo da família antes de qualquer
   escrita; membro nulo só pode representar check-in sem diário infantil.
   Texto de diário sem alvo não deve desaparecer silenciosamente.
2. Gravar conquista/desafio/observação como relato original, sem substituir
   pelo resultado de `polir`. A classificação de área pode ser acessória;
   qualquer texto limpo retornado não recebe autoridade para mudar a fonte.
3. Conferir erro, ID retornado/linha afetada e vínculo de check-in e diário.
   Update zero linhas deve falhar. Erro na leitura de dedupe não autoriza
   inserir por falta de dado; tratamento de null precisa ser fiel ao banco.
4. Retornar `{ diarioId: string | null }`, com ID real após conferência.
   `null` significa check-in sem diário, não sucesso de um texto perdido.
   Não chamar uma proposta de Perfil se nenhum diário foi efetivamente salvo.
5. Preservar e comunicar o limite de parcialidade: erro após check-in não pode
   ser anunciado como registro completo. Retry deve respeitar identidade e
   conteúdo, sem duplicar. Não foi aprovada promessa de atomicidade sem RPC/
   transação; a extensão mínima será avaliada na implementação.

Se necessário, criar helper exclusivo `lib/kolo-vivo/confirmar-diario.ts` para
autorizar/ler a fonte do diário e conferir confirmações, reaproveitando os
helpers canônicos; não criar biblioteca, tabela ou segundo extrator.

### Propor atualização: reler o diário, não confiar no texto do browser

`proporKoloVivoDoDiario` deve receber o ID real do diário e o alvo, recarregar
o registro autorizado e compor a fonte a partir dos campos RAW gravados.
Nome/data/perfil do membro também vêm de leitura autorizada. O texto livre
enviado pelo cliente não será fonte de fatos nem substituto desse registro.

O contrato atual de `FonteFato` usa `id`, `alvo`, `papel`, `texto` e `em`:
ID estável `diarios:<uuid>`, papel família e data de criação do registro.
`em` é o nome do campo da API; “criado_em” era a descrição funcional, não um
argumento novo a inventar. A data de observação do episódio e o instante de
gravação continuam distintos. Campos declaradamente hipotéticos, como
possível gatilho, não viram fato de Perfil por compor uma frase.

A extração deve ser estrita, com fontes/alvo resolvidos no servidor. Os itens
mantêm o fato canônico e suas qualificações. Só camada infantil autorizada vai
à proposta desse fluxo; hipótese, sugestão, tentativa e resultado não são
promovidos a preferência confirmada pela revisão de uma caixa.

Reutilizar `registrarPropostasWeb` do coordenador com alvo, `via:web_diario`,
`referenciaId:diarioId` e conteúdos destinados ao Perfil. O retorno inclui
grupo/IDs e uma projeção mínima para a revisão visual; não devolver uma
autoridade que o browser possa editar e reenviar como fato confiável.

### Confirmar atualização: IDs, releitura e API canônica de quatro argumentos

`salvarKoloVivoDoDiario` deve receber diário, membro, grupo e IDs selecionados;
rejeitar payloads antigos com itens ricos como autoridade de escrita. Reler
diário/fontes e propostas com escopo via `carregarPropostasWeb`, conferindo
grupo, referência, família, membro, destino e estado. O conteúdo vem da fila
servidora, nunca dos valores escolhidos no browser.

Aplicar pela API central de quatro argumentos:
`aplicarContribuicoesNoMembro(supabase, alvo, itens, contexto)`. Contexto inclui
alvo/fontes, instante e identidade estável de operação, com confirmação
resolvida pelo servidor quando cabível. Conferir recibo antes de marcar a
proposta aplicada e confirmar ao usuário. Falha depois de aplicar precisa
permitir retry sem duplicar nem perder rastreabilidade. Item já aprovado não
deve ser reaplicado por um duplo clique ou resposta atrasada.

Não editar `propostas-web.ts`, `fato.ts`, `extrair.ts`, `incorporar.ts` ou o
novo helper canônico de C por conta desta frente; dúvidas de contrato voltam
ao coordenador/dono. Não usar o wrapper legado como atalho para contornar
fonte/procedência na confirmação.

### Consumidores UI e erro parcial

Os dois formulários passam a usar `diarioId` do recibo. Atualização do Perfil
só é oferecida quando houver diário real. Estado da proposta conserva os IDs
do membro/diário/grupo que originaram a revisão, mesmo que a pessoa troque a
seleção visível enquanto a requisição está pendente. A seleção envia refs,
não objetos de fato. Dados de exibição continuam em linguagem comum, sem
expor detalhes internos do pipeline à família.

“Registro salvo” e “Perfil atualizado” têm resultados separados. Falha de
extração/proposta depois do diário salvo não deve apagar esse recibo nem pedir
para recriar o diário. Falha ao guardar Perfil não pode mostrar sucesso. Sem
seleção, dispensa/adiamento não é tentativa de aplicação e não inventa recusa
de todo o cuidado.

## 4. Provas exigidas depois da implementação

Transformar os contraexemplos em regressões positivas, preservando o baseline:
RAW mantém negação/incerteza mesmo com classificador adversarial; diário e
check-in têm recibos reais; erro/zero linhas nunca viram sucesso; membro
estrangeiro/inativo é bloqueado antes de escrever; dois irmãos permanecem
isolados. Testar recarregamento da fonte, modo estrito, seleção adulterada de
IDs/grupo/diário, payload rico rejeitado e replay da confirmação sem duplicata.

Acrescentar teste dos dois consumidores e seus estados de sucesso parcial,
erro e troca de alvo pendente. Tipos/regressões integrados seguem o protocolo.
RLS/Postgres/concorrência e prova publicada continuam gates próprios; uma suíte
local verde não os encerra. Nenhum envio externo faz parte dessa validação.

## 5. Passagem de fase

| Item | Situação |
|---|---|
| Confirmado em produção | Nada novo; produção não foi acessada |
| Somente baseline local | Seis reproduções/controles da ação real, função/hash preservados, proposta e ownership definidos |
| Falhas identificadas | Origem substituível por IA, updates sem recibo e alvo não conferido no limite da ação; parcialidade entre objetos |
| Pendente | Revisão/release central, implementação coordenada, regressões e provas de integração/produção |
| Próxima fase liberada? | Proposta está concreta para revisão; app ainda não foi editado e depende da liberação do coordenador |

Artefatos: `outputs/ayla-g02-diario-baseline-20261123/diagnostico.json`,
`vitest.json` e fragmento da função. Nenhuma ficha central foi editada; os
achados devem ser reconciliados pelo integrador na missão G02/PEND-254 e
pendências de integridade/identidade pertinentes.
