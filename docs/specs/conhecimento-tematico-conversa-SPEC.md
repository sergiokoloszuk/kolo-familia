# Conhecimento temático na conversa — SPEC

Nível de risco: **CRÍTICA** (IA escolhe como responder sobre criança, dois canais e famílias com mais de um filho). Estado: **IMPLEMENTADA LOCALMENTE EM PILOTO; NÃO PUBLICADA**.

Base desta implementação local: checkout `76dbad9`, 37 commits atrás de `origin/main`/produção `560ddbf` em 01/10/2026. A integração na base atual é pré-requisito para teste de liberação; o build local não autoriza ligar variável em produção.

## 1. Problema e dono

Quem pede é o cuidador; a pessoa em foco pode ser criança, adolescente ou adulto. A Ayla vinha repetindo o relato, perguntando de novo ou oferecendo só orientação óbvia, apesar do acervo de especialistas e Boas Práticas. A frase que queremos deixar de ouvir é: “ela só disse ‘entendi’ e não me ajudou a fazer nada”. Não há escolha de 13 personagens: as lentes especializadas são internas; a conversa continua com uma Ayla.

## 2. Corpus de disparo

Os exemplos de Bento/Manu e a demanda por receita, brincadeira e história vieram das conversas da Karina; as demais formulações são **fixtures sintéticas**, não frequência medida em produção. O teste automatizado cobre seleção e portas, não qualidade da prosa.

| Relato curto | Esperado |
|---|---|
| “Ele me puxa pela mão quando quer água” | Comunicação; gesto é comunicação existente; próximo degrau funcional |
| “Quero uma brincadeira para ele pedir água” | Brincadeira completa, não convite para criar depois |
| “Ela só aceita alimentos crocantes e não prova banana” | Nutrição; investigar padrão de textura sem pressão |
| “Quero uma receita de lanche crocante” | Receita executável, sem esconder ingredientes |
| “Quero receita, mas ela engasga e perdeu peso” | Não tratar receita como solução; orientar avaliação |
| “O barulho do chuveiro incomoda; ela tapa os ouvidos” | Sensorial; não inventar causa adicional |
| “Não consegue parar de brincar e entrar no banho” | Rotina/transição; passo concreto |
| “Copia as letras mas não escreve sozinha” | Aprendizado; diferenciar cópia de produção |
| “Conte uma história sobre o dentista” | História textual agora; ilustração não prometida como pronta |
| “Estou exausta, só precisava falar” | Não injetar atividade/tema em desabafo |
| “Oi” | Sem recorte temático |
| “Meus dois filhos têm dificuldade para dormir” | Não atribuir um recorte individual ao irmão errado |

## 3. Comportamento e jornada

O classificador existente escolhe uma skill; o recuperador existente oferece Boas Práticas. No piloto, a conversa escolhe **no máximo uma seção** de `docs/skills` compilada na Base 2, com aderência lexical ao relato. Ela é material interno, não texto a repetir. Um contrato curto pede a menor ajuda útil: orientação, atividade, receita ou história, conforme pedido explícito. Sem aderência não há recorte; falha de catálogo, pós-trial, segurança acima do cotidiano, crise/desabafo Web ou alvo ambíguo não forçam entrega temática. WhatsApp e Web não ganham formulário nem uma segunda chamada ao modelo. A pessoa pode simplesmente contar o problema; não precisa conhecer o nome do recurso.

O primeiro valor deve vir no mesmo turno quando os dados bastam. Uma pergunta só é permitida se a resposta mudar o caminho. O vínculo entre irmãos depende do foco já resolvido, nunca de interesse transportado de outro perfil. A versão ilustrada ou avatar é outro fluxo (PEND-218), não uma consequência automática desta resposta.

## 4. Contrato de artefato

Não se aplica: esta mudança entrega **mensagem de conversa**, não cria novo artefato. O histórico normal já persiste no canal; a métrica WhatsApp grava `base2Id` e `entregaTematica` no metadata do turno. Acompanhamento no dia seguinte usa o histórico/tentativas existentes e requer prova comportamental; não se afirma memória longitudinal nova.

## 5. Portões (01/10/2026, sem commit)

| Portão | Resultado | Evidência/falta |
|---|---|---|
| P1 Problema e dono | PASS | Casos da Karina e baseline de resposta rasa |
| P2 Descoberta | BLOQUEADO | Corpus local de positivos/negativos passou; falta replay de fala espontânea com modelo |
| P3 Conversa mínima e dados | BLOQUEADO | Injeção testada; falta prova de uso correto na resposta gerada |
| P4 Jornada e canais | BLOQUEADO | Web e WhatsApp ligados em código; falta smoke real de ambos |
| P5 Identidade, alvo e permissão | BLOQUEADO | Portas sem alvo/segurança testadas; falta teste humano de troca entre irmãos |
| P6 Continuidade | BLOQUEADO | Histórico existente, sem prova de retomada amanhã |
| P7 Quando dá errado | BLOQUEADO | Flag `KOLO_CONHECIMENTO_TEMATICO` fail-closed; falta qualidade/latência em modelo real e monitor de adoção |
| P8 Prova e entrega | BLOQUEADO | Não publicado; `/ajuda` e QA no canal real só após aprovação do piloto |

## 6. Limites e rollback

`KOLO_CONHECIMENTO_TEMATICO=off` (ou ausente) conserva o comportamento anterior; `teste` só alcança `KOLO_CONHECIMENTO_TEMATICO_FAMILIAS` por ID estrutural; `on` alcança todos **apenas após aprovação**. Não selecionar especialista manualmente, diagnosticar, prescrever, prometer imagem gerada ou usar conta de família real para QA. Não citar neurociência/neurolinguística como selo genérico: alegações devem ter fonte e fronteira científica revisadas antes de entrar no acervo.

## 7. Dívidas conhecidas

PEND-017, PEND-191, PEND-207, PEND-208, PEND-209, PEND-218, PEND-225.
