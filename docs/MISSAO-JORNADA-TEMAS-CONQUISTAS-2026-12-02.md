# Missão — jornada por temas e conquistas

Data: 02/12/2026
Dona de produto: Karina
Estado: **Gate A — protótipo interno isolado**
Relações: PEND-217 · PEND-264

## Decisão de produto

O onboarding já identifica prioridades. A Web não deve perguntar tudo de novo:
ela organiza um ou dois temas em foco, ajuda a experimentar em pequeno,
registrar o que aconteceu e celebrar somente conquistas confirmadas. A Ayla
continua livre para aprofundar qualquer assunto imediatamente; nenhum cadeado
da Web limita a conversa.

Elementos úteis do antigo Plano podem ser reaproveitados como capacidades
leves — escolher, experimentar, observar, registrar, ajustar e celebrar — sem
restaurar o Plano como artefato, menu ou promessa.

## Portões da primeira entrega

### P0 · Problema, dona e fronteira — PASSOU

- Problema: uma família real já preenchida não permite testar com segurança o
  primeiro acesso, a progressão nem a conquista vazia.
- Dona: Karina.
- Fronteira: Admin, personagens fictícios e estado em memória somente enquanto
  a tela está aberta.

### P1 · Descoberta — PASSOU COM RESSALVAS

- Prioridades vêm do onboarding; o protótipo não repete a coleta.
- PEND-217 mantém o Plano oculto e exige decisão posterior.
- PEND-264 mantém validação humana da Ayla por tema aberta.
- O domínio antigo já separa tentativa, resultado e conquista confirmada; a
  regra conceitual pode ser reaproveitada, sem reabrir o Plano.
- Ressalva: uso real, notificação e desbloqueio ainda não foram desenhados.

### P2 · Conversa mínima e dados — PASSOU PARA PROTÓTIPO

- Duas famílias inequivocamente fictícias.
- Prioridades, pista, experimento, resultado, relato e melhoria ficam no estado
  local do componente.
- Nenhuma consulta, IA, escrita, Perfil, cookie, `localStorage` ou
  `sessionStorage`.

### P3 · Jornada e canais — PASSOU PARA PROTÓTIPO

- Web: Temas → tema em foco → experimento → resultado → conquista → memória.
- Ayla: acesso livre destacado em todas as decisões; no protótipo o botão não
  chama IA.
- WhatsApp: nenhum envio nesta etapa.

### P4 · Identidade e alvo — PASSOU PARA PROTÓTIPO

- Cenários Girassol/Lia e Ipê/Caio são fictícios e podem ser reiniciados.
- Nenhuma família ou criança do banco é carregada.

### P5 · Continuidade — PASSOU COM RESSALVAS

- A continuidade existe somente na sessão React atual e pode ser apagada com
  **Recomeçar**.
- Ressalva: fechar ou atualizar a página perde tudo de propósito.

### P6 · Quando dá errado — PASSOU PARA PROTÓTIPO

- `Não mudou` e `Ainda não sei` geram aprendizado, nunca conquista automática.
- `Ajudou` e `Ajudou em parte` só permitem conquista com descrição da melhoria
  e confirmação explícita.

### P7 · Prova e entrega — PASSOU COM RESSALVAS

- Teste estrutural de ausência de rede/persistência: passou.
- Suíte focal: 7 testes passaram.
- TypeScript e lint focal: passaram.
- Publicado somente na rota Admin pelo commit
  `b81d2c5e17030f845d39eb10a71e124f17ba4ff1`; Vercel marcou `success` e o
  health de produção serviu exatamente esse SHA em `main`, ambiente
  `production`, com banco saudável, em 02/12/2026.
- Aceite humano: Karina executa o roteiro de cinco passos exibido na própria
  página e avalia linguagem, sequência e utilidade.

## Fora desta entrega

- gravar Perfil, Kolo Vivo, diário ou conquista;
- liberar ou bloquear tema real;
- enviar mensagem de novo tema;
- chamar Ayla ou outra IA;
- usar família real como QA;
- restaurar o Plano;
- alterar oferta, assinatura ou acesso de pagantes.

## Próximos gates, somente após o aceite

1. Modo sombra: sugerir o que seria salvo, sem escrever.
2. Conta exclusiva de QA com limpeza e repetição.
3. Notificação de tema liberado em Preview, sem destinatário real.
4. Feature flag interna para Karina e Rosangela.
5. Coorte pequena, com rollback e métricas, somente após nova autorização.
