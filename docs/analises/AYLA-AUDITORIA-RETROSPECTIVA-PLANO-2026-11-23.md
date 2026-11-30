# Ayla — inventário prévio e proposta de auditoria retrospectiva

23/11/2026. **INVESTIGAR/PROPOR. Nenhum caso real foi acessado, selecionado,
exportado ou enviado a modelo.** Não houve banco, abertura do Admin com dados,
leitura de Perfis, mensagens, áudios, logs ou backups de famílias. Agentes
consultaram apenas código/schema/governança. O anexo Lili recebido depois é
explicitamente fictício e pertence à avaliação editorial, não a esta amostra.

**Veredito:** inventário/proposta PASSOU COM RESSALVAS; execução com casos
reais **BLOQUEADA**, pois condições jurídicas e operacionais ainda não estão
comprovadas. A missão atual prossegue nos sintéticos e nas correções locais.

## 1. Universo, cobertura e registros existentes

“Mais de 400 famílias” é o universo informado por Karina. Não foi consultada
uma contagem atual ou histórica. Não se presume que todas tenham mensagens
conservadas, Perfil reconstruível, autorização aplicável ou resultado observável.

| Registros encontrados em schema/código | Possibilidade de uso futuro | Cobertura real nesta investigação |
|---|---|---|
| Web: `conversas` e `mensagens_skill` | Relato, sequência, resposta, alvo e metadados quando presentes | Quantidade/período/completude desconhecidos |
| WhatsApp: `ayla_messages`, dedup/processamento e envio | Reconstrução de inbounds/lotes/bolhas e estágios de envio | Quantidade/período desconhecidos; status não prova leitura/utilidade |
| Perfil/identidade e propostas | Dados conhecidos, fonte/precisão e decisões onde preservados | Estado atual não reconstitui automaticamente o passado; C2 local não corrige retroativamente o legado |
| Diário, check-ins, eventos e padrões | Observações, tentativas, apoios e retomadas com seus vínculos | Edições/upserts/ETL e datas de geração podem impedir uma reconstrução exata |
| Planos, rotinas, histórias e feedback | Ofertas/artefatos, usos e resultados relatados | Gerar não prova usar; NPS, estrelas e resultado são instrumentos diferentes |
| Core, prompts, acervo e rastros | Versão/configuração/conhecimento quando ligados inequivocamente ao turno | Snapshot integral do request/Perfil não é obrigatório; revisões antigas podem não estar preservadas |

O [inventário C](AYLA-AUDITORIA-RETROSPECTIVA-DADOS-C-2026-11-23.md) traz
campos mínimos, migrações, vínculos, leitores/escritores e limites por dataset.
Primeira migração não é primeiro registro nem data de deploy. `updated_at`
não é histórico de versões. Resumo mensal/backfill não é contexto recebido
naquele turno. Não restaurar dados excluídos para completar a auditoria.

## 2. Dados do Admin sobre o que as famílias buscam

Existem caminhos reutilizáveis; não é necessário criar outro painel.
**Nenhum carregador/tela abaixo foi executado.** A existência está confirmada
em código, não seus números ou comportamento atual em produção.

| Bloco/rota | Origem e unidade | Limite para a amostra |
|---|---|---|
| “Desafios mais recorrentes”, `/admin/comportamento` e `/dashboards/comportamento` | `diarios.desafio_area`, janela de 90 dias; conta registros classificados | Não conta famílias/episódios únicos; não representa todas as conversas |
| “Kolo Vivo — temas preenchidos” | Domínios atuais preenchidos por Perfil/membro, sem janela histórica equivalente | Preenchimento não prova pedido atual ou interesse de toda a família |
| “Planos por tema”, Admin | Agrupa texto de `planos.tema`, sem janela; mostra top 12 | Texto livre pode identificar; truncar/agrupar não é anonimizar; plano pode conter tema transformado |
| “Planos por área” / “O que estão pedindo”, dashboard de comportamento | Lê os 300 planos mais recentes, depois exclui internas; classifica temas por IA e conta planos | Não é censo das famílias. A classificação é produzida na carga atual, não necessariamente na data da conversa |
| Lista “Pedidos, como a mãe escreveu” | Tema e nome atual associados por família, visíveis conforme papel | É conteúdo individual; o rótulo não prova transcrição literal original |
| Uso/engajamento/público | Eventos, mensagens, conversas e agregações com janelas/filtros distintos | Navegação/volume não demonstra necessidade, satisfação ou efeito na rotina |

