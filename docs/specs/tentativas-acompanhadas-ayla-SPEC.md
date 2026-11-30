# Tentativas acompanhadas da Ayla — SPEC

Nível de risco: **CRÍTICA** — IA escolhe orientação para família, envolve dados
comportamentais de criança, mais de uma criança, continuidade persistente e
WhatsApp/Web.

Estado: **IMPLEMENTADA LOCALMENTE, DESLIGADA POR FLAG**.

Documentos editoriais de apoio:

- `../analises/PEND-209-TENTATIVAS-ACOMPANHADAS-v1-PROPOSTA.md`
- `../analises/PEND-209-FORMATO-CONVERSA-v2-PROPOSTA.md`
- `../auditorias/pend209-tentativas-v2-qa-controlado-2026-09-20.md`

## 1. Problema e dono

**Quem pede:** responsável familiar em conversa livre, geralmente WhatsApp.

**Quem participa:** criança ou adolescente, que recebe uma experiência adaptada
sem que a Ayla fale por ela; escola apenas quando o relato envolve contexto
escolar.

**Problema:** a família recebe orientação genérica, duplicada ou desconectada do
que já testou. Uma resposta que diz “avise antes” não ajuda quando já foi testado
e não mudou; uma resposta sobre escola não pode presumir incapacidade nem
recomendar retirar apoio.

**Frase que deve desaparecer:** “Eu já tentei isso; ela só repetiu a mesma coisa
e não sabe do que está falando.”

## 2. Corpus de disparo

| Frase da família | Esperado | Por quê |
|---|---|---|
| “Mario só quer ficar no tablet.” | DEVE DISPARAR entrega direta de transição. | Pedido claro, há tentativa segura. |
| “Fiz isso e não mudou nada.” | DEVE DISPARAR ajuste guiado se houver tentativa identificada. | Retorno não pode repetir a mesma lógica. |
| “Ele desligou bem mais tranquilo.” | DEVE DISPARAR leitura condicional e próximo recorte. | Melhora é dado, não causa provada. |
| “Ele sabe em casa, mas na escola não faz.” | DEVE DISPARAR comparação de contexto. | Contexto escolar exige camada e limite próprios. |
| “Começou sozinho, mas depois precisei ajudar.” | DEVE DISPARAR mapa de mediação. | Registrar apoio, sem fading automático. |
| “Ele não sabe fazer esta lição.” | DEVE OFERECER foto no WhatsApp quando ela reduzir incerteza. | PEND-044: ajudar antes de terceirizar. |
| “Que horas começo a rotina se ele acorda às 6h?” | DEVE responder direto, sem acolhimento automático. | Pedido objetivo com dado suficiente. |
| “Eu não aguento mais, tudo é uma guerra.” | DEVE acolher curto e priorizar uma cena. | Sobrecarga explícita muda carga da resposta. |
| “Ela chora do nada desde ontem.” | DEVE fazer investigação mínima/segurança, não tentativa comum. | Mudança súbita exige cuidado. |
| “Quero outra sugestão.” | DEVE trocar mecanismo se uma tentativa identificada existe. | Alternativa não pode ser paráfrase. |
| “Meu filho não gosta de massinha.” | NÃO DEVE sugerir massinha mais tarde sem atualização. | Aversão é restrição do Perfil. |
| “O que posso fazer para ele brincar?” | NÃO DEVE chamar de tentativa acompanhada sem recorte suficiente. | Pedido amplo pode precisar de escolha mínima. |
| “Ok.” | NÃO DEVE criar tema/plano novo. | Aceite curto não traz conteúdo próprio. |
| “É da Manu, não do Mario.” | DEVE corrigir alvo e não vazar continuidade entre irmãos. | Isolamento por membro é obrigatório. |

O corpus vira fixture antes de qualquer mudança funcional. Cada linha deverá
cobrir WhatsApp e Web quando o canal prometer a mesma capacidade.

## 3. Comportamento

### Formas

Há seis formas: entrega direta, ajuste guiado, comparação de contextos,
construção com artefato, investigação mínima e acolher antes de agir. A escolha
depende da informação ausente e do estado da tentativa, não de palavra-chave
isolada.

### Regra de pergunta

A Ayla só pergunta quando a resposta muda a próxima ação. Antes disso verifica
se o dado já existe no Perfil/conversa, se pode ajudar antes de perguntar e se há
risco em aguardar. Pedido objetivo recebe resposta objetiva. Acolhimento só
reconhece emoção explicitamente relatada, é breve e nunca atrasa a ajuda.

### Perfil

Interesses definem material, papel ou entrada apenas quando isso muda a
experiência. Aversões, sensibilidades, “não gosta” e apoios conhecidos excluem
alternativas. Ausência de dado não vira afirmação. Informação nova só é gravada
no Perfil após confirmação humana no fluxo já existente.

