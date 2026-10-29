# Ayla — Latência V2A: coordenação estrutural de turnos

Data: 29/10/2026

Branch: `codex/ayla-latencia-v2`

Base: `1cb11c5577db05b56d1d23a971746b132adbc70d`

## Escopo e estado

A V2A prepara a segurança estrutural necessária para reduzir a janela de
fragmentação numa etapa posterior. Ela **não reduz os 10 segundos**, não muda
prompts, modelos, regras de segurança, formato ou personalização e não foi
aplicada em produção. O fluxo novo exige dois interruptores simultâneos:

1. `ayla_turnos_v2_config.enabled = true` no banco;
2. `AYLA_TURNO_V2_ENABLED=true` no runtime.

Ambos nascem desligados. Com a flag de runtime desligada, o caminho legado é
executado sem RPCs da V2A.

## Garantias implementadas

- Cada inbound incrementa, no banco, a versão monotônica da própria família.
- Apenas uma instância por família obtém lease; cada nova posse recebe fencing
  token maior.
- A reserva da publicação e a transição para `enviando` são atômicas e
  verificam família, versão, lease, fencing token e expiração.
- Uma mensagem que chega antes da transição para `enviando` torna a resposta
  antiga obsoleta. Nenhuma linha de outbox publicável permanece nesse caso.
- Mensagens nunca são apagadas: ficam ligadas à tentativa ou voltam à fila
  quando uma execução expira antes de iniciar o envio.
- Famílias diferentes usam linhas, leases, tentativas e outboxes distintos.
- Estados `reservada`, `enviando`, `enviada`, `falhou`, `ambigua`, `parcial` e
  `cancelada` permitem auditoria e reconciliação.
- Falha de coordenação fecha para o lado seguro: a resposta comum não é
  liberada e o lease fica para recuperação após expirar.

## Fronteira banco → Z-API

Não existe transação distribuída entre PostgreSQL e Z-API. O último ponto que
o banco consegue proteger atomicamente é a mudança da outbox de `reservada`
para `enviando`, imediatamente antes da chamada externa.

- Inbound **antes** desse ponto: o envio é invalidado.
- Inbound **depois** desse ponto: integra o turno seguinte; não é possível
  recolher com segurança uma chamada externa que já começou.
- HTTP rejeitado de forma inequívoca: estado `falhou`.
- Timeout, queda de conexão, resposta 2xx inválida ou interrupção após iniciar
  a chamada: estado `ambigua`, sem reenvio automático.
- Parte anterior confirmada e parte seguinte falha: estado `parcial`, também
  sem reenvio automático.

Os casos ambíguos ficam localizáveis pelo índice da outbox e reconciliáveis por
`family_account_id`, `tentativa_id`, `fencing_token`, `payload_hash`,
`tentativas_envio`, IDs retornados pelo provedor e código/detalhe do erro. A
V2A não presume entrega e não tenta novamente automaticamente.

## Recuperação

O cron de recuperação roda a cada minuto, mas é inerte com a flag de runtime
desligada. Ele trata no máximo uma família por execução:

- lease expirado antes do envio: expira a tentativa, devolve os inbounds à
  fila e reprocessa o contexto persistido;
- lease expirado em `enviando`: marca tentativa/outbox como `ambigua`, registra
  alerta para reconciliação e não reenvia;
- nova posse recebe fencing token maior, bloqueando o worker antigo.

## Prova com PostgreSQL real descartável

Foi usado PostgreSQL oficial EDB 17.11, obtido de
`get.enterprisedb.com`, SHA-256
`6EABDF00D2893713B75DB4336A23C3FDF505F056E217EC6E2E95D901750CFEA3`.
O cluster escutou somente em `127.0.0.1:55439`, sem credenciais ou conexão com
bancos existentes. A migração `0098` foi aplicada apenas ao banco temporário.

O teste real comprovou:

1. flag desligada sem criação de estado;
2. inbound imediatamente antes da reserva: versão 1 → 2, reserva `obsoleta`,
   zero outbox e as duas mensagens preservadas;
3. duas instâncias na mesma família: uma reivindica e uma recebe `ocupado`;
4. duas famílias em paralelo: ambas reivindicam, sem mistura de mensagens;
5. falha antes do envio: `reprocessar`, mensagem devolvida à fila e fencing
   token 1 → 2;
6. inbound entre reserva e início externo: reserva cancelada, zero tentativa de
   envio e as duas mensagens retomadas;
7. tentativa de uma família combinada com lease/fence de outra:
   `fence_rejeitado` e zero outbox cruzada;