Fontes principais: `apps/web/src/lib/analytics/dashboard.ts:182–199,249–268`,
`plano-analise.ts:36–125` e os componentes de comportamento. Contagens futuras
precisam trazer período/fuso, unidade, denominador, filtros, exclusões,
paginação/completude e não classificados. Um erro de consulta não pode virar
zero demanda. Pequenos grupos e texto livre exigem proteção específica.

**Achado de acesso:** `AnalisePlanos` chama `analisarPlanos` na renderização;
o carregador envia os primeiros 200 caracteres de cada tema ao Anthropic,
sem uma etapa de desidentificação. Instruir o resumo a omitir nomes não
anonimiza a entrada. `isAdmin` controla a apresentação da lista, não essa
chamada. Abrir a tela pode provocar processamento externo mesmo num GET.
Não foi aberta nesta missão. Achado em código, **runtime não comprovado**;
registrar PEND-256 e tratar separadamente, sem correção silenciosa.

## 3. Políticas, acesso e retenção

Root consultou somente as páginas **públicas** de Termos e Privacidade por
GET sem credenciais em 23/11 às **18:23 BRT**. Ambas retornaram HTTP200 e
versão de 23/10/2026. Privacidade inclui melhoria por análises agregadas ou
anonimizadas e exclusão de treinamento. [Prova dos metadados públicos](../../outputs/ayla-retrospectiva-20261123/politicas-publicas.json).
Isso comprova texto publicado naquele instante, não texto aceito por cada
família no passado, legitimidade individual, finalidade do novo tratamento,
configuração de fornecedores ou permissão para abrir os episódios.

A [revisão B](AYLA-AUDITORIA-RETROSPECTIVA-GOVERNANCA-B-2026-11-23.md)
distingue aceites/versões, Admin/coacesso/RLS, retenção declarada, flags de
expurgo e ausência de prova de execução, Storage, backups e fornecedores.
O histórico de aceites não é snapshot/hash de cada texto apresentado.
Credencial/admin/service-role dá capacidade técnica; finalidade e necessidade
precisam de verificação própria. Não usar exportação LGPD `select *` como lote.

Fundamento da revisão jurídica, consultado em 23/11: a LGPD exige propósito,
adequação, necessidade e segurança; dados sensíveis e de crianças requerem
análise específica. Pseudonimização não demonstra anonimização. A ANPD admite
as bases dos arts. 7º/11 para crianças/adolescentes com prevalência do melhor
interesse; não se presume consentimento como única base, nem que autorização
do serviço cubra automaticamente esta auditoria. Não se presume condição de
órgão de pesquisa ou uso para treinamento. A decisão aplicável continua
pendente do responsável competente. [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm),
[ANPD](https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-divulga-enunciado-sobre-o-tratamento-de-dados-pessoais-de-criancas-e-adolescentes).

## 4. Condições anteriores a qualquer seleção/leitura

| Condição | Evidência necessária e dono | Estado |
|---|---|---|
| Propósito e tratamento permitido | Controladora/responsável jurídico confirma finalidade de qualidade, categorias, bases aplicáveis, compatibilidade, destinatários e eventuais restrições/atos adicionais | Não comprovado |
| Acesso e ambiente | Responsável técnico valida fontes/roles/RLS efetivos, acesso mínimo temporário e ambiente de custódia aprovado; proíbe funções com modelo/envio/escrita automáticos | Código inventariado; configuração efetiva não comprovada |
| Retenção e direitos | Confirmar regras aplicáveis, excluídos/retirados, derivados/operadores/backups; prazo específico de trabalho e descarte com recibo | Não comprovado; não suspender expurgo para a auditoria |
| Moldura agregada | Custodiante produz somente contagens/categorias controladas e denominadores; sem nomes/IDs/texto livre e com supressão de células raras | Não executado; não abrir painel com chamada externa |
| Amostra e protocolo | Fechar unidade, período, estratos, regras de sorteio/substituição e ficha antes de examinar respostas | Proposta preparada; números reais desconhecidos |
| Desidentificação | Custodiante e revisor de privacidade validam o processo e risco residual; revisor de domínio confere significado com prova sintética antes da preparação real | Não executado |
| Liberação para avaliação | Pacote mínimo validado para uso/destino, responsáveis, retenção e manifesto; eventual geração contrafactual tem ambiente/modelo/orçamento definidos | Não liberado |

Esta barreira vem do pedido explícito de Karina: começar apenas com condições
verificadas. Não representa um pedido genérico de autorização por tarefa.
Avançar documentos/sintéticos não depende de ler famílias reais.

