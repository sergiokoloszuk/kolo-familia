# G01/G04 — prontidão local do conhecimento recebido

28/11/2026. Branch de integração: `codex/dashboard-demo-20261201`. HEAD observado: `488d52f5bad3cff6861ce68370f44e6316c2218f`. O checkout contém trabalho em andamento; os hashes dos arquivos examinados estão no manifesto desta pasta. Este relatório não congela nem homologa a candidata integrada.

**Veredito: PASSOU COM RESSALVAS para inventário e conciliação estática; BLOQUEADO para importação/ativação como pacote integrado.** Há conversão local verificável, mas falta concluir a conciliação editorial e técnica. Não foi demonstrada consulta desse pacote por um turno real da Ayla.

## FATO — disponibilidade, transformação e consulta

Raiz do acervo auditado: `C:/Users/karin/.codex/worktrees/ayla-conhecimentos-v01-20261126/Kolo Família/`.

| Material/etapa | Disponibilidade local | Transformação/publicação existente | Caminho de consulta atual | Prova e limite |
|---|---|---|---|---|
| Pacote recebido | `data/import/pacote-ayla-v01/PACOTE-RECEBIDO.json`: 78 unidades, 78 K-IDs únicos | `scripts/bancada/pacote-ayla-v01/curar.mjs` produziu artefatos locais; não foi executado nesta auditoria | O recuperador não lê esse JSON diretamente | JSON extraído do anexo recebido é idêntico ao JSON local; nenhuma ativação comprovada |
| Baseline histórica | `BASELINE-BPS.json`: 372 BPs marcadas `ativo` no arquivo; catálogo com 13 skills | Snapshot histórico, não consulta ao banco atual | Serve como fixture da bancada histórica | Prova conteúdo local daquele snapshot; não confirma runtime, status ou versão em produção |
| 23 enriquecimentos | 23 K-IDs agrupados em **12 BPs existentes** em `CANDIDATA-BPS.json` | Deltas com `status: rascunho`; IDs oficiais presentes no snapshot | Chegariam ao recuperador somente por representação correspondente em `boas_praticas` | Não confundir 23 conhecimentos com 23 linhas de BP |
| Novas propostas | 36 K-IDs agrupados em 18 BPs locais N01–N18 | Também `rascunho`; UUIDs locais preexistentes, sem comprovação de identidade oficial | Mesmo mecanismo de boas práticas, após conciliação e autorização de etapa | N17/N18 bloqueadas integralmente; demais 16 ainda não são aprovadas automaticamente |
| Conhecimento já coberto | 16 K-IDs classificados `ja_coberto` no mapa histórico | Sem patch correspondente obrigatório | Baseline relacionada, conforme mapa | Classificação histórica preservada; não houve nova avaliação de suficiência semântica |
| Retenções | Overlay E3 contém K-SEG-01 a K-SEG-07 e K-EVO-03 misto | `MATRIZ-CONCILIACAO.json/overlay_78` preserva a decisão atual sem reescrever o mapa original | Deve limitar o corpus local de teste antes da recuperação | O ativador histórico não aplica esse overlay: falha reproduzida estaticamente abaixo |
| Proveniência | `PROVENIENCIA-INTERNA.json`: 59 registros correspondentes aos K-IDs com propostas de BP | Sidecar com origem, natureza, aplicabilidade, limites e não aplicação | Não há leitura automática desse sidecar em `recuperarBoasPraticas` | Rastreabilidade local existe; transporte integral até o modelo não está comprovado |
| Comunicação v04 | Pasta `C:/Users/karin/Downloads/pacote-comunicacao-v04/`: material, confronto v02, pacote, rascunho, simulação e manifestos | E3 tem 8 minutas não aplicadas: 4 BPs existentes + N01/N04/N07/N13 | Precisam ser conciliadas com os deltas já existentes por UUID, sem substituir o enriquecimento por uma base anterior | Core aprovado como texto não comprova aplicação ao banco; condução continua rascunho |
| Pós: referências citadas | 8/8 IDs `pos-*` citados pelo pacote existem em `data/bia/corpus-pos-v1.json`, que contém 45 IDs | Existem scripts locais BIA que leem esse corpus | Não foi identificado consumo desse arquivo por `recuperarBoasPraticas` | Existência de um ID no corpus não prova que a Ayla o recebeu nem usou |

O mapa histórico permanece 36 novas / 23 enriquecem / 16 cobertas / 3 não incorporar. A restrição atual é mais ampla: 7 K-SEG e o K-EVO-03 agrupado. Restam **28 patches que passam somente pelo filtro de retenção**, com 54 K-IDs; isso não constitui aprovação editorial das 28 linhas.

## FATO — caminho até o gerador e campos

