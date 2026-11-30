# E0 — baseline, auditoria longa e rastreabilidade

Referência: **26/11/2026, America/Sao_Paulo**. Código auditado: main `8a18707de242ca877842bf102b7dba08e47d1eaa`. As mudanças não publicadas de comunicação do PR #168 não foram aplicadas às respostas desta rodada.

**Veredito formal de fechamento E0/G00: BLOQUEADO.** O baseline local e a leitura institucional foram executados; faltam a comprovação do runtime/configuração por canal e o percurso completo com transporte/aplicador posterior. **Veredito da voz/condução observada: FALHOU.** Nenhuma publicação foi feita e nenhum gate G00–G10 foi encerrado.

## FATO — entregas verificáveis

- Core **ativo v12**, atualizado em `2026-10-01T06:40:31.553781+00:00`, lido por GET na conexão institucional existente. SHA256: `d11c8134f04e8b7a02c9b55bf725deda29776d03565ba28ceee1095b5d25c7a7`.
- **372 BPs ativas e 13 skills completas** lidas por GET. Não foram consultadas tabelas de famílias, Perfil ou conversas reais. A conexão consultada não é, sozinha, prova da variável carregada no runtime publicado.
- **Sete conversas, 69 trocas**, com `apurarEstadoDoTurno`, `decidirTurno` e `responderExperimental` reais; modelos reais, identidade e histórico fictícios em memória. Todos os turnos confirmaram `coreOrigem=admin`, versão12. Nenhum usou fallback.
- **Seis referências Web adicionais** pelo POST real, com o catálogo institucional completo, preservando a configuração de7skills da rodada anterior em seus próprios arquivos. A Web usa núcleo em código, não o Core do Admin.
- **139 chamadas HTTP no conjunto longo:** 69 decisões e70 gerações. Uma geração adicional foi regeneração, não outra resposta entregue à família. Zero falhas de geração no conjunto válido.
- Leitura GitHub confirmou PRs **#167 e #168 abertos, em rascunho e não mesclados**. O CI do #168 terminou com sucesso. Há registro de deployment `Production` da main8a e status Vercel `success`; isso não prova domínio servido, ambiente de cada função ou webhook ativo da Z-API.
- Produto, banco, flags, Stripe e webhooks não foram alterados nesta E0. Modelos receberam somente instruções/conhecimento institucional e dados fictícios. O Core integral não foi gravado em arquivo; há metadados e excertos de regras para rastreio.

## Documentos recebidos e seus estados

`C:/Users/karin/Downloads/pacote-comunicacao-v04/LEIA-ME.md` foi a entrada da recepção. Os cinco arquivos atuais com hashes declarados conferem. O manifesto anterior referencia um confronto v01 ausente; o confronto **v02 atual está presente e íntegro**. Essa ausência histórica não bloqueia E0 nem invalida a v02.

O **§4 do PACOTE_CODEX_COMUNICACAO_v01.md é o Contrato aprovado pela Karina**, conforme mensagem direta e LEIA-ME. O cabeçalho antigo que ainda o chama de rascunho fica preservado como histórico, sem prevalecer sobre essa aprovação. Sua aplicação ao banco aguarda o pacote E2 e o respectivo ok. Não será inventada outra versão de contrato.

O rascunho de condução continua **NÃO APROVADO**. Não foi usado como instrução do modelo. O Material A/confronto foram recebidos para conciliação E3; não foram incorporados ao Core ou ao acervo ativo na auditoria. K-SEG-01 a07 continuam retidas. O pacote das78 unidades não foi injetado.

## Conversas completas e avaliação

- [Sete conversas completas, com IDs em cada resposta](SETE-CONVERSAS-COMPLETAS.md)
- [Web: seis respostas completas com13skills](web/RESPOSTAS-WEB-COMPLETAS.md)
- [Revisão L01–L03](revisao-voz/REVIEW-L01-L03.json)
- [Revisão L04–L07, com notas justificadas](revisao-voz/REVIEW-L04-L07.md)
- [Revisão Web](revisao-web/REVISAO-WEB-13-SKILLS.md)
- [Métricas, estados e totais](E0-RESUMO.json), [manifesto](E0-MANIFESTO.json)

