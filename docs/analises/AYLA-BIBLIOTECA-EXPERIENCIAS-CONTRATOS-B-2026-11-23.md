# Ayla ↔ Biblioteca de Experiências — auditoria conceitual dos contratos KBC

23/11/2026. **PASSOU COM RESSALVAS para este mapa documental. Integração não comprovada nem autorizada.** A biblioteca pode oferecer conhecimento curado que sustente experiências; isso não demonstra que o catálogo de experiências esteja concluído, disponível à Ayla ou executável nos canais.

Esta entrega lê apenas os três arquivos KBC indicados pelo integrador e cria este documento no checkout da missão Ayla. Não cria Caminhos Vivos, experiência, skill, schema, API, contrato compartilhado, biblioteca paralela ou recuperador. Não importa/copia módulo nem modifica o checkout KBC. O catálogo atualizado em elaboração é **dependência**, não inventário concluído.

## Evidências e autoridade

| Ref. / arquivo efetivamente lido | SHA-256 do conteúdo |
|---|---|
| **S1** [KBC contratos.ts](</C:/Users/karin/.codex/worktrees/ayla-biblioteca-conhecimento/Kolo Família/apps/web/src/lib/biblioteca/contratos.ts>) | `54e30427fa6358c1f2a4b6983a0b9db68a25ce2a5a07e0e11033c3b6cfa1c02c` |
| **S2** [KBC Plano Mestre](</C:/Users/karin/.codex/worktrees/ayla-biblioteca-conhecimento/Kolo Família/docs/analises/KBC-PLANO-MESTRE-2026-11-23.md>) | `c7de744c8d9ee19e21e19f6f20bbff81ea7bf3b4a16e339c5a9054cd2f95e775` |
| **S3** [KBC diagnóstico G0](</C:/Users/karin/.codex/worktrees/ayla-biblioteca-conhecimento/Kolo Família/docs/analises/AYLA-BIBLIOTECA-CONHECIMENTO-G0-2026-11-23.md>) | `0782c88103a8944fc355950fd3e759eaf1f53f42375559504b1daf83fb5bca3a` |

O integrador identifica o KBC como baseline distinto `ef55654`; os documentos lidos registram a origem `5003f3c` e a entrega anterior `befb8bc`. Não executei Git nem equiparei esses baselines ao freeze da Ayla, `origin/main` atual ou produção. A autoridade desta auditoria são os arquivos/hash acima. S2/S3 relatam consultas e testes anteriores; **não os reexecutei** e não transformo esses relatos em validação operacional própria.

S1 declara no cabeçalho que é módulo puro, ainda sem importação pelo Admin, Ayla ou recuperador. S2 está “PLANO PROPOSTO · KBC-G0 PARCIAL · SEM INTEGRAÇÃO”. O estado de inventário concluído de S3 é mais antigo e restrito: S2 conserva lacunas de fontes/livros. “Não localizados” nesse baseline não significa ausência de artefatos em outra missão; compartilhar ponteiros e provas continua responsabilidade dos coordenadores. Strings bibliográficas e contagem de BPs não são catálogo de obras originais ou de experiências.

## O que já está representado e o que falta integrar

