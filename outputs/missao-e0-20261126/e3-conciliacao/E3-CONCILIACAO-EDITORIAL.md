# E3 — conciliação editorial local do pacote Comunicação v04

**Veredito: PASSOU COM RESSALVAS como conciliação editorial. Não está pronto para importação ou ativação.** Data: 26/11/2026. Nenhum modelo, banco, família real ou serviço externo foi consultado nesta entrega. Nenhum arquivo funcional foi alterado. Os hashes das oito fontes lidas permaneceram iguais.

## FATO — fontes, identidades e contagens

O LEIA-ME e a autorização atual prevalecem sobre o cabeçalho histórico “não enviado” do pacote: o §4 está aprovado como texto, mas só pode entrar no banco na E2 após o ok do pacote. O rascunho de condução não está aprovado e não foi utilizado como regra. Conhecimentos dos livros e da pós continuam nas BPs; não foram colocados no Core.

| Recorte | Quantidade comprovada nos arquivos locais | Observação |
|---|---:|---|
| MAPEAMENTO-78 | 78 K-IDs únicos | Preservado integralmente |
| Enriquecimentos históricos | 23 K-IDs → 12 BPs existentes | São grupos, não 23 novas BPs |
| Novas propostas históricas | 36 K-IDs → 18 candidatas locais | N01–N18; não são IDs já ativos |
| Já cobertos | 16 K-IDs | Não duplicar no Core nem em BPs novas |
| Não incorporar no mapeamento histórico | 3 K-IDs | A autorização atual amplia a retenção; ver abaixo |
| Reescrever voz B1 | 22 rótulos | 18 COM + Limite + Aviso + Baixar + FOC21 |
| Ajustar tom B2 | 14 rótulos | 13 COM + âncora e1 |
| Lista chamada “12 âncoras” | **13 rótulos enumerados** | Preservado o rótulo histórico, corrigida a contagem nesta conciliação |
| União B1/B2/enriquecer | **39 rótulos editoriais** | Não somar os três grupos. Ainda não são 39 UUIDs distintos comprovados |

A união das âncoras é: e1e083df; COM01,03,13,15,16,33,35; IMI14; TRA01; TRA12; 709924d0; FOC21. IMI14 e TRA01/12 são as três identidades editoriais acrescentadas à união B1+B2.

O snapshot autorizado BASELINE-BPS tem 372 registros e permite resolver quatro prefixos por igualdade exata e única:

| Referência | UUID confirmado no snapshot | Interseção com as 78 |
|---|---|---|
| e1e083df | e1e083df-15ea-4297-9652-69530f8780e7 | K-COMP-07, K-EST-01/05/06, K-REG-01, K-CONV-03 |
| Aviso | 854864cc-4189-4e77-bb7e-89498ff70193 | K-EST-14 |
| Baixar estímulo | 709924d0-0d63-4c10-b513-258636ec01f7 | Sem enriquecimento do pacote78 identificado pelo mesmo UUID |
| Limite firme | 363fd1e4-7f89-4815-8c83-4ce2a5edf39d | Sem enriquecimento do pacote78 identificado pelo mesmo UUID |

Os códigos BP-COM, IMI14, TRA01/12 e FOC21 não constam como identidade no snapshot autorizado. Os **35 rótulos restantes** ficam com UUID pendente. Semelhança de título não foi usada para afirmar identidade. Os UUIDs de N01–N18 vêm das candidatas locais existentes, não foram criados nesta conciliação e não foram apresentados como IDs oficiais.

Há uma divergência no pacote: **COM19 aparece em B1, mas não possui versão pronta na seção C**; COM30 possui texto pronto na seção C, embora esteja em B2. COM19 tem direção editorial na tabela B1, portanto não falta toda orientação: falta a redação que o pacote afirma já fornecer. Isso não autoriza trocar silenciosamente COM19 por COM30 nem criar uma segunda BP. Registrar ambos e completar COM19 na etapa editorial, antes do teste integrado correspondente.

## INFERÊNCIA — onde há duplicação evitável

O confronto foi produzido sem encontrar N01–N18. Três das quatro “novas BPs” já têm destinos locais claros. Um quarto tema cruza várias candidatas e exige delimitação para preservar o conteúdo sem multiplicar identidades.

| Tema do v04 | Destino mínimo proposto | O que acrescenta | Limites |
|---|---|---|---|
| Atenção compartilhada relacional | **Enriquecer N07** | Leitura de sinais de aproximação, conforto conjunto e ajuste do ambiente | Não exigir olhar; não converter FOC21 em regra para qualquer idade; não ampliar audição |
| CAA/prancha/figuras | **Enriquecer N01** | Acesso, parceria no uso e diferença entre nomear figura e compreender seu significado | Sem marca ou prescrição; não guiar a mão nem retirar único canal |
| Mapa A–F | **Enriquecer N04** | Observar capacidades presentes e escolher próximo apoio | Reutiliza K-COMP-09; não é calendário, diagnóstico ou pré-requisito para CAA |
| Modelo Singular | **Propor enriquecimento N13**, com relações N05/N07/N14 | Porquê relacional, convite antes de demanda, sinais de ajustar/encerrar | Não transformar dez passos em obrigações; unidade própria somente se houver identidade independente justificada |

