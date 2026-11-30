# IA e conversa persistida do Plano V5.1 — laboratório

**Veredito: PASSOU COM RESSALVAS no código/testes locais. Não homologado com modelo real nem publicado. Gates de voz continuam abertos.**

Relacionar à **PEND-217** (Plano Web V5.1 parcial no Preview; WhatsApp suspenso/pendente) e às fichas de memória/segurança já acompanhadas pelo root. A implementação não religa oferta ou entrega de Plano no WhatsApp e não dá baixa por teste local.

## FATO — defeitos confirmados e mudanças

- O chat passava JSON da ficha como último pedido e recebia histórico arbitrário do navegador. `gerador.ts` agora usa a **fala atual** como `userInput`, histórico de papéis reais vindo do servidor, núcleo/identidade/voz compartilhados via `assemblePrompt`, seletor canônico e contexto do membro. O chat não acrescenta classificador/modelo. O caminho estruturado continua no montador existente.
- O histórico inteiro aparecia duplicado no JSON do system. A reprodução falhou antes da correção e passou após remover a duplicação: a janela de conversa é limitada a 40 mensagens para o prompt, e energia é derivada do histórico completo autorizado antes desse corte. Contexto do plano inclui estratégia escolhida, estado, combinado e registros, como dados internos pertinentes, sem transformar escolha em tentativa ou conquista.
- `conversa.ts` reutiliza **`conversas`, `mensagens_skill` e `planos.conversa_id`**. Nenhuma tabela/migração/memória nova. Escopo família/membro/plano é conferido no banco e no envelope V5.1; autoria e data vêm das mensagens persistidas, não do array do browser. Campos de outra criança/plano em registros contraditórios ficam fora do contexto e não são alterados.
- Mensagem user usa o UUID do turno; resposta tem ID derivado estável. Insert é seguido de leitura confirmatória, inclusive timeout após gravação. Repetição concluída retorna cache; mudança do texto do mesmo UUID é recusada. Gravação parcial sem resposta não dispara outra chamada automaticamente.
- CAS por conversa usa `updated_at` e token do turno na metadata existente. Não usa fila, lock em memória ou lease temporal. Vínculo da entrada ao plano aguarda o turno em andamento para não invalidar sua liberação. Falha de liberação é observável e não apaga a resposta.
- Emergência atual/pergunta discriminativa chamam os helpers comuns antes de roteador/BP/modelo. Falha de gravação não suprime o encaminhamento. Mensagem determinística não recebe `chamada_id` de API fictício. O novo teste descobriu que **“Está roxo agora”** no encadeamento de risco era ignorado por um regex que só aceitava o marcador temporal antes da frase. A alteração comum autorizada restringe-se a aceitar o sufixo `agora/neste momento` com contexto; negativos de padrão/passado/rir/frio foram preservados.
- `api_calls.meta` agora permite correlação por plano/conversa/turno/chamada e registra rejeição por fronteira, cópia, formato ou vazio. Antes, saída inválida/cópia podia ser marcada como aceita. Não há texto familiar nos novos logs. Falha do SDK sem uso retornado gera evento opaco de **custo desconhecido**; não se inventa custo zero.
- `conversarNoPlanoAction` chama o serviço persistido e deixa de aceitar histórico do browser. O root mantém controle de imports, guarda de acesso, contexto e UI.

## Provas executadas

| Prova | Evidência / resultado |
|---|---|
| Baseline original do gerador | `baseline/GERADOR-ANTES.json`, 6 casos originais |
| Novos negativos do gerador | `baseline/GERADOR-NEGATIVOS-ANTES.json`, falhas preservadas |
| JSON inválido/cópia marcados como aceitos antes | `baseline/TELEMETRIA-REJEICOES-ANTES.json` |
| Duplicação do histórico no system antes | `baseline/HISTORICO-DUPLICADO-ANTES.json` |
| Vínculo durante turno em andamento antes | `baseline/VINCULO-CONCORRENTE-ANTES.json`, uma falha reproduzida |
| Contexto do fragmento roxo antes | `baseline/ROXO-CONTEXTO-ANTES.json`, dois positivos falhavam; controles mantidos |
| Regressão final Plano | **76/76**, 0 falha, 0 pulado, `REGRESSAO-PLANO-FINAL.json` |
| Regressão da entrada Web real, provider/DB falsos | **40/40**, 0 falha, `SEGURANCA-WEB-40-REGRESSAO.json` |
| Lint dos arquivos focalizados | 0 erro; um warning preexistente `_nomeMae` em helper comum, intocado |

