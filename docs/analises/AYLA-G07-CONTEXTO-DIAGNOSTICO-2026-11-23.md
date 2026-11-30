# G07 — revisão independente dos dois bloqueios de contexto

23/11/2026. Frente B, somente leitura. **O baseline V1 falhou; esta revisão não altera app nem aprova V2.** O integrador é dono da correção do montador/projetor; C prepara opção compacta da identidade. Não foram executados novos testes amplos, chamadas LLM ou acessos à produção por esta revisão.

## Fotografia e baseline

A ampla congelada V1 contém 4.648 testes, 11 falhas. Duas são as aqui examinadas, conforme `outputs/ayla-g07-c2-20261123/regressao.json`. Fontes e conteúdos originais permanecem em `fontes-congeladas.json` / `fontes-conteudo.json` do mesmo diretório. Extração restrita e hashes: [g07-contexto-diagnostico.json](../../outputs/ayla-g07-c2-20261123/g07-contexto-diagnostico.json), gerada por `scripts/bancada/ayla-referencias/g07-contexto-diagnostico-20261123.mjs`. Esta extração lê o resultado existente; não é repetição independente da suíte.

| Caso V1 | Prova observada | Etapa do erro |
|---|---|---|
| `contexto-sem-corte.test.ts`, “6. MORDE: com 12 domínios curtos, TODOS os 12 chegam” | Assertion `ESCOLA foi descartado mesmo cabendo` falhou. `desafiosAtuais` possui 12 entradas na fixture; o montador perde a mais antiga. | Montagem/poda do contexto, depois da recuperação. Não é perda de salvamento nem erro do modelo. |
| `perfil-familia-caminho-real.test.ts`, “3. placeholder não vira fato da casa” | Pedido capturado ao provider controlado continha `aaaa`, contrariando a assertion. A bancada chama `processInbound`; não é apenas teste de palavra no helper isolado. | Projeção do texto legado e ordem de filtragem antes da montagem familiar. Não é relato factual novo. |

## Causa 1: orçamento consumido pela identidade qualificada

Na V1, `montarContextoBase` adiciona o nome/descrição do sujeito, depois `formatarIdentidadeParaContexto(membro)` completo e um aviso geral de origem desconhecida. O DOB legado não recebe precisão exata: `lerIdadeIdentidade().anosExatos` fica nulo, preservando a guarda correta. Nome e nascimento continuam qualificados, mas passam a consumir parte adicional do mesmo teto de **1.200 caracteres** que protege o retrato.

O laço existente corta os últimos desafios item por item quando ultrapassa o teto; identidade vem antes da seção de desafios e não é a primeira a ser sacrificada. Na fixture de 12 domínios curtos, `ESCOLA` está no fim, com a data mais antiga. Por isso ele sai apesar de os textos por domínio continuarem curtos e disponíveis. A recuperação continua contendo o domínio; a informação morre na montagem, antes do modelo.

A proteção antiga garante teto e ao menos um desafio, não garante preservar todos os domínios curtos após ampliar linhas fixas. Os literais de identidade legada da fixture estão contabilizados no JSON; não são medição do bloco inteiro nem de latência. As datas de agosto também podem ativar avisos de antiguidade ao rodar em novembro; não remover as datas nem convertê-las em atuais para fazer o teste passar.

**Proposta mínima ao dono:** opção compacta no qualificador único de identidade, chamada somente pelo montador de retrato com teto. Reutilizar as mesmas funções de proveniência/precisão; não voltar ao cálculo de idade exata sobre DOB legado. Evitar repetir o próprio nome já presente na linha do sujeito, mantendo origem/precisão desconhecidas. Conservar informação aproximada/declarada, negativa de converter em DOB, qualificadores e indicação de abreviação fora do texto abreviado. Manter teto 1.200 e poda progressiva existentes. Não aumentar o orçamento global nem cortar arbitrariamente domínio legítimo para acomodar boilerplate.

Contraprovas necessárias: mesmos 12 domínios curtos presentes; perfil longo ainda dentro do teto e poda gradual; DOB legado não ganha idade exata; DOB confirmado continua exato; idade aproximada/intervalo não vira aniversário; fonte histórica/incerta não vira atual; strings longas não removem qualificadores. O modo completo padrão deve manter seus consumidores anteriores. A perda reportada na fixture não prova frequência em famílias reais.

## Causa 2: o qualificador antecede e contorna o filtro do legado

Na V1, `blocoDaFamilia` faz `contextoConhecimento(pf[chave], alvo, chave)?.texto ?? achatar(pf[chave])`. Para objeto legado `{texto:"aaaa"}`, `contextoConhecimento` retorna uma string não nula com prefixo de origem desconhecida. O operador `??` então **não chama** `achatar`, que contém a filtragem original. Não é necessário que o prefixo “engane” uma regex: nesta porta a filtragem é contornada antes disso. Mesmo se aplicada ao texto já qualificado, a regex de caractere repetido não reconheceria o valor original isolado.

A proteção existente (`pareceInformacao` + achatamento recursivo) continua válida no seu escopo original, mas só recebe o fallback. O qualificador deve operar depois de saber que o texto legado é útil. Envelopes canônicos exigem outro tratamento: achatar metadados, fallback textual ou listas originais após falha do decoder pode ressuscitar conteúdo retirado ou fora do alvo.

**Proposta mínima ao dono:** separar presença de envelope de ausência de envelope. Com chave própria `conhecimento`, usar exclusivamente a projeção canônica; erro/malformação recebe mensagem segura de indisponibilidade, nunca achatar o envelope como fallback. Sem envelope, aplicar `achatar` ao valor original primeiro; apenas resultado útil recebe rótulo de origem desconhecida. Não alterar o decoder nem converter ausência de fonte em confirmação. O root informou e a leitura atual confirmou essa ordem no corpo de `blocoDaFamilia`; isso não é a revalidação ampla V2.

Contraprovas: `aaaa`, ruído alternado, vazios e placeholders anteriormente cobertos não chegam ao pedido; texto familiar legítimo/TEA de três letras continua elegível; nulo e ausência de row não produzem rótulo; isolamento entre famílias permanece; envelope válido só projeta contribuições permitidas; envelope inválido nunca reaparece via `.texto`/flatten; retiradas parciais/totais e `reescrita_aplicada=false` conservam semântica. Não ampliar a blacklist de placeholders sem baseline específico: esta causa é ordem de execução.

## Impacto, estado e limites

Ambas falhas são do pacote local V1, não evidência de incidente em produção. A primeira pode fazer Ayla perguntar novamente algo disponível; a segunda pode tratar ruído de cadastro como informação familiar. Nenhuma exige novo store, consulta, LLM ou prompt. Alterações do dono precisam de novo freeze, provas específicas e ampla/build/TSC/lint integrais no pacote estável antes de A/B.

O integrador informou ainda um bloqueio de build por `node:crypto` no grafo Browser de `passosDoTexto → ludico/interesses → leitor canônico`; mover os helpers puramente textuais para módulo sem dependências servidor é correção separada do dono. A leitura dos dois casos de contexto não comprova esse build corrigido.

Nenhum fonte funcional foi editado por B nesta entrega. Nenhum PEND foi criado/atualizado/concluído por B. Nenhuma publicação, migration ou configuração de produção. Rollback/integração pertencem ao pacote central; não substituir artefatos congelados V1 por resultados posteriores.

**Veredito do baseline examinado: FALHOU. Veredito da entrega de diagnóstico/proposta: PASSOU COM RESSALVAS.** Causa e solução mínima estão rastreadas; correção V2 e regressão permanecem a cargo dos donos e sem aprovação de produção/G02/G07.
