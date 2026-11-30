# Fábrica Inteligente de Atividades — Gate 0

**Data:** 21/10/2026  
**Pendência:** PEND-243  
**Modo:** investigação somente leitura  
**Veredito:** **PASSOU COM RESSALVAS** para a descoberta; implementação ainda bloqueada.

## Resumo simples

A Kolo já tem várias peças úteis: área administrativa, rotinas e histórias em
etapas, geração de imagens, links controlados e a Ayla. O que ainda não existe é
o catálogo central que organiza uma atividade desde a importação até a
publicação, com revisão, versões, controle de custo e fila confiável.

O caminho seguro é reaproveitar essas peças sem transformar os espaços privados
das famílias em biblioteca pública e sem criar uma segunda IA.

## O que pode ser reaproveitado

- **Admin e revisão humana:** `requireAdmin` protege as rotas administrativas;
  Boas Práticas já usa formulário, validação, sugestão por IA e mudança de
  rascunho para conteúdo ativo sem publicação autônoma da IA.
  Evidências: `apps/web/src/lib/auth/require-admin.ts:9`,
  `apps/web/src/lib/ia/extract-boas-praticas.ts:53` e
  `apps/web/src/app/admin/boas-praticas/actions.ts:22`.
- **Conteúdo em etapas:** rotinas guardam atividades ordenadas, cenas, imagens e
  estados; histórias guardam páginas, leitura passo a passo e regeneração
  individual. São modelos de interface e processo, não o catálogo global.
  Evidências: `supabase/migrations/0039_rotinas.sql:8`,
  `supabase/migrations/0028_historias_paginas.sql:9` e
  `apps/web/src/app/(app)/historias/[id]/leitor.tsx:82`.
- **Taxonomia:** skills, tags, faixas etárias e habilidades da BIA já existem,
  mas parte do cadastro ainda é texto livre. Falta uma taxonomia única para
  atividade, idade, habilidades, materiais e acessibilidade.
  Evidências: `apps/web/src/lib/bia/tipos.ts:136` e
  `apps/web/src/app/admin/skills/skill-form.tsx:176`.
- **Ayla:** já há recuperação de conhecimento, catálogo de skills, resolução da
  criança certa e links para recursos. A recomendação de atividades publicadas
  deve entrar nesse fluxo, sem novo agente ou nova memória.
  Evidências: `apps/web/src/lib/conhecimento/recuperar.ts:24`,
  `apps/web/src/lib/ayla/experimental.ts:818` e
  `apps/web/src/lib/ayla/membro-alvo.ts:101`.
- **Imagens:** a base atual gera imagem, aceita referência, tenta novamente e
  registra custo. A tabela interna estima US$ 0,04 por imagem média: cinco cenas
  seriam aproximadamente US$ 0,20 por atividade; um piloto de três atividades,
  aproximadamente US$ 0,60. É só estimativa, não autorização de gasto.
  Evidências: `apps/web/src/lib/imagem/generate.ts:20`,
  `apps/web/src/lib/billing/prices.ts:46` e
  `apps/web/src/lib/historias/gerar.ts:150`.
- **Links:** relatórios já têm token, validade, revogação e auditoria. O contrato
  ajuda no desenho, mas não pode ser copiado diretamente para catálogo público,
  pois hoje protege relatórios privados de crianças.
  Evidências: `apps/web/src/app/r/[token]/page.tsx:14` e
  `apps/web/src/lib/auth/destino-link.ts:15`.

## Lacunas e riscos

- Não há tabela própria de catálogo, importação em lote, deduplicação ou
  versionamento editorial completo.
- Os papéis administrativos atuais não separam claramente quem edita de quem
  aprova e publica (`supabase/migrations/0001_init.sql:68` e `:85`).
- O bucket atual de imagens é privado e separado por família. A biblioteca
  neutra precisa de armazenamento público próprio e só para versões aprovadas
  (`supabase/migrations/0043_imagens_bucket_privado.sql:18` e
  `apps/web/src/lib/storage/imagens.ts:3`).
- A geração em segundo plano não é uma fila durável; falha ou concorrência pode
  deixar trabalho incompleto ou repetir custo. Há escritas que não conferem o
  erro devolvido pelo banco (`apps/web/src/app/(app)/historias/actions.ts:195` e
  `apps/web/src/app/api/ludico/gerar-rotina/route.ts:74`).
- O painel mede custo, mas ainda não impõe um teto técnico.
- O gerador atual trabalha com uma referência por edição; não existe prova de
  consistência conjunta de Laura e Theo.
- A fila de campanhas da PEND-109 não é base pronta para esta fábrica.
- A PEND-092 continua sendo portão antes de qualquer migração estrutural.

## MVP recomendado

1. **Editorial sem imagens pagas:** texto/CSV, preservação do original,
   duplicidade por hash, estruturação assistida, revisão humana, estados e
   versões.
2. **Piloto visual pequeno:** depois de autorização explícita, três atividades
   com cinco cenas, teto de gasto visível, referências oficiais e regeneração
   de uma cena por vez.
3. **Biblioteca para famílias:** leitor móvel, link neutro e permanente,
   compartilhamento e feedback; somente versões publicadas.
4. **Ayla:** busca de atividades publicadas dentro do fluxo atual, considerando
   idade, habilidades, materiais e acessibilidade.
5. **Kolo Escola:** apenas depois da prova da experiência na Kolo Família.

## Portões antes de implementar

- backup restaurável da PEND-092;
- taxonomia e papéis de aprovação aprovados;
- imagens oficiais de Laura e Theo entregues e versionadas;
- fila durável e limite técnico de gasto desenhados;
- autorização explícita antes de qualquer geração paga.

Nenhum arquivo funcional, banco, produção, WhatsApp ou serviço pago foi
alterado nesta investigação.