8. duas recuperações concorrentes: duas famílias distintas, sem tomada dupla;
9. crash após uma parte aceita e outra apenas reservada:
   `parcial_sem_reenvio`, primeira preservada, segunda cancelada e turno não
   reaberto;
10. timeout após início: `ambigua_sem_reenvio`, uma única tentativa de envio,
   nenhum segundo claim/outbox e dados de reconciliação presentes.

O processo foi encerrado, `pg_isready` deixou de responder e o diretório e o
ZIP temporários foram removidos. O script reproduzível é
`scripts/test-ayla-turnos-v2-postgres.mjs`.

## Aplicação futura e rollback

Esta sequência é apenas o runbook; **não foi executada**:

1. resolver a PEND-092 com prova verificável de backup e restauração;
2. reconciliar a ordem com as migrações `0096/0097` da Black Friday;
3. aplicar `0098_ayla_turnos_v2.sql` e confirmar o `NOTIFY pgrst` exigido pela
   PEND-119;
4. publicar o código com banco e runtime ainda desligados;
5. validar esquema, RLS, cron inerte e fluxo legado;
6. habilitar primeiro a configuração do banco e depois o runtime em janela
   controlada; mensagens legadas do intervalo não são reprocessadas pela V2A;
7. observar concorrência, obsoletas, recuperações, ambíguas e duplicidades.

Rollback operacional: desligar primeiro `AYLA_TURNO_V2_ENABLED`, depois
`ayla_turnos_v2_config.enabled`. Isso restaura imediatamente o fluxo legado e
preserva as tabelas de auditoria. Remoção física do esquema não é necessária
nem recomendada durante resposta a incidente.

## Testes locais

- Testes focados V2A + regressões do portão/telemetria/PDF: 99/99.
- Suíte completa final: 4.228 aprovados e 7 pulados; uma falha ambiental já
  conhecida no teste que tenta chamar a Anthropic sem chave/rede e recebeu
  `fetch failed` em vez de uma mensagem contendo `anthropic`. O arquivo não foi
  alterado e não integra esta frente.
- `next typegen`, `tsc --noEmit` e build concluíram com código 0. O build usou
  CA do sistema e valores públicos fictícios, não roteáveis e exclusivos de
  compilação, pois o worktree isolado não possui `.env.local`.

## Riscos e dependências restantes

- V2A melhora segurança, não latência percebida; o ganho de tempo só vem na
  V2B, depois de medição e autorização.
- A chamada externa não oferece atomicidade com o banco; por isso ambiguidade
  exige reconciliação, não retry automático.
- O cron por minuto e o tempo de lease de 180 s precisam de validação no plano
  da Vercel e de calibração operacional antes de ativar.
- A outbox contém o mínimo necessário do payload da própria família, protegido
  por RLS/service role; retenção e descarte precisam ser definidos antes da
  ativação.
- `orchestrator.ts` é compartilhado com a frente de qualidade (#150);
  `orchestrator.ts`, cron, `vercel.json` e a sequência de migrações podem
  conflitar com Black Friday (#149). A integração deve ser reconciliada depois,
  sem alterar as branches dessas frentes.
- PEND-092 bloqueia qualquer aplicação em banco existente. PEND-038 permanece
  aberta até medição real suficiente; PEND-119 exige prova do refresh de schema
  no ambiente em que a migração vier a ser aplicada.

## Auditoria independente

O primeiro commit (`4708ec5`) recebeu veredito **FALHOU**. A auditoria detectou
três bloqueadores reais: PDFs/nudge fora da outbox, recovery capaz de reabrir
um turno após uma parte aceita e ausência de vínculo completo entre tentativa
e família na reserva SQL. Também apontou cenários PostgreSQL que faltavam.

As correções posteriores passaram a:

- proteger texto adicional e documentos com a mesma reserva/início/finalização;
- tratar recovery pós-envio como terminal, cancelando somente partes não
  iniciadas e nunca recolocando o turno inteiro na fila;
- validar tentativa, família, lease, versão e fence como um único conjunto;
- rejeitar conclusão semântica inválida e desempatar o lote por timestamp + ID;
- executar no PostgreSQL real todos os cenários ausentes listados acima.

A reauditoria independente do commit de código `842216e` recebeu **PASSOU COM
RESSALVAS** e não encontrou novo P1. Confirmou documentos/nudge protegidos,
recovery terminal sem reabertura, vínculo de isolamento no banco, validação do
status de conclusão, dupla flag e os novos cenários PostgreSQL. As ressalvas
são: PEND-092, reconciliação/testes conjuntos com #149/#150 e a falha ambiental
conhecida do provider; a auditoria não autoriza merge, migração ou deploy.