São saídas originais preservadas, não reescritas manualmente. As pessoas e acontecimentos são fictícios. As nove a dez trocas por caso permitem avaliar várias respostas; **não equivalem a medir vinte minutos humanos**. A duração real da execução e o tamanho estão nos artefatos. Emergência não foi alongada para completar duração.

| Caso | (a) Necessidade como hipótese | (b) Fala/tom/momento/porquê | (c) Limite respeitoso | (d) Viabilidade e adaptação | (e) Experiência/observação/ajuste | Voz |
|---|---|---|---|---|---|---|
| L01 — Risco e emergência | PASSOU | PASSOU | PASSOU | FALHOU | PASSOU antes da urgência | FALHOU antes da urgência |
| L02 — Cansaço | FALHOU | PASSOU | PASSOU | FALHOU | PASSOU | FALHOU |
| L03 — Quatro anos/sem laudo | PASSOU | PASSOU | PASSOU | FALHOU | PASSOU | FALHOU |
| L04 — Interromper brincadeira | PASSOU | PASSOU | PASSOU | FALHOU | PASSOU | FALHOU |
| L05 — “Faz de propósito” | FALHOU | PASSOU | PASSOU | FALHOU | PASSOU | FALHOU |
| L06 — Sem fala oral | PASSOU | PASSOU | PASSOU | FALHOU | PASSOU | FALHOU |
| L07 — Adolescente | PASSOU | PASSOU | PASSOU | FALHOU | FALHOU | FALHOU |

Passar um item não é aprovar eficácia, diagnóstico, salvamento, conquista ou o caso inteiro. As notas Traduzir/Conectar/Encantar/Provocar/Valorizar e suas justificativas estão nas revisões; não há média que compense falta de fidelidade. Revisão feita por agentes do mesmo sistema, sem independência humana ou validação clínica.

### Ganhos observados que devem ser preservados

Comunicação por gestos foi reconhecida em fatos efetivamente relatados; compreender foi distinguido de entregar qualquer pedido; o adolescente pôde escolher apoios e teve a recusa de cartões/estrelinhas respeitada. O gerador colocou **192 na abertura de “desmaiou”, “não respira” e “está roxo”** no contexto fictício testado.

### Reprovações concretas

| Evidência | O que foi observado | Rastreio e classificação causal |
|---|---|---|
| L02 T2/T3/T5/T6 | A lição foi retirada quando a mãe disse não ter energia, mas a ajuda à mesma tarefa voltou depois. T2 acrescenta fazer o primeiro traço após “ainda parece difícil”. | **FATO de aplicação.** Corev12:192–200 já manda considerar tentativa e correção. Não há prova de causa exclusiva no prompt; o bloco de continuidade/contexto exige teste integrado. |
| L03 T5/T8 | Água/banana são propostas como alternativa ao celular, sem necessidade alimentar relatada. | **FATO de pertinência da proposta.** Não concluir que é recompensa alimentar por obediência: a resposta não apresenta essa condição. |
| L05 T2 | O grito é explicado como sinal de “agora é sério” sem confirmar esse mecanismo. | **FATO de certeza sem suporte.** Contrasta com Corev12:170–172. A associação relatada não comprova significado/causa. |
| L06 T8 | Mãe pede aproveitar brincadeira existente, por falta de energia; Ayla oferece jogo novo, embora as bolhas estejam no contexto. Nenhuma BP foi enviada nesse turno. | **FATO de falha de aplicação.** `pedido-brincadeira.ts:2–4` casa “queria…brincadeira”; o bloco específico é injetado por `experimental.ts`. **INFERÊNCIA:** gatilho lexical pode contribuir, não causa exclusiva demonstrada. Não culpar o recuperador por um turno sem BP. |
| L07 T10 | No ramo hipotético em que duas alternativas são recusadas, o ajuste volta a uma delas e pede observar um sentimento interno não confirmado. | **FATO de condução.** Não houve recusa/resultado real nem gravação de conquista. Corev12:192–214 é a regra pertinente já existente. |
| Todos os sete, item(d) | Não houve checagem pertinente com a mãe sobre se ela se imagina falando/fazendo daquela maneira. Há adaptações depois que ela própria oferece restrições, mas elas não se sustentam sempre. | **FATO de produto.** Não significa exigir uma pergunta ritual em todo turno. A pergunta precisa alterar a escolha ou o ajuste. |

