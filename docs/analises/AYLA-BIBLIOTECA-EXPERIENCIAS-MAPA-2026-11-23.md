# Ayla e Biblioteca de Experiências — mapa conceitual de integração

23/11/2026. **INVESTIGAR/PROPOR. Não implementa Caminhos Vivos, catálogo,
novas skills, recuperador, memória, schema ou contrato compartilhado.**
O repertório depende da proposta atualizada da Biblioteca. Este mapa prepara
as decisões da missão Ayla sem escolher o catálogo por ela.

## 1. Fronteira de responsabilidade

**Biblioteca:** descobrir e propor experiências a partir das fontes, organizar
as unidades que as sustentam, limites de uso, temas/skills e revisão editorial.
Fonte catalogada, texto extraído, unidade revisada, publicação e experiência
oferecível são estados diferentes.

**Ayla:** compreender o desafio da família, consultar Perfil/histórico,
investigar lacunas relevantes, verificar disponibilidade real, conduzir o
conteúdo escolhido, acompanhar e registrar somente o que tiver fundamento e
recibo. O conhecimento fundamenta a orientação; não cria ferramentas.

**Família:** pode escolher uma ou várias experiências, conversar sem escolher,
voltar às opções, trocar de experiência preservando o desafio, recusar,
pausar ou coconstruir um ajuste. Seleção não é adesão a uma estratégia nem
obrigação de executar todas as possibilidades.

**Reflexão e coconstrução são transversais.** Podem acontecer numa pergunta,
numa dúvida, no desenvolvimento escolhido ou ao ouvir que algo não coube na
rotina. Não são etapas obrigatórias, não dependem de botão e não exigem que a
família selecione uma experiência com esse nome.

## 2. Mapa de comportamento, sem roteiro obrigatório

```mermaid
flowchart TD
    R[Relato livre do desafio] --> C[Contexto autorizado: Perfil, histórico, tentativas e restrições]
    C --> U{É preciso ajudar agora?}
    U -- Sim --> A[Apoio imediato e segurança]
    U -- Não --> S{Falta informação que muda a próxima ajuda?}
    S -- Sim --> I[Investigação breve e agrupada; resposta conjunta ou parcial]
    I --> C
    S -- Não --> D[Compreensão e orientação úteis com o contexto disponível]
    A -- Quando couber, após estabilizar --> D
    B[Biblioteca: proposta atualizada e unidades revisadas/versionadas] -. integração futura .-> O[Possibilidades pertinentes e realmente disponíveis]
    D -- Se as opções ajudarem --> O
    O --> E[Escolher uma ou várias; ou continuar livremente]
    E --> P[Desenvolvimento profundo do conteúdo escolhido]
    P --> T[Retomar, mudar de experiência, pausar ou rever opções]
    T --> C
    L[Reflexão e coconstrução ao longo da conversa] -.-> I
    L -.-> D
    L -.-> P
```

As setas não obrigam acolhimento → questionário → menu → plano. Mostrar opções
é uma possibilidade quando ajuda, não pedágio para receber orientação. Uma
conversa pode ficar no apoio imediato ou desenvolver uma reflexão sem menu.
Identidade ambígua e risco continuam exigindo as guardas próprias.

## 3. Respostas às nove perguntas

