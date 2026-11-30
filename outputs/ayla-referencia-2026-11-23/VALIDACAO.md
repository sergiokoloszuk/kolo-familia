# Validação da referência da Ayla

Data: 23/11/2026. Escopo: documento de referência, SPEC de desenho e skill de curadoria. Nenhuma alteração funcional ou ativação em produção.

- Referência: 22 requisitos e missões M00–M10, cada uma com entrega, gate e dependência. Inclui revisão de Karina na simulação antes da ativação.
- PDF gerado a partir de `docs/AYLA-REFERENCIA-E-MISSOES-2026-11-23.md`: 13 páginas. Todas as páginas finais foram renderizadas com Poppler e inspecionadas visualmente; sem corte, sobreposição ou página final órfã. Tabelas têm cabeçalho repetido nas continuações.
- Skill `ayla-curar-referencias`: `quick_validate.py` executado com resultado `Skill is valid!`. Cópia pessoal instalada e hash conferido contra a cópia do repositório.
- Pendências: índice regenerado e conferido com `pendencias-index.mjs --write` e `--check`. Testes do índice: 5 passaram, zero falhas. `git diff --check` sem erros.
- Curadoria dos livros: aplicação parcial, com páginas examinadas e limitações registradas; não é homologação integral ou publicação do material.
- Baseline de produção: health público `main`, SHA `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`, carimbo 2026-11-23T07:35:18.81Z. Consulta somente leitura; não prova implantação desta frente.
- Não foram executados testes funcionais, build ou benchmark da nova Ayla nesta entrega documental. Esses trabalhos permanecem nos gates. O ambiente teve dependências instaladas; alertas do instalador foram registrados separadamente na PEND-255, sem alteração do lockfile.

Pendências criadas: PEND-254 e PEND-255. Atualizadas: PEND-023, PEND-100 e PEND-104. Nenhuma concluída.

Veredito: PASSOU COM RESSALVAS para a entrega documental e a skill. Implementação e validação da nova conversa permanecem sem prova e não recebem veredito de aprovação por este relatório.
