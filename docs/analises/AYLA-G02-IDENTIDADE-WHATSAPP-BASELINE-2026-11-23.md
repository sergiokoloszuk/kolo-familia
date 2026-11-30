# G02 — identidade WhatsApp: diagnóstico e proposta antes de alterar

23/11/2026. Escopo: `crianca-especifica.ts::resolverCriancaPendente`, seu
extrator e seu chamador no orchestrator. **Nenhum arquivo funcional foi
alterado nesta investigação.** Modelo/banco controlados, nenhum env real,
rede, provedor, envio, migração ou produção usados.

**Veredito dos controles examinados: FALHOU.** Os 15 testes diagnósticos
passaram porque reproduzem as falhas e os controles abaixo; não são uma
aprovação de G02. Este documento é proposta para revisão/liberação interna.

## 1. Caminho e schema de código efetivamente examinados

O chamador resolve a família, persiste inbound em `ayla_messages` (texto,
direção, recebida_em e ID), conserva `inboundMessageRowId` e depois chama
`criancaPendente(supabase,family.id)`. Essa função consulta os membros ativos,
ordenados por criação. Se todos os nomes são impróprios, retorna o primeiro;
se qualquer nome é utilizável, retorna null, mesmo com outro pendente.

A chamada seguinte recebe somente `{pendente,texto:inbound.texto}`. Não recebe
família, ID/data da mensagem persistida, fonte ou correção explícita. O modelo
retorna nome/idade; o resolver grava `{nome,idade}` por ID do membro e, se não
há error, devolve “Anotado”. O chamador então envia/persiste a mensagem e
encerra esse turno. **processInbound inteiro não foi executado**; essa ligação
é prova de código, não execução de webhook publicado.

No SQL versionado, a coluna idade antiga existe e tornou-se opcional na 0023;
data_nascimento passou a orientar os leitores. A mesma migração antiga tem
backfill aproximado de nascimento a partir de idade, sem precisão de origem.
Não foi executada/revertida aqui nem sua aplicação em produção comprovada.
Não usar sua existência para justificar DOB fabricado numa correção nova.

O helper de identidade C, ainda em elaboração, conserva proveniência/histórico
na mesma linha em `identidade_proveniencia`. A migração aditiva é local/não
aplicada. Há suporte em preparação a idade_declarada virtual nesse JSON,
distinta da coluna idade e do DOB. Não se presume API estabilizada ou runtime
publicado por ler esse código candidato.

## 2. Quinze reproduções e controles executados

```powershell
node node_modules/vitest/vitest.mjs run --config scripts/bancada/ayla-referencias/g02-identidade-wa-baseline.config.mts --reporter=json --outputFile=outputs/ayla-g02-identidade-wa-baseline-20261123/vitest.json
```

**15/15, zero falhas de execução.** Funções reais importadas; o SDK devolve
JSON controlado. Banco em memória tem adaptação de projeção SELECT: idade
não aparece na leitura se não foi solicitada. Fetch e funções de envio estão
bloqueados; os testes comprovam zero tentativas de rede/envio. A função
investigada ficou idêntica durante a execução e sua fonte foi arquivada.

