# Primeiro e depois

**Estado:** APROVADA em 02/12/2026 · implementação autorizada por Karina.
**Nível:** CRÍTICA — a atividade segue a criança ativa e precisa conservar o
isolamento em famílias com mais de uma criança. Não cria artefato persistente,
não usa IA, não envia mensagens e não altera dados.

## Problema e desenho aprovado

A família precisa mostrar, sem montar uma rotina inteira, **o que acontece
agora e o que vem logo depois**. A frase que deve deixar de existir é: “não
consigo mostrar de um jeito simples o que vem em seguida”.

Fonte visual aprovada: `ludico5.html`, SHA-256
`EE0338A5FEAC8CEE15832F6FA65A36355F7B08DD64ED1C3275877C709AD658E6`.
Rota canônica: `/ludico/primeiro-depois`.

## Contrato funcional

- A entrada aparece no Lúdico com o nome **Primeiro e depois**.
- A tela começa com **Lição → Princesa**, em dois cartões grandes.
- **Trocar** oferece as mesmas 16 figuras do protótipo para cada posição.
- **✓ [atividade]: feito!** apaga visualmente o primeiro cartão e transforma o
  segundo em **Agora**; **Recomeçar** volta ao estado inicial da sequência.
- **Usar o cronômetro** abre `/ludico/timer` com a atividade seguinte já
  preenchida.
- **Imprimir os cartões** produz uma folha limpa, sem navegação nem botões.
- A escolha é deliberadamente local à tela: não há migração e nada é gravado.
  A interface informa isso antes de qualquer interação.
- A criança ativa define o nome do subtítulo. A troca de criança limpa a tela
  anterior e remonta a atividade para o novo alvo.
- Sem criança cadastrada, a tela orienta ir ao Perfil.

## Portões de entrega

| Portão | Resultado | Evidência / decisão |
|---|---|---|
| P1 · Problema e dono | PASS | Responsável escolhe; criança usa os cartões; impressão serve ao uso fora da tela. |
| P2 · Descoberta | PASS | Cartão visível no Lúdico, rota direta e mapa da Ajuda atualizado. |
| P3 · Conversa e dados | PASS | Zero perguntas; usa somente a criança ativa e escolhas na própria tela. |
| P4 · Jornada e canais | PASS | Web/PWA: abrir → trocar → usar → concluir/recomeçar, cronômetro ou impressão. WhatsApp não é prometido nesta fatia. |
| P5 · Identidade e permissão | PASS local | Consultas filtram `family_account_id`; seletor e barreira de troca já usados pela Rotina; o cliente é remontado por `ativaId`. Smoke autenticado ainda é obrigatório. |
| P6 · Continuidade | PASS com limite explícito | A ferramenta é reencontrável no Lúdico e na Ajuda; as duas escolhas não sobrevivem à saída por decisão de escopo, informada na tela. Não existe duplicata nem memória da Ayla. |
| P7 · Falha e medida | PASS local | Estado sem criança tem saída; nenhum write pode produzir falso sucesso; eventos medem abertura, conclusão, cronômetro e impressão. |
| P8 · Prova e entrega | EM VALIDAÇÃO | Testes, typecheck, build, desktop e 390 × 844 devem passar; publicação, health e smoke autenticado fecham o portão. |

## Corpus de descoberta

Como esta fatia não tem detecção por linguagem, o corpus prova a navegação e a
Ajuda. O guia só pode devolver uma rota presente em sua allowlist.

| Pedido | Esperado |
|---|---|
| “quero mostrar o que vem primeiro e depois” | `/ludico/primeiro-depois` |
| “dois cartões: agora e depois” | `/ludico/primeiro-depois` |
| “quero montar a rotina do dia” | `/ludico/rotinas`, não esta atividade |
| “quero uma história para o dentista” | `/historias/criar`, não esta atividade |
| “onde vejo a evolução?” | `/evolucao`, não esta atividade |

## Relatório de uma página

| # | Pergunta | Resultado | Como sabemos |
|---|---|---|---|
| 1 | A mãe descobre isto sozinha? | Sim | Cartão próprio no Lúdico. |
| 2 | Funciona sem palavra certa? | Sim na interface | Não há palavra mágica; a Ajuda entende a intenção dentro da allowlist. |
| 3 | Quantas perguntas antes de valor? | Zero | A tela abre pronta para usar. |
| 4 | Funciona nos canais prometidos? | Web/PWA | Nenhum outro canal é prometido. |
| 5 | Se parar no meio, consegue voltar? | Sim, do começo | A atividade é momentânea e não salva escolhas. |
| 6 | Vai para a criança certa? | Sim, prova local | Nome e remontagem seguem `ativaId`; falta smoke real de troca. |
| 7 | Amanhã reencontra? | Sim | Pelo cartão do Lúdico e pela Ajuda. |
| 8 | A Ayla lembra? | Não se aplica | Nenhum dado é persistido ou prometido à Ayla. |
| 9 | Se quebrar, sabemos? | Parcial | Build/testes e analytics; alerta operacional não é criado para interação local. |
| 10 | Sabemos se é usada? | Sim | Abertura, conclusão, cronômetro e impressão têm eventos. |
| 11 | Está no ar? | Em validação | Depende de health no SHA e smoke após deploy. |
| 12 | Dá para desfazer? | Sim | Reversão só de código; nenhuma migração ou dado. |
| 13 | `/ajuda` foi atualizado? | Sim | Rota e explicação adicionadas ao mapa oficial. |

**Veredito antes da publicação:** BLOQUEADO — aguarda deploy e smoke real.