## 5. Amostra proposta: 40 episódios

**30 da demanda + 10 dirigidos**, relatados separadamente, dentro da faixa
solicitada de 30–50. Unidade: família/membro/desafio, com vários turnos e
retomada quando disponíveis. Não escolher apenas boas falas ou quem retornou.
Propor máximo de dois episódios por família e um por mesmo membro/desafio;
revisar limites se o conjunto elegível não permitir, sem inventar independência.

Após conhecer a moldura elegível, os 30 usam seleção aleatória/sistemática
estratificada com regra previamente registrada. Os dez dirigidos cobrem
alertas e bordas, sem presumir que sejam falhas. Não somar ambos para estimar
uma taxa da população. Quotas temáticas só após denominadores validados.

Eixos: temas, dificuldade da orientação, primeiro contato/continuidade/retomada,
canal, urgência versus reflexão e resultado relatado/tentativa sem resultado/
aceite ou recusa sem tentativa/sem retorno. Ausência de retorno não é fracasso.
O [plano D](AYLA-AUDITORIA-RETROSPECTIVA-AMOSTRA-D-2026-11-23.md) contém as
dez dimensões exatas, ficha, estratos, regras e revisão por pares.

## 6. Custódia, temporalidade e contrafactual

Nenhum original identificável vai para este chat, agente, Git, outputs,
export amplo ou fornecedor externo. Não enviar bruto a uma IA para “anonimizar”.
O custodiante futuro trabalha somente no ambiente aprovado, com vínculo e
acesso restritos. O material liberado exige remoção de nomes/contatos/IDs,
URLs/localizações/instituições, detalhes raros e metadados; troca de nome ou
hash de identificador não basta. Áudio/foto/anexo original ficam excluídos.

Como controle proposto, agregar categorias e suprimir contagens menores que
cinco, inclusive inferências por diferença/complemento; esse limiar não é
garantia legal/técnica de anonimato. Não liberar texto reidentificável. Se
minimizar retira evidência essencial, limitar o julgamento, manter avaliação
no ambiente restrito autorizado ou substituir o caso pela regra prevista,
registrando o viés de exclusão. Não criar histórias familiares para preencher.

Fixar um `t0` por episódio. Separar contexto anterior, resposta original e
retorno posterior. Congelar candidata/parecer antes de abrir o futuro; não
usar Perfil de hoje ou nascimento fabricado. Cada informação recebe nível
de prova: disponível; recuperada; enviada ao modelo; efetivamente aplicada.
Sem snapshot confiável, a reconstrução é parcial e isso limita a conclusão.

A resposta candidata é hipotética. Se fizer uma pergunta sem resposta no
contexto permitido, registrar a lacuna; não fabricar resposta da mãe nem usar
um retorno futuro para completá-la. O repertório histórico e uma ampliação
editorial atual ficam rotulados separadamente, sem culpar a versão antiga por
não consultar algo indisponível naquela época. Resultado hipotético nunca
entra como resultado ocorrido ou satisfação real.

Oportunidades para KBC registram necessidade, situação, base possível, revisão
e estado do catálogo consultado. Catálogo parcial/indisponível não comprova
lacuna universal. Não criar nova biblioteca ou publicar experiências a partir
da amostra. Descobertas não atualizam memórias ou Perfis das famílias.

Proposta de prazo do material de trabalho: máximo de 30 dias após liberação
do lote, sujeito a confirmação antes de coletar; descarte de originais de
trabalho/chaves/derivados identificáveis comprovado pelo custodiante. Relatório
agregado sem casos identificáveis pode ter retenção própria aprovada. Não
alterar a retenção contratual/operacional das famílias.

## 7. Avaliação e gates

Usar as dez dimensões pedidas e as cinco capacidades de qualidade, mais os
critérios críticos de fidelidade, viabilidade, continuidade e segurança.
Notas internas 1–5 não são notas de satisfação dadas por famílias. Dupla
leitura inicial de cinco episódios calibra a rubrica; discordâncias e casos
críticos têm segunda revisão. Cada um continua contando como um caso.

G00 recebe o inventário/limites de cobertura; G02 a reconstrução e procedência;
G03/G04 a comparação de condução/fontes; G05/G06 os estados e feedback;
G07/G08 a evidência retrospectiva quando liberada. Prévia fictícia G08 pode
continuar antes disso, com limites claros. Publicação G09 permanece bloqueada
até revisão e requisitos aplicáveis; o corpus real planejado não está marcado
como evidência cumprida. Nenhum gate encerrado por esta proposta.
