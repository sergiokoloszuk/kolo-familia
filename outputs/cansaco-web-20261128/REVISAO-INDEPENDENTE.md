# Revisão independente — transporte de cansaço na Web

28/11/2026. Base Git `488d52f5bad3cff6861ce68370f44e6316c2218f` + patch local
do integrador em quatro arquivos. Revisão e execuções desta subfrente limitadas
a `outputs/cansaco-web-20261128/`. Nenhum funcional ou ficha editado por mim.

**Veredito da fatia local: PASSOU COM RESSALVAS.** Transporte e escopo passaram;
isso não aprova voz, segurança clínica, memória no WhatsApp ou produção.

## Evidência de antes/depois

| Prova | Antes | Depois independente |
|---|---|---|
| Suíte congelada | 13 testes:8 passaram/5 falharam | **13/13**, zero pulados |
| Redução fora da janela6/12 | Falhou | Passou pelo POST real |
| Redução em3requests completos | Parava na primeira falha | Completou os3requests |
| Reabertura exclusivamente familiar | Controle parcial | Passou; assistant não cria/reabre |
| Body forjado | Redução real não preservada | Body não cria nem remove estado |
| Conversa/membro/família | Controles já passavam | Preservados; conversa externa404 antes de gerar |
| Regra system e fonte como dado | Falhou | Passou; marcador familiar não vira instrução system |
| Contrato comercial4ºargumento | Já passava | Preservado |

`DEPOIS-AUDITORIA.json` é minha execução, distinta de
`DEPOIS-INTEGRADOR.json`. `BASELINE-ANTES.json` e `CAPTURAS-ANTES.json`
permaneceram intactos. Hash do teste congelado:
`83778c2cd71b9d26dd4d7eb81c59a2679f15ba2befa297881569da758260ce6b`.
Hash de `CAPTURAS-ANTES.json`:
`92b9f97f3f0a9ccab15153a64bf5386b43de5350eb04bbc1cd5d3eab2a28c335`.

## Revisão do patch, além da contagem

- `app/api/conversar/stream/route.ts` calcula a disponibilidade **depois** de
  autenticar e conferir que a conversa pertence à família. Usa a leitura
  integral que já existia, antes dos cortes. Somente `papel=user` entra no
  cálculo. Não consome estado enviado no JSON body.
- `lib/ia/engine.ts` passa campo opcional ao contexto, sem nova leitura ou
  escrita. A autoria desse dado continua sendo o relato da conversa.
- `lib/ia/context.ts` acrescenta apenas o tipo opcional, preservando a seleção
  transversal de comunicação já aplicada anteriormente pelo integrador.
- `lib/ia/prompt.ts` mantém `buildSystemTextConversa` e seu argumento comercial
  sem alteração, preserva o bloco-base e acrescenta regra fixa como bloco
  system separado. Fonte familiar segue no contexto/user, com o helper já
  existente. O fallback de callers diretos usa apenas o histórico recebido e
  a mensagem atual: não se pode atribuir-lhe durabilidade além dessa janela.
- A rota real não depende desse fallback limitado: passa o estado calculado
  da conversa inteira persistida. Nenhum novo writer, query, tabela, Core,
  flag ou mecanismo de memória foi introduzido pela fatia.

Não encontrei regressão de contrato nesses quatro hunks. O argumento
comercial não foi substituído pelo boolean de energia da outra candidata.

## Consultas, chamadas e orçamento

`COMPARACAO-LEITURAS.json` pareia12requisições antes/depois por caso e
ocorrência. Em todas: **13 SELECTs capturados antes e13 depois**, mesmas
assinaturas e prefixo de system preservado. Prefixo idêntico **não prova
cache hit**, desconto ou melhora de latência.

Há12capturas antes e14depois: os dois requests adicionais são os turnos2e3
do teste que antes interrompia na primeira falha. Não são corpus modificado e
não possuem par anterior. O teste de igualdade de leituras/geração também
comparou os ramos sem e com redução dentro da mesma versão.

Geração simulada: **1→1** em cada requisição pareada. Roteamento e classificador
estão simulados; essa contagem não é prova da quantidade de chamadas pagas
num runtime real.

`METRICAS-ANTES-DEPOIS.json` usa o mesmo estimador nos dois braços:
`ceil((system.length + JSON.stringify(messages).length)/4)`.

| Cenário pareado com redução | Tokens estimados antes | Depois | Diferença |
|---|---:|---:|---:|
| Redução anterior à janela12 |17949|18178|+229|
| Primeiro dos3requests |17876|18105|+229|
| Assistant tenta reabrir |17906|18136|+230|
| Body forjado aberto |17885|18115|+230|
| Fonte familiar separada |17880|18114|+234|
| Controle do ramo reduzido |17876|18105|+229|

Controles sem redução não cresceram. Maior crescimento entre todos os pares:
**1,3088%**, nenhum caso acima da referência de10%. Isso é proxy de caracteres,
não tokenização do provider. Inclui a regra e a citação familiar acrescentada
ao contexto; por isso não confundir com a estimativa anterior de165tokens
para somente a regra canônica isolada.

**Latência real não medida.** Tempos do Vitest ou DB em memória não substituem
P50/P95 da Web, e nenhuma conclusão de custo real foi feita.

## Ressalvas e próximas provas

O banco é `BancoMemoria`, não Postgres com RLS. O teste de família/conversa é
do fluxo aplicativo e dos filtros, não de políticas reais do banco.
Fronteiras clínicas são substituídas por resultado nulo neste duplo de
transporte; geração é texto fixo. Não se provou que o modelo respeitará a
restrição, que a triagem de risco está correta ou que a voz melhorou.

O helper existente reconhece um vocabulário delimitado de redução/reabertura.
Esta fatia não amplia esse detector nem prova compreensão de todas as formas
naturais de relatar esgotamento.

Continuam necessárias: regressões relacionadas do integrador, build/typecheck/
lint aplicáveis, retomada no Preview isolado, modelos reais autorizados e as
sete conversas completas. WhatsApp oficial, carry fora de janela e revisão de
saída na demo permanecem frentes distintas; não foram integrados aqui.

Nenhum merge, push, deployment, produção, chave, `.env`, health ou banco real
foi utilizado por esta subfrente. Nenhum gate encerrado e nenhuma PEND editada.