| Pergunta | Direção conceitual e reaproveitamento | Limite/decisão ainda pendente |
|---|---|---|
| **1. Como saber se o contexto basta?** | O Core considera o objetivo atual, membro correto, observações relevantes, tentativas, restrições e o que ainda mudaria a escolha. “Suficiente” é para a próxima ajuda, não para explicar toda a criança. Pode orientar com incerteza e apoio seguro; não depende de preencher todos os campos. | Não há garantia por quantidade de perguntas ou um booleano do modelo. Guardas de segurança/identidade/capacidade são verificáveis pelo sistema. Contexto suficiente para conversar não prova dados suficientes para gerar/salvar um material. G03/G08 testam os contrastes. |
| **2. Como receber as possibilidades da Biblioteca?** | Por referência a uma proposta/catalogação versionada: identidade da experiência, necessidade/objetivo, unidades e suas revisões, público/condições, dados de personalização e limites. A relação é muitos-para-muitos com unidades/skills, sem duplicar texto. | É conteúdo mínimo a negociar, **não um schema/API criado aqui**. O catálogo atualizado e seu dono precisam definir o repertório. Tags ou categoria “história” não são experiências prontas. |
| **3. Como separar disponível de não implementado?** | Cruzar elegibilidade editorial com capacidades reais do recurso, canal, conta e turno. Uma orientação pela conversa pode existir sem gerador de artefato. Gerar, salvar, entregar ou lembrar exige ferramenta e recibo reais. | `PlataformaAlvo` KBC distingue produtos, não comprova Web/WhatsApp/áudio ou executor. Não prometer recurso por constar na Biblioteca. Capacidade desconhecida não é disponível. |
| **4. Como escolher conhecimento para cada experiência?** | Reutilizar o recuperador existente com objetivo da experiência, desafio, público/idade com precisão conhecida, contexto, restrições e publicação/revisão. Registrar o que foi encontrado, selecionado, enviado e aplicado. `[]` é legítimo. | G04 ainda tem falhas de objetivo/público e transformação editorial. “Ativo” ou hash entre duas leituras não bastam. Requisitos de revisão/objetivo devem ser conciliados com KBC antes de adaptar o consumidor; não criar outro RAG. |
| **5. Como preservar a escolha?** | Separar o desafio/objetivo de origem das experiências selecionadas e do conteúdo em desenvolvimento. Seleções podem ser múltiplas; a próxima conversa pode trabalhar uma ou mais relacionadas, com carga acordada. Trocar opção não apaga observações ou restrições. | O foco atual de membro não é o foco de experiência. Histórico/tema e continuidade atuais ajudam no turno, mas não constituem lista durável/versionada de escolhas. Extensão do estado deve ser acordada, sem decidir agora nova tabela. |
| **6. Como salvar estados e procedência?** | Relato, hipótese, sugestão, escolha, recusa, planejamento, tentativa, resultado e preferência conservam origem, alvo, episódio/data e natureza. Reutilizar recibos/idempotência/CAS e guardas contra replay quando o domínio correspondente os suportar. | C2 é base para fatos do Perfil, não um local genérico para todas as seleções. Escolhas operacionais não devem virar “gostos” da criança. A persistência durável de experiência/combinado precisa de contrato próprio conciliado com estruturas existentes; não foi implementada. |
| **7. Como evitar repetir perguntas?** | Consultar Perfil, fonte/data por informação, histórico recente, tentativas/recusas e estado da experiência antes da coleta. Distinguir hábito conhecido de observação ainda desconhecida daquele episódio. Pergunta sem resposta não atualiza o dado. | Há leitores corrigidos localmente e portas legadas abertas. O envelope de múltiplos campos ainda é estreito à mini-investigação; a simulação de fala agrupada não prova rastreio/persistência de todo o grupo. G02/G03 precisam conciliar isso antes do uso real. |
| **8. Como retornar sem reiniciar?** | Recuperar o mesmo desafio, escolhas/revisões, último ponto, apoios, recusas e resultados relatados; pedir atualização apenas se ela puder mudar a ajuda. Manter a opção de conversa livre. | Persistência/reabertura multicanal ainda não comprovadas. Se uma unidade for retirada ou uma capacidade mudar, conservar a história da escolha e reavaliar a orientação atual; não ressuscitar dado/versão por replay. |
| **9. Quais contratos reaproveitar?** | Fontes/unidades/publicação KBC, catálogo das 13 skills, contexto e foco da Ayla, recuperador/rastro, C2/recibos, objetivo/continuidade, planos/rotinas/materiais e contratos propostos de combinados/feedback. | Código inerte/stubs e propostas não são capacidade operacional. A matriz abaixo e as revisões B/C distinguem cada estado. Nenhum contrato compartilhado foi alterado. |

### Contexto suficiente: exemplos de decisão, não gabarito

- **Crise agora:** apoiar e proteger primeiro; dados para uma análise futura
  podem ficar para depois.
- **Reflexão sobre ontem com lacunas decisivas:** agrupar somente as perguntas
  que mudam a orientação e permitir responder junto, inclusive parcialmente.
- **Depois da resposta:** desenvolver a compreensão e a proposta; não abrir
  automaticamente outra bateria porque ainda existe alguma incerteza.
- **Relato já suficiente:** orientar diretamente, sem perguntar novamente só
  para cumprir uma etapa.
- **Material/ferramenta:** conferir requisitos desse recurso; não transferir a
  ideia de suficiência da conversa para permissão de gerar/salvar.

Texto está disponível nos dois fluxos examinados. Áudio de entrada/transcrição
existe no código WhatsApp; a conversa Web examinada tem textarea/stream textual.
Não foi comprovado gravador/anexador de áudio Web ou resposta TTS. O convite
de áudio acompanha a capacidade real, sem promessa por analogia entre canais.

