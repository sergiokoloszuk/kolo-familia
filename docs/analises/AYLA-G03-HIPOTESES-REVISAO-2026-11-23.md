# G03 — nova revisão de hipóteses e carga, ainda sem modelo

23/11/2026. Frente D. Preparação somente local após o A/B histórico. Nenhuma
alteração de app, arquivo anterior de Core, env, produção ou envio. A próxima
rodada aguarda integração e testes C2/G04 e liberação do coordenador.

**Preparação: PASSOU COM RESSALVAS. G03 continua sem aceite; G08 BLOQUEADO.**
Existe texto candidato novo e verificável, não uma demonstração de melhora.
O A/B anterior permanece preservado, inclusive os casos que falharam.

## 1. Por que outra revisão é necessária

No A/B anterior a v2 melhorou a rotulagem da carga em uma retomada, mas falhou
nos casos decisivos de preparação da compra e fila. “Parece faltar apoio para
permanecer” foi escolhida como leitura principal sem diferenciar outras
condições da fila. Em comunicação, afastamento foi explicado como preferência
por outro jeito/pausa com certeza excessiva. Também é necessário conservar a
diferença entre quarenta minutos de compra e tempo de fila não informado.

O diagnóstico de referências continua separado: BPs fora de contexto chegaram
ao pedido. Uma frase nova no Core não corrige seleção, qualidade editorial ou
procedência. O adendo de proveniência do A/B também permanece obrigatório:
etiqueta por lista de IDs não comprova leitura dos originais da pós.

## 2. Novo arquivo, sem renomear o Core antigo

`docs/documentos-ayla/core-conversa-referencias-CANDIDATO-v2-r2-2026-11-23.md`
parte da v2 e **substitui** passagens das §§4/8, em vez de apenas acumular
avisos. V1 e v2 anteriores ficaram intactos. Protegidas 7/13–18 e as demais
seções não alteradas foram comparadas por conteúdo/hash.

| Item | Evidência |
|---|---|
| V1 preservada | `25d61804f93c6a812eb9f7107fd09b6def03d8a86f4c898a92e0eb487acc6fea` |
| V2 preservada | `06efcd43068195bf64fd815dd613915888b1de9fa12c009cdc915acde4190431` |
| Nova v2-r2 | `e691c3e33ed149e5412e65d1c4a14a059a45dbceb517cd2e084bcbc99029c228` |
| Seções alteradas em relação à v2 | 4 e 8 |
| Tamanho | 25.073 → 25.748 caracteres; +675 (+2,69%) |

O limite editorial desta preparação era +900 caracteres sobre v2. A revisão
ficou dentro dele; isso não comprova equivalência de tokens ou latência.
Performance precisa de execução integrada, sem inferir P95 a partir de oito
turnos por braço.

## 3. O que a revisão pede ao modelo

- Partir do observável e separar interpretação. Choro quando a fila para ou
  afastamento durante uma brincadeira não revelam causa/intenções por si só.
- Cruzar idade, comunicação, ambiente, tentativas e apoios reais. Apresentar
  leituras pertinentes que mudem a ajuda, com o que as sustenta e o que falta
  diferenciar, sem fixar quantidade de hipóteses ou perguntas.
- Manter uma impressão da família como impressão; não promovê-la a certeza
  de medo, desejo, oposição ou desinteresse.
- Perguntar somente quando a resposta mudar a conduta. Oferecer ajuda prática
  provisória, com incerteza e sinal a observar, sem esperar uma investigação
  completa nem reduzir a ajuda a um formulário.
- Preservar profundidade da compreensão sem transformar todas as possibilidades
  em obrigações. A seção de carga viável da v2 foi mantida.
- Respeitar o sentido do resultado: aviso que não ajudou não volta sozinho
  como solução; duração da compra não vira duração da fila; proposta, tentativa
  e resultado não se confundem.

Isso não exige narrar todo o raciocínio ou listar causas em cada resposta.
Crise continua pedindo apoio imediato e segurança; a revisão preservou essa
seção. Nem toda resposta precisa terminar com pergunta ou pesquisa.

## 4. Mesmos oito casos; próxima rodada ainda bloqueada

`outputs/ayla-g03-hipoteses-20261123/corpus-congelado.json` é cópia exata dos
dois cenários e oito turnos anteriores. Não foram alterados relatos, Perfis ou
restrições para facilitar a nova resposta. Critérios adicionais de observação/
interpretação estão separados no manifesto e não mudam as falas da mãe.

Braços planejados: v1 anterior como controle editorial e nova v2-r2 como
candidata, ambos sob **a mesma** integração C2/G04, DNA, memória, recuperador,
snapshot, pacote e condições de execução. Teto futuro: 16 chamadas por braço,
32 no total. A execução só será preparada/liberada após os testes integrados;
não reutilizar os resultados históricos como se validassem C2 ou esta revisão.

O próximo rastro deve preservar pedido, respostas com seus estágios e hashes,
revisão efetivamente retornada e procedência sem a inferência por `posIds`.
Recuperar conteúdo e associar revisão/hash não comprova origem da pós ou uso
correto. As respostas completas e motivos do A/B anterior continuam em
`outputs/ayla-g03-carga-20261123/SIMULACOES.md` e `COMPARATIVO.md`, com adendo.

## 5. Verificações executadas e passagem de fase

Sem rede:

```powershell
node --check scripts/bancada/ayla-referencias/g03-hipoteses-preparar.mjs
node scripts/bancada/ayla-referencias/g03-hipoteses-preparar.mjs
node scripts/bancada/ayla-referencias/g03-hipoteses-verificar.mjs
```

As verificações conferem diferenças de seções, hashes, preservação e corpus;
não comprovam comportamento melhor. `preparacao.json` e
`verificacao-preparacao.json` ficam em `outputs/ayla-g03-hipoteses-20261123/`.

**Confirmado em produção:** nada novo. **Somente preparação:** Core v2-r2,
corpus e rubrica. **Pendente:** integração C2/G04 e testes, novo freeze e A/B,
revisão independente e Karina. **Próxima fase liberada:** conferir essa
preparação; modelo e publicação ainda não liberados. Nenhum arquivo central
ou funcional foi modificado por esta revisão.
