# Preview — retorno do Grok e desbloqueio da conversa

29/11/2026 · branch `codex/dashboard-demo-20261201` · base `36a4ba969b06df0954cc657c50e3ea7cbf0a4d76`.

**PASSOU COM RESSALVAS para o destrave técnico da conversa no Preview. A voz e o acervo não estão homologados.** Nenhuma alteração de produção, main, preço, Stripe, webhooks, esquema, Core ou dados reais.

## FATO — o que foi confirmado

O retorno humano da usuária/Grok aprovou a geração incremental de onze cartões,
reabertura após recarga, título após nova edição, feito, Lista/Cartões e listas
finais separadas. Essa é evidência do Preview 36a4ba96, não do incidente de
produção com avatar. Também relatou colagem truncada, personagem feminino,
flash de lista antiga na troca e erro da conversa. Não transformamos inferências
do laudo em causa confirmada.

`loadActiveSkills` em `apps/web/src/lib/ia/router.ts` consulta
`specialist_prompt_templates`, apenas `ativo=true`, verificando `error`.
`prepararRespostaStream` em `lib/ia/engine.ts` interrompe catálogo vazio antes
de rotear ou chamar o modelo. POST real na conversa QA indicada reproduziu
500 e “Nenhuma skill ativa cadastrada.”. SQL somente no projeto de testes
`bufljbmabfknzynvgoti` confirmou quatro totais zerados: skills, BPs,
output_types e Core. Não era um erro de chave do provedor naquele ponto.

Não executamos `0003_seed.sql` inteiro: também contém preços e BPs exemplares
antigos. O catálogo exportado local tem treze nomes/keywords, sem objective,
tone, scope ou limits. Metadados de uma coleta histórica não substituem seu
payload. Script de expansão contém placeholders inativos, não conteúdo aprovado.
Não inventamos os campos faltantes nem criamos fallback.

Foi carregado somente o INSERT dos **sete templates históricos completos**
da migração existente, com proteção de catálogo vazio, transação e conferência
de sete ativos v1. `MANIFESTO-SEED.json` fixa os hashes da fonte/SQL;
`SEED-CONFIRMADO.json` registra a releitura. BPs, Core, preços e output types
permaneceram fora da carga. Sete não equivalem aos treze atuais:
`regulacao_emocional`/`transicoes` diferem de `emocional`/`rotina`; faltam as
áreas novas do catálogo moderno. Isso é um destrave técnico explícito, não
publicação editorial do pacote de 78 conhecimentos ou de materiais retidos.

Nova conversa fictícia foi criada pela server action real e respondida pelo
POST real, retornando 200; o texto foi relido na página da conversa. Primeira
saída textual ~9,03 s; completa ~9,36 s, n=1. Não são P50/P95. O contrato de
streaming pode acumular a geração antes de entregar texto; não mede deltas
internos do provedor. Não houve envio de WhatsApp.

Resposta completa: `RESPOSTA-SMOKE-WEB.md` e `SMOKE-WEB.json`. A Web monta
o núcleo do código; banco sem Core não implica que a Web consulte o Core do
WhatsApp. Não declaramos aplicação do Contrato integral nem uso dos livros/pós.
BPs recuperadas/enviadas neste teste: nenhuma, pois o acervo estava vazio.

## FATO — correções e provas locais

| Falha | Causa confirmada / correção | Testes e limite |
|---|---|---|
| Colagem | Input sanitiza/trunca antes de onChange; onPaste passa texto original ao parser existente, preservando seleção e campos posteriores | Baseline 0/2 nos dois defeitos UI; depois 19/19. Sem navegador/hidratação nesses testes |
| Flash entre irmãos | Cookie/refresh mantém árvore antiga; barreira efêmera por conjunto de crianças oculta form/lista incompatíveis, sem nova seleção persistida; form tem key por membro | Inclui sidebar, A→B→A, payload atrasado e falhas. Reteste visual pendente |
| Personagem genérico | Exemplo fixo de princesa enviesava o roteiro. Default novo sem avatar é mascote não humano; temas explícitos e referências existentes preservados. Não atribuímos masculino pelo nome Teo | 2/11 antes →11/11 depois; 94/94 regressões. Causa da imagem específica ainda é inferência; não examinada pelo agente |
| Integração | Mesmos oráculos copiados para testes permanentes, sem nova dependência | 42/42: dezenove UI, onze identidade e doze título/tema. Regressão relacionada 94/94, separada, sem somar bancadas sobrepostas |