O helper tem 17 cenários de persistência/identidade/replay/concorrência. Dois testes usam núcleo, roteador e prompt **reais**, com DB/provider falsos: comprovam voz/skill/energia no contexto após 120 turnos neutros e escolha sem tentativa; não avaliam a voz de uma resposta real. Os testes HTTP do helper usam `createClient` com fetch exclusivamente injetado, snapshots por valor, chave única e CAS. Nenhum banco, rede, WhatsApp ou modelo real foi chamado.

O primeiro teste do gerador para o fragmento roxo estava sem antecedente de risco. A execução foi preservada; adicionou-se o antecedente aprovado, e a falha permaneceu reproduzida até corrigir o helper comum. Não se ampliou a triagem para cor sem sujeito nem se alterou a expectativa para fazer passar. A primeira rodada do teste de persistência tinha uma asserção que tentava serializar o cliente Supabase circular; foi limitada ao texto/histórico que a prova realmente examina, sem mudar o oráculo.

## Limites e dependências

1. **UI/imports/guarda/contexto:** integração central do root. Contrato em `CONTRATO-UI.md`. A action de retomada deve usar família/membro autenticados. O contexto servidor precisa expor `userId` para registrar o adulto específico; ausente continua null. Não se inventa autoria materna.
2. **Conteúdo estruturado:** o montador legado pode usar `routeSkillsAI` sem devolver usage. O custo registrado é da geração principal; `cobertura_custo` declara essa limitação. Não apresentar o somatório como custo completo desse caminho. O chat usa seletor canônico sem esse custo adicional.
3. **Interrupção/locks:** não há recuperação automática de operação abandonada nem novo RPC. Um crash pode deixar reserva; requer inspeção/retomada controlada. Não usar timeout arbitrário para liberar e permitir resposta atrasada. O replay de fala parcialmente gravada não chama modelo novamente.
4. **Exclusão:** correção do texto e exclusão de uma fala com resposta existente não são revertidas no replay. Conversa removida explicitamente pelo ID recebido não é recriada. Exclusão integral sem tombstone, seguida de replay de um pedido original que nunca recebeu ID, não tem prova completa; os fluxos de exclusão genéricos precisam de conciliação G02. Não declarar correção definitiva de toda memória por esta entrega.
5. **Criação de plano:** replay de criação já confirmada reutiliza o plano existente. Duas criações ainda não confirmadas podem gastar modelo antes da disputa de insert; não foi introduzida reserva/fila de criação nesta fatia. Os IDs de requisição permitem investigar o custo, não eliminam essa corrida.
6. **Latência:** foram removidos o classificador extra no chat e a duplicação do histórico no system. Foram acrescentadas leituras/escritas confirmadas; histórico completo pode paginar. Não houve baseline real P50/P95 nem medição de tokens/custo real. Aprovação de latência continua pendente.
7. **Semântica:** prompt/contexto técnico não homologa a voz ou as cinco provas relacionais. A revisão das conversas reais e o gate conjunto Web/demo continuam necessários.
8. **Respiro da Mãe:** rascunho externo não aprovado, não integrado; nenhum autor ou conhecimento foi inventado. `meu_bem_estar` só pode vir do catálogo real ativo; a disponibilidade do template aprovado no Preview não foi comprovada por esta frente.

## Integração e reversão

Arquivos próprios: `lib/plano-v51/{gerador,servico,conversa}.ts` e testes; apenas o corpo de `conversarNoPlanoAction`; um hunk autorizado em `lib/ayla/estado-seguranca.ts`. **Não incluir o helper comum no pacote Admin/dashboard.** Root centraliza typecheck/build final e publicação; nenhum resultado desses checks é presumido aqui.

Reversão é por hunk/path do manifesto, preservando outros WIPs. Não remover conversas/dados com comandos de limpeza indiscriminados; esta frente usou somente dados fictícios em memória e não criou registros externos para apagar. Nenhum merge, push, deploy, Stripe, edição de billing, migração, banco real ou flag foi alterado. Nenhuma PEND foi editada/concluída por este agente; integrar os limites às fichas existentes pelo root.
