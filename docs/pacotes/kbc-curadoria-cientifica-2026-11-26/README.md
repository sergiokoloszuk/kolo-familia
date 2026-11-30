# Pacote documental KBC para curadoria científica

Versão documental: **2026-11-26.1**  
Contrato de referência: `kolo.knowledge-package@1.0.0`  
Branch auditada: `codex/kbc-f1-acervo`  
SHA auditado: `c2af3d80e3d0a34a4c7f2b1640378abaa4ac7f92`

## Para que serve

Este pacote permite que a frente de curadoria estude fontes e proponha
enriquecimentos sem duplicar conhecimentos, criar IDs incompatíveis ou levar
dados de famílias para a Biblioteca. É documentação de trabalho; **não é um
`PacoteBiblioteca` importável**, não autoriza publicação e não representa o
estado atual de produção.

## Conteúdo

| Documento | Uso |
|---|---|
| [Contrato editorial vigente](CONTRATO-EDITORIAL-VIGENTE.md) | preencher fichas compatíveis com os tipos reais e registrar lacunas sem inventar campos |
| [Inventário e conciliação](INVENTARIO-E-CONCILIACAO.md) | localizar fontes, skills, unidades existentes e a decisão P01–P05 |
| [Recuperação compacta e latência](RECUPERACAO-COMPACTA-E-LATENCIA.md) | distinguir o que vai ao modelo do que permanece administrativo |
| [Validação, responsabilidades e gates](VALIDACAO-RESPONSABILIDADES-E-GATES.md) | preparar revisão, prova com a Ayla e coordenação entre frentes |
| [Manifesto de integridade](MANIFESTO.md) | conferir versão e hashes dos documentos transportados |
| [Parecer mestre](../../analises/KBC-CONCILIACAO-CURADORIA-CIENTIFICA-2026-11-26.md) | decisão técnica, bloqueios e próximos passos |

## Artefatos canônicos referenciados

O pacote não duplica o conteúdo dos artefatos abaixo. A curadoria deve usar a
versão do mesmo commit e registrar qualquer mudança de hash:

- contrato real: `apps/web/src/lib/biblioteca/contratos.ts`;
- testes do contrato: `apps/web/src/lib/biblioteca/contratos.test.ts`;
- quatro unidades incorporadas: `supabase/migrations/0089_pos_neurodesenvolvimento_cirurgica.sql`;
- 45 fichas offline da pós: `data/bia/corpus-pos-v1.json`;
- fontes editoriais da pós:
  `docs/documentos-ayla/material-pos-v1-ORIGINAL.md`,
  `docs/documentos-ayla/material-pos-compendio-v1-ORIGINAL.md` e
  `docs/documentos-ayla/material-pos-neurodesenvolvimento-CANONICO-v1.md`;
- catálogo editorial das skills: `docs/skills/README.md` e os 12 arquivos de
  skill existentes — `meu_bem_estar` é ativa no catálogo, mas não possui ficha
  Markdown própria neste checkout;
- experiências E1–E8:
  `docs/analises/KBC-CONSOLIDACAO-EXPERIENCIAS-AYLA-WEB-2026-11-23.md`;
- integração proposta:
  `docs/analises/KBC-CONTRATO-INTEGRACAO-BIBLIOTECA-AYLA-WEB-2026-11-23.md`;
- inventário e gates:
  `docs/analises/KBC-PLANO-MESTRE-2026-11-23.md`.

## Regras para a curadoria

1. Não tratar título de piloto como unidade aprovada.
2. Informar fonte, versão, páginas PDF e, quando houver, páginas impressas.
3. Parafrasear; não copiar capítulos, tabelas ou exercícios protegidos.
4. Comparar primeiro com unidades existentes pelo mecanismo que muda a
   conduta, não apenas por palavra-chave.
5. Separar princípio transversal, conhecimento recuperável, experiência de
   produto e dado da família.
6. Registrar incerteza, população, limites, contraindicações e divergências.
7. Não transportar automaticamente uma aprovação entre Família, Escola e
   Terapeuta.
8. Nunca inserir nomes, mensagens, Perfil, telefone, e-mail ou histórico de
   famílias na ficha ou no pacote.
9. `aprovado_para_teste` não significa `publicado`; `publicado` não significa
   `validado_no_produto`.
10. Uma unidade nova precisa mudar compreensão, investigação, pergunta,
    perspectiva, estratégia, personalização, acompanhamento ou reconhecimento
    de conquistas. Repetição bibliográfica apenas enriquece proveniência.

## Como devolver uma rodada

Para cada proposta, entregar:

- identificador editorial provisório;
- fonte e revisão identificáveis;
- páginas PDF e impressas;
- resumo parafraseado;
- mecanismo e mudança de conduta;
- quando consultar e quando não aplicar;
- público e aplicabilidade etária;
- skills existentes e produtos candidatos;
- limites profissionais e científicos;
- comparação com IDs existentes;
- classificação: `preservar`, `enriquecer`, `fundir`, `desmembrar`, `criar` ou
  `rejeitar`;
- perguntas e casos de teste, incluindo um caso negativo;
- nome/revisão do responsável editorial, fora do pacote exportável quando
  contiver dado interno de equipe.

## Portabilidade

O contrato suporta alvos `familia`, `escola`, `terapeuta` e plataformas
externas, mas cada `PublicacaoProduto` tem aprovação independente. Exportar uma
unidade não exporta o PDF original, dados de família nem ativa uma skill. A
equivalência em outra plataforma só estará comprovada após exportação,
importação, validação, round-trip e teste semântico no consumidor — capacidades
que ainda não estão implementadas.

