# KBC — Conciliação da curadoria científica com a Biblioteca existente

Data: **26/11/2026 (BRT)**  
Natureza: **auditoria, conciliação e documentação**  
Baseline desta frente: `codex/kbc-f1-acervo` em
`c2af3d80e3d0a34a4c7f2b1640378abaa4ac7f92`  
Referência remota observada: `origin/main` em
`8a18707de242ca877842bf102b7dba08e47d1eaa`

## Parecer executivo

**PASSOU COM RESSALVAS.** A arquitetura local da KBC é adequada para orientar a
curadoria sem criar outro Core, recuperador ou sistema de memória. Entretanto,
ela ainda é uma proposta isolada nesta branch: os contratos portáteis não são
consumidos pelo Admin, pela Ayla ou pela Web; o acervo completo não está
exportado no repositório; e a prova de aplicação correta pela Ayla continua
bloqueada.

A conciliação dos cinco pilotos produz três decisões seguras e duas decisões
provisórias:

- **P01, P03 e P05:** não criar. Há unidades equivalentes reais na migração
  `0089`; a curadoria deve propor enriquecimento com proveniência, depois de
  receber o conteúdo completo e as páginas de cada fonte.
- **P02:** comparar primeiro com as unidades operacionais e com o princípio de
  baixa demanda verbal durante desregulação. O repositório não contém índice
  completo das 383 boas práticas nem conteúdo suficiente do piloto para decidir
  entre enriquecimento e nova unidade.
- **P04:** desmembrar editorialmente o princípio transversal “considerar a
  capacidade disponível do adulto” do conhecimento recuperável sobre
  autocrítica. Não criar até comprovar mecanismo, fonte, limites e mudança de
  conduta.

Os cinco identificadores `P01`–`P05` são provisórios e não devem atravessar uma
integração como IDs canônicos.

## Estados que não podem ser confundidos

| Camada | Estado verificado | O que isso prova |
|---|---|---|
| Documentos KBC nesta branch | documentados e versionados localmente | proposta disponível para revisão |
| `apps/web/src/lib/biblioteca/contratos.ts` | módulo puro e testado em entrega anterior | schema/validação existem; não prova integração |
| `ExperienceCandidate`, `ExperienceRun`, `ExperiencePresentation` | propostas documentais | sem tipo, tabela, API ou consumidor ativo |
| 383 boas práticas / 372 ativas | fotografia operacional de 23/11 registrada no Plano Mestre | quantidade histórica; não é revalidação atual |
| Quatro unidades da migração `0089` | código de migração e auditorias históricas | identidade/conteúdo versionado; não é prova atual de produção |
| 45 fichas da pós | arquivo offline `data/bia/corpus-pos-v1.json` | lidas/estruturadas; não publicadas nem recuperáveis |
| Dois livros “O Cérebro da Criança” | curadoria parcial e lacunas registradas | recebidos/lidos parcialmente; não publicados |
| Manual de Neurodivergência e Caderno de Pistas | leitura editorial registrada em RFC anterior | referência estudada; não unidade publicada |
| Uso correto pela Ayla | não comprovado nesta missão | exige pipeline real isolado e avaliação de afirmações |

Há ainda uma divergência de linha do tempo: `origin/main` mantém a PEND-100 como
`A INVESTIGAR` e a PEND-095 como `PRONTA PARA IMPLEMENTAR`, enquanto esta branch
contém uma reconciliação KBC posterior ainda não integrada. Para coordenação e
baixa de pendências, prevalece o estado da ficha em `origin/main`; a proposta
local não o substitui.

## Entregáveis

O pacote portátil está em
[`docs/pacotes/kbc-curadoria-cientifica-2026-11-26/`](../pacotes/kbc-curadoria-cientifica-2026-11-26/README.md):

1. `README.md` — escopo, baseline, mapa de artefatos e regras de uso;
2. `CONTRATO-EDITORIAL-VIGENTE.md` — tradução editorial exata do schema 1.0;
3. `INVENTARIO-E-CONCILIACAO.md` — acervo, 13 skills, unidades e P01–P05;
4. `RECUPERACAO-COMPACTA-E-LATENCIA.md` — fluxo atual e plano de medição;
5. `VALIDACAO-RESPONSABILIDADES-E-GATES.md` — devolutiva UAU, ownership,
   gates e próximos passos.

O pacote referencia os arquivos canônicos existentes em vez de copiá-los e
criar versões divergentes. Ele não contém PDF, conversa, Perfil ou qualquer
dado pessoal.

## Bloqueios materiais

1. Os cinco pilotos não vieram com conteúdo, fonte, revisão, páginas, limites e
   classificação de evidência; títulos não bastam para decisão editorial.
2. O índice/conteúdo integral das 383 boas práticas não está versionado neste
   checkout; portanto, P02 e P04 não podem receber parecer definitivo de
   duplicidade.
3. A devolutiva UAU da Manu foi mencionada, mas o exemplo canônico não foi
   fornecido. A análise usa apenas requisitos e evidências adjacentes, sem
   declarar fidelidade ao exemplo ausente.
4. `UnidadePortatil` ainda não possui revisão/hash imutável próprios nem uma
   classificação de evidência por afirmação. A lacuna está documentada; o
   contrato compartilhado não foi alterado.
5. O rastro existente separa consultado, recuperado e enviado, mas não observa
   aplicação correta por afirmação. Código de rastro aparece nos dois canais
   no checkout, enquanto a PEND-106 ainda não tem prova operacional de volume
   e qualidade no mesmo período.

## Recomendação objetiva

1. Devolver este pacote à curadoria e exigir uma ficha completa por piloto.
2. Fazer reconciliação por mecanismo, começando por P01/P03/P05 contra os três
   IDs reais, sem criar novos IDs.
3. Obter snapshot autorizado e sem dados familiares do catálogo completo de
   boas práticas para fechar P02/P04.
4. Resolver licença, edição e páginas das fontes antes de promover qualquer
   ficha a `aprovado_para_teste`.
5. Abrir uma RFC coordenada — separada desta missão — para revisão/hash de
   unidade e proveniência científica por afirmação.
6. Só depois executar laboratório com a Ayla real, comparação A/B, ablação de
   fonte e avaliação humana de fidelidade, idade e segurança.

## Fechamento

- Código funcional, Core, prompts, recuperador, skills, migrações e deploy:
  **não alterados**.
- Conhecimentos publicados ou importados: **nenhum**.
- Dados pessoais acessados ou incluídos: **nenhum**.
- `PEND-XXX` criadas, atualizadas ou concluídas: **nenhuma**.
- Gates encerrados: **nenhum**.