| Caso | Observado | Alcance |
|---|---|---|
| 18 meses / vai fazer cinco | Prompt manda 18 meses→1 e vai fazer 5→5, sem unidade/precisão | Instrução do extrator e aceitação controlada; não frequência de erro real |
| Um ano e meio | Retorno numérico 1.5 é arredondado a 2 | Precisão se perde no pós-processamento |
| Idade futura | “vai fazer 5” grava inteiro 5, confirma “5 anos” e não cria metadata | Não cria DOB novo aqui; transforma modalidade em idade exata aparente |
| Próximo contexto sem DOB | Idade 5 fica no banco legado; Web e bloco WhatsApp reais não a recebem | Falha entre campo gravado e contrato dos leitores; não “modelo esqueceu” |
| DOB já existente | Mensagem confirma 7; leitores seguintes mostram 4, derivados do DOB anterior | Conflito de informação sem resolução explícita |
| DOB literal informado | Nome/idade são extraídos; a data completa da fala não é campo do extrator e não é preservada por atributo | Não inventar DOB é correto; perder a informação literal é outra lacuna |
| LLM sem âncora | JSON injetado Luna/9 é aceito mesmo sem nome/idade na fala | Demonstra confiança indevida possível, não ocorrência em produção |
| Dois pendentes | Primeiro por criação é escolhido e renomeado para a filha citada, sem desambiguar os dois IDs | Funções reais; não simulação integral de webhook |
| Um nome válido, outro pendente | Presença do válido suprime a pendência do outro | Limitação do critério atual; não prova que todo outro roteamento erra |
| Alvo estrangeiro/inativo | Helper diretamente chamado atualiza por ID sem guarda própria de família/ativo | Alvo injetado no teste; caller normal consulta membros da família, sem alegação de exploração/RLS |
| Update zero linhas | Função devolve “Anotado”, mas nenhum membro permanece salvo | Não há recibo de linha afetada |
| Erro explícito de update | Retorna null e preserva nome | Controle correto de error, insuficiente para zero linhas |
| Erro na leitura da pendência | Retorna null como se não houvesse pendência | Falha de consulta confundida com estado vazio |
| Confirmado antes / leitura sugerida | Nome pode ser sobrescrito pela chamada direta sem renovar proveniência nem pedir correção | Pendente injetado; não afirma que nome válido dispararia o caller atual |
| Sem nome/recusa / texto longo | Sem nome não grava; entrada ao modelo é limitada a 700 caracteres | Controles e limite observados; dado depois do corte não chega ao extrator |

A identidade “nome” foi gravada nos casos normais; o diagnóstico não afirma
perda universal de nome. O problema de idade foi localizado antes do modelo
seguinte: os leitores consultam DOB e ignoram o inteiro recém-gravado.

## 3. Oito invariantes e resultado deste limite

| Invariante da Karina | Evidência / resultado |
|---|---|
| 1. Nunca primeiro filho em ambiguidade | FALHOU: dois pendentes retornam o primeiro por criação |
| 2. Idade aproximada/faixa não vira DOB exato | Resolver não cria DOB, mas perde modalidade/meses e confirma inteiro. Backfill antigo é dívida separada; precisão global ainda não passou |
| 3. Interpretação Ayla não é autoria familiar | FALHOU no limite do extrator: nenhum vínculo literal impede JSON sem apoio; não há fonte/natureza por atributo |
| 4. Confirmado não perde para dado menos confiável | FALHOU na chamada direta controlada: não consulta autoridade/precisão/histórico antes do update |
| 5. Só confirmar após escrita comprovada | FALHOU em zero linhas; error explícito é tratado corretamente |
| 6. Origem, natureza, precisão e datas | FALHOU: contrato recebe só texto/pendente e não persiste esses elementos |
| 7. Correção/retirada respeitada nas leituras | Não comprovado integralmente; discrepância idade/DOB já reproduzida, sem exercício de todo o sistema de remoção |
| 8. Isolamento entre membros | FALHOU na ambiguidade e falta guarda própria da função; RLS/produção não exercitados |

Legado sem prova continua desconhecido. Um campo existente não recebe autoria
familiar ou precisão exata por estar preenchido, ter updated_at recente ou
ter sido resumido pelo modelo.

## 4. Proposta mínima reutilizando armazenamento e helper C

1. **Alvo:** resolver o membro por evidência/estado já existente. Um único
   membro ativo pode ser candidato, mas dois pendentes não autorizam escolher
   o primeiro. Ambiguidade precisa esclarecimento preservando o pedido.
   Reutilizar o resolvedor/estado atual; não criar segundo cadastro.
2. **Fonte:** passar ao adaptador o familyId e referência real da mensagem
   inbound já persistida. Conferir no servidor família, direção, texto e data
   contra a entrada; usar a referência/data reais, não o JSON do LLM. Falha
   de persistência/leitura não autoriza registrar identidade como confirmada.
3. **Autoria:** WhatsApp verificado não é automaticamente sessão Web de um
   usuário autenticado. Não usar family.user_id para inventar autor. C/root
   precisam alinhar o ato de mensagem familiar verificada ou manter origem
   desconhecida. O helper Web atoIdentidadeAutenticado fica só onde há sessão
   real; não forçar esse tipo nesta porta.
