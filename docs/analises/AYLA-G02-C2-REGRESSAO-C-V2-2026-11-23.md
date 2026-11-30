# C2 V2 — classificação de seis falhas e identidade compacta

23/11/2026, frente C. Escopo autorizado: três arquivos de testes da ampla
V1 e opção `compacto` do formatador de identidade com seus testes. Nenhum
outro código funcional foi alterado. Sem rede, produção, novo writer ou
mudança de banco/configuração. **PASSOU COM RESSALVAS para os específicos**;
isso não converte a ampla V1 reprovada em ampla aprovada.

## Antes preservado

`outputs/ayla-g07-c2-20261123/regressao.json` permanece como evidência da
ampla V1: 4.648 testes, 11 falhas, sete pendentes. O root conserva também
sua fonte V1 congelada. Os seis casos sob C foram reproduzidos isoladamente:
`c-fixtures-antes.json`: 22 testes, 16 passaram e **seis falharam**, saída 1.
`c-fixtures-baseline.json` conserva os três testes completos e seus hashes
antes de qualquer edição. Nenhum artefato anterior foi sobrescrito.

## Causa, produtor versus fixture e correção

| Falha V1 sob C | Diagnóstico demonstrado | Alteração autorizada |
|---|---|---|
| Memória: novidade não aprendida | O duplo de `extrairAtualizacoes` retornava apenas campos legados, sem `.fato` nem fonte. `extrairDoTurno` real rejeitava o retorno antes da escrita. A linha de Perfil da fixture também não possuía `updated_at` para CAS. | Duplo controla candidatos, mas passa pela validação real `avaliarFatos` contra fontes dos inbounds persistidos consultadas pelo produtor real; Perfil sintético recebe a versão que o banco real fornece. |
| Memória: erro de leitura não produzia log esperado | A fixture inválida era barrada antes de chegar à leitura cujo erro o teste pretendia injetar. | Contrato rico/fonte real permite chegar à porta correta; negativo continua exigindo Perfil integralmente preservado e erro de escrita. |
| Memória: “segunda leitura/upsert” não ocorria | C2 consolidou em uma leitura/snapshot/CAS. Esperar duas leituras cobrava a implementação antiga, não a propriedade de proteção. | Falha é injetada na única leitura do aplicador; exige exatamente uma leitura, nenhuma escrita posterior no Perfil, nenhuma aprovação e log de falha. |
| Limite clássico: índice `-1` | A checagem textual buscava `.from(...).insert` literal, agora delegado ao helper canônico; também comparava o primeiro import em vez da função. | AST dentro de `saveTela2`: checagem e throw precedem `criarIdentidadesMembros` no mesmo bloco. Teste da action real prova duas novas bloqueadas antes de chamar o helper; primeira criança legítima continua criada. |
| Samara: idade adulta e faixas infantis | Positivos esperavam idade exata a partir de DOB legado sem origem/precisão, contrariando o contrato novo. | Positivos criam nascimento explicitamente confirmado pelo helper de identidade real. Acrescentado negativo: DOB legado continua útil, mas sujeito neutro e sem idade exata/infantil inventada. |

Houve ainda um ajuste necessário da fixture positiva de continuidade: o
gosto anterior “trens” estava só em texto legado, com carimbo de edição. Isso
não prova preferência atual confirmada. O teste agora estabelece o relato
anterior em inbound sintético persistido e o registra pelo escritor C2 real,
preservando origem/data e confirmação por item. Não se promoveu legado por
data geral. A novidade usa o inbound atual real; o teste confere o ID/data
da fonte correspondente à citação, não assume a primeira posição de um lote.

Os negativos fortes continuam: irmã não recebe o fato; falha de leitura não
sobrescreve nada; retorno do extrator sem fato/fonte canônicos não é aprendido;
recusa do limite acontece antes do writer; DOB legado não inventa idade.
Não se afrouxaram guardas de código para acomodar duplos antigos.

## Único hunk funcional C nesta V2

