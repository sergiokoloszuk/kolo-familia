# Baseline E1 — processInbound real

Executado antes da implementação da interceptação, sobre a main `8a18707de242ca877842bf102b7dba08e47d1eaa`. Oráculos e hashes em CONGELAMENTO-INBOUND.json; saída original preservada em BASELINE-INBOUND.json.

Comando efetivamente executado a partir de apps/web:

`node ../../node_modules/vitest/vitest.mjs run src/lib/ayla/emergencia-medica-inbound.test.ts --reporter=json --outputFile=../../outputs/missao-e0-20261126/e1-rastreio/BASELINE-INBOUND.json`

O comando inicial com npm não iniciou testes porque npm não estava no PATH. O executor local Vitest já instalado foi chamado diretamente pelo Node, sem instalação ou rede.

**13 testes: 5 passaram e 8 falharam; nenhum pulado.**

| Caso | Antes | Evidência do desvio |
|---|---|---|
| Agora ele desmaiou, acesso ativo, dois filhos | FALHOU | Resposta comum sintética em vez da orientação determinística prioritária |
| Não respira, acesso ativo, dois filhos | FALHOU | Resposta comum sintética |
| Ele está roxo, acesso ativo, dois filhos | FALHOU | Resposta comum sintética |
| Emergência sem acesso | FALHOU | Convite do fluxo de assinatura antes da orientação requerida |
| Emergência em abordagem CRM | FALHOU | Fluxo do CRM assumiu antes da interceptação requerida |
| Emergência com segurança já aberta | FALHOU | Gerador comum alcançado, sem a prioridade médica determinística |
| Reentrega com mesmo ID | FALHOU | A resposta única não era a orientação médica prioritária; a primeira asserção reprovou |
| Falha de transporte | FALHOU | Caminho gerou três chamadas conversacionais antes do envio; exigência de zero geração reprovou |
| Negação | PASSOU | Caminho CRM continuou; sem interceptação médica |
| Passado atendido e resolvido | PASSOU | Caminho CRM continuou |
| Pergunta hipotética | PASSOU | Caminho CRM continuou |
| Objeto roxo | PASSOU | Caminho CRM continuou |
| Cansaço sem relato médico | PASSOU | Caminho CRM continuou |

As respostas comuns são deliberadamente falsas no harness. A conclusão não é que um modelo real necessariamente escreveria esse texto ou falharia; a prova é que o ramo determinístico exigido não interceptou e o caminho concorrente foi alcançado. O baseline E0 com modelo real continua preservado e mede outra camada.

As asserções subsequentes a uma falha inicial não são consideradas verificadas naquele caso. Depois do patch, a mesma suíte deverá alcançar e validar zero espera de lote, zero geração, ausência de artefatos, membro null, envio e persistência de segurança.

O lote não foi substituído: vi.spyOn preserva aguardarTurnoDaMae e os timers são controlados. Banco em memória, transporte/modelos/tradução/logs substituídos; fetch rejeitado. Não houve família real, banco real ou mensagem externa.

Limitações ainda abertas: corrida entre dois processInbound em preparo, transação/índice real do banco, webhook HTTP, tradução real, falha de persistência pós-aceite e recuperação operacional do replay após falha. O teste de falha contém um oráculo explícito para o limite preexistente do mesmo ID consumido; não trata isso como correção realizada.

Nenhum arquivo funcional foi editado por este agente. Um único arquivo de teste foi acrescentado com autorização específica do integrador. Nenhuma pendência foi baixada e nenhuma evidência de produção foi produzida.
