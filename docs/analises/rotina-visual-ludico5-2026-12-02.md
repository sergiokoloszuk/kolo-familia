# Rotina Visual — direção `ludico5`

**Data:** 02/12/2026  
**Dona da decisão:** Karina  
**Rota canônica:** `https://app.kolofamilia.com.br/ludico/rotinas`  
**Pendência:** PEND-004

## Problema e decisão

A página publicada reutilizava a experiência antiga e não correspondia à
direção visual aprovada. Karina aprovou a tela de referência e autorizou
implementar e colocar em produção antes de avançar para outra atividade do
Lúdico. A fonte comparada foi `ludico5.html`, SHA-256
`EE0338A5FEAC8CEE15832F6FA65A36355F7B08DD64ED1C3275877C709AD658E6`.

## Escopo entregue

- entrada roxa imersiva com “Nova rotina”, progresso e cinco caminhos;
- criação passo a passo com sequência, personagem e tema;
- preservação da colagem de várias linhas, título opcional e modelos;
- uso com trilha visual, passo concluído, “Agora”, “Depois” e recomeço;
- geração assíncrona com estado por cartão, erro parcial e retry;
- checagem do erro devolvido pelo Supabase ao reordenar;
- acesso direto em `/ludico/rotinas` e instrução correspondente em `/ajuda`;
- seleção segura da criança ativa e seletor quando a família tem mais de uma;
- zero alteração de banco, zero mensagem externa e zero dado real de teste.

Ficam fora desta entrega: as demais atividades do Lúdico, a migração 0102 e a
prova conversacional completa da ponte WhatsApp → Lúdico (PEND-218).

## Portões da entrega crítica

| Portão | Evidência / estado |
|---|---|
| Problema e dono | reprovação de 29/11 em PEND-004 + aprovação explícita de Karina |
| Descoberta | rota preserva pedido explícito e acesso pelo Lúdico/Ajuda |
| Conversa mínima e dados | criação exige sequência; criança vem do contexto ativo |
| Jornada e canais | app é o artefato oficial; Ayla pode encaminhar a rota canônica |
| Identidade e alvo | leitura e criação filtradas por família e criança ativa |
| Continuidade | rotinas existentes permanecem guardadas e reabríveis |
| Quando dá errado | estado por cartão, retry parcial e erro de escrita não viram sucesso falso |
| Prova e entrega | 76/76 controles focados, TypeScript, lint e build aprovados na base integrada; QA visual desktop e 390 × 844; produção e teste humano ainda pendentes |

## Prova visual e técnica antes da publicação

- desktop: direção visual equivalente ao protótipo aprovado;
- celular: emulação real 390 × 844, `innerWidth=390` e `scrollWidth=390`;
- testes focados após integrar `origin/main`: 2 arquivos, 76 testes, todos
  aprovados;
- antes da integração, a bateria ampliada relacionada teve 169 aprovações;
- TypeScript, lint direcionado, índice de pendências e build de produção Next
  16.2.5 com webpack passaram na candidata integrada;
- a regressão completa final teve 4.930 aprovações e sete testes ignorados, sem
  falhas; a decisão posterior de ocultar o Plano corrigiu também o oráculo de
  cinco portas registrado na PEND-265;
- nenhum smoke autenticado foi simulado com família real.

## Critério de fechamento

PEND-004 só pode sair de “aguardando validação” quando a candidata final estiver
em produção, o endpoint de health devolver o SHA publicado e Karina concluir no
app, com sua própria família, ao menos: criar, aguardar cartões, abrir “Usar
agora”, concluir/recomeçar e reabrir a rotina. O teste humano é a próxima prova,
não algo presumido pelo build.

## Produção

O health de 02/12/2026 confirmou o SHA `5d2875ba` em `main`, banco saudável e
ambiente production. Em sessão autenticada, `/ludico/rotinas` abriu a entrada
aprovada para a criança ativa, mostrou os cinco caminhos de criação e as
rotinas guardadas. Não foi criada rotina de teste nem alterado dado da família.
Falta a prova humana de Karina descrita acima.

Após a correção apenas textual da ocultação do Plano, o smoke foi repetido no
SHA `2c1e5c70`: health e banco saudáveis, rota da Rotina aberta e menu sem
Plano. A prova funcional da criação continua reservada ao teste humano de
Karina para não criar artefatos na família real durante QA.