No checkout auditado, a fonte consultada pelo mecanismo comum é `boas_praticas`, em [recuperar.ts](<C:/Users/karin/.codex/worktrees/dashboard-demo-20261201/Kolo Família/apps/web/src/lib/conhecimento/recuperar.ts:230>). O padrão aceita `ativo`; há chamadores de piloto com autorização explícita para `rascunho`. Não foi ativado piloto ou alterado status nesta missão.

| Canal | Recuperação | Projeção para o contexto |
|---|---|---|
| Web | `apps/web/src/lib/ia/context.ts:335` | `apps/web/src/lib/ia/prompt.ts:469` |
| WhatsApp oficial | `apps/web/src/lib/ayla/experimental.ts:1079` | `apps/web/src/lib/ayla/experimental.ts:1133` |
| WhatsApp Legacy | `apps/web/src/lib/ayla/orchestrator.ts:5334` | `apps/web/src/lib/ayla/orchestrator.ts:5347` |
| Demonstração | `apps/web/src/lib/demo/servico.ts:322` | `apps/web/src/lib/demo/servico.ts:326` |

Esses números identificam o código local inspecionado. Não provam qual versão está publicada nem a distribuição de tráfego entre os canais.

O transformador histórico (`curar.mjs:73–83`) combina conteúdo em `versao_conversa` e `passos_praticos`, atividades em `atividades_praticas`, itens a evitar em `erros_comuns` e condições/contraindicações textuais em `quando_usar`. O bloco comum (`recuperar.ts:359`) projeta esses campos, a crença do adulto e a aplicabilidade etária. Os K-IDs e a proveniência completa ficam no envelope/sidecar local; não existe prova de que esse vínculo interno acompanha os IDs de BP em cada turno.

Regras textuais em `quando_usar` não equivalem a filtros estruturados para todas as condições: parte da pertinência ainda depende da aplicação pelo modelo. Esta auditoria não mede esse comportamento nem altera o laboratório do recuperador.

## FATO — referências e impedimentos objetivos

1. **35 de 39 rótulos editoriais do v04 ainda não têm UUID comprovado no snapshot.** Quatro identidades foram resolvidas por igualdade única. A lista integral está em `IDENTIDADES-V04.json`. Semelhança de título não foi usada para inventar equivalência.
2. **COM19 versus COM30:** o confronto inclui COM19 entre os textos a reescrever, mas a seção de redações prontas não contém sua versão; COM30 tem redação e pertence ao outro grupo. Não trocar um pelo outro. Evidência histórica: `outputs/missao-e0-20261126/e3-conciliacao/E3-CONCILIACAO-EDITORIAL.md:32` e seguintes.
3. **Quatro K-IDs citados no Material A v04 não foram localizados entre os 78 recebidos:** `K-CONV-10`, `K-CONV-11`, `K-EST-26`, `K-EST-28`. Foram encontrados 44 códigos distintos nesse material, 40 presentes no pacote. Isso não demonstra inexistência em outros acervos; falta comprovar suas identidades antes de utilizá-los como vínculo. Igualdade de código também não substitui revisão de significado. Evidência completa: `REFERENCIAS-KIDS-V04.json`.
4. **As 18 novas BPs locais têm peso 100.** O esquema versionado tem `CHECK (peso_relevancia between 0 and 1)` em `supabase/migrations/0001_init.sql:352`. É incompatibilidade estática, sem tentativa de gravação nem leitura do esquema real. Não foi escolhida uma normalização arbitrária; alterar a escala pode mudar o ranking.
5. **Faixas não homologadas:** o transformador atribuiu máximo 12 a novas linhas quando todas as unidades declaravam `crianca`. Essa derivação não comprova respaldo da fonte para uma fronteira numérica. Null não significa aplicabilidade universal. Nenhuma faixa foi corrigida ou aprovada nesta auditoria.
6. **Hash conciliado:** o SHA do inventário histórico corresponde ao anexo bruto recebido, com cabeçalho (`f277f974…609dea`), e não aos bytes de `PACOTE-RECEBIDO.json` (`5ba282bf…86f410`). O JSON extraído é idêntico. Não há evidência de divergência de conteúdo entre esses dois exemplares.
7. **Manifestos v04:** os cinco arquivos presentes referenciados pelos manifestos conferem. O manifesto antigo cita `CONFRONTO_MATERIAL_A_BPS_COMUNICACAO_v01.md`, não localizado nessa pasta; o confronto v02 está presente e seu hash confere no manifesto atualizado. Ausência da v01 não torna ausente a v02.

## FATO — preflight de retenção sem modelo

Script executado nesta pasta: `auditar.cjs`. Ele lê JSONs e analisa a AST do ativador histórico, sem importar/executar `rodar.mjs`, que tem acesso a ambiente e modelo. O arquivo histórico permaneceu intocado.

O ativador em `scripts/bancada/pacote-ayla-v01/rodar.mjs:48–51` sobrepõe **todos os 30 patches** ao snapshot e atribui `status: ativo` no test double. Sua verificação posterior só protege os três K-SEG retidos na decisão antiga. Não consulta o overlay E3 atual.

