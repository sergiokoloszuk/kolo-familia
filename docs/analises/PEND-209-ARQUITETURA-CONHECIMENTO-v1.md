# PEND-209 — Arquitetura mínima de conhecimento

Data: 2026-09-19. Proposta, não implementação.

## Achados arquiteturais

1. A PEND-209 falha por conteúdo incompleto em BPs, não por ranking.
2. A BP de transição foi melhor porque já trazia relação funcional; não porque
o cabeçalho do prompt fosse mais forte.
3. `guia_de_teste` é adequado para uma BP semanticamente pertinente; não para
converter conhecimento escolar em orientação doméstica.
4. `quando_usar` já representa condição; duplicá-lo no guia aumenta manutenção.
5. O campo ausente mais valioso é efeito/observação e sua leitura condicional.
6. A Pós oferece mecanismos domésticos; EDU-FAMILIA oferece interface escola.
7. AET/Aspect são fontes complementares estrangeiras e exigem marcação de
origem; nunca devem aparecer como norma brasileira.
8. Guardrails devem chegar junto com conteúdo escolar: não auditar escola, não
prescrever redução de apoio, não oferecer aconselhamento jurídico.
9. Plano e Evolução podem reutilizar observável/interpretação sem tornar a
conversa uma checklist.
10. A diversidade vem de selecionar um eixo por vez (mecanismo, ação,
observável, contexto, próximo ângulo, escola/família, habilidade ou resultado),
e de lembrar futuramente quais eixos já foram usados no diálogo.

## Quatro casos PEND-209

| Relato | BP recuperada conhecida | Pós | EDU-FAMILIA | mínimo futuro | não acrescentar |
|---|---|---|---|---|---|
| não quer fazer nada | cérebro/ brincadeira livre | B: primeiro passo e demanda | 006 só se houver escola/acessibilidade | ação pequena + adesão observável | preguiça, emoção, causa única |
| só tablet | transição | B: previsibilidade | reforço institucional, sem novidade doméstica | aviso + próxima atividade + aceitação | ansiedade sem evidência |
| batendo muito | explosões / “Te odeio” | B para comunicação e alternativa segura; “Te odeio” é C | 007/008 apenas como hipótese contextual | antes/depois da alternativa e limite de segurança | “você está bravo”, análise clínica |
| não dormiu de novo | rotina pré-escolar reversa | B para consistência ambiental; Compêndio só para alerta seguro | não acrescenta | ritual + desaceleração/padrão | causa emocional/diagnóstico |

## Dez casos escolares: camada e limite

| Relato | fonte prioritária | pergunta/observável | limite |
|---|---|---|---|
| não acompanha turma | EDU 009/012 | mesma meta? qual entrada? | não avaliar adaptação |
| só faz com professora | EDU 013–018 | qual parte e quanta mediação? | não pedir retirada |
| não participa | EDU 001/002/027 | onde participa e como? | não inferir pertencimento |
| faz em casa, não na escola | EDU 019/021 | com quem/onde aparece? | AET complementar |
| não presta atenção | EDU 003/004/007 | o que a proposta exige? | contexto não é causa |
| não fica na roda | EDU 027 | como participa na borda? | não aceitar exclusão |
| atividade mais fácil | EDU 009–011 | objetivo permanece? | não acusar escola |
| faz com muita ajuda | EDU 013–015 | que parte faz com qual apoio? | não escore |
| não brinca com pares | BP socialização + EDU 002/016 | em quais momentos há aproximação? | não supor emoção |
| como sei que evolui | EDU 014/020/028 | mesma habilidade, mais contexto/menos mediação? | sem escala |

## Arquitetura mínima recomendada

1. Fazer uma prova editorial com 4–8 BPs já aprovadas semanticamente, usando
um `guia_de_teste` opcional e curto: mecanismo, observação, interpretação,
limite, fontes. Reutilizar ação já existente.
2. Manter EDU-FAMILIA fora da BP: documento editorial curado de camada Escola,
com entradas curtas e guardrail por entrada.
3. Na prova, usar o mesmo decisor e recuperação atual; selecionar a entrada
escolar apenas quando a própria mensagem indicar escola. Sem segunda chamada,
segundo classificador ou segundo retriever.
4. Enviar no contexto somente uma BP e, se pertinente, uma entrada Escola curta;
proveniência fica no dado/auditoria, não na fala à família.
5. Registrar IDs de BP/entrada e eixo escolhido para observar repetição. Não
criar memória nova nesta etapa.

Antes da implementação: curar a amostra, revisar fonte/limite com editor,
acrescentar teste de composição e rodar quatro respostas reais. Qualquer mudança
visível à família é CRÍTICA pelo FEATURE-DELIVERY-PROTOCOL e exige seus gates.