## 4. Estados que a integração precisa distinguir

Esta é uma **distinção de significado**, não implementação de máquina de
estados ou enumeração de schema:

| Informação/decisão | O que pode sustentar | O que não autoriza inferir |
|---|---|---|
| Possibilidade sugerida pela Biblioteca/Ayla | Há uma proposta com fonte/limites a avaliar | Está implementada, foi oferecida/aceita ou funciona para a família |
| Experiência mostrada e disponível | A família pôde conhecer uma possibilidade pertinente naquele canal | Ela escolheu, aceitou todas as ações ou criou um combinado |
| Uma ou várias escolhas explícitas | Interesse em desenvolver aquele conteúdo/revisão | Tentativa, resultado ou preferência permanente da criança |
| Recusa/adiamento/pausa | Aquela decisão e seu alcance/contexto | Rejeição de todo o tema, incapacidade ou fracasso da família |
| Estratégia coconstruída e aceita | Um ajuste escolhido, com escopo e apoios | Execução automática ou lembrete criado |
| Tentativa relatada | Um episódio com data, contexto e apoios informados | Eficácia, nova habilidade ou resultado que não foi relatado |
| Resultado relatado | O que mudou ou não naquele episódio | Causalidade geral da estratégia ou sucesso futuro |
| Preferência da mãe pelo formato/conteúdo | Percepção familiar identificada | Gosto da criança, ganho clínico ou nota numérica presumida |

Um áudio transcrito e uma mensagem escrita podem ser fontes familiares, mas
a interpretação da Ayla continua interpretação. Clique autenticado e fala
explícita podem registrar uma escolha quando o contrato existir; silêncio,
elogio ou número ambíguo não equivalem a seleção/aceite. Correção e exclusão
devem prevalecer sobre operações antigas e gravações parciais.

## 5. Existente, sendo corrigido e decisões futuras

| Camada | O que existe e onde | Sendo corrigido/preparado na Ayla | Depende de decisão/prova futura |
|---|---|---|---|
| Conhecimento KBC | `FontePortatil`, `UnidadePortatil`, `PublicacaoProduto`, `PacoteBiblioteca`, validação/publicação e `EvidenciaUso` em módulo puro do checkout KBC | Mapa de costuras e dependências; nenhum consumidor importado | Catálogo atualizado; revisão/hash próprio da unidade, aprovação vinculada, adaptador e rastreio completo |
| Skills/recuperação | Catálogo de skills e recuperador existente; campos de pertinência e rastro local | G04: abstenção, status/revisão e fontes por contexto; erros editoriais ainda abertos | Repertório de experiências e sua relação com unidades/13 skills; atualização/retirada e teste integrado |
| Contexto/identidade | Leitores de Perfil/histórico, resolução de membro, objetivo e continuidade | C2 local qualifica fonte/natureza/data, correções e recibos | Prova operacional de todas as portas e canais; não escolher primeiro filho ambíguo |
| Condução da conversa | Core, formato por canal, pistas de lacuna e envelope existentes | Candidata de investigação agrupada em simulação, sem mudar app ativo | Revisão G08; conciliação de Web/fallback/envelope/retomada antes de integração |
| Escolha/retomada de experiência | Histórico/tema e interpretação de escolha por texto; contratos manuais incluem stubs | Inventário de limites e proposta conceitual | Estado durável de seleções/revisões/pausas e retorno sem depender da janela de mensagens |
| Registro pessoal | Perfil C2 e padrões de CAS/recibo/procedência; planos/rotinas/diário com limites por porta | Correções estruturais locais e inventário de legados G02 | Contrato de seleção/experiência e acompanhamento sem duplicar Perfil ou estruturas comerciais |
| Combinados e feedback | Estruturas/padrões de acompanhamento e contratos preparados G05/G06 | Separação aceite/tentativa/resultado, nota/NPS/comentário | Área reencontrável, gravação/leitura reais, escala/contexto de feedback e revisão humana |
| Ferramentas/canais | Recursos atuais têm fluxos e flags próprios | Áudio e disponibilidade mapeados em código; sem promessa de capacidade inexistente | Contrato de capacidade por experiência/recurso/canal e prova de execução/entrega |

“Existe no KBC” não significa “consumido pela Ayla”. O KBC está em baseline
distinto e os contratos lidos declaram ausência de consumidor. “Corrigido
localmente” não é produção. Não foram copiadas alterações de outros checkouts.

