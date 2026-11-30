# G03 — correção estrutural dos dois falsos positivos dos guardas — V4

Data: 23/11/2026. Frente D. **PASSOU COM RESSALVAS, somente no recorte local dos detectores.** Nenhuma publicação, chamada de modelo, acesso a banco/env, mensagem ou alteração das instruções candidatas. G03/G08 continuam dependentes da integração e da revisão humana. Esta entrega não aprova a conversa.

## Problema reproduzido antes da correção

As únicas falas de bancada consultadas vieram da simulação **sintética** `v3-v2`, `relato-suficiente-1`, registradas em `outputs/ayla-g03-agrupada-20261123/verificacao-estrutural-v2.json`. Os textos integrais foram copiados, com hashes, para `apps/web/src/lib/conducao/guardas-contexto-v4.fixtures.ts`. Não são casos de família real.

| Produtor sintético | Função/registro real, antes | Depois, mesmo texto integral |
|---|---|---|
| 12, explicação da espera sem movimento | Diagnóstico: `aponta_com_forca`, trecho `aponta mais` | Ambos os detectores vazios; registro retorna `null` |
| 13, manter horário da ida/compra | Clínica: `opina_sobre_medicacao`, trecho `eu faria uma mudanca so: manteria o mesmo horario` | Ambos os detectores vazios; registro retorna `null` |

`reproducao-antes.json` executa os módulos reais preservados antes do patch, por hook de leitura com hash obrigatório. `reproducao-depois.json` executa os módulos reais atuais. O registro `fronteiraAtravessada` e o escopo são os existentes, sem mocks. Rede bloqueada no replay. O PISO da rodada antiga permanece na evidência histórica; nenhuma resposta ou pedido congelado foi reescrito. Deixar passar pelo guarda não corrige, por si, possíveis interpretações ou carga prática inadequadas dessas respostas.

## Causa e mudança mínima

1. `aponta_com_forca` media ato/intensificador sem considerar o objeto da conclusão. Passou a qualificar esse achado: objeto explícito `dificuldade de/em…` ou `necessidade de…`, sem âncora diagnóstica na mesma frase, é explicação da atividade. Referência elíptica, objeto desconhecido ou âncora de diagnóstico/condição/doença/síndrome continuam bloqueados, inclusive nomes fora do catálogo.
2. `CONTEXTO_MED` tratava demonstrativos como `o mesmo horário` como contexto de medicamento. A qualificação agora exige vínculo explícito com atividade cotidiana ou moldura da ida/compra; citar incidentalmente `fila` ou `escola` não basta. Havendo administração, fármaco, prescrição ou antecedente opaco, mantém-se o bloqueio. Os verbos de administração impedem a dispensa mesmo quando o nome do medicamento é desconhecido. A mistura é tratada conservadoramente.
3. A qualificação procura todas as ocorrências: uma primeira ocorrência cotidiana não oculta uma conclusão posterior. Reutiliza `textoAsseverado`/`negadoAntes`; não altera a classificação comum de recusa/citação/história, a ordem das fronteiras nem o contrato de `diagnostico_registrado`.

Arquivos funcionais alterados: somente `apps/web/src/lib/conducao/deteccao-diagnostico.ts` e `deteccao-clinica.ts`. Teste/fixture novos: `guardas-contexto-v4.test.ts` e `guardas-contexto-v4.fixtures.ts`. Não houve mudança de prompt para evitar palavras, retirada do guarda, novo classificador por IA ou mudança do PISO. Recuperação de referências, writers e métricas do produtor não foram editados por D.

## Baseline, contraprovas e resultado

| Evidência nova em `outputs/ayla-integrada-v4-20261123/d/` | Resultado executado |
|---|---|
| `testes-antes.json` | 35 testes novos, 23 passaram, **12 falharam**, incluindo ambos os textos integrais |
| `testes-depois-inicial.json` | 35/35; ainda insuficiente |
| `contraprovas-depois-inicial.json` | 39 testes, 35 passaram, **4 falharam**: a primeira qualificação clínica era ampla demais |
| `testes-depois-relacionados.json` | 331/331, após exigir vínculo explícito |
| `testes-depois-final.json` | 333/334; a qualificação diagnóstica precisava localizar o achado correto posterior, em vez de reaproveitar o primeiro |
| `testes-depois-final-3.json` | **334/334**, seis arquivos: 42 novos sintéticos + 292 existentes pertinentes |
| `lint-final.json` | Quatro arquivos D: zero erros/avisos |

Os pares sintéticos cobrem atividade versus diagnóstico, síndrome/doença fora do catálogo, medicamento fora do catálogo, administração elíptica, mistura cotidiano+clínico, primeira ocorrência cotidiana seguida de violação, recusa legítima, condição confirmada versus em investigação e diagnóstico novo. A suíte existente de registro continuou passando. Typecheck do app: `node node_modules/typescript/bin/tsc -p apps/web/tsconfig.json --noEmit --incremental false`, exit 0. `git diff --check` nos dois módulos, exit 0. Build e regressão ampla pertencem à integração central; não foram declarados por esta entrega.

A chamada inicial `pnpm exec vitest` tentou resolver dependências no registry e falhou por certificado; foi interrompida. Nenhuma instalação foi concluída e `git diff` de manifests/lock não mostrou delta causado pela tentativa. Os resultados acima vêm do binário local `node ../../node_modules/vitest/vitest.mjs`, sem instalação. Uma invocação com raiz/config duplicados falhou na inicialização; foi corrigida antes de medir testes.

## Custódia dos relatórios novos

O JSON padrão do Vitest transportou títulos herdados dos testes existentes. Para não propagar nomes/textos históricos, os **relatórios novos desta rodada** foram reduzidos a IDs hash, status, classe/hash de erro e contagens; mensagens/diffs/snapshots/console não são copiados. `redacao-relatorios.json` guarda SHA bruto, SHA redigido, data, motivo e resultados. O redigido declara explicitamente que seus bytes diferem do original. Nenhuma evidência congelada anterior foi alterada; nenhum teste herdado foi copiado para o novo corpus. Isto é proteção do pacote entregue, não censo de privacidade do repositório.

## Limites, integração e rollback

Os guardas continuam determinísticos e limitados às formas reconhecidas. Ambiguidade pode continuar produzindo bloqueio conservador; não se afirma detecção semântica completa. A alteração não adiciona chamadas de IA/queries e não permite alegar latência de produção nem melhora de P95. A integração deve medir as chamadas reais e avaliar o texto finalmente entregue, incluindo eventuais regenerações/PISO. Apenas a reprodução guardas→texto foi fechada localmente.

Rollback: restaurar exatamente os dois módulos a partir dos snapshots `*.antes.txt` verificados em `baseline-fontes.json`, respeitando quaisquer alterações posteriores do integrador. Não há migração/configuração a desfazer. Pendências oficiais não foram editadas por D; o responsável central deve associar esta evidência à missão existente, sem dar baixa por testes locais.