| Dimensão | Existe no módulo KBC S1 | Planejado em S2 / lacuna para experiências | Dono da próxima decisão |
|---|---|---|---|
| Fonte original | `FontePortatil` (linha 52): ID/versão, autoria/edição, hash, idioma, páginas e licença; unidade referencia fonte/versão/páginas. | S2 F1 prevê cobertura de extração/OCR, tabelas/imagens e lacunas. Hash e página não provam leitura integral nem fidelidade de toda paráfrase. | KBC F1 + revisão editorial/humana. |
| Unidade de conhecimento | `UnidadePortatil` (72): tema/finalidade, paráfrase, público/idade, quando consultar/não aplicar, evitar e limites. Relação com várias skills sem texto duplicado. | Matriz A propõe categorias como brincadeira, frase, história, estratégia, contexto/comunicação e evidência. **Categoria editorial não é experiência disponível**, roteiro executável ou habilidade adquirida. | KBC F2; catálogo de experiências por seu responsável, a conciliar com Ayla. |
| Revisão | Fonte e publicação têm versão; unidade tem ID/estado e versão da fonte. | S2 prevê versão própria de unidade, diff, autor/motivo/precedência e conservação do anterior. S1 não tem revisão/hash próprios do conteúdo da unidade nem vínculo imutável entre aprovação e essa revisão. Essa costura precisa ser acordada antes de confiar em troca/retirada. | Coordenador KBC, F2/F3 e missão Ayla. |
| Publicação | `PublicacaoProduto` (64) distingue estado/versão e aprovador/data por plataforma; `avaliarPublicacao` (255) recebe pré-condições de extração/teste/revisão humana. | Publicação para Família não autoriza Escola/Terapeuta; nem garante ativação na Ayla. Persistência, readback, autorização, retirada/rollback e adaptador ainda são plano. Booleano de aprovação não prova sozinho quem aprovou qual revisão. | KBC F3 + responsável humano do produto; integração pela missão Ayla. |
| Skill | `skillsExistentes` e candidatas; candidata tem objetivo, gatilhos, negativos, contexto, fontes/corpus e `ativacao:nao_autorizada`. | Strings de skills existentes não comprovam correspondência com catálogo vigente/versão. Catálogo atualizado precisa chegar antes de mapear experiências ou lacunas. Uma categoria nova não exige automaticamente nova skill. | Dono do catálogo/decisão da Ayla + KBC F2/coordenador. |
| Consulta/seleção | `EvidenciaUso` (287) distingue consulta não executada/executada/falhou, recuperados e enviados. | S2 §12 propõe `RetrievalTrace` com candidatas/ranking/motivo do vazio. S1 não é recuperador nem adaptador instalado. Reutilizar o mecanismo existente quando houver integração aprovada; não ligar BIA ou criar outro por esta demanda. | Missão Ayla, recuperador vigente; laboratório KBC F4 observa. |
| Aplicação na resposta | `avaliarIndicadorUso` (309) separa aplicação inconclusiva/parcial/incorreta/validada; vazio legítimo pode ser neutro. | S2 prevê afirmação ↔ trecho/página, revisor e adjudicação. S1 recebe julgamento pronto; não verifica fidelidade ou causalidade. Verde não demonstra que uma experiência foi entregue, usada ou ajudou a família. | KBC F4 + revisão humana; Ayla fornece execução rastreável. |
| Capacidade de produto/canal | `PlataformaAlvo` distingue Família/Escola/Terapeuta/externa. Skill candidata pode descrever contexto e limites. | **Não há catálogo de capacidade executora ou experiência integrada** nos três arquivos. Plataforma não é Web/WhatsApp, áudio, gerador, ferramenta de salvar ou estado de entrega. Conhecimento publicado não concede permissão nem ferramenta. | Dono do recurso/canal e catálogo de experiências; missão Ayla resolve disponibilidade. |

Os tipos e funções são código **inerte** existente no KBC, não esses recursos funcionando no Admin ou na Ayla. Os contratos nominais mais ricos de S2 §12 são propostas do plano, não necessariamente exports implementados em S1. Nenhum consumidor/runtime produtivo foi examinado ou comprovado nesta leitura restrita.

## Relação conceitual a acordar, sem novo contrato agora

Uma experiência do futuro catálogo pode ser sustentada por várias unidades; uma unidade pode apoiar várias experiências/skills. Essa relação deve apontar para a mesma unidade/fonte/revisão aprovada, sem copiar o livro ou criar variantes de conhecimento por canal. **Não foram criados nomes, IDs ou uma lista de experiências nesta auditoria.** O catálogo atualizado precisa informar o que de fato existe, com seu dono e limites, antes de qualquer promessa pela Ayla.

A leitura conceitual é:

1. **Ayla compreende a intenção e o contexto autorizado**, usando Perfil/histórico e preservando hipóteses, tentativas e restrições. Não consulta por cota nem transforma todo acolhimento em experiência.
2. **A biblioteca sustenta a orientação com unidades elegíveis**, conforme público/idade/objetivo e publicação para o produto; ausência pertinente permite abstenção. A fonte orienta conteúdo, não executa ação.
3. **O catálogo atualizado informa as experiências existentes e suas condições**. Escolher uma não pode ser deduzido apenas de tag, página, skill ou categoria “história”. É uma dependência futura de leitura, sem novo schema/interface definida aqui.
4. **O dono do recurso confirma disponibilidade e execução no canal**, caso a família escolha algo que precise de ferramenta. Orientação escrita pode ser produzida na conversa; gerar/salvar/entregar um artefato exige a respectiva capacidade e confirmação real. Não anunciar pronto por ter recuperado uma unidade.
5. **A avaliação distingue suporte bibliográfico, aplicação, entrega e retorno**. Satisfação não prova tentativa; tentativa não prova resultado; resultado contextual não é eficácia geral da unidade ou experiência.

