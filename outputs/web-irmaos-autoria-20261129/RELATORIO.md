# Web — irmãos, autoria e portas de registro

29/11/2026 · branch `codex/dashboard-demo-20261201`.
Baseline: `36a4ba969b06df0954cc657c50e3ea7cbf0a4d76`. Durante o trabalho, o integrador publicou somente sua fatia independente do Lúdico na branch; HEAD observado ao fechar: `5bafbefe8f2e840caee1110b54f6dc8bb78e5080`. As alterações deste relatório permanecem locais, sem commit/deploy deste agente.

**Veredito de fechamento integrado: FALHOU nesta rodada.** Os 27 testes focais passam, mas a regressão apresenta 58/59 por uma asserção histórica incompatível com a mudança autorizada, preservada a pedido do integrador. A homologação G02 e a prova semântica das conversas continuam pendentes.

## FATO — o que ocorreu no ensaio QA

Fonte recebida: `outputs/ayla-preview-config-20261129/CINCO-CONVERSAS-ANTES.json` e `.md`. Caso focal `ea11a6ca-845e-4b76-b107-78b1a80c083d`, seis mensagens:

- Mensagem 2, assistant: oferece montar uma estratégia.
- Mensagem 3, user: muda explicitamente para Lia.
- Mensagem 5, user: retorna a Teo e pergunta o que havia sido combinado.
- Mensagem 6, assistant: atribui à mãe um combinado que era uma oferta anterior da própria Ayla.

`context.ts → assemblePrompt → provider` preservam `user` e `assistant`. A oferta ainda estava na janela de seis mensagens ao responder à mensagem 5. Portanto, este caso comprova **erro semântico de aplicação**, não inversão técnica de papel ou corrupção comprovada do Perfil. A frente de voz recebeu o achado e controla sua correção no prompt existente; este agente não editou esse prompt.

Na leitura das portas de registro foram reproduzidas brechas adicionais: o extrator Web aceitava citação de fala assistant porque a fonte normalizada era a transcrição completa; a confirmação aceitava textos enviados pelo cliente sem comprovar sua fonte e seu alvo. Isso foi demonstrado em fixtures, não em dados de famílias reais.

## FATO — baseline antes da edição

`BASELINE.json` conserva hashes e quatro oráculos; `ANTES.json`: **0/4**.

1. Citação literal de uma promessa da Ayla era aceita em proposta familiar.
2. Citação sobre Lia podia produzir proposta para Teo, mesmo com nome trocado pelo modelo.
3. Chamada direta à confirmação, sem fonte, gravava no Perfil; esperado era preservar os dois membros.
4. Contexto não expunha a divergência entre o alvo explicitamente mencionado e o membro fixado na conversa.

O primeiro comando de teste teve erro de sintaxe no mock e não executou casos. Ele foi corrigido antes do congelamento acima. Os resultados 0/4 referem-se à execução válida, anterior ao patch funcional.

## FATO — arquivos e correção mínima

| Arquivo | Mudança | Dependência |
|---|---|---|
| `apps/web/src/lib/ia/context.ts` | Acrescenta ID na mesma consulta de elenco e deriva `alvoDoRelato` efêmero. Não altera o membro da conversa. | Projeção do campo no `prompt.ts` feita pela frente de voz. |
| `apps/web/src/lib/kolo-vivo/fontes-conversa.ts` — novo neste checkout | Reaproveita a janela determinística da candidata C2 anterior: user é fonte, assistant é contexto. Usa o resolvedor existente de membro com adaptação de tokens do nome; referências compartilhadas permanecem ambíguas. Valida papel, citação e membro na linha original. | Não incorpora recibos, migrações ou o aplicador integral da candidata anterior. |
| `apps/web/src/app/(app)/conversar/actions.ts` | `proporAtualizacao` usa fonte familiar e modo estrito somente neste caller; a proposta inclui ID/data/citação/natureza. `confirmarAtualizacao` relê a fonte por família/conversa, passa pelas guardas existentes e confere alvo antes de qualquer escrita. Exige erro ausente e linha devolvida pela gravação. | A UI atual preserva os objetos ao selecionar/reencaminhar; não foi editada. Clientes antigos sem os campos de fonte precisam preparar novamente a proposta. |

Contrato `ctx.alvoDoRelato`:

```ts
{
  estado: "foco" | "outro_membro" | "ambiguo" | "sem_referencia";
  membroId: string | null;
  nome: string | null;
  citados: string[];
}
```

Lia citada em conversa de Teo gera `outro_membro`; foco persistido continua Teo. Duas referências ou ausência de referência sem foco não selecionam o primeiro filho. Nomes QA com prefixo compartilhado são diferenciados por tokens únicos, sem regra especial para o prefixo QA. A regex usa a propriedade Unicode real de letras e tem negativo para correspondência dentro de outra palavra.

### Citação não é autorização para inventar uma paráfrase

Um ID e uma citação reais, por si só, não provam o texto que o modelo propôs. Por isso, nesta fatia conservadora:

- Texto livre gravável é a **citação literal familiar**, e não uma paráfrase arbitrária. Isso vale tanto para `koloVivo` quanto para `fatos` retornados.
- Interpretação familiar recebe ressalva fixa; relato sobre si recebe identificação do adulto. Hipótese da Ayla não é aceita como fato.
- Confirmação exige exatamente esse valor derivado, além de ID, data, papel e alvo da fonte. Trocar o texto por outro, mesmo conservando ID/citação legítimos, reprova.
- Seletores fechados só passam quando a citação literal já é uma opção válida. Não se grava frase longa num enum.
- Conquista/desafio no contrato legado são strings sem envelope: só passam quando o texto literal é comprovável em relato familiar do membro correto. Paráfrase sem âncora não é promovida a resultado.