O root diagnosticou regressão real de orçamento de contexto: a identidade
mais longa expulsava um dos doze domínios, apesar de seus conteúdos curtos.
Com autorização separada, `formatarIdentidadeParaContexto` recebeu somente
`op.compacto?: boolean`. O default completo continua intacto para Web e
demais chamadores. O root é dono de ligar `compacto:true` em seu reader.

Modo compacto não repete o nome já presente no cabeçalho, mas conserva sua
qualificação. Quando nome e nascimento são legados, usa uma só linha:
`Nome/nascimento: origem/precisão desconhecidas (2019-01-01).` Data não vira
idade exata. Idade exata só com fonte/precisão confirmadas recebe a linha
curta `Idade com precisão exata: 4.` Idade declarada mantém sua descrição
original abreviada e coloca precisão, natureza e referência **fora** do corte;
o texto abreviado é identificado. Nenhuma query, modelo, store ou aumento
de teto foi introduzido. Nenhuma informação do domínio foi cortada aqui.

V1 do helper está preservada em `c-compacto-identidade-v1.ts`, SHA256
`271221438d59d04b8e412139d5726d8ab436d97f279bd8996a9e8091497326f1`.
O manifesto contém diff exato desse antes contra o helper atual, além dos
diffs dos três testes contra seus próprios snapshots anteriores.

## Verificação final executada

Em `apps/web`:

```text
node ../../node_modules/vitest/vitest.mjs run src/lib/ayla/memoria-continuidade-caminho-real.test.ts src/lib/familia/limite-criancas.test.ts src/lib/ayla/sujeito-samara.test.ts src/lib/identidade/proveniencia.test.ts --reporter=json --outputFile=../../outputs/ayla-g07-c2-20261123/c-fixtures-compacto-final-v2.json
```

Resultado: **45/45**, saída 0 — memória 4, limite 15, Samara 7, identidade
19 (três novos de compacto). Não somar às rodadas intermediárias. São 26
testes nos três arquivos da triagem, mais 19 do helper.

Rodadas intermediárias estão preservadas: depois inicial 10/11, isolado do
limite 15/15, primeira combinação 44/45. O restante exigia distinguir gosto
anterior confirmado de legado e escolher a fonte por ID/citação, descritos
acima. TypeScript inicial acusou dois tipos `unknown`/entrada opcional na
fixture; corrigidos com tipos explícitos e entrada vazia fail-closed.

TypeScript completo final: saída 0, `c-typecheck-final-v2.txt`.
ESLint dos cinco arquivos finais: saída 0, `c-lint-final-v2.txt`.
`git diff --check`: saída 0. Não foi executada ampla própria concorrente;
o integrador deve congelar a fonte V2 e repetir a regressão completa.

## Arquivos, limites e veredito

Modificados por C nesta etapa: `identidade/proveniencia.ts`, seu teste,
`ayla/memoria-continuidade-caminho-real.test.ts`, `ayla/sujeito-samara.test.ts`
e `familia/limite-criancas.test.ts` (relativos a `apps/web/src/lib`).
Relatório/script/outputs próprios são identificados no manifesto.
Nenhum app/action, orquestrador, reader, Core ou teste de outra frente foi
editado por C nesta etapa.

Mocks não provam RLS, PostgREST, concorrência de banco, qualidade do modelo
ou produção. As seis falhas sob C eram de fixture/asserção incompatível com
o contrato demonstrado. A regressão de orçamento do cabeçalho era real e
motivou o único hunk funcional autorizado; sua integração ao reader e a
prova dos doze domínios pertencem ao root. Outras falhas da ampla continuam
com seus responsáveis; não foram apagadas ou reclassificadas por esta frente.

**Veredito: PASSOU COM RESSALVAS nos específicos, pronto para regressão
central V2.** A/B, G02/G07/G08 e produção não são liberados por este relatório
isolado. Nenhuma ficha PEND foi editada/criada/concluída por C.