A quarta linha é uma proposta editorial, não identidade confirmada pela fonte. O mapa completo do Modelo Singular continua preservado no material original e nos localizadores; a minuta de N13 não declara que incorporou todo o repertório. Se a frente editorial entender necessária uma unidade independente, a decisão e a identidade ficam pendentes, sem gerar UUID novo nesta missão.

As faixas atuais foram apenas inventariadas. Null não significa aplicabilidade universal. Limite, Aviso e Baixar têm faixa ausente no snapshot; **não foi inventada faixa etária**. N01/N07 também não receberam uma idade máxima por inferência. A aplicabilidade precisa preservar observação, etapa comunicativa, autonomia e contexto, inclusive quando a idade for incerta.

## PROPOSTA — minutas e sequência mínima

Foram preparados **oito deltas editoriais locais**, em campos já existentes: `versao_conversa` e, em quatro deles, `erros_comuns`. Quatro miram BPs existentes (e1, Limite, Aviso, Baixar); quatro enriquecem candidatas locais (N01, N04, N07, N13). Não são payloads de INSERT ou UPDATE. A origem fica no envelope interno da minuta, sem criar novo contrato no produto.

Na integração futura, conciliar cada delta com a versão enriquecida, preservando conhecimentos anteriores não conflitantes. Especialmente e1 e Aviso já têm enriquecimentos no pacote78: aplicar um texto de voz sobre a base antiga poderia apagar as melhorias. As oito minutas não substituem as 22/14 entregas completas e não eliminam a pendência dos 35 de-paras.

1. Reaproveitar os destinos N01/N04/N07 e conciliar N13, sem criar automaticamente quatro novas BPs.
2. Obter o de-para editorial → UUID para os 35 rótulos ainda pendentes; completar COM19 e registrar COM30 no grupo correto sem reescrever a fonte histórica.
3. Compor **um delta por UUID**, reunindo voz e conteúdo; preservar faixas e campos úteis. Não sobrescrever pelo simples fato de a minuta mais recente ter menos texto.
4. Preparar o corpus local integrado e executar seleção, projeção e aplicação nos mesmos casos Web/WhatsApp. A segurança independente do Core permanece disponível mesmo com recuperação vazia.
5. Só então levar o pacote concreto, respostas completas, métricas e reversão à revisão. Banco e publicação continuam sujeitos ao ok da etapa correspondente.

## Bloqueios de importação e ressalvas técnicas

**As 18 candidatas novas têm `peso_relevancia: 100`.** A migração versionada `supabase/migrations/0001_init.sql:352` impõe `between 0 and 1`; não foi encontrada migração posterior alterando essa regra. Os 12 enriquecimentos usam 0,5/0,7. Isso é incompatibilidade com o esquema versionado, não prova de erro de escrita em produção: nenhum INSERT foi tentado, nenhum esquema real foi lido nesta entrega. Não normalizei arbitrariamente para 1, pois a escala influencia o ranking. Conciliar a escala aprovada antes de qualquer importação e medir preservação dos positivos.

As propostas locais anteriores não são autorização para uso. **K-SEG-01 a K-SEG-07 permanecem retidas. N17 e N18 ficam integralmente bloqueadas**, inclusive K-EVO-03 agrupada em N17, evitando importar por engano conteúdo misto. O arquivo original de mapeamento continua preservado; a retenção atual está em `overlay_78` na matriz.

Não foram expandidos apraxia, audição, marcos típicos ou bilinguismo. COM32 está fora da união editável. A leitura do MD não autoriza ingerir indiscriminadamente suas seções fora de escopo. Cuidados e encaminhamentos independentes do Core não foram alterados nem bloqueados.

O snapshot institucional prova o conteúdo disponível naquele arquivo, não que essas BPs chegaram a um turno publicado, nem que o modelo usou semanticamente uma fonte. Nesta etapa não houve execução do produto, validação de recuperação, teste de latência, avaliação da voz ou prova de produção.

## Verificações executadas e limites

`node outputs/missao-e0-20261126/e3-conciliacao/conciliar-editorial.mjs` verificou: 78 K-IDs únicos; contagens históricas 36/23/16/3; 13 âncoras enumeradas; união de39rótulos; 8 minutas com UUIDs já presentes em baseline/candidatas; COM32 intocada; retenção dos sete K-SEG e do K-EVO-03 misto; 18 pesos fora do intervalo versionado; hashes das oito fontes inalterados. Resultado registrado em VERIFICACAO.json.

Isso é verificação estática de artefatos, não teste técnico do aplicativo. Não foram gerados resultados hipotéticos como se fossem respostas reais. Não há chamadas adicionais ao modelo, consulta SQL, alteração de schema, flag ou deploy.

**Pendências para o integrador registrar, sem edição por este agente:** relacionar a PEND-100 à conciliação contínua sem duplicações; registrar de-para editorial/UUID ausente, divergência COM19/COM30, contagem histórica12/real13, peso100 incompatível com esquema versionado, retenção atual N17/N18 e faixas ainda não comprovadas. Não há baixa de pendência nem gate encerrado nesta entrega.

Artefatos: MATRIZ-CONCILIACAO.json (39 rótulos, N01–N18 e overlay78); MINUTAS-NATIVAS-NAO-APLICADAS.json (8 propostas); MANIFESTO-FONTES.json; VERIFICACAO.json; script reprodutível local. Reversão: remover apenas esta pasta de relatórios; não há mudança operacional a reverter.
