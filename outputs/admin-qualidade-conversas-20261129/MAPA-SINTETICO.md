# Mapa sintético — não são resultados da Ayla

Provas do cálculo: 13/13. Corpus: 9 fixtures, 3 por canal. Nenhum modelo ou banco.

| Caso | Canal | Primeira falha declarada na fixture | Sem rastro | Veredito técnico sintético |
|---|---|---|---|---|
| W01 | Web | Nenhuma comprovada | Nenhuma | NAO_HOMOLOGADO |
| W02 | Web | projecao | Nenhuma | FALHOU |
| W03 | Web | Nenhuma comprovada | identidade, contexto, selecao, projecao, geracao, validacao, entrega, persistencia | BLOQUEADO |
| WA01 | WhatsApp oficial | geracao | Nenhuma | FALHOU |
| WA02 | WhatsApp oficial | Nenhuma comprovada | Nenhuma | NAO_HOMOLOGADO |
| WA03 | WhatsApp oficial | persistencia | Nenhuma | FALHOU |
| D01 | Demo | Nenhuma comprovada | Nenhuma | NAO_HOMOLOGADO |
| D02 | Demo | Nenhuma comprovada | Nenhuma | NAO_HOMOLOGADO |
| D03 | Demo | Nenhuma comprovada | identidade, contexto, selecao, projecao, geracao, validacao, entrega | BLOQUEADO |

Nenhuma comprovada não significa aprovado; sem avaliação real, o resultado continua não homologado.

Denominador conservador: potencialmente aplicáveis = total menos N/A comprovado; SEM_RASTRO continua visível, sem ser convertido em aplicabilidade comprovada. O JSON também separa aplicáveis confirmados e aplicabilidade sem comprovação.

| Canal | Prova | Avaliados / potencialmente aplicáveis / total | Passa | Parcial | Falha | Sem rastro | Não avaliado | N/A |
|---|---|---|---|---|---|---|---|---|
| Web | Compreensão | 2 / 3 / 3 | 1 | 1 | 0 | 1 | 0 | 0 |
| Web | Transformação | 1 / 3 / 3 | 1 | 0 | 0 | 1 | 1 | 0 |
| Web | Comunicação | 1 / 3 / 3 | 1 | 0 | 0 | 1 | 1 | 0 |
| Web | Viabilidade | 1 / 3 / 3 | 1 | 0 | 0 | 1 | 1 | 0 |
| Web | Continuidade | 1 / 3 / 3 | 1 | 0 | 0 | 1 | 1 | 0 |
| WhatsApp oficial | Compreensão | 3 / 3 / 3 | 2 | 1 | 0 | 0 | 0 | 0 |
| WhatsApp oficial | Transformação | 1 / 2 / 3 | 0 | 0 | 1 | 0 | 1 | 1 |
| WhatsApp oficial | Comunicação | 3 / 3 / 3 | 1 | 2 | 0 | 0 | 0 | 0 |
| WhatsApp oficial | Viabilidade | 3 / 3 / 3 | 1 | 1 | 1 | 0 | 0 | 0 |
| WhatsApp oficial | Continuidade | 2 / 2 / 3 | 0 | 1 | 1 | 0 | 0 | 1 |
| Demo | Compreensão | 2 / 3 / 3 | 2 | 0 | 0 | 1 | 0 | 0 |
| Demo | Transformação | 0 / 2 / 3 | 0 | 0 | 0 | 1 | 1 | 1 |
| Demo | Comunicação | 2 / 3 / 3 | 2 | 0 | 0 | 1 | 0 | 0 |
| Demo | Viabilidade | 2 / 3 / 3 | 2 | 0 | 0 | 1 | 0 | 0 |
| Demo | Continuidade | 1 / 2 / 3 | 1 | 0 | 0 | 1 | 0 | 1 |
