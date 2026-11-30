# Conversa contínua — custo da consulta e formato entregue

**Data:** 09/10/2026. **Natureza:** medição read-only e inspeção local; nenhuma mudança funcional, envio de WhatsApp, teste com família ou prova de produção da nova conversa.

## O que foi medido

Às **01:01:42 em São Paulo**, 20 consultas sequenciais somente leitura à tabela `public.boas_praticas`, selecionando três fichas ativas pertinentes a choro intenso (`7e5c901c-02d0-46a4-8284-cc99e20b81cf`, `b6830df8-0950-476d-99f5-3bd9ba43afb6`, `e0b104c9-0bea-415b-aa50-4772577dec4d`), feitas da máquina de desenvolvimento: **mínimo 25 ms; P50 42 ms; P95 93 ms; máximo 591 ms; n=20**. Esta é a duração de uma query direta e pequena, **não** do recuperador completo, da Pós, do modelo, da primeira bolha ou da resposta no aparelho. Não extrapolar para Vercel nem declarar a latência da família a partir desse número.

Usando as funções locais `paraWhatsApp()` e `dividirEmBolhas()` nos exemplos editoriais do PRD e da análise de Lia, depois da normalização:

| Exemplo | Sintaxe crua incompatível | Bolhas | Achado |
|---|---:|---:|---|
| Primeiro turno de choro | 0 | 3 | Dois bullets e títulos em negrito sobreviveram; o respiro ainda separou a entrega em três envios. |
| Crenças e estratégias — Lia | 0 | 7 | Título isolado e cada linha em branco vira separação; não cumpre “uma mensagem com respiro”. |
| Brincadeiras — Lia | 0 | 6 | Título isolado e três ideias repartidas. |

O teste leu o texto entre os blocos `>` dos arquivos locais, passou por `paraWhatsApp()` e contou a saída de `dividirEmBolhas()`. O exemplo de choro foi reescrito com título, dois bullets e respiro antes da última contagem; seu título já não sai sozinho. Não testou provedor nem tela do aparelho. A conversão de `**negrito**` para `*negrito*` funciona nesse recorte; **o formato desejado ainda falha por divisão em bolhas**. `bolhas.ts` divide em cada linha em branco e `ehSoTitulo()` não cola título que termina com emoji fora do negrito, como ocorre nos outros dois exemplos. Nenhuma correção funcional foi feita nesta missão de desenho.

## Contrato a provar antes da liberação

1. **Consulta → resposta completa:** medir no mesmo turno sintético os tempos de recuperar Pós curada e Boas Práticas, montar contexto, gerar texto, normalizar, enviar, primeira aceitação pelo provedor, primeira bolha visível e última bolha; registrar n/P50/P95/máximo e outliers por conversa comum e entrega aprofundada. Comparar com o baseline atual sob o mesmo método. A régua numérica de aprovação pertence à Missão 1.7, depois do baseline, não a esta medição isolada.
2. **Formato no canal:** nos exemplos aprovados de acolhimento, crenças e três brincadeiras, o título fica em negrito legível, bullets permanecem bullets, há respiro entre blocos **dentro da mensagem**, frases simples de fala humana, e nenhuma marcação crua `**`, `##` ou `>` aparece. Não sair bolha só com título nem rajada de mensagens. A entrega profunda aprovada como “uma mensagem” deve chegar em **uma bolha**, salvo revisão explícita do desenho pela Karina.
3. **Prova dupla:** teste determinístico após normalização/divisão e inspeção no WhatsApp interno de QA. Revisão humana da clareza e do tom; um teste de sintaxe não prova fala natural. Nenhuma família real é bancada.

**Estado:** G1/1.6 e limite 1.7 ainda abertos; G4 não iniciado. A nova experiência **ainda não está validada em produção**.
