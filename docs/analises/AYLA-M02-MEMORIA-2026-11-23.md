# Memória e atualização do Perfil da Ayla

Data: 23/11/2026. Escopo autorizado: investigar perda de nome, idade, interesses
e dados do Perfil, corrigir causas demonstradas e provar continuidade.
Baseline do código: `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`.
Este documento não comprova funcionamento atual em produção.

## Fluxos examinados

WhatsApp: `processInbound` resolve família e alvo, chama
`responderExperimental`, que lê `family_profiles`, `membros_atipicos`, histórico
e Perfil Vivo. O nome e nascimento vêm de `membros_atipicos`; idade é derivada
na leitura. A recuperação de conhecimento espera `idadeFoco` desse contexto.
Depois de enviar a resposta, o bloco aguardado executa aprendizado; um único
escritor de Perfil é escolhido pela configuração existente.

Web: `/api/conversar/stream` lê a conversa e passa `membro_atipico_id` a
`prepararRespostaStream` → `buildContext` → `assemblePrompt`. É outro montador,
com filtros por skill e outras fontes de histórico. Uma prova no WhatsApp não
fecha o caminho Web. RLS e identidade do ambiente ainda precisam de prova real.

## Causas e limites confirmados antes da correção

1. A leitura do nome do responsável no motor oficial usa o filtro genérico
   `pareceInformacao`, que rejeita menos de três caracteres. O cadastro aceita
   nomes de dois caracteres. Um `como_chamar` inválido também bloqueia o fallback
   porque o `||` é aplicado antes da validação. O detector específico de nomes
   já existe em `crianca-nome.ts` e é usado por outros caminhos.
2. `desafiosAtuais` marca comunicação antiga, mas `montarContextoBase` remove
   essa cópia e usa `comunicacaoAtual`, que retorna apenas texto. A marca se
   perde e a linha se chama `Comunicação hoje`. Reprodução sintética em
   `outputs/ayla-referencias-piloto/tempo-perfil.json`: registro de janeiro
   chega sem a indicação de ~11 meses. Sensibilidades e `como_e.texto` também
   não conservam data na própria linha.
3. `planejarEscritaDeFatos` substitui valores de subcampo mesmo com operação
   `adicionar`. Numa lista, um gosto novo pode apagar gostos anteriores. A
   presença do domínio antigo no texto não protege o mesmo subcampo.
4. Atualizar texto de interesses e atualizar a lista usada pelas entregas são
   mecanismos distintos. `interessesAtuais` lê arrays legados; o extrator
   instrui salvar gostos em `como_e.texto`, e existe ainda o domínio `gostos`.
   Texto pode chegar no retrato sem se tornar um interesse estruturado usado
   por outros consumidores. Não presumir sincronização entre esses formatos.
5. A classificação temporal usa menções da família e datas disponíveis. Uma
   data geral de preferências recente confirma a lista inteira. Ainda não é
   uma prova por interesse da última novidade. A própria função documenta
   que o Perfil não carimba interesse por interesse.
6. Leituras importantes recebem `{ data, error }`, mas diversos pontos usam
   somente `data`. `lerPerfilVivo` retorna `null` tanto para ausência quanto
   para falha. Isso pode fazer um dado indisponível parecer desconhecido.
   Ainda é preciso provar o efeito no modelo e no fallback; leitura de código
   não mede a incidência em produção.
7. O extrator de fatos duradouros escreve domínios do Perfil. Isso não prova
   correção de `membros_atipicos.nome` ou `data_nascimento` a partir de uma
   conversa. Nome/idade no texto e identidade cadastral não são equivalentes.
8. Não foi reproduzido um caso concreto da usuária em que nome e nascimento
   válidos, lidos com sucesso e com alvo inequívoco, desapareçam do pedido ao
   modelo. Essas causas permanecem em investigação; não atribuir tudo a corte
   de contexto ou afirmar que o modelo esqueceu sem examinar o pedido.

## Correção em fatias e prova exigida

M02a reutiliza o detector específico de nome; conserva marcas temporais das
fontes efetivamente escolhidas; preserva itens anteriores em adição de listas.
Sem nova chamada ao modelo, consulta ou tabela. Recuo: restaurar os módulos
alterados. Testar nomes curtos, apelido inválido, comunicação recente/antiga/
legada/sem data, duas crianças e adição versus substituição explícita.

M02b precisa reconciliar leitura e escrita dos interesses, com origem e data
por informação, invalidação explícita e continuidade entre materiais e canais.
Não basta carimbar a linha toda ou acrescentar uma regra no Core.

M02c precisa distinguir erro de leitura de ausência, impedir escrita sobre
fotografia indisponível e provar releitura após atualização, correção de alvo,
falha de banco e concorrência. Só então discutir encerramento de G02.

As correções locais não autorizam baixa de PEND-018, PEND-091 ou PEND-194.
PEND-254 coordena a entrega; a preferência da Karina e os gates de publicação
continuam obrigatórios.

## Prova adicional de atualização e falha

Com o orquestrador real e escritor unificado ligado para a família fictícia,
uma novidade foi salva e os interesses antigo e novo chegaram ao produtor da
resposta seguinte. A irmã preservou seu próprio Perfil. Modelo e extração são
controlados: essa prova cobre encadeamento e armazenamento em memória, não a
interpretação semântica da frase pelo extrator real nem o Postgres.

O teste negativo seguinte FALHOU antes da correção: erro retornado na leitura
de `perfil_vivo_membro` não impediu o escritor de substituir dados anteriores.
Arquivo `m02-continuidade-antes.json`, um teste passou e um falhou. A causa é
o uso de `data: null` como seção vazia apesar de `error` preenchido, tanto na
fotografia para planejar quanto na leitura que antecede o upsert.

A correção desta fatia verifica os dois resultados antes de planejar/gravar e
rejeita a incorporação compartilhada da Web quando a leitura falhar. Não há
tentativa automática de escrever um Perfil vazio. Leitura ausente com sucesso
continua permitindo criar o primeiro registro. Nenhuma chamada nova ao modelo
ou consulta adicional. Concorrência entre duas escritas e recência por item
continuam como provas separadas; esta guarda não as resolve.
