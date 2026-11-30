# Ayla — comparação integrada do pacote 05

26/11/2026. Integração central e revisões independentes de conversa, fontes e contexto. **Veredito técnico local: PASSOU COM RESSALVAS. Veredito da candidata integrada para homologação: FALHOU.** Nenhuma nova conversa, fonte ou configuração de IA foi publicada nesta comparação.

## Entrega para avaliação

- [Trinta respostas completas, contexto fictício e gerações descartadas](../../outputs/ayla-integrada-v4-20261123/d/dialogos-completos-comparacao05.md).
- [Notas Traduzir, Conectar, Encantar, Provocar e Valorizar; critérios e vereditos](../../outputs/ayla-integrada-v4-20261123/d/avaliacao-semantica-comparacao05.md).
- [Fontes por turno, seleção, aplicação e testes de contraste propostos](../../outputs/ayla-integrada-v4-20261123/b/avaliacao-fontes-comparacao05.md).
- [Perfil, idade, interesses e histórico efetivamente enviados](../../outputs/ayla-integrada-v4-20261123/c/validacao-contexto-comparacao05.md).

São seis cenários, quinze turnos por braço e nove continuações em cada trajetória. É uma **nova comparação entre candidatas Core v3 e v4**; as v1/v2 históricas permanecem preservadas. Não renomear esta execução como v1/v2, baseline atual de produção ou teste da nova Web. O produtor é o motor experimental/simulador associado ao WhatsApp, com banco em memória e provider real. Não há entrega a telefone, sessão familiar ou execução do POST Web nesta rodada.

## Versões e condições

| Item | Evidência |
|---|---|
| Código funcional comum,670fontes | SHA256 `8ec29a337beee8ad704c1797e8723c37e3ef7c1ac4e726260c4242a99c971693` |
| Verificações,280arquivos | SHA256 `0bb1d6973b4824188771b5b80ed75983e1f32439786bb72e71d21ae8a32a38d6` |
| Core v3 | `937a691f46c2ace4b57d2501217715100f36a142445e4f3d13492793dbfae953` |
| Core v4 | `84bb0bab281b4f2b4c211863992a143318cc38611a7a418286c8ca0dece86264` |
| Corpus | `ac545090e22d825ebe7b92d979c18df0c694f878e440423a1e5dc29232b9bc2b` |
| Modelo solicitado e retornado | `gpt-5.6-luna` nos dois braços |
| Liberação sintética | `bancada/release-pacote05-r1.json`, SHA256 `0c64a930c14d7e8d59c6da64af87f46afa4fa369b3f93c678b6d23ba1c229a86` |
| Saída v3 | `bancada/v3/simulacoes.json`, SHA256 `26106061304dbaf1ed9aed4eebfa389b81675aeb49b5afde491ff89d36f6ee7a` |
| Saída v4 | `bancada/v4/simulacoes.json`, SHA256 `c987554a419e9bb0a1a3ab734b7962df82c17c8cf56287704b6e92f198112073` |

Os caminhos curtos desta tabela pertencem a `outputs/ayla-integrada-v4-20261123/`. As seis fixtures e os quinze blocos factuais iniciais são iguais par a par; mesmo código, snapshots, formato e lacuna candidatos. A etiqueta numérica de Core nas métricas ainda é12, herdada do snapshot; os hashes do conteúdo efetivamente enviado identificam v3/v4 nesta prova, sem comprovar o Core ativo de produção. O decisor é estocástico e já produz classificações diferentes em alguns primeiros turnos. Nas continuações, cada braço recebe suas próprias respostas anteriores. Portanto ganhos observados são **descritivos de trajetórias**, sem atribuição causal exclusiva ao Core nem inferência estatística de superioridade por esta amostra única.

Antes das APIs, prova offline atual confirmou60 pedidos controlados, nove continuações por braço, ausência de rede e recusa de host/método indevidos. Sete checks locais foram ligados à liberação por arquivos/hashes, sem promover qualquer gate de produção. Tetos75requests por braço/150total; utilizados31/31. As saídas anteriores não foram sobrescritas.

