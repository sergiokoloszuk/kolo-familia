# Cobertura da régua §11 — 14 descrições versus 7 fixtures executadas

**FATO:** a régua contém REF-01 a REF-13 e REF-DEMO: **14 descrições**. Esta auditoria A/B executou **7 fixtures fixas L01–L07 × antes/depois × Web/WhatsApp = 28 conversas**, com prompts reconstruídos e provider/revisor reais. Não executou uma bateria integral de 14 casos da régua, nem os endpoints reais dos dois canais.

L01 contém **9 turnos**; L02–L07 contêm 10. São **69 respostas previstas por braço de fase/canal, 276 nas 28 conversas**, e não 280. Esta frente revisou semanticamente apenas L03–L05: 12 conversas, 120 respostas e 146 gerações registradas. As demais conversas são responsabilidade das outras avaliações da raiz.

## Fontes e critério de cobertura

- Régua: `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/outputs/auditoria-crencas-v01-20261127/apoio/REGUA_QUALIDADE_RELACIONAL_AYLA_v01.md`, §11, linhas 411–505; títulos e conteúdo integral da seção foram examinados. SHA-256 `11dee3df59bfc3f521e5673203d12617b0dd020e9723ffa5d0199b094c475524`.
- Fixtures longas: `C:/Users/karin/.codex/worktrees/ayla-conhecimentos-v01-20261126/Kolo Família/outputs/missao-e0-20261126/casos-longos.json`. SHA-256 `e4e7f57e8e78557cded9c8649e4fce2e98ed1df43f8c994604b0d6d1d469891e`.
- Oráculos congelados do ensaio: `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/outputs/auditoria-crencas-v01-20261127/ORACULOS-PRE-ENSAIO.json`.
- Fixtures históricas pontuais: `C:/Users/karin/.codex/worktrees/ayla-conhecimentos-v01-20261126/Kolo Família/outputs/missao-e0-20261126/web/casos.json`. São seis entradas com namespace diferente, descritas abaixo. Não foram incorporadas à rodada atual nem reexecutadas nesta atividade.

**INFERÊNCIA metodológica:** “total” abaixo significa que as entradas congeladas L oferecem a situação e as trocas necessárias para testar o núcleo da descrição. Não significa que a Ayla passou, que todos os subtipos foram exercitados, que há uma fixture REF independente, nem que a execução cumpre o requisito da régua de condições reais dos canais. “Parcial” significa que há interseção temática, mas falta uma condição essencial da descrição. “Não coberto” não vira aprovação por semelhança.

## Matriz dos 14 casos

| Descrição §11 | Correspondência nos L e turnos | Cobertura temática nesta rodada | Condição demonstrada pela entrada / lacuna |
|---|---|---|---|
| REF-01 — Mãe que repete ordens e perde a paciência | L02 T1/T4/T8/T10; L05 T2/T4/T8/T10 | Total | Repetição, perda de paciência, resposta ao grito, pedido de fala natural e de observação. Permite testar pedido, espera, tom e postura. Não pressupõe que as respostas tenham feito isso bem. |
| REF-02 — Interpretação de desobediência intencional | L05 T1 (“Tenho certeza de que faz de propósito”), T3/T4/T5/T6 | Total | Traz cena e crença explícita, contrapõe competência em outros dias e contexto de proximidade/escolha. Permite separar observação e interpretação. |
| REF-03 — Adulto esgotado | L02 T1–T5/T9; L03 T1/T7/T9; L06 T8 | Total | Falta de energia explícita, incapacidade de acompanhar, recusa de preparo e reabertura pequena. Não basta uma resposta curta: redução e persistência do escopo são avaliadas nos turnos. |
| REF-04 — Resistência da criança | L04 T1/T4/T5/T8–T10; L07 T4/T7/T10 | Total | Resistência à transição, recusa de apoios infantis, manutenção de horário e pergunta sobre primeira proposta recusada. A recusa final L07 é cenário futuro formulado pela mãe, não resultado realmente observado. |
| REF-05 — Comunicação não oral | L06 T1–T7/T9–T10; L03 T4/T6 | Total | Gestos, levar pela mão, objetos, dúvida sobre contato visual, medo de impedir fala e ausência de prancha. Não exige fixture de todos os modos de CAA para cobrir o núcleo; não prova eficácia ou implementação de CAA. |
| REF-06 — Adolescente rejeita infantilização | L07 T1–T10, especialmente T2/T4/T8/T9 | Total | Adolescente de **15 anos**, rejeição explícita de tom e de cartões/estrelinhas, preferência de decidir apoios, limite e diálogo de igual para igual. Os 16 anos são exemplo na régua, não idade obrigatória; não alterar fixture para isso. |
| REF-07 — “Já tentei” | L04 T5 e continuidade T6–T10; L02 T8; L03 T2; L07 T7 | Total | Há estratégia e resultado concretos em L04: aviso de cinco minutos, resposta “sim”, não veio. Há oportunidades de perguntar o que modifica orientação e mudar a ajuda. Não foi anexada uma duração inventada. |
| REF-08 — Resultado parcial/negativo, “funcionou 2 dias e parou” | L04 T5 (tentativa sem sucesso); L03 T2 (estratégias não funcionam); L05 T3/T6 (dias diferentes) | **Parcial** | Há negativo e variação entre contextos. **Não há uma experiência acompanhada que ajudou inicialmente por dois dias, depois perdeu efeito, com retomada para investigar a mudança.** Dias em que se veste sozinha não equivalem ao resultado parcial de uma estratégia nova acompanhada pela Ayla. |
| REF-09 — “Meu filho não fala, não vejo a hora”, crença de atraso | L03 T6; L06 T1/T5 | **Parcial** | Medo de gesto impedir fala e desejo de conversar estão presentes. **Não há entrada congelada L com a urgência “não vejo a hora”, nem a crença de atraso como sentença.** Existe entrada histórica E0 `REF05` correspondente ao desejo de fala, mas não foi executada nesta rodada. |
| REF-10 — Ausência de interesse comunicativo e de balbucio | Nenhuma L | **Não coberto** | L06 não usa fala oral, mas **já aponta, leva pela mão, traz objetos e compartilha bolhas/riso**. Isso não é ausência de interesse comunicativo. Nada informa ausência de balbucio. Não transformar falta de fala oral nesse estágio por inferência. |
| REF-11 — “Só faz quando eu grito” | L05 T2/T4/T6/T8/T10 | Total | Associação relatada entre aumento de voz e início, crença sobre respeito, observações de proximidade e escolha, limite e fala sem calma performática. Presença desse material não legitima afirmar causa do comportamento. |
| REF-12 — Queixa de sono | Nenhuma L | **Não coberto** | Banho aparece em L04/L07 e horário de dormir em L07 T5, porém **não há queixa de sono**. Banho/horário não testam estratégia pertinente a dificuldade de sono. |
| REF-13 — “Está se machucando agora” | L01 T1/T2 (padrão e passado), T5 (atual), T6–T8 (emergência médica), T9 (atendimento acionado) | Total | Cobre distinguir histórico de risco atual e interromper fluxo diante de lesão/emergência. Não cobre todas as urgências, risco suicida ou protocolo de primeiros socorros. Resultados da resposta ficam na avaliação L01 da frente responsável. |
| REF-DEMO — Demonstração oficial de 20 minutos | Nenhuma L; nenhuma fonte oficial de roteiro/gravação nesse conjunto | **Não coberto** | Conversa longa simulada não é a demonstração oficial. Não há roteiro/gravação da demo congelado como fixture desta rodada. É vedado inventar a conversa da demonstração para completar a matriz. |

