# E1 — testes adicionais de continuidade e limites

Data: 27/11/2026. **Veredito: PASSOU COM RESSALVAS para esta bateria local.** Não é liberação de publicação, prova clínica ou fechamento de gate.

Arquivo acrescentado com autorização: `apps/web/src/lib/ayla/emergencia-medica-continuidade.test.ts`. Oráculos definidos e hash registrados em CONGELAMENTO-CONTINUIDADE.json antes da primeira execução. Nenhum teste ou código funcional foi corrigido após observar a saída: **6 testes passaram na primeira execução, zero falhas, zero pulados**. Resultado original: CONTINUIDADE-INBOUND.json.

Comando efetivo, a partir de apps/web:

`node ../../node_modules/vitest/vitest.mjs run src/lib/ayla/emergencia-medica-continuidade.test.ts --reporter=json --outputFile=../../outputs/missao-e0-20261126/e1-rastreio/CONTINUIDADE-INBOUND.json`

## O que foi efetivamente provado localmente

| Teste | Resultado | Alcance preciso |
|---|---|---|
| Publicação antiga após inbound urgente | PASSOU | processInbound real persistiu a urgência com timestamp maior; enviarEPersistir e confirmarTurnoAindaAtual reais recusaram depois a publicação antiga com `turno_cedido_mensagem_mais_nova`. Só a orientação urgente foi enviada ao duplo de transporte |
| Urgência fora do próximo lote | PASSOU | Inbounds anterior e urgente receberam processada_em; aguardarTurnoDaMae real, no turno seguinte, retornou apenas a mensagem nova |
| Duas famílias no mesmo BancoMemoria | PASSOU | Urgência abriu segurança para A; B permaneceu sem estado aberto, e seu “Está roxo” não foi tratado como cor pessoal só porque A estava em risco. Consulta real usa family_account_id; zero registro de segurança de B |
| Escrita outbound falha depois do transporte | PASSOU como caracterização da limitação | Duplo aceita o envio e só então ativa falha de ayla_messages. Retorno indica envio aceito, não tem aylaMessageId, log registra falha de persistência, não há outbound nem estado de segurança salvo |
| Idioma es | PASSOU como caracterização da limitação | enviarEPersistir → traduzirProativa reais fizeram uma chamada ao cliente auxiliar falso; zero chamada conversacional. Texto traduzido é sintético e não avaliado como qualidade real |
| Idioma en | PASSOU como caracterização da limitação | Mesma chamada auxiliar existente, devidamente contada; nenhuma API real |

Não confundir “teste passou” com “limitação resolvida”: os testes de falha de gravação e tradução foram desenhados para explicitar o comportamento existente. A falha de gravação pode prejudicar a retomada posterior; não há prova de continuidade salva naquele caso. O custo de tradução não desapareceu.

## Isolamento e preservação

Todos os dados são fictícios. O teste usa BancoMemoria compartilhado para o caso de duas famílias, sender falso, logger falso e fetch proibido. Os dois módulos `lote-inbound` e `traduzirProativa` são reais. O cliente auxiliar registra a chamada de tradução sem rede e devolve texto marcado como sintético. Nenhuma .env foi lida e nenhum transporte ou modelo real foi acionado.

Os 13 testes anteriores e seus oráculos permaneceram intocados por este agente. O integrador repetiu essa primeira suíte separadamente. Esta bateria adicional não substitui a comparação antes/depois original.

## Limites da evidência

- A primeira prova exercita o **portão real de publicação** de uma resposta antiga, com controle produzido no formato real, após o processInbound urgente. Não executa dois processInbound completos em concorrência, não gera uma resposta antiga com modelo, e não prova cancelamento de um transporte que já começou.
- Timestamps são distintos e o relógio é controlado. Não há P50/P95 de produção, rede ou latência de modelo.
- BancoMemoria não prova RLS, transações, locks ou índices do Postgres. O caso compartilhado prova a filtragem usada pelo código nesse duplo.
- O caso de falha pós-envio não conserta recuperação nem replay. O mesmo ID de inbound continua consumido; a primeira suíte caracteriza esse limite.
- Fora do alcance: webhook HTTP/Z-API, autenticação/transcrição, usuário desconhecido, opt-out, suspeita de não titular e runtime publicado.
- Não foram feitos typecheck, lint ou build por este subagente nesta bateria. O integrador deve incluir os dois novos testes em sua rodada consolidada.

## Alterações e integração

Este agente acrescentou somente dois arquivos de teste autorizados: emergencia-medica-inbound.test.ts e emergencia-medica-continuidade.test.ts. Os hunks funcionais da E1 pertencem ao integrador; não foram alterados aqui. Artefatos desta pasta preservam baseline, oráculos e resultados separados.

Pendências para o integrador relacionar sem baixa: PEND-071, PEND-058 e PEND-072; registrar limites de persistência pós-envio, retry consumido e tradução. docs/PENDENCIAS não foi editado. Rollback dos testes: remover apenas esses dois novos arquivos, preservando as evidências locais. Nenhum deploy ou alteração de banco ocorreu.