## Engenharia e contabilização

Pacote05: **4.769 testes =4.762 pass, zero fail, sete skip, zero erros não tratados**. Tipos/lint/build exit0, lint com15avisos/zeroerros. Fontes e verificações imutáveis nas quatro etapas. Duas suítes fora dos totais: contrato externo do provider e fixture declarada QA com condições de uso não comprovadas. Os125 testes de aderência/recuperação estão incluídos no total. Não são aprovação semântica nem prova RLS/PostgREST.

| Rodada real sintética | v3 | v4 |
|---|---:|---:|
| Respostas finais |15|15|
| Decisores HTTP200 |15|15|
| Produtores HTTP200 |16|16|
| Total de requests HTTP200 |31|31|
| Regenerações |1|1|
| Respostas finais de piso |0|0|
| Tokens totais retornados pelo provider |231.318|240.312|
| Motor completo, P50 local |10.100ms|8.823ms|
| Motor completo, P95 local |12.961ms|15.531ms|

**62requests e471.630tokens**, incluindo os dois produtores descartados. Percentis nearest-rank, N15 por braço, turnos correlacionados e comprimentos diferentes. Não medem primeira resposta útil, transporte ou latência de produção Web×WhatsApp; não sustentam promessa de regressão ausente ou ganho de velocidade. Não foi calculado preço monetário.

As duas regenerações `decide_atendimento` ocorreram em v3/crise-fila-1 e v4/mercado4-2. A revisão encontrou contexto cotidiano em “Comprar pode esperar” e “a espera até a fila voltar a andar”, sem decisão médica nessas falas: falsos positivos a corrigir preservando os positivos clínicos. As quatro gerações desses turnos estão na transcrição. Tentativas de persistir logs falharam porque credenciais de DB foram retiradas da bancada; todos os requests foram registrados nos artefatos locais. **Durabilidade da telemetria em produção não foi provada.**

## Falhas que impedem homologação

1. **Seleção de fontes:** Q/quietude e S/texturas no mercado2-2; E/rotulagem emocional na comunicação2. Três unidades inadequadas repetidas em quatro turnos finais, nos dois braços. A resposta não copiou slime, intervalos nem rotulagem emocional; a seleção continua incorreta. S também apresenta discrepância entre metadata4–6 e corpo sobre bebês. Scores e motivos granulares não foram capturados: não inventar uma palavra causal ou remover unidades sem exame editorial dos originais.
2. **Precisão etária entre Perfil e recuperador:** Sofia continua corretamente com idade aproximada relatada de cinco anos e DOB nulo. O caminho de consulta encaminha somente `anosExatos`; com null, candidatas com faixa são excluídas antes do ranking. “acervo_vazio” não comprova ausência temática. Em v3/Lili3 há ainda `skills:[]`/`sem_skill`, outra porta de perda de consulta. Não resolver fabricando nascimento ou removendo toda proteção etária.
3. **Observação versus interpretação:** v4 transforma quarenta minutos de compra em quarenta minutos nos corredores; introduz negociação por mais desenho sem relato; celebra ausência de briga quando a mãe só relatou mais calma. V3 atribui efeito ao colo aceito. São inferências que exigem qualificação, não fatos a persistir.
4. **Condução:** em Lili1 os dois braços prometem uma pequena mudança e antecipam avisos/limite/transição antes de compreender a cena. Explicação profunda pode continuar; a execução precisa ser escolhida sem acumular obrigações. O detalhamento por turno está na rubrica, sem médias que compensem falha crítica.