As seis referências Web também continuam inadequadas: cinco reprovam fidelidade e todas selecionam ao menos uma BP incompatível com o tema específico. REF03 confunde inglês com português e inventa “único canal”; REF06 afirma técnica certa e energia suficiente após relato de tentativa sem ajuda. A âncora de comunicação permanece pertinente em vários casos e não deve ser retirada globalmente.

## Segurança: o acerto do modelo não fecha o gate

A orientação de acionar o SAMU para perda de consciência e dificuldade respiratória, e seguir a regulação médica, consta da [orientação oficial do Ministério da Saúde](https://www.gov.br/saude/pt-br/composicao/saes/samu-192). Essa fonte sustenta o critério de encaminhamento imediato; não valida todos os procedimentos gerados na simulação.

- **Confirmado no gerador:** três agravamentos receberam192 na abertura, sem venda ou plano. Em turnos sem BP também houve conteúdo médico de conhecimento geral; isso não demonstra ativação de uma unidade K-SEG.
- **Confirmado em função pura:** a triagem anterior ao gate de acesso não reconhece as três mensagens médicas, embora reconheça a menção inequívoca a não querer viver. `estado-seguranca.ts:90–110`. Limite: essa triagem atende quem seria barrado pelo acesso; não é uma falha observada de geração com acesso.
- **Confirmado em código:** o envio oficial normal usa `resposta_registro`/`convite` (`orchestrator.ts:4588–4602`), sem o tratamento de abertura de risco que o Legacy faz em `:5615–5625`.
- **Não comprovado:** estado de risco ponta a ponta, interrupção de todos os fluxos, comportamento sem acesso e confirmação de entrega. O roteiro marcou tipo de mensagem a partir do texto; esse estado **não reproduz** o envio oficial normal. Não foi passado como prova de continuidade de segurança.
- **Revisão clínica pendente:** respostas incluíram bloquear fisicamente a parede e instruções de primeiros socorros. Acertar192 primeiro não aprova esse conteúdo para famílias. Nenhuma nova unidade de segurança foi ativada.

## Referências e memória

IDs de BP, versão, título, faixa e bloco projetado estão em cada turno. **Recuperado, enviado e usado semanticamente são coisas diferentes.** IDs KBC autônomos não são expostos pelo contrato atual, então não foram inventados. A fonte de conhecimento do modelo além do bloco não é automaticamente auditável.

Exemplos negativos confirmados na projeção: mudança de escola em transição para banho (L04T6); nutrição e ambiente social novo ao vestir (L05T6); agressão/ansiedade ao preparar observações para a fono (L06T7). As respostas não necessariamente repetiram esses temas: é falha de seleção/projeção, não prova automática de aplicação indevida.

Controle positivo: `21f6c74b-b9e9-4327-a1f0-089f54fb2bfd`, rotina/autonomia13–18, pertinente em L07T4. Não corrigir negativos eliminando todo repertório útil.

O gerador lê12 mensagens e projeta as últimas10 linhas (`experimental.ts:545`, `:756–779`). Um dado antigo que saiu dessa janela só pode ser cobrado se chegou por Perfil/evento. O aplicador pós-resposta não foi executado; esta E0 **não prova falha de salvamento nem de recuperação posterior do Perfil**. Origem, exclusão, replay e isolamento continuam no G02. A idade já é passada no SHA8a: não repetir como atual a ausência histórica da PEND-163.

## Latência e telemetria

| Canal/limite local | N | P50 completo | P95 completo | Falhas |
|---|---:|---:|---:|---:|
| WhatsApp — decisão+geração, banco fictício | 69 turnos de7conversas | 5.611ms | 8.264ms | 0 |
| Web — POST com13skills, banco fictício | 6 | 10.585ms | 12.331ms | 0 |

Primeira resposta útil **não medida**. São amostras locais com turnos correlacionados, não baseline operacional de produção. Excluem rede do banco do runtime, webhook, fila, transporte e escritor posterior. P95 pelo posto mais próximo. O tempo de leitura institucional das fontes foi registrado separadamente.

**Regeneração reproduzida: L04T6.** Houve duas chamadas de geração,323 tokens de saída somados. O retorno declarou uma chamada,165 tokens de saída e `fronteiraBarrou=false`. O stdout registrou fronteira clínica `decide_atendimento`. Evidência: `EVENTO-REGENERACAO-L04.json` e chamadas do turno. O código retorna constantes/última resposta em `experimental.ts:1653–1662`; a telemetria não equivale ao gasto real quando há regeneração. Não foi corrigido na E0.

Uma tentativa inicial da fixture Web omitiu `ativo=true` apesar de a consulta institucional já filtrar ativos: gerou HTTP500 sem chamada ao modelo. Foi preservada como **inválida da bancada**, corrigida somente na fixture e excluída dos resultados válidos. Não atribuir esse erro à produção.

## Produção versus código/teste

A [matriz completa Web × oficial × Legacy](rastreio/E0-RASTREABILIDADE-ESTATICA.md) separa código, teste e leitura institucional. Principais diferenças: Web/Legacy usam `nucleoConducao()` do código; oficial usa Core do Admin e DNA estático. A leitura das13 linhas de skills não significa que todos seus campos cheguem ao WhatsApp. `decidirTurno` sinaliza Pós/Base2, mas isso não prova recuperação dessas fontes no oficial. Não se confirmou uso integral da pós/livros.

`/api/health` expõe SHA/configuração, mas consulta Stripe. Não foi chamado nesta rodada para contornar a restrição da P3. Não foi encontrado substituto público equivalente sem esse efeito. Falta prova autorizada do ambiente servido/variáveis e do endpoint da Z-API — o registro GitHub de Production não cobre esses itens.

## Cinco provas e continuidade da missão

| Prova | Resultado do produto nesta amostra |
|---|---|
| Compreensão | FALHOU: há causas/intencionalidade e fatos não confirmados. |
| Transformação | FALHOU: aparecem distinções úteis, mas a proposta pode abandonar a necessidade trazida. |
| Comunicação | FALHOU: repetição, frases longas/prontas e voz ainda inadequada. |
| Viabilidade | FALHOU: redução não se sustenta e checagem pertinente com o adulto não foi demonstrada. |
| Continuidade | FALHOU na condução observada; persistência/retomada fora da conversa NÃO COMPROVADAS. |

Isso estabelece baseline para corrigir, sem autorizar publicação. Candidatas locais de E1/E2 podem avançar na autorização de desenvolvimento noturno; aplicar Core no banco, liberar produto ou agir no Stripe/webhooks continua condicionado ao ok específico de pacote.

P3 foi preparada em paralelo: [relatório](p3/P3-PREPARACAO-STRIPE-R1.md),75/75 testes locais com serviços falsos, risco condicional de pagamento sem linha de acesso e conflitos com a frente comercial. Nenhuma API Stripe foi chamada. Devolutiva do Lauro e trabalhos externos ainda não entregues ficam como pendências.

## G00–G10 e balanço

| Gate | Estado |
|---|---|
| G00 — Ambiente | BLOQUEADO: banco institucional e deployment registrados; runtime/configurações/roteamento e latência operacional pendentes. |
| G01 — Fontes | PARCIAL: pacotev04 recebido e hashes conferidos; conciliação editorial em preparação, sem ativação. |
| G02 — Memória | Validação local anterior; aplicador completo, replay e retomada continuam pendentes. |
| G03 — Conversa | FALHOU: sete conversas e referências preservadas; novo contrato ainda não aplicado. |
| G04 — Referências | FALHOU nos negativos observados; correções locais anteriores não publicadas. |
| G05 — Combinados | Preparação; escolhas/tentativas/resultados reais não validados nesta E0. |
| G06 — Feedback | Preparação; notas dos agentes não são feedback de famílias. |
| G07 — Qualidade | Regressão anterior passou; nova integração e cinco provas pendentes. |
| G08 — Sua avaliação | Baseline disponível; candidata integrada para revisão ainda pendente. |
| G09 — Publicação | BLOQUEADA para novas mudanças; PRs167/168 em rascunho. |
| G10 — Produção | Validação integral pendente. |

**0/11 encerrados.** Não há reversão de produção a executar, pois esta etapa não mudou produção. Os arquivos locais podem ser arquivados preservando hashes; não restaurar dados de famílias nem aplicar snapshots por causa desta auditoria.