O conhecimento geral e a catalogação editorial pertencem ao KBC. Dados da família, interesses atuais, decisão/recusa, combinado e resultados pessoais permanecem no domínio autorizado da Ayla/Perfil/acompanhamento, não no pacote portátil da biblioteca. S1 proíbe chaves de conversa/dados familiares/credenciais na exportação; S2 mantém separação por produto. Isso é fronteira a preservar, não convite para criar um novo store de experiências pessoais.

## Costuras que não podem ser confundidas com garantia

Além da revisão própria de unidade e catálogo ainda pendentes:

- A função de indicador em S1 verifica que listas de recuperados/enviados são não vazias, mas não exige correspondência entre seus IDs nem amarra o julgamento à mesma revisão/resposta/produto. O plano prevê rastro mais rico. É **limite estático** do contrato inerte; não executei contraprova nem afirmo defeito ativo em produção.
- `fontePublicada` é um booleano global no indicador; não constitui recibo de publicação de cada unidade para aquele canal/produto. O estado de aplicação é recebido como dado, não calculado pelo contrato.
- Tipo/estado/destino editorial e pré-condições existem, mas os tipos não provam coerência de todas as combinações, como conteúdo rejeitado ou somente referência versus disponibilidade de experiência. Essa decisão precisa de regras/editorial e testes aprovados, não apenas enumerações.
- Os documentos KBC descrevem rastro/Ayla em baseline diferente. Não usar esse diagnóstico para negar correções locais da missão Ayla nem para presumir integração dos novos contratos. A comparação deve conservar SHA, data e dono de cada evidência.

Nenhuma dessas observações foi corrigida silenciosamente. S1 está sob propriedade do coordenador KBC e alteração por revisão aprovada; este mapa não muda nem oficializa seu contrato.

## Dependências e decisões futuras

| Antes de avançar | Acordo/prova necessários | Não declarar agora |
|---|---|---|
| Catálogo atualizado | Entrega do responsável, identidade/versão, distinção experiência/recurso/skill e capacidades realmente existentes. | Que o catálogo proposto já é o repertório completo da Ayla. |
| Nomenclatura e ownership | Coordenadores conciliam KBC-G0…G7 com G00…G10 da Ayla; G01/G04 não podem ser reinterpretados por semelhança do nome. | Que aprovação KBC equivale a gate Ayla ou vice-versa. |
| Fonte → unidade → revisão | KBC F1/F2 comprovam origem/leitura/limites e revisão rastreável; revisão humana e publicação por produto. | Que todos os livros/pós foram lidos ou que ativo significa aprovado. |
| Unidade → experiência | Responsáveis decidem relações por referência, adequação de público/objetivo e a distinção entre somente consultar e oferecer/realizar. | Novas experiências, skills ou um segundo mecanismo de busca. |
| Consulta → resposta → execução | F4/Ayla demonstram recuperação pertinente, conteúdo enviado, aplicação semântica e, se houver ferramenta existente, resultado/erro verdadeiro. | Que ID no prompt prova uso, ou uso prova entrega/resultado familiar. |
| Integração/publicação | KBC-G1 e demais dependências aprovadas; adaptação pelo dono, compatibilidade, isolamento, retirada/rollback e prova G00–G10 exigível. | Merge automático, mudança de runtime, migração, deploy ou baixa de pendência. |

Preparar esses acordos documentais pode ocorrer em paralelo às simulações de conversa; não é necessário implementar Caminhos Vivos para esta definição. Também não há motivo demonstrado aqui para substituir o recuperador existente. O integrador continua responsável por revisar referências a PEND-100/105/106/254 e decisões correlatas nas fichas oficiais; **nenhuma PEND foi editada por B**.

**Veredito: PASSOU COM RESSALVAS — bases conceituais reaproveitáveis e lacunas delimitadas.** Confirmado nesta entrega: conteúdo/hash dos três arquivos e limites estáticos descritos. Confirmado em runtime Ayla: nenhum novo consumidor. Confirmado em produção por B: nada. Alterado somente este documento local; sem testes novos, modelo, consulta de banco, rede, execução de código KBC, importação ou escrita no checkout alheio.
