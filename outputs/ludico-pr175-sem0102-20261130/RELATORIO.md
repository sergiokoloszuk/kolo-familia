# Lúdico PR #175 sem aplicar a 0102 — 30/11/2026

## FATO

- Repositório `sergiokoloszuk/kolo-familia`, branch
  `cursor/ludico-rotina-kit-974c`, recebida em `a704dd87`.
- Integração `b1007e57` conferida pela coordenação: Gate 0, #176 e Admin já
  publicado por outra frente. Merge isolado `be6101b8`, sem conflitos; não
  alterou a branch Admin, main, flags, banco, Stripe, webhooks ou WhatsApp.
- Referência original `ludico5.html`: SHA-256
  `EE0338A5FEAC8CEE15832F6FA65A36355F7B08DD64ED1C3275877C709AD658E6`.
  Cópia de leitura em `referencia/`, ignorada pelo Git. Não é uma nova tela
  pública nem uma demonstração com dados de família.
- Risco CRÍTICO por tratar artefatos e isolamento entre crianças. Implementação
  não equivale a pronta.

## Causa, correção e reutilização

O leitor `carregarApoios` já reconhece 42P01/PGRST205 e retorna
`persistencia:false`. As páginas preservam os dados padrão e abrem com aviso.
Os clientes, porém, retiravam o aviso e chamavam a gravação a cada escolha,
mesmo quando sabiam que a persistência estava indisponível.

Correção mínima: manter as escolhas em estado local e o aviso quando não há
persistência. Com tabelas disponíveis, a gravação existente continua funcionando
e sua falha continua visível. Não foi criada outra memória ou tabela de reserva.
O aviso de CAA agora explicita apoio para casa e que não substitui a
fonoaudióloga nem comunicação alternativa indicada por profissionais.

Arquivos funcionais desta correção: `kit-espera-client.tsx`,
`primeiro-depois-client.tsx`, `atividades-ludico.ts`. Testes novos:
`apoio-sem0102.test.ts`, `apoio-clientes-sem0102.test.tsx`.

## Testes executados e limites

| Prova | Resultado |
|---|---|
| Regressão antes do patch, após integrar b100 | 4.745 aprovados, 7 falhas, 7 pendentes |
| Controles sem0102 antes do patch funcional | 8 aprovados, 2 falhas reais |
| Leitura + uso local + controles positivos + bloco existente depois | 17/17 aprovados |
| Build Preview/typecheck/lint focal | Aprovados; Next 16.2.5, 111 páginas, valores fictícios |
| Regressão depois | Em execução, dois workers; não presumir aprovação |
| Preview desktop e celular | Ainda não testado neste registro |

As sete falhas da regressão inicial são as da baseline `5a9bc579`:
`conversar/entrada-conversa.test.tsx` (5), `components/video-guia.test.ts` (1),
`rotina-manu-escopo.test.ts` (1). Saídas brutas ficam locais e ignoradas.
O harness de clientes executa handlers e renderização estática: não prova
hidratação, dimensões de toque, ausência de overflow nem igualdade visual.

## Matriz de funcionamento sem a 0102

| Tela | O que funciona | Limitação explícita |
|---|---|---|
| Rotina Visual | Modelos/zero, passos, personagem/tema e tabelas de rotina existentes | Geração e reabertura reais exigem smoke QA no Preview |
| Primeiro e depois | Duas figuras, troca, feito e recomeçar nesta visita | Escolha não fica guardada entre visitas sem `ludico_apoios` |
| Kit | Lugar, brincadeira, cartões com aviso de CAA e atalhos reais | Lugar não fica guardado; história abre a ferramenta, não uma história pronta fictícia |
| Timer do Kit | URL pede Lagarta, minutos reais e volta ao Kit | Reaproveita três cenas antigas; não entrega as oito cenas do protótipo |

`0102_ludico_apoios.sql` e seu rollback já vieram no PR; não foram modificados
nem executados nesta missão. Não há aplicação automática de SQL nesta entrega.
Não usar a presença dos arquivos como prova de tabelas aplicadas.

## INFERÊNCIA

Como Kit e Primeiro e depois podem operar nesta visita com aviso honesto, não
dependem da aplicação da 0102 para abrir e ser usados. Isso não demonstra que
podem ser reencontrados com as escolhas após sair. A Rotina tem armazenamento
próprio anterior à 0102; seu funcionamento deve ser testado separadamente.

## PROPOSTA e volta

Disponibilizar apenas uma candidata no Preview desta branch, com as três
variáveis QA exclusivas já configuradas pela coordenação, sem alterar Production.
Usar QA-GROK-20261130 e conferir visual/uso nos três módulos. Aviso de ausência
de gravação deve permanecer visível. Não promover a produção sem a decisão da
Karina após a comparação visual.

Volta de código: redeploy do Preview anterior `a704dd87` ou revert apenas dos
commits Lúdico; a integração do Admin deve ser preservada. Não há reversão SQL
a executar nesta missão, porque nenhum SQL foi aplicado. Para uma futura
produção, o alvo de volta precisa ser o deployment imediatamente anterior,
preservando Admin e direitos existentes; não promover cegamente `5a9bc579`.

PEND-004 atualizada, sem conclusão. PEND-092 (backup/restore) e PEND-261
(numeração de migrações) permanecem abertas; não bloqueiam a prova local sem
0102, mas não estão resolvidas por ela. Nenhuma nova PEND criada.

**Veredito deste registro:** PASSOU COM RESSALVAS para os testes focais locais;
Preview e fidelidade ainda não testados. Não está homologado para produção.
