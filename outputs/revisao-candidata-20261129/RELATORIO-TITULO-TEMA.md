# Revisão independente — edição do título e tema da Rotina Visual

29/11/2026. Branch `codex/dashboard-demo-20261201`, HEAD
`488d52f5bad3cff6861ce68370f44e6316c2218f` + alterações locais. Revisão limitada
à fatia de títulos/tema, sem julgamento da frente WhatsApp que está em outra
subfrente. Nenhum funcional ou `docs/PENDENCIAS.md` editado por mim.

**Veredito: PASSOU COM RESSALVAS para a liberação técnica local desta fatia.**
Não é homologação de toda a candidata, validação do Preview nem autorização de
produção.

## FATO — achado novo e correção pelo integrador

O patch original confirma a escrita de `editarTarefa`, limpa `nome_tematico`
quando o texto muda e preserva imagem/cena/horário. Porém, a renderização
reconstrói `tarefasExibidas` com `atualizarMidiasDosCartoes`: esse helper sempre
copiava o título das props, inclusive de um snapshot antigo com texto diferente.
Logo após a confirmação local ou com polling atrasado, podia voltar a mostrar
“CAFÉ DA MANHÃ” sobre o novo texto “Buscar o pijama”.

Foi congelado o contraste `titulo-polling.test.tsx` **antes** do hunk adicional:

| ID | Critério | Antes | Depois |
|---|---|---|---|
| TP01 | Texto novo confirmado não recebe título derivado do texto antigo | FALHOU | PASSOU |
| TP02 | Texto igual aceita título derivado e assinatura renovada | PASSOU | PASSOU |
| TP03 | Texto diferente preserva título local nulo e atualiza somente a URL da imagem | FALHOU | PASSOU |

`TITULO-POLLING-ANTES.json`:1/3 passou. O integrador alterou o helper para só
adotar `nomeTematico` remoto quando os textos coincidem. `imagemUrl` continua
sendo atualizada, preservando renovação de assinatura. `REVISAO-FOCAL-INTERACAO.json`
confirmou os três critérios depois, com o mesmo teste:
SHA-256 `27329366d61675c5e2864b56b763feb324d44677c6eaa7a0c26e3fcbc16b0ed7`.
Uma cópia permanente do mesmo teste foi criada pelo integrador; não por mim.

## FATO — testes e qualidade dos oráculos

| Execução independente | Resultado | Alcance |
|---|---|---|
| Contraste título/polling + interação tema | **9/9**,0pulados | 3contrastes do helper e6casos da função real GerarCards |
| Testes permanentes da fatia reexecutados | **12/12**,0pulados | 6action,3SSRtema e3contrastes de polling |
| Sete testes históricos de sincronização, intactos | **6/7**,0pulados | Uma expectativa antiga conflita com a decisão nova |

Não somar as execuções como se fossem testes únicos: os três contrastes
permanentes são cópias dos três contrastes independentes, e há controles
equivalentes entre suites. Arquivos de resultados ficaram separados.

**Conflito explícito do oráculo antigo:** em
`outputs/ludico-ui-baseline-20261128/editor-sincronizacao.test.tsx`, o primeiro
caso espera copiar um título remoto mesmo quando o texto local é diferente.
Essa expectativa ajudava a proteger a mídia antiga, mas conflita com a regra
nova de título após edição confirmada. A suíte histórica não foi editada nem
apagada. `ORACULO-ANTERIOR-SEM-ALTERACAO.json` preserva a falha. Não afirmar
“os23testes antigos continuam passando” depois deste hunk.

**Fraqueza dos três testes de tema originais:** SSR demonstra o valor inicial,
mas não prova prop atualizada, digitação, envio ou ausência de geração
automática após interação. Foram acrescentados seis controles na função real,
extraída por AST sem exportá-la no produto, com hooks de estado simulados:

- TI01: sugestão aparece e nenhuma geração é feita automaticamente.
- TI02: prop nova aparece enquanto a pessoa não editou.
- TI03: prop nova não apaga tema digitado.
- TI04: rascunho de uma rotina não aparece em outra rotina/criança.
- TI05: clique envia o tema exibido, aparado, e sucesso precede refresh.
- TI06: tema esvaziado continua vazio e bloqueia geração, sem voltar à sugestão.

`tema-interacao.test.tsx` executa a função de produto, não uma reimplementação
da regra. Contudo, o hook harness não é React hidratado nem navegador: isso
não comprova foco, mobile, layout, teclado, efeitos reais ou transições visuais.

## Revisão de persistência e semântica

O fonte de `editarTarefa` lê a tarefa por ID+rotina, retorna erro na leitura
falha/ausência e faz UPDATE condicionado a ID+rotina+texto anterior. Exige linha
devolvida antes de sucesso. Rotina é conferida contra a família antes disso.
Os testes permanentes exercitam falha devolvida, tarefa ausente, exclusão entre
leitura/escrita e família diferente. O banco é em memória, sem RLS Postgres.

Na UI, `renomearPasso` só troca o texto local depois de `r.ok`, mantém o erro
em falha e pede refresh em sucesso. O hunk novo resolve o título velho durante
o intervalo antes de chegarem props atualizadas. Não encontrei regressão
introduzida nesses comportamentos após a correção do integrador.

CAS pelo texto não é controle transacional de todos os campos nem da geração
de imagens. A corrida já conhecida entre rotina e tarefas continua fora desta
liberação. Não usar estes testes para dar baixa nessa pendência.

Imagem e cena são preservadas deliberadamente ao renomear. Isso evita geração
paga automática, mas não prova coerência semântica da arte se o novo texto
mudar completamente a atividade. A revisão visual e a escolha de refazer
continuam necessárias; não afirmar que o sistema redesenhou o cartão.

O estado de tema é um rascunho local do componente, com escopo por `rotinaId`.
Não há prova de persistência desse rascunho após desmontagem, fechamento do
browser ou troca de dispositivo. A sugestão “dia a dia” não é informação
inventada sobre interesses da criança: é opção genérica visível antes da
decisão de gerar. Nenhum teste daqui prova leitura de interesses/avatares reais.

## Limites e próximos passos

Nenhuma UI/browser, variável, chave, `.env`, health, banco real, modelo ou
deployment acessado por esta subfrente. Não foram reexecutados4376testes.
Typecheck/lint/build integrados são provas separadas do integrador e precisam
referenciar o pacote final depois deste hunk; não herdá-los por proximidade.

Próxima prova: Preview isolado com rotina fictícia — editar, confirmar, observar
o cartão antes e depois do refresh, sair/reabrir e conferir tema exibido versus
tema realmente enviado. Produção segue intacta e nenhum gate foi encerrado.

PEND-004 e PEND-176 são as referências existentes para registro central.
Nenhuma ficha criada, atualizada ou concluída por esta subfrente.
