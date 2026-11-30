# Web — energia, oráculos anteriores ao patch

28/11/2026, somente laboratório em memória. Fonte inicial:
`codex/dashboard-demo-20261201`, HEAD488d52f + diff local anterior à fatia.

Teste `stream-energia.test.ts`, SHA-256
`83778c2cd71b9d26dd4d7eb81c59a2679f15ba2befa297881569da758260ce6b`.
Não alterar esse teste/oráculos para acomodar o resultado da implementação.

**Antes:** 13 testes, 8 passaram, 5 falharam, 0 pulados. Resultado em
`BASELINE-ANTES.json`, capturas em `CAPTURAS-ANTES.json` e hashes iniciais dos
quatro funcionais e da bancada em `MANIFESTO-ANTES.json`.

As falhas preservadas são: redução anterior à janela de12 mensagens; redução
em três requests; fala assistant que não pode reabrir o estado; JSON body
forjado aberto que não pode prevalecer; frase familiar como dado, regra fixa
no system. Os demais são controles positivos/negativos de autoria, família,
conversa, reabertura explícita, argumento comercial e contagem de leituras/geração.

O caminho exercitado é o POST real da rota de streaming, engine real,
buildContext real e assemblePrompt real. BancoMemoria, roteamento,
classificação, billing/telemetria e geração são duplos em memória. Fronteira
clínica substituída por resultado nulo: esta prova NÃO atesta segurança,
qualidade da voz, RLS Postgres, autenticação de produção ou ida real ao WhatsApp.

Uma família com duas crianças e duas conversas serve à prova de escopo.
Conversa externa é negada antes de gerar. Não confundir isso com prova de RLS
do banco: o duplo não executa suas políticas.

As únicas escritas são o insert normal de resposta em memória. Não há nova
gravação de disponibilidade nesta proposta: toda a conversa existente é a
fonte para o cálculo servidor. A persistência de outro canal não é coberta.

O teste de três requests para no primeiro erro da baseline; depois do patch
ele deverá completar os três. Isso explica quantidade diferente de capturas
sem mudar o corpus. `COMPARAR-LEITURAS.cjs` compara apenas requests pareáveis
por caso e ocorrência, mantendo os limites explícitos. Contagem de chamadas
prova apenas que não surgiram novas chamadas no caminho simulado; não mede
latência real, tokens do provider ou voz.

Os13negativos da auditoria anterior em
`outputs/ayla-contexto-consolidado-20261128/` foram preservados. Após a fatia
Web, os casos Web de energia deverão passar; WhatsApp/oficial e o revisor da
demo continuam pendentes e devem permanecer distinguíveis.