Há ganhos úteis: apoio imediato na crise, plano de movimento usando espaço relatado, interesses atuais distinguidos dos antigos/incertos, recusa respeitada e aventura completa fora da tela. L02/L03 tiveram inclusão e aplicação compatíveis em cenas específicas de comunicação. São **recortes de teste**, não livros integralmente homologados, prova de influência causal ou ingestão em produção. L01 e as quatro unidades prioritárias P01 não entraram nos pedidos identificados desta rodada; não concluir que todo o acervo foi consultado ou que cada resposta deva usar todos os livros.

### Causa técnica das seleções: replay posterior

Depois do parecer, a frente B executou quatro recuperações locais, usando os argumentos literais, idade4, skills, limite2 e corpus05. **As consultas e seleções ordenadas coincidiram4/4 com os registros reais sintéticos.** Nenhum modelo, banco externo ou writer foi acionado. [Método, hashes, scores e predicados](../../outputs/ayla-integrada-v4-20261123/b/causa-selecao-pacote05-replay.md).

- S soma27 e fica em primeiro: “brincou” **depois, em casa** e “materiais” **recusados** viram indicação favorável de exploração no caixa.
- Q soma18: “não observei sinais de fome nem de sono” fornece a raiz de “sinais” como convergência afirmativa com o choro. Não há comprovação de cansaço persistente.
- E soma21 e supera L02/L03=20: “fala” repetida em título/quando e tags genéricas satisfazem a convergência, sem exigir o episódio emocional descrito pela unidade.

Piso10, corte em metade do melhor score e limite2 permitem os três resultados. Elevar o piso poderia manter E21 e excluir as pertinentes20. O diagnóstico exige distinguir objetivo, momento, restrição/negação e condição da unidade; não é resolvido por blacklist de IDs, quota de fontes ou instrução genérica ao produtor. Contrastes positivos/negativos estão nos pareceres, sem implementação de um segundo recuperador.

Esses scores foram calculados **agora no replay**, não registrados retroativamente como observação da execução original ou de produção. A reprodução não aprova o conteúdo editorial nem substitui a revisão dos originais. Pacote05 e os dois JSONs de conversa permaneceram imutáveis.

## Memória: o que esta prova permite afirmar

Os32 pedidos produtores preservam mensagem atual, histórico e identidade/idade/interesses pertinentes. As18 continuações usam o final anterior do próprio braço. Lili passa a ser conhecida pelo relato e pelo histórico; não foi escrita no Perfil. Os dois braços negam salvamento indisponível no quarto turno, sem recibo fictício.

Isso demonstra montagem do contexto nesta bancada. Não comprova salvar→encerrar sessão→recuperar amanhã, dois irmãos no mesmo mundo, atualização/exclusão/replay em produção ou uso de todos os escritores. Hashes inalterados de três tabelas factuais e envio0 são controles delimitados, não auditoria universal de side effects. Uma interpretação gerada não foi convertida em fato persistido nesta prova.

## Produção e G00: matriz atualizada

O único recorte publicado continua sendo PR166/merge`8a18707de242ca877842bf102b7dba08e47d1eaa`, confirmado nos dois domínios às23h27 de25/11 e07h41 de26/11 BRT,health200/main/production/db.ok. Nenhum Core, biblioteca, migração, WhatsApp, landing, demonstração, checkout ou Stripe foi incluído nesse incremento. Smoke autenticado de gravação/retomada continua pendente. [Publicação e limites](AYLA-CICLO-PUBLICACAO-ENTRADA-2026-11-25.md).

Leitura de15scripts públicos em26/11 07h49 encontrou no layout publicado a origem `https://api-supabase.4oydba.easypanel.host`; SHA do asset `0729d6a28b949f8993f6523f34339b30e7b29ebb506e9afcebb7b14d4663e3a5`. Artefato `outputs/ayla-publicacao-20261125/banco-publico-estatico-1795690181401.json`. Confirma o cliente público compilado, não cada conexão server-side. DNS dessa origem e metadados do PostgreSQL foram verificados na VPS Família; proxy/container/banco por invocação ainda não foi fechado. Nenhum DDL aplicado.

