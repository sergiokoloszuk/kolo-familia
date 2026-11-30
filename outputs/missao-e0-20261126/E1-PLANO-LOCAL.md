# E1 — fatia local de emergência médica

Base: main `8a18707de242ca877842bf102b7dba08e47d1eaa`. Branch local `codex/ayla-e1-seguranca-local-20261126`. Não integra os PRs #167/#168, não publica, não altera Core, banco, flags ou acervo. Escopo crítico; liberação da etapa continua dependente de revisão, cinco provas e aprovação específica.

## FATO / causa raiz

E0 preservada: o gerador priorizou 192 nos três agravamentos, mas a triagem anterior ao acesso só cobre sobretudo autoagressão. Retornos por interação estruturada, CRM ou assinatura podem impedir que o gerador examine a mensagem. Inserir o encaminhamento apenas antes do CRM ainda deixa interação e debounce à frente. Ponto mínimo: depois da identificação/opt-out/claim idempotente, antes de interações e debounce. Não contornar identidade desconhecida, opt-out ou suspeita de não titular sem decisão específica.

## PROPOSTA autorizada para desenvolvimento local

- Reutilizar `estado-seguranca.ts`: triagem conservadora de relato médico explícito atual, distinta de cansaço e de menção histórica/negada/hipotética. Falso significa somente que esta interceptação não decidiu, nunca ausência de risco.
- Reutilizar `enviarEPersistir`, tipo `seguranca`, sem selecionar criança ambígua. Encaminhamento curto com 192 primeiro; sem procedimentos de primeiros socorros, sem novas unidades K-SEG e sem gerar plano.
- Reutilizar o descarte de lote, preservando controle de turno e claim existente. Provar separadamente supressão de resposta anterior, envio e persistência; descarte sozinho não é cancelamento de execução.
- Manter o fluxo geral e o encaminhamento de autoagressão existentes. Não introduzir roteiro de conversação para mãe cansada; adaptação sustentada depende da avaliação E2.

## Conflitos / preservação

`orchestrator.ts` tem diferenças em outras duas frentes (candidata:170 adições/243 remoções; comercial:10 adições/1 remoção). `estado-seguranca.ts` comercial tem37 adições. Não copiar arquivos inteiros nem sobrescrever essas frentes. O patch local isolado exige reconciliação por hunk antes de integração. Melhorias de identidade/memória dessas frentes ficam preservadas em seus checkouts e não são incorporadas por suposição.

Inspeção posterior das37 adições comerciais identificou `classificarNivelSeguranca` e `blocoDoNivelSeguranca`, ausentes na main8a. O primeiro trata `desmaiou`/`inconsciente` como nível4 sem escopo temporal/negação; o segundo orienta o produtor, não faz o envio pré-debounce. Há sobreposição de decisão de segurança a reconciliar com essa frente: o patch E1 não substitui nem copia essas funções, e não pode ser integrado por sobrescrita do arquivo. Não modificar a outra frente. A regra por níveis não prova a interceptação médica e a E1 não prova a calibração desses níveis.

## Testes / limites / reversão

Congelar oráculos antes da implementação: três agravamentos, histórico resolvido, negação, hipótese, objeto roxo, cansaço, duas crianças, acesso negado, CRM, duplicata, estado posterior, falha de transporte, pendência anterior. Fixtures exclusivamente fictícias; transporte/modelos/DB simulados, rede proibida. Executar baseline que falha antes e repetir após o patch, depois regressão/typecheck/lint/build adequados.

Zero chamadas novas no caso PT deve ser medido, não presumido. O helper atual traduz em outros idiomas e pode chamar modelo: medir e registrar como limitação, sem alargar esta fatia. Falha de transporte+retry do mesmo ID e falha da persistência pós-envio são lacunas preexistentes, não afirmar resolução. Resposta já aceita pelo provedor não pode ser cancelada retroativamente.

Rollback: remover somente os hunks desta branch e seus testes; sem migração ou reparo de dados. Nenhum deploy autorizado. A orientação não prova eficácia clínica nem que o atendimento aconteceu.
