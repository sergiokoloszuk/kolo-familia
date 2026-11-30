# G02 / C2 — preferências, interesses e leitor de histórias

Data: 23/11/2026. Escopo local da frente B. Não publica, não migra dados e não altera produção. Complementa o baseline/proposta preservado em `AYLA-G02-PREFERENCIAS-BASELINE-PROPOSTA-2026-11-23.md`.

**Veredito desta parte: PASSOU COM RESSALVAS localmente. G02 continua aberto.** A implementação usa o mesmo Perfil JSON e o mesmo aplicador CAS da frente C. Não é uma segunda memória. A revisão central e os testes integrados dos canais são dependências; nenhuma evidência deste documento comprova o runtime de produção.

## Baseline reproduzido

`outputs/g02-c2-preferencias-20261123/baseline-v2.json` preserva nove diagnósticos anteriores à correção. Actions reais foram executadas com autenticação e banco em memória: perda de `evitar`, `experimentos` e chave futura; erro de leitura tratado como vazio; atualização global rejuvenescendo tema antigo; tema de história promovido a gosto; leitor buscando `categorias_extras.como_e` em vez da coluna; restrição ignorada. Os controles de membro de outra família e erro de escrita já funcionavam e foram preservados.

O primeiro baseline foi 8/9 por comparação de fixture `Z` versus `.000Z`, não por defeito adicional do app. A segunda execução corrige apenas essa fixture e permanece separada.

O baseline adicional `baseline-historia-leitor-v2.json` prova o pedido montado por **criarHistoria real + gerarRoteiro real**: atual, sugestão, item retirado e legado eram enviados juntos como `Temas que ama: trens, dinossauros, animais, foguetes`. O provider foi interceptado e lançou antes de qualquer chamada externa; não houve modelo, história nem imagem gerados. O primeiro ensaio desse baseline falhou por nome incorreto da função na bancada, foi preservado, e não é evidência de falha funcional.

## Mudanças e contrato

### Escrita das quatro listas de preferências

`configuracoes/preferencias/actions.ts` resolve a família no servidor e confere o membro. A fonte do ato é construída no servidor com alvo, texto do formulário e data. `operacaoId` opcional identifica retry do mesmo ato; o hash do payload impede reutilizar o mesmo UUID com payload diferente como se fosse o mesmo ato.

O planner puro roda no snapshot imutável da única leitura do aplicador `aplicarContribuicoesNoMembro`. A fonte, os deltas e as projeções seguem no mesmo CAS. Não há leitura preliminar adicional da frente B nem upsert independente. Erro, conflito de CAS e indisponibilidade de leitura não retornam sucesso e não revalidam a tela como se houvesse gravação.

Somente inclusões explícitas recebem a nova declaração/data. Editar música não reafirma todos os temas. Legado importado recebe origem/natureza desconhecidas, fonte nula, observação/confirmação nulas: a hora da importação não vira hora do relato. A retirada tem a fonte do ato humano de retirar. O mesmo texto em duas coleções tem identidades distintas pelo contrato de coleção da frente C.

O merge do aplicador preserva `preferencias.evitar`, `experimentos`, chaves futuras e outros domínios. A frente não atualiza `preferencias.atualizado_em` como prova de atualidade de todos os itens.

A remoção de um item visível também alcança sua contribuição automática em `gostos`. Para grupo `trens; bola`, a API compartilhada `retiradasItens` grava a exclusão de trens no mesmo CAS, mantém `c.valor`, fonte, data do relato, observação e confirmação originais, e o leitor consome a projeção única `projetarValorContribuicao`. Retirada parcial não recria o saldo com a data de hoje. O último item retirado encerra a contribuição; replay não duplica exclusão. As contraprovas anteriores da guarda provisória foram preservadas nos relatórios, em vez de reescrever o baseline.

### Tema de história e declaração de preferência

`responderEnriquecimento` usa o mesmo aplicador/planner. O payload legado `area + valor` passa a representar sugestão contextual, sem presumir gosto confirmado. A modalidade explícita `finalidade=informar_preferencia_atual` registra a declaração daquele item, sem renovar os demais.