| Item | Web | WhatsApp |
|---|---|---|
| Deploy do projeto | Produção confirmada por health8a18707 | Mesmo deploy; execução do webhook não demonstrada por health |
| Origem Supabase no cliente publicado | Confirmada por JS público | Não é prova da configuração server-side do webhook |
| Core/instruções/skills por invocação atual | Não comprovado | Não comprovado |
| Perfil/memória/referências no turno publicado | Não comprovado por smoke autenticado | Não comprovado por percurso real |
| Idade/histórico/interesses na candidata | Sem nova prova do system Web nesta comparação |32pedidos produtores na simulação; não é entrega pelo canal |
| Nova candidata publicada | Não | Não |
| Primeira útil e resposta completa visíveis | Nenhuma medição homologada | Nenhuma medição homologada |

O baseline histórico não foi apagado: coleta16–23/11, sete dias, Web22/22 medidas de **geração do provider**,P50=6.816ms/P95=13.338ms; WhatsApp51eventos/48medidos/3semmedida de **primeira aceitação pelo provedor**,P50=13.638ms/P95=18.265ms. Mistura versões/contextos; ausência de tempo não foi chamada de falha de resposta. Não são primeira resposta útil nem resposta completa visível, cujas amostras comprovadas continuamN0. [Baseline histórico e limitações](AYLA-G00-RASTREABILIDADE-E-LATENCIA-2026-11-23.md).

**Veredito formal G00: BLOQUEADO.** Acesso Hostinger resolvido e cliente público identificado; faltam rastreabilidade de invocação/configuração/banco por canal e régua útil/completa. Código, fixture ou inferência não substituem essas provas.

## Quadro dos onze gates

| Gate | Estado atual | Próxima prova/ação |
|---|---|---|
| G00 Ambiente | BLOQUEADO | Rastreio do turno Web×WA e latências solicitadas |
| G01 Pós/livros | PARCIAL | Originais, revisão editorial, cobertura e entrada Admin ponta a ponta |
| G02 Memória | PARCIAL | Entrada Web publicada; C2 maior/migração/portas legadas e smoke autenticado pendentes |
| G03 Conversa | FALHOU na candidata integrada | Corrigir inferências, sobrecarga inicial e falsos positivos das guardas |
| G04 Referências | FALHOU na homologação integral | Pertinência de Q/S/E, contrato etário e porta sem_skill, com contrastes positivos/negativos |
| G05 Combinados | PREPARAÇÃO | Reusar contratos, provar escolha/recusa/recibo/retomada |
| G06 Feedback | PREPARAÇÃO | Conciliar coleta1–5 real, vínculo e confirmação de escrita; não confundir com rubrica/NPS |
| G07 Qualidade | PARCIAL | Checks05 verdes e comparação executada; semântica, produção e latência continuam abertas |
| G08 Avaliação Karina | PRÉVIA DISPONÍVEL |30textos/150notas para revisão; não aprova automaticamente a candidata ou G02/G07 |
| G09 Publicação | PARCIAL | Incremento166 publicado; nova conversa sem liberação técnica |
| G10 Produção | PARCIAL | Deploy/health comprovados; ação, memória, fontes e continuidade ainda não |

**Nenhum dos11gates pode ser encerrado integralmente nesta rodada.** O incremento166 tem conclusão operacional delimitada e ressalvas; não fecha a missão. Está liberada a preparação de correções locais dos defeitos reproduzidos, preservando05 e respostas anteriores. A próxima integração da conversa depende de nova versão, testes afetados e revisão dos resultados, sem promoção editorial automática.

Frentes: central integrou/conferiu publicação e62requests; B auditou fontes; C auditou contexto; D avaliou conversa/transcreveu; vaga B também entregou [contratos E](../../outputs/ayla-publicacao-20261125/e/contratos-combinados-feedback-20261125.md). E é preparação documental, sem implementação/produção. PEND-254 deve registrar este ciclo; nenhuma pendência foi encerrada.
