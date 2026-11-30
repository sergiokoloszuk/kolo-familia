# PR174 — prova da voz no Preview, 30/11/2026

## FATO

Branch: `cursor/ayla-fontes-voz-plano-20d0`. Recebida em `098666c4`; já continha Gate0 + PR176 (`4b5aa4e5`). Atualizada com a integração `b1007e57`, que incorporou o Admin em outra frente. Merge local `1cfe1479`; nenhum merge ou push na main realizado aqui.

O conflito de pendências era real: a ficha não publicada de skills usava PEND-263, já ocupada na integração pela falha de Preview. A ficha oficial foi preservada; skills agora são PEND-265. PEND-264 continua com fidelidade do Plano. Índice regenerado: 201 fichas e IDs únicos.

Baseline focal antes da alteração: 33/33. Depois da primeira fatia de prova: 44/44 (a contagem final será registrada após as demais verificações).

## Diagnóstico confirmado

- O harness recebido chamava OpenAI diretamente com um system genérico e oito exemplos próprios. Não exercitava Core/banco/perfil/recuperação da Ayla. Sua regex marcava Transformação por tamanho e Viabilidade por `um/uma`. Isso não prova a voz nem uma melhoria sobre produção.
- Existe um simulador autenticado que usa `responderExperimental`, o gerador oficial. Ele não envia WhatsApp e não registra a conversa como histórico familiar; o gasto de geração fica classificado como simulador.
- O seed recebido cria 14 rascunhos (13 documentos de skills + Respiro), sem documentos próprios de crenças/brincadeiras e sem cadastrar as 13 linhas do catálogo de especialistas. A autorização de QA não é autorização de produção.
- Web e Plano chamam `blocoFontesAtivas` sem as skills do turno; por isso não consultam os rascunhos específicos como o caminho oficial faz quando recebe skills. Não corrigido silenciosamente: é limitação de integração a demonstrar no ensaio.
- A projeção corta cada documento no início em 2.500 caracteres. Proveniência e índice podem ocupar esse recorte antes das estratégias e brincadeiras. Um ID citado no índice não prova que a unidade chegou: o rastro só enumera cabeçalhos de unidades presentes no recorte.
- Os documentos recebidos incluem seções K-SEG retidas. O preparo mantém os originais e remove cinco seções da cópia QA e o item 7 da Parte C do Respiro (encaminhamento amplo sem risco atual). Manifesto lista fonte, hashes e exclusões.

## Persistência QA comprovada

Após revisão, SQL manual foi executado somente no projeto `bufljbmabfknzynvgoti`, sem ativar documentos ou alterar esquema. Criou 14 rascunhos v1. O script HTTP `AYLA_SEED_ALVO=preview` não realizou a gravação; seu modo local preparou a cópia.

A conferência de escrita detectou a conversão LF→CRLF na colagem do navegador Windows. Um SELECT independente comprovou que os 14 hashes normalizados coincidiam com o manifesto original. A normalização foi restrita a chave + status rascunho + versão 1 + hash atual desses 14 registros; o retorno conferiu 14 hashes e nova leitura retornou encontrados=14, normalizados_conferem=14, já_LF=14. Nenhum ativo ou dado preexistente foi sobrescrito. A prova está em `SEED-QA-PROVA.json`. O manifesto de preparo continua distinguindo a geração local do ato posterior de escrita manual.

## Correção mínima de prova

O laboratório se abre somente com `VERCEL_ENV=preview` e host exato do projeto `bufljbmabfknzynvgoti`. A simulação fica restrita à família da sessão administrativa. Seleção explícita de até três skills é um controle do avaliador e não uma prova do roteador. Nenhuma chamada de classificação extra foi acrescentada.

O callback opcional registra hash do payload que vai ao provider, modelo, origem/versão/hash do Core, presença do Contrato, documentos, cabeçalhos de conhecimento e IDs de BPs recuperadas/enviadas. Não devolve texto do perfil, prompt ou credenciais. Cada tentativa recebe o uso retornado pelo provider ou a marca de falha com custo desconhecido. O simulador estima US$ pela tabela local de preços e deixa explícito o limite das métricas antigas, que podem contar somente a primeira geração. O gerador normal não recebe callback. A exportação preserva as falas fictícias completas e o rastro para avaliação qualitativa.

## INFERÊNCIA

Mesmo com voz melhor, o corte das fontes e a ausência de catálogo/acervo completo podem limitar profundidade e personalização. Isso precisa de conversa real com o modelo; não é conclusão extraída dos testes falsos.

## PROPOSTA e limites de aceite

Executar os 20 casos originais congelados em `docs/CENARIOS_TESTE.json`, com os adendos atuais de segurança/escopo fixados antes do ensaio, mais C21/C22 pedidos pela Karina: esgotada sem risco versus risco atual explícito, no mesmo contexto. Separar geração, roteamento, projeção, aplicação e persistência. Avaliar as cinco provas e os cinco atributos com trechos; nenhuma regex concede aprovação. Segurança/escopo só chegam a 100% quando a rodada real demonstrar isso.

Rollback: voltar apenas a branch/deployment da Ayla ao commit anterior ao patch. Nenhum SQL de migração, produção, Stripe, webhook ou WhatsApp real faz parte desta alteração. Rascunhos de QA não são ativos de produção; não executar exclusões automáticas.

**Veredito atual: BLOQUEADO para publicar — NÃO SUBA.** A rodada real e a integração completa das fontes não foram comprovadas neste registro. Nenhum gate foi encerrado por teste local. PEND-265 e PEND-264 permanecem abertas; pendências de outras frentes foram preservadas.
