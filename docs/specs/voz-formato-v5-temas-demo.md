# Voz e formato v5 — Especialistas por tema e Demo

Data: 2026-12-03

Risco: **CRÍTICO** — altera a orientação percebida pela família.

Dona: Produto Kolo Família.

## Decisão e alcance

Esta versão é uma validação controlada em duas superfícies:

1. Especialistas / Ayla por tema;
2. Demo pública e seu simulador no Admin, que usam o mesmo responder.

Ela **não altera a Ayla do WhatsApp**. A migração para esse canal só pode
acontecer depois do aceite humano de Produto nas duas superfícies acima.

Dentro deste alcance, a v5 é posterior e mais específica que instruções que
mandem reduzir a entrega por cansaço, esconder caminhos, limitar a primeira
orientação a poucas frases ou dividir `Quero tudo` em uma porta por mensagem.
Segurança, privacidade, escopo, emergência e proibição de diagnóstico continuam
acima da v5.

## Experiência percebida

- Cansaço ou exaustão, sem risco atual, não reduz a profundidade solicitada e
  não abre automaticamente `Respiro da Mãe`.
- A orientação útil tem acolhimento específico, compreensão, título, passos
  claros, falas literais, porquê e respiro visual. O formato varia; não vira
  checklist inteiro nem paredão de texto.
- A pessoa vê portas de aprofundamento. Na primeira orientação dos
  Especialistas aparecem: entender o que está por trás; o que evitar; passo a
  passo; brincadeiras; frases prontas; crenças e mindset; plano da semana;
  Respiro da Mãe; e Quero tudo.
- A explicação pode falar do cérebro da criança — o que ele talvez esteja
  tentando organizar, prever, proteger ou comunicar — em linguagem cotidiana,
  sustentada pela skill e sem virar aula ou certeza diagnóstica.
- Cada porta entrega um bloco completo. `Quero tudo` entrega no turno atual uma
  página única, arejada e completa, sem repetir blocos e sem incluir Respiro da
  Mãe automaticamente.
- Crenças são possibilidades para verificar, nunca acusações. Interesse só é
  usado quando confirmado no Perfil ou na conversa.

## Particularidade da Demo

A Demo começa sem memória nem Perfil. O retrato recém-preenchido é sua fonte
atual e prevalece para nome, idade, diagnóstico relatado, comunicação e
compreensão; só há nova pergunta quando uma fala posterior traz conflito real.
Primeiro pergunta apenas o que muda a orientação e oferece duas ou três
respostas curtas, mantendo texto livre. Quando já há contexto suficiente,
entrega a orientação completa da v5. A interface — não o modelo — garante as
nove portas e a validação colaborativa das crenças. A pessoa pode encerrar a
qualquer momento, mas antes do resumo recebe um convite para abrir mais uma
porta ou seguir satisfeita. A Demo não promete Perfil, memória, PDF, lembrete
ou salvamento.

## Implementação e custo

O contrato vive em `apps/web/src/lib/conducao/voz-formato-v5.ts` e é importado
somente por Temas e Demo. O responder do WhatsApp possui teste estrutural que
falha se importar a v5. O limite de saída continua em 2.048 tokens; somente o
pedido explícito `Quero tudo` recebe até 6.000 tokens, e apenas nessas duas
superfícies.

## Gates de entrega

1. Contradições antigas removidas ou sobrepostas de modo explícito no escopo.
2. Parser e interface aceitam todas as portas previstas.
3. `Quero tudo` possui saída suficiente para a entrega completa.
4. Teste prova que WhatsApp não importou a v5.
5. Testes focais, TypeScript, lint e build passam.
6. Preview isolado recebe conversas reais do modelo e evidência visual.
7. Produto valida uma conversa completa em Temas e uma na Demo.
8. Só após autorização explícita há deploy de produção; depois do aceite é
   desenhada a migração da Ayla no WhatsApp.

## Aceite humano mínimo

Testar em cada superfície: relato com cansaço; primeira orientação; duas portas
distintas; `Brincadeiras`; `Crenças e Mindset`; `Quero tudo`; uma discordância;
e uma situação que exige uma pergunta factual antes de orientar. Confirmar
riqueza, não repetição, legibilidade no celular e ausência de promessas ou
certezas sem fonte.

## Rollback

Reverter a importação do contrato v5 nas duas superfícies e o aumento de saída
condicional. Não tocar no responder do WhatsApp.
