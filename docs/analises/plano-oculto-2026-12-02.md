# Plano oculto, sem apagar

**Data:** 02/12/2026  
**Decisão:** Karina  
**Pendências:** PEND-217 e PEND-265

## Decisão

O Plano não deve ser exibido às famílias enquanto o produto decide se o
artefato será mantido, redesenhado ou retirado. A ocultação é reversível e não
apaga planos existentes, resultados, código ou testes do motor.

## Superfícies fechadas

- menu principal, Home, atalhos, tour, Ajuda e blocos de Plano na Evolução;
- `/planos`, `/planos/[id]` e `/planos/desenvolvimento`;
- aliases antigos `/estrategias` e `/registrar/diario`.

As URLs diretas redirecionam para `/painel` antes de carregar dados. A decisão
fica na flag única `PLANO_VISIVEL_PARA_FAMILIAS=false`. O motor continua no
repositório e suas provas internas podem abrir a flag explicitamente; isso
preserva a possibilidade de reativação sem deixar a funcionalidade pública.

## Limites

- nenhum registro da tabela `planos` foi alterado ou excluído;
- nenhuma migração foi criada;
- a suspensão do Plano no WhatsApp continua governada pela configuração já
  descrita na PEND-217;
- Assinatura e seus “planos mensal/anual” não são o artefato Plano e continuam
  visíveis normalmente.

## Prova local

- 7 arquivos de teste, 118 testes focados, todos aprovados;
- TypeScript aprovado;
- lint dos arquivos alterados sem débito prévio aprovado;
- o lint amplo ainda encontra três erros preexistentes em efeitos do
  `sidebar.tsx` e `tour-guiado.tsx`; as linhas não foram alteradas por esta
  decisão;
- regressão completa: 292 arquivos aprovados, 4.930 testes aprovados e sete
  ignorados, sem falhas;
- build final Next 16.2.5 com webpack aprovado: compilação, TypeScript e 112
  páginas estáticas;
- prova de produção ainda pendente.

## Smoke intermediário de produção

O SHA `5d2875ba` foi publicado e confirmado pelo health com banco saudável. Em
sessão autenticada, o menu exibiu Home, Perfil, Ayla por tema, Evolução e
Lúdico; `/planos` redirecionou para `/painel`. A mesma inspeção encontrou duas
referências textuais e alguns atalhos antigos para Estratégias, que agora é
alias do Plano fechado. A candidata seguinte remove essas menções e leva os
atalhos válidos para `/ayla-por-tema`. Após a correção, 122/122 controles
focados, TypeScript e lint direcionado passaram. A prova final depende do novo
SHA em produção.

## Prova final de produção

O SHA `2c1e5c70` concluiu o deploy da Vercel com sucesso. O health do domínio
oficial confirmou esse commit em `main`, ambiente production e banco saudável.
No smoke autenticado:

- o menu exibiu Home, Perfil, Ayla por tema, Evolução e Lúdico;
- a Home não exibiu “criar planos” nem “Estratégias”;
- abrir `/planos` redirecionou para `/painel`;
- a Rotina Visual continuou abrindo normalmente.

Nenhum dado de Plano foi apagado ou alterado. A suspensão está publicada; a
decisão de produto da PEND-217 continua aberta.

## Reativação

Antes de mudar a flag para `true`, revisar PEND-217 e decidir documentadamente o
papel do Plano. A reativação precisa devolver em conjunto rotas, navegação,
Home, Ajuda, Evolução e contrato conversacional; religar apenas um link recria
uma jornada quebrada.