4. **Extração:** candidato de nome/nascimento/idade declarada com citação e
   contexto literal verificados pelas guardas existentes. O modelo sugere;
   não fornece fonte, alvo, precisão ou confirmação. Recusa, hipótese,
   simulação profissional e fala atribuída à Ayla precisam conservar essa
   natureza e não renomear um membro confirmado sem ato explícito.
5. **Precisão:** não fabricar DOB por idade, meses, faixa ou “vai fazer”.
   Reutilizar `idade_declarada` virtual de C: descrição original, valor/unidade
   quando sustentados e referência temporal real; “vai fazer” pode permanecer
   descrição sem número atual. Nascimento só literal completo validado, com
   ato humano/fonte apropriados. Conflito com DOB existente exige esclarecimento
   ou correção explícita; o dado menos confiável não o substitui silenciosamente.
6. **Escrita:** usar atualizarIdentidadeMembro da API C para escopo, CAS,
   histórico e recibo. Não voltar a escrever legado idade diretamente. Error,
   zero linhas, versão incompatível e alvo estrangeiro/inativo falham antes de
   qualquer “salvei”. Sem mudança exige recibo verificável, sem inventar nova
   atualização. Não confirmar mais do que o resultado prova.
7. **Leitura:** Web e WhatsApp consomem o mesmo projetor de identidade C,
   distinguindo DOB comprovado, idade declarada com data/precisão e legado
   desconhecido. Idade declarada não vira DOB intermediário nem nasce como
   precisão exata no prompt. Se o dado já existe, não perguntar como se ausente.
   Correção/retirada precisa aparecer tanto no próximo pedido ao modelo quanto
   nas entregas derivadas; nenhum reader paralelo novo.

C informou que o formato virtual em preparação aceita
`{descricaoOriginal,valor?,unidade?:meses|anos,referencia_em}` na mesma metadata;
o contrato de ato WhatsApp/fonte verificada ainda precisa revisão central.
Essa dependência impede implementar pelo atalho de usar “autenticado” sem
comprovação. Não se propõe segunda tabela, API pública, migração retroativa de
autoria, inferência de aniversário ou chamada extra de modelo.

## 5. Provas necessárias depois da liberação

Converter os contraexemplos em regressões positivas preservando este baseline.
Cobrir múltiplos irmãos/nomes repetidos, recusa/não resposta, fonte da Ayla,
erro/zero/CAS, origem da mensagem adulterada, tempo da mensagem versus registro,
nome confirmado versus hipótese, DOB literal versus meses/faixa/idade futura,
correção e retirada. Executar funções reais e próximos contextos Web/WA,
identificando o que chegou ao modelo em vez de inferir uso pela resposta.

Depois da API estável, a alteração do helper investigado depende de liberação;
o orchestrator é do integrador. Regressão ampla e validação humana/operacional
continuam distintas. Não publicar nesta etapa.

## 6. Achado adjacente para triagem, sem correção silenciosa

O bloco de identificação antecede a checagem segurancaAberta e pode encerrar
o turno quando extrai um nome. Um turno misto identificação + relato urgente
merece contraprova do processInbound completo, para não substituir resposta de
segurança por convite genérico. Isso é **risco identificado no código**, não
evento reproduzido/observado em produção neste baseline. Foi comunicado ao
integrador para triagem nas pendências de segurança, sem alterar esse domínio.

## 7. Entrega e passagem

Artefatos novos: scripts `g02-identidade-wa-baseline.config.mts/.test.mts`,
`outputs/ayla-g02-identidade-wa-baseline-20261123/{vitest.json,diagnostico.json,crianca-especifica-antes.ts.txt}`
e este documento. Os resultados registram hashes dos arquivos reais executados.
Nenhuma ficha PEND foi criada/alterada/baixada por esta frente; o integrador
reconcilia G02/PEND-254, PEND-163 e a triagem adjacente pertinente.

| Critério | Estado |
|---|---|
| Confirmado em produção | Nada novo; não acessada |
| Somente diagnóstico local | Quinze casos e leituras reais de contexto em memória; função investigada preservada |
| Pendente | Contrato C de idade/proveniência e ato WA, revisão/liberação da proposta, correções e testes integrados |
| Próxima fase | Revisão da proposta; nenhuma implementação funcional iniciada |