O preço dessa proteção é uma limitação concreta: algumas paráfrases/seletores legítimos deixam de ser propostos. A edição explícita do Perfil segue disponível pelo fluxo existente. Resolver isso com representação durável e revisão de propostas pertence à conciliação C2; não foi criado outro mecanismo de memória.

## FATO — testes e resultado

| Prova | Resultado |
|---|---|
| Quatro negativos congelados | Antes 0/4; depois 4/4 |
| Suite focal completa, modelo falso e banco em memória | **27/27** |
| Positivo de proposta → confirmação → leitura posterior | Passou; irmã preservada e só uma chamada ao mock do extrator |
| Texto fabricado com fonte/citação válidas; negação invertida pelo modelo | Bloqueado / negação preservada |
| Fonte excluída, papel alterado, data adulterada, outra família ou irmã | Bloqueados antes da escrita |
| Erro de escrita e zero linha retornada | Sem falso sucesso |
| Replay da confirmação de Perfil | Sem duplicar o texto anexado |
| Nomes simples e QA compostos, ambos citados, prefixo compartilhado, nenhuma referência sem foco | Sem seleção arbitrária |
| Regressões `extrair`, `crencas-memoria`, `plano-contexto-unico` | **58/59** |
| Lint dos três arquivos funcionais | Zero erros. `context.ts` mantém três avisos de variáveis/tipo não utilizados (`KOLO_VIVO_FIELDS_FAMILIA`, `boasPraticasResult`, `BoaPraticaRow`); actions/helper sem mensagens. Baseline por stdin anexada. |
| `git diff --check` | Saída 0 |
| Typecheck da árvore em trabalho | Execução final `tsc --noEmit --incremental false`: saída **0**. Execução anterior apontou nulabilidade em `app/api/conversar/stream/route.ts:70/77`, tratada pela outra frente; este agente não editou a rota. Os erros novos anteriores em helper/actions foram corrigidos. |

A regressão restante é `conhecimento/extrair.test.ts:348`: o teste exige que a Web nunca passe `modo: "estrito"`. A missão autorizou esse modo no caller de conversa. A asserção original foi preservada a pedido do integrador; não foi excluída ou alterada para declarar 59/59. O default compartilhado e outros chamadores não foram alterados.

Fixtures e modelo são falsos; não houve consulta ao banco real nem geração pelo modelo real. Os testes verificam o caminho de código que trata as entradas estipuladas; não provam a qualidade da resposta gerada.

## INFERÊNCIA — efeitos e limites de C2

- O contexto não acrescenta consulta ou chamada ao modelo: reutiliza a leitura de membros. A proposta acrescenta uma leitura de membros; a confirmação acrescenta duas leituras, em paralelo, para fontes e membros. Não foi medida a latência real.
- Na extração manual, a janela familiar e o contexto recente têm limites independentes de 8.000 caracteres. Isso pode aumentar o texto enviado em relação ao corte único anterior, inclusive com repetição das falas familiares entre blocos. Não foi medido token/custo/tempo com modelo real; preservar a autoria não prova ausência de impacto no orçamento. Esse limite deve ser conciliado antes de liberar a fatia no Preview, sem esconder a duplicação.
- Fontes são conferidas no momento da operação, mas a procedência por fato ainda não é armazenada de forma durável pelo writer legado. O timestamp do domínio inteiro e os demais writers continuam sob G02.
- A leitura existente de mensagens não tem paginação completa garantida; os controles cobrem as linhas devolvidas. Conversas acima do limite do servidor e timestamps empatados exigem a investigação C2 própria.
- A classificação de campo/natureza continua dependendo do extrator. Valor literal impede inventar conteúdo, mas não prova relevância de toda citação ou boa classificação semântica.
- Correção/reescrita completa de domínio, exclusão concorrente entre conferência e escrita, alterações parciais entre Perfil/família/diário e replay transacional não estão homologados. Não foram acrescentadas tabelas, transações ou recibos nesta fatia.
- O replay testado refere-se ao append do Perfil. Não é prova de idempotência integral do diário legado.
- A origem de dados já existentes não foi retroativamente atribuída à família, e nenhum registro legado foi alterado.

## PROPOSTA — próxima prova e reversão

Manter a candidata local separada da validação/publicação do Lúdico. Após integração autorizada com a frente de voz, repetir os mesmos turnos QA para conferir autoria da oferta, separação de Lia/Teo e linguagem de hipóteses. Exercitar Guardar no Perfil em banco descartável e conferir payload real da UI, leitura posterior e rejeição de proposta antiga.

Conciliação necessária: decidir como atualizar a asserção de compatibilidade histórica, completar a prova de typecheck com a outra frente e resolver os limites C2 acima. Nenhum gate encerrado por esta entrega.

Rollback: retirar somente os deltas de `context.ts`, `conversar/actions.ts` e o helper novo, conciliando a projeção do campo com a frente de voz. Não restaurar a árvore inteira, que contém trabalho independente do Lúdico. Nenhuma migração, flag, dado real, Stripe ou produção foi alterado.

PEND-018 consultada. Nenhuma ficha editada pelo subagente; os achados e limites devem ser associados pelo integrador à ficha existente. A pasta desta entrega contém somente testes, relatórios e metadados fictícios. Não há baixa de C2/G02 ou prova nova em produção.