| Caso fixo | Linhas no test double | Resultado da retenção | Evidência |
|---|---:|---|---|
| Montagem histórica exatamente como o laço identificado por AST | 390 = 372 + 18 novas; 12 existentes substituídas | **FALHOU** | N17 e N18 presentes; carregariam os 5 K-IDs abaixo |
| Mesmos dados/IDs, aplicando o overlay E3 antes da montagem | 388 = 372 + 16 novas; 12 existentes substituídas | **PASSOU** | Zero linhas retidas; 372 IDs-base e 28 patches não retidos preservados |

| Grupo retido | ID local preexistente | Unidades que não podem ser ativadas por esse grupo |
|---|---|---|
| N17 | `c854f961-6189-40e7-8f66-4b9c4b4724fb` | K-EVO-03, K-SEG-04, K-SEG-05 |
| N18 | `45ea012c-4ded-4fb2-80ef-6fffa2cba8ec` | K-SEG-02, K-SEG-03 |

K-SEG-01/06/07 já não geravam patches no mapa histórico. Agora os sete K-SEG e o K-EVO-03 misto são explicitamente conferidos. Os oráculos numéricos são fixos: 78 unidades, 372 linhas-base, 30 patches, 8 K-IDs retidos, 28 patches permitidos pela retenção e 390/388 linhas. Se os fixtures mudarem, o script falha em vez de redefinir esses números.

“Preservados” aqui significa **presentes no conjunto de IDs**, não recuperáveis por um relato. Não foi executado teste de seleção, projeção ou aplicação desse acervo. A comparação não é uma nova aprovação da bancada V03 nem das faixas editoriais.

Última execução: saída zero; dois resultados corresponderam aos oráculos. Duração local de parse/hash/AST registrada em `AUDITORIA.json` (aproximadamente 74 ms nessa execução); 0 consultas ao banco e 0 chamadas ao modelo. Tokens e latência real dos canais não foram medidos.

## INFERÊNCIA — impacto e limite

Reutilizar o harness histórico sem conciliar E3 contaminaria a avaliação com conteúdo retido e poderia produzir conclusões editoriais inválidas. Isso é consequência demonstrável da montagem local; não prova vazamento em produção.

A conversão local é suficiente para evitar recomeçar a extração ou criar outra Biblioteca. Ainda não constitui pacote pronto para importação: há escala inválida, identidades pendentes, faixas não confirmadas e minutas não compostas. O Core v12 do snapshot é histórico; não foi lido Core do banco nesta missão.

## PROPOSTA — menor encaminhamento

1. Preservar os originais e reutilizar `overlay_78` existente como preflight do futuro corpus local, antes de montar o mesmo test double. Não criar outro acervo ou outro recuperador. O harness antigo não foi corrigido nesta auditoria.
2. Conciliar por UUID os 12 enriquecimentos e as minutas disponíveis; preservar conteúdo anterior não conflitante. Resolver os 35 de-paras e os quatro códigos não localizados com a frente editorial, sem gerar novos IDs por aproximação.
3. Definir a escala válida de peso e revisar as faixas derivadas antes da importação; não realizar normalização ou publicação automática.
4. Depois, executar os mesmos casos já fixados pelos caminhos existentes, registrando BP selecionada, campos projetados, K-ID de origem e resposta completa. Provar retenção, pertinência e aplicação; não declarar ganho de voz apenas com o preflight de IDs.

Responsabilidades/dependências: identidade e redação com Curadoria/Karina; composição por UUID e testes integrados com a frente G01/G04/E3; liberação editorial e publicação na etapa autorizada. Nenhuma dependência exige publicar KBC V0.2 para estes controles estáticos.

## Entrega e reversão

Somente arquivos de auditoria foram criados em `outputs/conhecimento-prontidao-20261128/`. Nenhum arquivo funcional, candidato histórico, Core, schema, dado real, flag ou banco foi alterado. Não houve consulta remota, modelo, commit, push ou deploy.

Artefatos: `AUDITORIA.json`, `DESTINOS-78.json`, `CANDIDATAS-30.json`, `IDENTIDADES-V04.json`, `REFERENCIAS-KIDS-V04.json`, `PREFLIGHT-RETIDOS.json`, `MANIFESTO-FONTES.json` e `auditar.cjs`. Contêm metadados e IDs, sem trechos integrais dos livros, dados familiares ou credenciais. Reversão restrita à remoção desta pasta de auditoria pelo integrador, se necessário; não há mudança operacional a reverter.

Nenhum gate encerrado. Nenhum resultado novo confirmado em produção. PEND-100 foi consultada e permanece aberta; nenhuma ficha foi editada pelo subagente, conforme isolamento combinado. O integrador deve associar os achados às pendências existentes sem declarar sua conclusão.
