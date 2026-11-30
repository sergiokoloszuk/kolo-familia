# Aviso administrativo de falha relatada à Ayla

19/11/2026 · PEND-022 · autorização: «liga o aviso». Risco CRÍTICA pelo envio
proativo administrativo. Não modifica a orientação dada à família.

## Problema, baseline e causa

Uma família relatou erro de cards em 11/11. A Ayla indicou o suporte, mas não
criou feedback nem avisou a administradora. `notificarFeedback` só era chamado
pela Ajuda Web. O erro relatado precede as correções de imagens de 16/11;
este aviso não declara regressão nem regenera o artefato da família.

## Contrato e portões

| Portão | Desenho e prova exigida |
|---|---|
| P1 · Dono | Administradora recebe o relato, sem depender de a família procurar outro canal. |
| P2 · Descoberta | Relatos naturais de erro, travamento, cards/imagens ausentes e dificuldade de acesso; corpus positivo e negativo executável. Não exige «suporte». |
| P3 · Dados | Zero perguntas novas; origem inbound persistida e escopada pela família, contato da conta e trecho de até 600 caracteres sem URLs. Sem LLM adicional. |
| P4 · Canais | WhatsApp recebido → feedback no painel → WhatsApp administrativo. Ajuda Web continua no fluxo existente; conversa Web não está incluída nesta ativação. Aceite do provedor não prova entrega/leitura. |
| P5 · Alvo | Único destinatário é `ADMIN_MONITOR_WHATSAPP`, com o fallback administrativo já existente. Nunca o telefone escrito no relato. Não escolhe criança nem altera perfil. |
| P6 · Amanhã | Feedback persistido em `/dashboards/feedback`; evento administrativo persistido permite reprocessar. A conversa/memória não recebe promessa de encaminhamento. |
| P7 · Falhas | Reserva antes do ticket; releitura de escrita; aquisição atômica por estado/tentativa; reentrega e concorrência testadas; falhas ficam observáveis. |
| P8 · Entrega | Testes, build, CI, Preview, SHA/health e envio administrativo controlado antes de veredito. Rollback por revert deste pacote; sem migração. |

## Operação

Após terminar o processamento da resposta normal, `processInbound` verifica
relato de falha de produto. Confere o ID da mensagem e sua família no banco,
cria um evento administrativo de ID estável e um feedback de ID estável.
O painel mantém seu status editorial; reentregas não reabrem feedback tratado.

Estados do aviso: `pendente → enviando → aceito | falha | incerto`.
Somente uma execução adquire `enviando`. Rejeição HTTP explícita permite até
três tentativas, separadas por pelo menos 15 minutos. Cron autenticado
`tipo=suporte`, a cada 15 minutos, reconcilia até 100 reservas por execução.
Timeout, conexão perdida, aceite sem ID e reserva órfã após cinco minutos
ficam `incerto`: não reenviar cegamente. Investigar no painel de eventos e,
se necessário, enviar manualmente após conferir o provedor. Não há garantia
de entrega exatamente uma vez fora do banco.

Reutiliza `feedbacks`, `eventos_app`, cron protegido e `enviarTexto`.
Não usa `ayla_send_log`: notificação administrativa não conta como mensagem
proativa para a família nem bloqueia sua cadência. Nenhum prompt, skill,
perfil, memória, trial ou cobrança muda.

## Limites explícitos

Detecção determinística não compreende toda paráfrase possível. Um relato
dividido em fragmentos ou áudio não transcrito pode passar sem aviso. Sem ID
persistido de origem não se cria ticket a partir de texto arbitrário; a falha
de encaminhamento fica registrada. Se o banco cair antes da primeira reserva,
há diagnóstico de servidor, mas não há fila durável para reconstruir o relato
automaticamente. Esta frente não promete monitoração automática de todo erro
de imagem: recebe relatos da família. O erro original exige reteste humano
separado (PEND-176).

## Corpus e validação

`alerta-suporte.test.ts`: linguagem natural, relato original, histórico já
resolvido, dúvida de uso e dificuldade da criança, concorrência, isolamento,
URLs privadas, falha de banco, recuperação, rejeição, incerteza e retry.
`alerta-suporte-inbound.test.ts`: executa `processInbound`, com banco/sender
simulados, para provar a conexão do novo fluxo ao WhatsApp.

Validação local: 43 testes específicos aprovados; regressão completa com
4.378 aprovados e 7 ignorados; TypeScript sem erros. Lint dos novos módulos:
zero erros, um aviso de parâmetro não utilizado na simulação. Build Webpack
aprovado com configuração local existente; CI e validação operacional ainda
pendentes; não declarar pronto por testes locais.

## Relatório de entrega

| Pergunta | Resultado / evidência |
|---|---|
| Descobre sozinha, sem palavra certa? | PASS local: 27 frases positivas/negativas, incluindo o relato original; nenhuma instrução nova à família. |
| Quantas perguntas antes de receber valor? | Zero; encaminhamento administrativo após a resposta habitual. |
| Canais prometidos? | WhatsApp de entrada e Admin; Ajuda Web existente preservada. Publicação pendente. |
| Abandono e retorno? | Reserva e feedback persistem; painel mantém item após a conversa. |
| Criança certa? | Não seleciona criança; isolamento de família exercitado no teste. |
| Amanhã reencontra? | Feedback e evento duráveis; falha de ticket recuperada pelo cron em teste. |
| Ayla lembra? | NÃO SE APLICA: não adiciona fatos ao perfil nem muda sua memória. |
| Falha e adoção observáveis? | Estado, tentativa e ID do provedor no evento; exceção de persistência gera diagnóstico. Sem prova de leitura no aparelho. |
| Está no ar? | BLOQUEADO até SHA/health e smoke administrativo. |
| Dá para desfazer? | Revert do pacote; sem migração. |
| Ajuda atualizada? | NÃO SE APLICA: encaminhamento interno administrativo; não muda o mapa de recursos da família. Rótulo do painel atualizado. |

Veredito local: **PASSOU COM RESSALVAS** (publicação e smoke ainda pendentes).
