# Ayla — contrato proposto de formato no WhatsApp (Missão 1.7.2)

**Estado:** proposta pré-implementação, 09/10/2026. A preferência editorial de Karina já está registrada no PRD; os critérios testáveis abaixo ainda dependem de revisão dela e de confirmação do limite efetivo do canal. Não altera o emissor, não aprova G1 e não prova visualização em produção.

## Unidade da entrega

- **Mensagem** é um conteúdo completo que faz sentido ao ser lido junto. **Bolha** é cada envio `send-text` que a família vê separadamente. Linha em branco é respiro **dentro** da mensagem, não autorização para criar outra bolha.
- Para **três brincadeiras**, **Crenças e estratégias** e outras entregas que Karina aprovou como *uma mensagem com respiro*, o aceite é **uma bolha** com título e conteúdo juntos, desde que o tamanho seja aceito pelo canal em QA. Se o limite real impedir isso, voltar ao desenho para aprovar uma divisão semântica; nunca cortar automaticamente por `\n\n`, retirar os exemplos para caber ou afirmar que uma bolha foi entregue sem prova.
- Uma história pode usar mais de uma bolha se a narrativa longa e o canal exigirem, mas cada divisão fica entre cenas completas: título em linha própria, junto à abertura; nenhum diálogo, frase, palavra ou marcação de negrito partido. Este limite ainda não está aprovado como número fixo.
- Resposta breve a choro ou pedido concreto: primeira ajuda e eventual pergunta aberta devem formar uma fala coesa. Não separar uma pergunta curta numa bolha isolada por causa de uma linha em branco.

## Aparência e voz — verificáveis no texto final

1. Título curto em **negrito visível no WhatsApp** (`*título*` após normalização), na própria linha, seguido de respiro; não colado à primeira frase nem enviado sozinho.
2. Itens paralelos em bullets simples (`•` ou `-` que o canal renderize); números somente para passos realmente sequenciais. Três brincadeiras = três blocos identificáveis, cada um com título, intenção e instrução utilizável.
3. Frases curtas, cotidianas, de uma pessoa para outra. Negrito destaca poucas ideias, não substitui clareza. Emoji moderado e funcional.
4. Fala literal entre aspas permanece inteira; `*` e `_` abrem e fecham **na mesma bolha**. Não chega `**`, `##`, tabela Markdown ou código bruto ao WhatsApp.
5. Uma resposta aprovada como entrega não vira “título → dica → pergunta” em três envios. A primeira parte visível já precisa ajudar; um link só é apresentado como criação ou artefato pronto conforme seu estado real.
6. Não usar uma pergunta de avaliação no mesmo balão em que há caminhos clicáveis para outra entrega. Fala livre, número, botão e áudio preservam o mesmo sentido da escolha.

## Casos mínimos de teste antes da mudança funcional

| Caso | Entrada de bancada | Resultado exigido |
|---|---|
| F1 | Título em `**...**`, emoji, linha em branco e três bullets de brincadeira | Um envio se couber no limite provado; título em `*...*`, bullets e espaços preservados. |
| F2 | Crenças com título e cinco seções curtas separadas por linha em branco | Uma bolha com blocos reconhecíveis e pergunta suave final, sem cortar para reduzir tamanho. |
| F3 | Citação de fala do adulto que atravessa parágrafos no bruto | Reparo seguro da marcação ou reprovação antes do envio; jamais duas bolhas com aspas/asteriscos abertos. |
| F4 | História com dois ou mais parágrafos | Título em linha própria e junto ao início; divisão apenas entre cenas completas se necessária. |
| F5 | Choro com primeira ajuda e pergunta aberta | Primeira ajuda chega inteira; pergunta não é balão órfão; não trocar o momento da cena. |
| F6 | Menu das quatro portas e link autenticado | Legível no celular, quatro caminhos textuais sem fingir quatro reply buttons; URL intacta e destino testado. |
| F7 | Texto já em formato WhatsApp e segunda passagem por `paraWhatsApp` no `enviarTexto` | Idempotência: segunda passagem não muda conteúdo, URL, bullets, negrito nem quebras. |
| F8 | Mensagem maior que o limite aceito pelo provedor | Comportamento explícito aprovado: divisão por blocos completos ou recusa recuperável; nunca truncamento silencioso. Limite será medido, não inventado neste documento. |

## O que o código servido faz hoje

### Checagem que reprova, não apenas fotografa