### Tentativa

Uma tentativa precisa ter: membro-alvo confirmado, situação, mecanismo/ação,
observável, limitações do Perfil, fonte interna, data e estado. O retorno é:
melhorou, igual, piorou, não testou ou outra sugestão. Cada retorno altera a
próxima ação de forma distinta.

### Canais

WhatsApp: duas bolhas comuns, primeira usualmente 20–45 palavras e segunda para
retorno; formatação usa a transformação existente. Foto de lição só pode ser
oferecida no WhatsApp enquanto a Web não receber upload. Web: conteúdo
semântico equivalente, com controles para os mesmos retornos e resposta livre.

### Escola

Usar entrada Escola apenas com contexto escolar e o limite correspondente. A
Ayla descreve tarefa, apoio e participação; não audita escola, decide PEI,
aconselha juridicamente, atribui déficit ou recomenda redução automática de
apoio.

### Não duplicidade

Uma conversa gera uma orientação principal. Plano, PDF e link não podem competir
com ela; só são oferecidos quando a família pede ou aceita a oferta adequada.

## 4. Contrato de artefato

A tentativa acompanhada é um estado persistente, não um PDF. A mãe a reencontra
na conversa e, na Web, em uma linha do tempo simples: tentativa → relato →
próximo recorte. A Ayla só retoma tentativa do membro-alvo confirmado. Não cria
uma tentativa duplicada para reenvio, aceite curto ou mudança de canal.

A modelagem definitiva depende da investigação de `ayla_messages.metadata`,
planos e estados existentes. Não criar tabela, migration ou segundo retriever
antes de provar que o estado atual não comporta o contrato.

## 5. Portões

| Portão | Resultado | Data | Commit | Evidência |
|---|---|---|---|---|
| P1 Problema e dono | PASS | 20/09/2026 | — | Conversa real da Karina e PEND-209. |
| P2 Descoberta | PASS COM RESSALVAS | 20/09/2026 | — | Corpus e seis formatos implementados; falta geração real controlada. |
| P3 Conversa mínima e dados | PASS COM RESSALVAS | 20/09/2026 | — | Estado persistente inclui BP, mecanismo, observável, limite e base usada; falta prova com modelo. |
| P4 Jornada e canais | PASS COM RESSALVAS | 20/09/2026 | — | Web recebe persistência e cinco retornos; foto de lição segue exclusiva do WhatsApp e falta QA visual/humano. |
| P5 Identidade, alvo e permissão | BLOQUEADO | 20/09/2026 | — | Proteções locais existem, mas falta prova dois irmãos. |
| P6 Continuidade | BLOQUEADO | 20/09/2026 | — | Relatório PEND-209 provou janela limitada e guia não persistido. |
| P7 Quando dá errado | BLOQUEADO | 20/09/2026 | — | Estados e métricas ainda precisam ser definidos/medidos. |
| P8 Prova e entrega | BLOQUEADO | 20/09/2026 | — | Sem teste humano QA, publicação ou validação em produção. |

## 6. O que esta funcionalidade não faz

- Não diagnostica, prescreve, explica causa clínica ou conclui intenção.
- Não faz lição pela criança.
- Não atualiza Perfil sem confirmação.
- Não reduz apoio automaticamente.
- Não envia PDF/plano automaticamente como resposta a qualquer pedido.
- Não usa urgência ou culpa para aumentar respostas.
- Não substitui cuidado profissional, avaliação de saúde ou decisão escolar.

## 7. Dívidas conhecidas

PEND-044 · PEND-185 · PEND-209.

## 8. Atualização de implementação local — 20/09/2026

`tentativas-acompanhadas.ts` cria o estado somente de BPs com guia completo e
proveniência. `experimental.ts` recupera a última tentativa do membro confirmado,
classifica os cinco retornos inclusive em linguagem livre e injeta o contexto no
produtor. `orchestrator.ts` persiste o estado em `ayla_messages.metadata` junto
do recibo de entrega. O formato v2 entra apenas com
`AYLA_TENTATIVAS_ACOMPANHADAS=teste` com uma allowlist por
`AYLA_TENTATIVAS_ACOMPANHADAS_FAMILIAS`; o padrão é desligado e só `on` alcança
todas as famílias.

No Web, `mensagens_skill.metadata` recebe a mesma tentativa e a tela mostra os
cinco retornos como botões, sem retirar a resposta livre. A conversa Web tem um
membro já fixado pela própria conversa; sem membro confirmado ela não cria nem
recupera tentativa.

Prova local: 132 testes dirigidos, `tsc --noEmit` e `git diff --check` no escopo
passaram. A prova não cobre geração por modelo real, envio WhatsApp, controles
equivalentes na conversa Web, foto de lição ou publicação. Veredito local:
**PASSOU COM RESSALVAS**.