**Limite de incidência:** a busca de chamadores não localizou UI atual invocando essa action. Criar uma história não invoca automaticamente o enriquecimento. A falha reproduzida é do endpoint quando chamado; não há prova de frequência em produção.

### Leitura comum por item

`lerInteressesPerfil(perfil, { alvo: { familyId, membroId }, agora? })` não consulta banco nem modelo. Retorna `atuaisConfirmados`, `historicos`, `incertos`, `semConfirmacao`, `candidatosLegados` e `evitados`. Cada item mantém valor, coleção, natureza, certeza, estado, fonte/data original, observação, confirmação e retirada quando disponíveis. `valencia` e `tipoEvitacao` separam gosto negativo de restrição operacional.

`atuaisConfirmados` significa **declaração familiar afirmada, recente e atribuída ao alvo**, não validação clínica nem clique obrigatório. O relato automático da própria família pode qualificar sem `confirmado_em`. Origem, certeza e ato extra de confirmação continuam dimensões distintas. Esta decisão posterior da missão substitui a condição de clique aventada na proposta inicial, que foi preservada como histórico.

São consumidos `como_e` com as quatro coleções servidoras e os subcampos reais do extrator em `gostos`: `hiperfocos` e `brincadeiras` → temas; `filmes` → mídia; `arte` → materiais; `nao_gosta` → gosto negativo. A frente não extrai gosto de um parágrafo livre de `como_e.texto` nem de todo o domínio legado.

A janela de 90 dias considera a data da fonte familiar do próprio item, nunca `updated_at`, data da gaveta, registro ou confirmação posterior. Antigo não vira automaticamente histórico: fica sem confirmação de atualidade. Histórico exige declaração temporal explícita ou retirada. Data ausente/futura não qualifica como atual. Hipótese, sugestão, leitura, tentativa e resultado não são promovidos a preferência por estarem em uma lista. Há guarda conservadora para frases explícitas de não ter testado/negativa no campo positivo; isso não é um classificador semântico geral.

Gosto e não gostar podem ser comparados pela data própria do relato. Empate conflitante não oferece preferência positiva. **Gostar não cancela `evitar` operacional**, inclusive legado sem data. A restrição permanece separada, com origem/data desconhecidas quando isso é o que existe; chips a filtram até correção/retirada explícita.

Sem alvo explícito, a API de compatibilidade retorna somente candidatos legados sem certeza presumida. Alvo divergente, envelope inválido/futuro ou fonte de outro alvo falham fechados. Nenhum ID de contribuição é interpolado como texto de conversa.

### Artefatos e história

`ludico/interesses.ts` reutiliza a leitura comum, com membro e família conferidos; oferece chips somente de temas atuais qualificados e fora das restrições. Não inventa aparência nem modifica avatar a partir de tema.

Na `criarHistoria`, a mesma consulta existente passou a selecionar IDs e filtrar também a família. O resumo usa `qualificarPerfilParaModelo`, da integração central. O texto de gostos usa a classificação comum por item. Relatos atuais, hipóteses/sugestões, registros sem atualidade, retirados e restrições chegam com rótulos diferentes ao pedido real. O texto antigo `Gosta de animais` não sobrepõe a retirada explícita no envelope.

Uma falha de leitura vira contexto explicitamente indisponível, sem concluir que o perfil está vazio. A história já foi inserida como `gerando` nesse ponto do fluxo preexistente; não se retorna erro precoce deixando órfão silencioso. O background segue com contexto limitado e mantém seu tratamento de erro. Nenhuma chamada de modelo/imagem, número de páginas, gerador, imagem ou lógica visual foi acrescentada ou modificada nesta frente.

Houve uma contraprova integrada adicional: o resumo do domínio ainda enviava o grupo original `trens; bola` como relato atual após retirar apenas trens. `historia-grupo-contraprova.json` e os testes com saída 1 preservam esse pedido real bloqueado antes do provider externo. A integração central corrigiu seu projetor para usar a mesma projeção canônica; o mesmo teste passou na entrega específica. Não foi mascarado com mock do projetor.