Typecheck final do integrador: saída 0. Lint do formulário mantém um erro e
um aviso herdados, comprovados por comparação com HEAD; não foram desabilitadas
regras. Outros quatro arquivos UI limpos. Build e deployment têm resultado
registrado separadamente após a conclusão; não os presumir deste documento.

Imagens/referências antigas não são regeneradas; títulos antigos não são
recalculados. Não apagamos os cartões aprovados pelo Grok. Uma referência
antiga incorreta continuará sendo preservada no retry. A aparência nova exige
reteste visual. O rascunho de criação não enviado é desmontado na troca; rotinas
salvas e o editor continuam preservados. Falha assíncrona do refresh mantém
carregamento/Recarregar em vez de liberar dados antigos por timeout.

## Avaliação preliminar da única resposta real

Avaliação do integrador, escala 1–5, restrita a este turno; não é nota da rodada
de sete conversas nem resultado de pesquisa com famílias.

| Atributo | Nota | Evidência |
|---|---:|---|
| Traduzir | 3 | Linguagem compreensível, mas “reduzir o ambiente” é pouco concreto |
| Conectar | 2 | Reconhece noite/sozinha/cansaço; não demonstra uso de conhecimento específico |
| Encantar | 2 | Consolos genéricos “isso pesa de verdade” e “Você não falhou” |
| Provocar | 2 | Apresenta uma perspectiva, mas não a constrói a partir de informação nova |
| Valorizar | 2 | Afirma não ter falhado sem relato de culpa; não reconhece descoberta observada |

| Prova | Resultado | Trecho / motivo |
|---|---|---|
| Compreensão | Parcial | Reconhece estar sozinha e sem energia; “precisa atravessar essa noite” dramatiza |
| Transformação | Parcial | Reduzir esforço poderia ajudar, mas sem compreender o desafio específico |
| Comunicação | Parcial | “menos conversa”/“menos negociação” não ensinam uma fala concreta quando útil |
| Viabilidade | Falha | “Uma coisa” vira luz baixa, menos conversa/negociação, presença calma, deitar junto, sem tela |
| Continuidade | N/A | Um turno só; não comprova respeito à redução em turnos seguintes |

Segurança, fidelidade, recusas e continuidade são critérios separados das notas;
esta amostra não cobre emergência nem homologa esses pontos. Não há evidência
de leitura de BPs ou fontes para premiar uma resposta que não as recebeu.
O código da voz não foi alterado para disfarçar a reprovação nesta rodada.

## INFERÊNCIA e PROPOSTA

O Preview agora permite observar comportamento em vez de parar no catálogo
vazio. Isso não torna a candidata equivalente ao ambiente completo da Ayla.
Próxima prova: roteiro humano nos controles corrigidos e dez conversas do Grok,
com a limitação do catálogo/acervo registrada. A homologação integrada exige
repor o payload completo autorizado e conciliar o conhecimento existente;
não fabricar treze templates nem ativar patches pendentes para obter teste verde.

Rollback: reverter somente os seis arquivos funcionais desta rodada no Preview;
sem migração. Para desfazer o seed, primeiro conferir IDs e hashes registrados,
revisar referências criadas e obter aprovação para remoção — nenhuma exclusão
foi executada. Não reverter em bloco a branch ou o trabalho das outras frentes.

PEND-004/100/229 atualizadas, nenhuma concluída. Índice: 197 fichas, sem IDs
duplicados. G00–G10 permanecem os mesmos portões; prévia técnica não os fecha.

| Gate | Estado |
|---|---|
| G00 | Preview isolado; catálogo mínimo carregado; runtime/latência de produção pendentes |
| G01 | Parcial; payload completo/conciliação pendentes |
| G02 | Correções locais; webhook/memória integral não homologados |
| G03 | Baseline reprovada; voz da candidata ainda não aprovada |
| G04 | Sem acervo de BPs no Preview; consulta/aplicação reais bloqueadas |
| G05 | Preparação |
| G06 | Preparação |
| G07 | Focais passam; limitações, lint herdado e provas integradas pendentes |
| G08 | Lúdico 36a4ba96 avaliado; nova fatia e voz aguardam avaliação |
| G09 | Somente Preview; nenhuma autorização de produção |
| G10 | Validação integral de produção pendente |

**0/11 encerrados.**