Em **09/10/2026 18:11:00 BRT** (`2026-10-09T21:11:00.621Z`), o runner foi repetido com `--aceitacao`: **FALHOU**, código de saída **1**, nos cinco casos F1–F5. [Saída congelada](../auditorias/ayla-conversa-continua-aceite-formato-2026-10-09.json). Antes de importar, confere HEAD e ausência de alterações em `apps/web/src` no worktree de referência. O modo sem a flag continua sendo fotografia, não aceite.

Comando, após definir `AYLA_BASELINE_SOURCE` como worktree limpo e `AYLA_BASELINE_SHA` como o commit a examinar:

```powershell
node --experimental-transform-types scripts/bancada/conversa-continua/formato-antes-sha.mjs --aceitacao
```

O [verificador](../../scripts/bancada/conversa-continua/aceite-formato.mjs) exige todos os cinco casos, mesmo SHA, medidas completas e expectativa definida pelo contrato, não pelas flags do resultado. Caso faltante bloqueia; falha conhecida reprova. Seus **12 testes de proteção contra falso aceite passaram**; não significam que os textos da Ayla passaram. Mesmo um futuro `PASSOU` nesse recorte não aprova F6–F8 completos, profundidade, fontes ou canal. Runner ainda não ligado ao CI. Não houve mudança funcional nem envio.

No SHA `25e8891daf1e0d5bd881512e6f128742fdcd0184`, `orchestrator.ts` chama `dividirEmBolhas(paraWhatsApp(textoCompleto))` e envia cada parte com `enviarTexto`; o sender normaliza de novo. `dividirEmBolhas()` corta em toda sequência `\n\n` e só une de volta um pedaço que seja **apenas** título. Não conhece se a quebra ocorreu dentro de uma fala, lista ou seção da mesma entrega. `paraWhatsApp()` converte marcação dentro de cada linha; não repara `**` aberto em uma linha e fechado em outra. O [replay do gerador](../auditorias/ayla-conversa-continua-antes-replay-2026-10-09.md) mostrou a consequência: duas bolhas na brincadeira, com fala e `**` partidos; título colado na história; pergunta curta isolada no choro. Isto é baseline sintético pós-normalização, não inspeção do WhatsApp real.

### Prova determinística complementar do formatador servido

Em 09/10/2026, [`formato-antes-sha.mjs`](../../scripts/bancada/conversa-continua/formato-antes-sha.mjs) passou por `node --check` e executou F1–F5 importando **os próprios módulos** `apresentacao.ts` e `bolhas.ts` do worktree conferido no SHA acima. São entradas sintéticas fixas; não houve escrita, geração por modelo, envio ou visualização em aparelho. Resultado:

| Caso | Bolhas produzidas | Veredito contra a régua proposta |
|---|---:|---|
| F1 — três brincadeiras | 4 | Falha: uma entrega estruturada foi cortada por respiros. |
| F2 — Crenças, cinco seções e pergunta | 7 | Falha: seções da mesma entrega viraram envios separados. |
| F3 — fala que atravessa parágrafos | 2 | Falha: `**` bruto aparece nas duas partes. |
| F4 — história com título colado | 2 | Falha: título fica na mesma linha da prosa, embora mais de uma bolha possa ser aceitável para uma história. |
| F5 — choro com pergunta aberta | 2 | Falha: a pergunta ficou isolada pela quebra. |

A segunda passagem por `paraWhatsApp` foi idêntica à primeira nas cinco entradas; **idempotência aqui não significa boa apresentação**. F6–F8 continuam sem prova; especialmente não foi medido limite de comprimento, link ou fallback do provedor. Este ensaio prova capacidade/defeito do formatador **com essas entradas**, não frequência em produção nem o conteúdo que o modelo sempre geraria.

**Marcos separados:** para fechar a definição de **1.7.2**, registrar e revisar a régua por tipo de entrega, o baseline, o limite ainda não conhecido e o teste que o decidirá. A aceitação funcional continua exigindo testes determinísticos após as duas normalizações/divisão (**2.5/4.6**) e QA interno no aparelho, incluindo comprimento, bullets, negrito, link e falha do provedor (**6.2/G4**). Separar esses marcos não aprova limite ausente nem G1; elimina a dependência circular de corrigir o runtime na missão de desenho. O número de bolhas é comparado por tipo com o baseline, sem substituir qualidade por redução de mensagens.