O texto de interesses tem orçamento determinístico aprovado pela coordenação: restrições/retirados primeiro, até oito itens por bloco, valor abreviado a até 160 caracteres e teto de 6.000 caracteres, com aviso explícito de omissão/abreviação e sem inferir ausência, atualidade ou autorização dos itens não exibidos. Entradas inteiras são omitidas quando não cabem; não se corta o texto final no meio de uma negação. A leitura estruturada permanece integral. Esse teto é da projeção de interesses, não do prompt completo, e não comprova latência real.

## Provas locais e seus limites

Os relatórios JSON em `outputs/g02-c2-preferencias-20261123` preservam ensaios intermediários e finais. Os totais finais e hashes são conferidos pelo verificador da frente; suítes específicas fazem parte da regressão, não devem ser somadas a ela como amostras independentes.

Freeze desta frente: **47/47 testes específicos**, ESLint dos sete módulos/testes envolvidos e revisão de diff. TypeScript e regressão integrada final são responsabilidade central, após estabilizar o checkout. A execução ampla `vitest-regressao-entrega.json` foi iniciada por interpretação incorreta de liberação enquanto havia WIP; seu resultado fica como histórico e não homologa o conjunto. Houve execuções anteriores amplas com 225/225, 286/286 e 287/287, todas locais e com subconjuntos sobrepostos. Não sumarizar esses números como várias amostras independentes.

- Leitor: data por item; relato automático sem clique; hipótese com citação curta; coleções distintas; retirado sem ressurreição; origem antiga/ausente/futura; alvo inválido; legado; gosto positivo × negativo × restrição operacional.
- Actions: preservação de chaves; delta por coleção; replay idempotente; uma leitura e um update; erro de leitura/escrita/CAS; separação de irmãos/famílias; retirada de legado; origem de inclusão e de retirada; sugestão de história e declaração explícita.
- Pedido de história: action e gerador reais com provider capturado antes de saída externa. A prova é a montagem da requisição, **não a adesão de uma resposta de modelo**. As imagens são stub e não são chamadas.
- ESLint e TypeScript são executados separadamente, com seus exit codes. Erros externos concorrentes não são corrigidos silenciosamente nem classificados como sucesso.

Banco em memória não prova RLS, trigger, serialização real de JSON, concorrência real do Supabase nem persistência de produção. A contagem de consultas local mostra a arquitetura sem consulta serial adicional; não substitui baseline de latência real Web/WhatsApp do G00/G07.

## Pendências e dependências explícitas

1. Retirada parcial foi integrada localmente e tem contraprova de escrita, replay, último item e pedido real da história. Falta a homologação central do conjunto, dos demais consumidores e a prova operacional; não foi declarada corrigida em produção.
2. Interesses automáticos ausentes das listas editáveis não são revogados por editar música ou reenviar as quatro listas. A UI atual não expõe necessariamente todos os valores do envelope `gostos`; isso não autoriza inferir retirada dos ocultos.
3. `proximoEnriquecimento` ainda considera as listas antigas para escolher área vazia. Se seu retorno vier a ser exibido, pode perguntar uma área já conhecida somente pelo envelope automático. Nenhum chamador UI atual da action foi localizado; falta avaliação do fluxo sob ownership central. Esta frente não ampliou UI/perguntas.
4. Leitura de outros consumidores, onboarding, propostas/diário, identidade e extrator são de outras frentes. O uso deste helper por Web/WhatsApp precisa ser conferido na integração central, sem presumir só pela presença do arquivo.
5. Revisão central do diff, regressão integrada de todos os escritores/leitores, simulações da Karina, gates e prova operacional continuam obrigatórios antes de publicação. Nenhum gate foi fechado por estes testes.

Nenhuma ficha de `PENDENCIAS.md` foi editada pela frente B. Achados acima devem ser articulados pela integração central com a missão de memória e continuidade (PEND-090/194/198/200), mantendo PEND-100 e restrições de biblioteca/produção independentes.