## 6. Contratos conceituais mínimos a conciliar com a Biblioteca

Não há novo tipo exportado ou schema nesta proposta. Acordar conteúdo,
responsável e prova de cada fronteira antes de implementá-la:

| Fronteira | Informação mínima a preservar | Responsável e prova necessária |
|---|---|---|
| Biblioteca → possibilidades elegíveis | Identidade/revisão da proposta, fonte/unidade/revisão, objetivo/público/condições, dados pertinentes e limites, relação com skills | Biblioteca + coordenação; catálogo atualizado e revisão editorial vinculada |
| Recurso/canal → disponibilidade | Capacidade implementada/habilitada/autorizada agora, limites de entrada/saída, falhas e forma de entrega | Dono do recurso/canal; não inferir do catálogo ou de `PlataformaAlvo` |
| Família ↔ condução/estado | Desafio de origem, escolhas múltiplas, conteúdo atual, recusas/pausas, última orientação, tentativas e retorno | Ayla; origem explícita e retomada com isolamento de família/membro |
| Experiência → consulta | Objetivo/contexto atual e requisitos de pertinência, IDs/revisões e motivo da consulta/abstenção | Recuperador vigente; rastro de selecionado/enviado e análise semântica |
| Conversa → registro | Alvo, fonte, natureza, precisão/data, intenção de atualizar, chave idempotente e recibo/readback | Dono do domínio existente; usar C2 quando fato do Perfil, não como depósito de todo estado operacional |
| Resultado/feedback → melhoria | Episódio, apoios, resultado observado, avaliação de utilidade com instrumento/escala e decisão de revisão | G05/G06/KBC laboratório; opinião, tentativa e eficácia não se confundem |

As 13 skills são a fotografia atual do catálogo examinada nesta missão, não
um limite permanente nem motivo para criar uma skill para cada experiência.
O catálogo atualizado continua sendo dependência da frente Biblioteca.

Dados pessoais e decisões familiares ficam no domínio autorizado da família,
não no pacote portátil de conhecimento. Uma unidade pode enriquecer várias
experiências sem ganhar cópias da memória de cada família.

## 7. Dependências e limites de aprovação

O catálogo atualizado da frente Biblioteca é dependência explícita. Este mapa
não o antecipa com uma lista própria de experiências nem implementa Caminhos
Vivos. As escolhas de armazenamento físico, IDs finais, UI/cartões, regras de
transição, persistência multicanal e adaptadores ficam para decisão conjunta.

Casos futuros de integração: escolher várias opções; não escolher e continuar;
mudar/retomar sem perder o desafio; recusar uma estratégia mas manter interesse;
responder parcialmente; informação já conhecida; dois membros; correção,
exclusão, retry e revisão/retirada da fonte; recurso indisponível; texto/áudio
suportado; tentativa sem resultado; feedback sem tentativa. Não foram
executados por este mapa e não exigem implementar Caminhos Vivos agora.

As simulações de investigação agrupada G03/G08 continuam independentes: testam
a condução e seus contrastes, não integração do futuro catálogo, salvamento de
experiências ou disponibilidade em produção. G02/G04/G07 permanecem com seus
critérios de prova próprios.

Na rodada local r2/v3, contexto suficiente ainda não foi tratado com
consistência: mercado-4 antecipou orientação antes das lacunas, e o relato
suficiente terminou em piso clínico após duas guardas, apesar de gerações
voltadas à fila. Isso não invalida a direção conceitual, mas impede tratá-la
como capacidade pronta. [Resultado integrado e evidências](AYLA-G03-AGRUPADA-CICLO-INTEGRADO-2026-11-23.md).

Evidências: [contratos KBC — revisão B](AYLA-BIBLIOTECA-EXPERIENCIAS-CONTRATOS-B-2026-11-23.md),
[contratos de memória — revisão C](AYLA-BIBLIOTECA-EXPERIENCIAS-MEMORIA-C-2026-11-23.md),
[canais/capacidades](AYLA-G03-AGRUPADA-CANAIS-2026-11-23.md),
[contratos compartilhados G05/G06](AYLA-CONTRATOS-COMERCIAL-COMBINADOS-FEEDBACK-2026-11-23.md).

**Veredito documental: PASSOU COM RESSALVAS.** Integração, catálogo final,
Caminhos Vivos e produção **não comprovados nem implementados**. Nenhuma
nova skill, memória, recuperação, contrato compartilhado, migração ou
publicação criada por este mapa. Estados/gates continuam na PEND-254 e na
referência principal; documento não encerra gate.
