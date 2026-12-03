# Relatório operacional R10 no WhatsApp

PEND-266 · 03/12/2026 · nível **CRÍTICA** (mensagem proativa e métricas de pagamento)

## Contrato

- O relatório diário é executado às **10:00 de Brasília** (`13:00 UTC`) pelo
  Vercel Cron em `/api/ayla/cron?tipo=relatorio_operacional`.
- O destino é exclusivamente `ADMIN_MONITOR_WHATSAPP`, o mesmo monitor das 08h.
- A mensagem contém somente títulos, códigos e números agregados. Não contém
  nome, telefone, e-mail, texto de conversa, identificador de família ou dado
  de criança.
- A janela móvel é de 24 horas. Contas internas e QA são excluídas das
  métricas de famílias, demonstrações, avaliações e pagamento.
- A execução diária é reservada por UUID determinístico em `eventos_app`. A
  chave primária impede dois envios do mesmo dia mesmo em corrida. Falha
  ambígua do provedor mantém a reserva: é preferível investigar a duplicar.
- `relatorio_operacional_enviado` significa **HTTP aceito pela Z-API**, não
  entrega ou leitura no aparelho. O id do provedor é guardado somente como
  hash curto. Erro é reduzido a código (`zapi_http_NNN`, `provider_timeout` ou
  `provider_error`), sem payload do provedor.
- Cada seção falha fechada como `ERRO`; nenhuma exceção ou dado bruto vai ao
  WhatsApp. `P06` e `P07` dizem `PARCIAL`, pois reembolso e chargeback dependem
  de eventos Stripe que tenham vínculo de família registrado.

## Códigos da mensagem

| Código | Definição |
|---|---|
| `S01` | status da conexão Z-API no instante do relatório |
| `S02` | execução do cron R10 |
| `C01` | conversas distintas em Demo (`D`), web (`W`) e WhatsApp (`A`) |
| `C02` | conversas em que o validador determinístico encontrou veto de voz/segurança |
| `C03` | conversas com resposta negativa de utilidade/cabimento |
| `V01` | avaliações dos Especialistas: total (`T`), positivas (`P`) e pedindo ajuste (`J`) |
| `V02` | utilidade da Demo: alta (`A`), média (`M`) e baixa (`B`) |
| `V03` | reclamações registradas nas últimas 24h |
| `P01` | novos pagantes deduplicados pela primeira confirmação registrada |
| `P02` | assinaturas pagas ativas, sem cortesia e sem contas internas |
| `P03` | assinaturas de `P02` cuja primeira confirmação tem ao menos oito dias |
| `P04` | cancelamentos registrados nas últimas 24h |
| `P05` | falhas de pagamento registradas nas últimas 24h |
| `P06` | reembolsos registrados; cobertura parcial |
| `P07` | chargebacks/disputas registrados; cobertura parcial |
| `O01` | eventos operacionais `error`/`fatal` nas últimas 24h |
| `O02` | eventos operacionais `warn` nas últimas 24h |

## Estados e recuperação

1. **Sem reserva:** o cron pode tentar o relatório do dia.
2. **Reservado:** métricas estão sendo lidas ou o resultado do envio é incerto;
   outra execução não envia.
3. **Enviado:** a Z-API aceitou; o evento registra somente período, modo de
   teste e hash do id do provedor.
4. **Falhou no provedor:** evento fica em severidade `error`, com código seguro;
   não há retry automático no mesmo dia para evitar duplicação após timeout.
5. **Seção sem leitura:** a mensagem é entregue com `ERRO` naquela seção; as
   outras continuam disponíveis.

O Admin possui `/admin/relatorio-operacional`, protegido por `requireAdmin`,
para um envio real marcado `R10-TESTE`. O teste usa a mesma coleta, formatação,
privacidade, Z-API e observabilidade; a chave inclui o minuto para evitar duplo
clique sem impedir testes futuros.

## Portões da funcionalidade

| Portão | Estado | Evidência |
|---|---|---|
| P1 problema e dono | PASS | Usuária operacional deixa de dizer “o relatório das 10h não chegou”; dona é a administradora, não uma família. |
| P2 descoberta | NÃO SE APLICA | Não há descoberta por linguagem: é cron diário explícito e uma tela Admin de teste. |
| P3 dados mínimos | PASS | Nenhuma pergunta; usa somente tabelas existentes e entrega agregados. |
| P4 jornada e canais | PASS | Cron/ Admin → coleta → Z-API → WhatsApp; estados reservado, enviado e falho são registrados. |
| P5 identidade e alvo | PASS | Um único destino operacional por variável; não seleciona família ou criança. |
| P6 continuidade | PASS | Amanhã existe uma nova chave diária; histórico fica em `eventos_app` pelo TTL operacional. |
| P7 erro e observabilidade | PASS local | Reserva determinística, escrita conferida, erro sanitizado, teste de repetição e falha ambígua. Produção ainda precisa de smoke. |
| P8 prova e entrega | BLOQUEADO até o deploy | Exige SHA/health, cron publicado, teste real aceito pela Z-API e confirmação humana no aparelho. |

## Relatório de uma página

| # | Pergunta | Resultado | Como sabemos |
|---|---|---|---|
| 1 | A mãe descobre isto sozinha? | N/A | A usuária é a administradora; execução é automática. |
| 2 | Funciona sem palavra certa? | PASS | Não depende de conversa. |
| 3 | Quantas perguntas antes do valor? | 0 | Cron e botão Admin são diretos. |
| 4 | Funciona nos canais prometidos? | BLOQUEADO | Precisa do smoke Z-API/WhatsApp em produção. |
| 5 | Pode largar no meio e voltar? | PASS | Reserva impede duplicata; estado fica observável. |
| 6 | Vai para a criança certa? | N/A | Não existe alvo infantil nem dado infantil na saída. |
| 7 | Amanhã reencontra? | PASS | Recebe novo relatório automático; eventos guardam o estado. |
| 8 | A Ayla lembra? | N/A | Relatório operacional não entra na memória da Ayla. |
| 9 | Se quebrar, descobrimos? | PASS local | Ausência do R10 e evento de falha são verificáveis; produção ainda precisa do primeiro disparo. |
| 10 | Sabemos se é usado? | PASS | Cada reserva/envio tem evento diário. |
| 11 | Está no ar? | BLOQUEADO | Só fecha com SHA e health. |
| 12 | Dá para desfazer? | PASS | Remover a entrada do cron e o dispatcher desliga o R10 sem migração. |
| 13 | `/ajuda` foi atualizado? | NÃO SE APLICA | Recurso exclusivo do Admin, sem promessa para famílias. |

**Veredito antes da publicação:** BLOQUEADO.