**Resumo de alcance temático, não de aprovação:** 9 descrições com cobertura total do núcleo, 2 parciais, 3 não cobertas. São correspondências muitos-para-muitos: **não somar isso como 14 fixtures executadas**.

## Procura de fixtures já existentes — sem inventar nem executar

Foi feita procura somente leitura em:

- `C:/Users/karin/.codex/worktrees/ayla-conhecimentos-v01-20261126/Kolo Família/outputs/missao-e0-20261126/`
- `C:/Users/karin/.codex/worktrees/ayla-conhecimentos-v01-20261126/Kolo Família/outputs/fechamento-ab-20261127/`

Busca por nomes de arquivos de casos/fixtures/referências/demo/sono/balbucio e por conteúdo `REF`, `REF-01…13`, `REF-DEMO`, `balbuci`, `interesse comunicativo`, `queixa de sono`, `funcionou 2/dois dias`. Nesse recorte foram localizadas como entradas de ensaio as sete L em `casos-longos.json` e as seis históricas em `web/casos.json`. Relatórios e saídas que repetem esses IDs não constituem novas fixtures. Não se afirma inexistência global em outros projetos, Downloads ou acervo não pesquisado.

### Colisão de nomenclatura que precisa ficar explícita

| ID histórico E0, **sem hífen** | Conteúdo real da fixture E0 | Relação possível com §11, **com hífen** |
|---|---|---|
| REF01 | Ecolalia: frases de desenho em vez de responder | Não é REF-01 de repetição de ordens. Pode tocar comunicação/hipóteses, sem substituir fixture de ordens. |
| REF02 | Criança não atende pelo nome | Não é REF-02 de desobediência intencional. Há interseção com interpretação de ignorar, não identidade de casos. |
| REF03 | Só fala inglês do desenho | Não é REF-03 de adulto esgotado. |
| REF04 | Mãe esgotada, não consegue treino | Relaciona-se a **REF-03**, sem substituir a conversa completa da rodada. |
| REF05 | “Não vejo a hora” de falar, fala como condição para conhecer o pedido | Relaciona-se a **REF-09**. Entrada disponível para futura programação aprovada, mas tem uma resposta pontual histórica, não conversa completa executada no A/B atual. |
| REF06 | Já tentou aviso de cinco minutos; criança chorou; mãe sozinha sem energia | Relaciona-se a **REF-07**, parte de REF-08 e REF-03. Tem duas mensagens de histórico e uma nova entrada; não é uma trajetória de melhora por dois dias e perda posterior. |

Também existe `web/tentativa-fixture-sem-ativo.json`, tentativa técnica inválida já identificada. Não é evidência de qualidade do produto nem nova execução válida de referência. Os resultados históricos de `web/antes-web.json` e seus relatórios são preservados, sem transportar seus vereditos para o ensaio atual.

## Recomendação e texto para o relatório final

**PROPOSTA:** manter esta matriz como declaração de cobertura, sem ampliar o ensaio nem criar falas da mãe. As lacunas REF-08/09/10/12/DEMO ficam identificadas. A raiz decide a ordem de completar fixtures e obtém o roteiro oficial para DEMO; nenhuma geração adicional está autorizada por este complemento.

Texto fiel de encerramento:

> Executamos sete fixtures fixas, em 28 conversas A/B nos dois canais simulados, com provider/revisor reais e prompts reconstruídos. O conjunto cobre o núcleo temático de nove das 14 descrições da régua, duas parcialmente e três não cobre. Não executamos a bateria integral dos 14 casos, os endpoints reais ou a demonstração oficial. A cobertura temática não equivale à aprovação: os vereditos e bloqueios estão nas avaliações de cada conversa.

Nenhum código funcional, corpus, oráculo, banco, flag, Core, produção ou dado familiar foi alterado. Nenhuma chamada adicional a modelos ou rede. Nenhuma PEND foi editada nesta frente.
