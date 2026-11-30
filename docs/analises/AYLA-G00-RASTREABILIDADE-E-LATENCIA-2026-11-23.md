# G00 — rastreabilidade, memória e latência por canal

Coleta base: 23/11/2026, 09h43 BRT (12h43 UTC). Adendo do destino WhatsApp:
10h57 BRT (13h57 UTC). Responsável: engenharia/agente principal.
Escopo: INVESTIGAR, somente leitura de produção; diagnóstico de memória sem
correção funcional nesta etapa. Relações: PEND-254, PEND-018, PEND-100,
PEND-104, PEND-106, PEND-185 e PEND-215.

**Veredito formal: BLOQUEADO. G00 não está concluído.** A investigação ampliou
a evidência, mas faltam o vínculo efetivo das funções de cada canal com banco,
configurações e instruções e medidas atuais de primeira resposta útil e
resposta completa. O destino da instância WhatsApp consultada foi confirmado
no adendo; execução por chamada e vínculo server-side continuam pendentes. Health, código
e registros técnicos têm alcances diferentes. Não houve publicação, alteração
de configuração, escrita no acervo nem envio de teste nesta etapa.

**Reconfirmação pública às 19:07 UTC / 16:07 BRT:** os dois domínios
continuam declarando `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`, main,
production. GETs preservados em
`outputs/ayla-g07-c2-v3-20261123/health-publico.json`; tentativa DNS do
sandbox foi separada como falha sem SHA. O pacote C2 V3 e seu A/B sintético
posteriores não foram publicados e não substituem as lacunas deste gate.
Health não é prova de execução do webhook, fonte entregue por canal ou
primeira resposta útil/completa. **Veredito permanece BLOQUEADO.**

**Reconfirmação pública da rodada V4, 23/11 às 22:26:58 BRT
(24/11, 01:26:58 UTC):** GET dos dois healths conhecidos retornou HTTP200,
`ok:true`, main/production e SHA `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`.
Flags Ayla expostas permanecem iguais às listadas abaixo. Evidência nova:
`outputs/ayla-integrada-v4-20261123/root/health-publico.json`.
A tentativa restrita anterior falhou `ENOTFOUND`, registrada separadamente;
o retry autorizado somente leitura completou os GETs. Não houve POST,
publicação, mensagem a família ou alteração de configuração.

Esse resultado confirma a declaração dos **dois domínios**, não duas execuções
de conversa por canal. O `db.ok` e os tempos pontuais do health não identificam
o banco de cada função nem medem primeira resposta útil/completa. Não calcular
P50/P95 de conversa com esses dois healths. O vínculo de invocação e os demais
limites da matriz continuam sem comprovação; **G00 permanece BLOQUEADO**.

## 1. Evidências e limites

| ID | Evidência preservada | O que comprova |
|---|---|---|
| E01 | `outputs/ayla-g00-20261123/coleta.json`, campos `health` | Os dois domínios públicos responderam HTTP 200, `ok:true`, produção/main e SHA `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b` |
| E02 | Mesmo arquivo, `publicos` | O JS público do cliente contém o host `api-supabase.4oydba.easypanel.host`; não comprova o banco usado por cada função server-side |
| E03 | Mesmo arquivo, `editorial` | Estado e hashes dos documentos, skills e boas práticas ativos no banco consultado, naquele instante |
| E04 | Mesmo arquivo, `evidenciasTecnicas` e `consultas` | Projeções técnicas de registros operacionais, paginadas sem atingir o limite; não são captura do pedido efetivo ao modelo |
| E05 | `outputs/ayla-g00-20261123/manifesto-fontes.json` | Hash de 32 arquivos extraídos pelo Git do SHA declarado no health; separa esse código da candidata local |
| E06 | `outputs/ayla-g00-20261123/diagnostico-memoria-head.json` | Quatro reproduções locais com funções desse SHA e dados fictícios, sem rede; não mede incidência em famílias |
| E07 | `outputs/ayla-referencias-piloto/VALIDACAO.md` e arquivos referidos | Testes e gerações anteriores da candidata local; não comprovam implantação |
| E08 | `outputs/ayla-g00-20261123/verificacao-offline.json` | Recalcula os percentis das duas janelas a partir dos registros, confere 32 hashes Git, 26 GETs HTTP 200, skill instalada e diff funcional preservado; não fecha G00 |
| E09 | `outputs/ayla-g00-20261123/destino-whatsapp.json` | GET autenticado de metadados Z-API: instância consultada conectada e callbacks apontando ao webhook Vercel; health desse destino declara SHA `5003f3c` |
| E10 | `outputs/ayla-g00-20261123/roteamento-fontes.json` | Oito hashes adicionais de fontes do SHA declarado pelo destino, incluindo parser, rastro e cliente de banco; não é log de invocação |

Scripts de reprodução: `scripts/bancada/ayla-referencias/auditar-g00.mjs`
(GETs com destinos restritos e projeções técnicas) e
`scripts/bancada/ayla-referencias/diagnosticar-memoria-head.mjs`
(Git + execução local, rede bloqueada). Não foram consultados nomes, telefones,
IDs de família/membro, mensagens, textos de Perfil ou prompts de famílias.
Os dados editoriais não são dados de uma família. Credenciais não integram os
artefatos. A origem de configuração local da leitura não é prova do runtime.

Verificação offline executada com saída zero:
`node scripts/bancada/ayla-referencias/verificar-g00.mjs`. Diagnóstico sintético
executado com saída zero:
`node --experimental-transform-types scripts/bancada/ayla-referencias/diagnosticar-memoria-head.mjs`.
Índice de pendências regenerado/conferido e `git diff --check` passaram.
Não foi repetida a suíte funcional nesta etapa, pois app/candidata não foram
alterados; os resultados anteriores continuam identificados em E07.

O painel Vercel não pôde ser examinado: Computer Use interrompeu a navegação
por não conseguir determinar a URL com confiança suficiente para aplicar a
política. A sessão foi encerrada, sem mudanças. Não foi usada extração de
credenciais ou armazenamento do navegador como alternativa. As leituras
seguintes foram GETs aos endpoints conhecidos e ao banco já autorizado.

HEAD, `origin/main` e SHA remoto conferidos: `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`.
Isso permite inspecionar o código correspondente à declaração pública do
deploy; não substitui prova da configuração nem do caminho efetivamente
executado em cada chamada.

## 2. Matriz Web × WhatsApp

As três classificações são **confirmado em produção**, **confirmado somente
em código/teste** e **não comprovado**. Uma linha pode separar partes de um
mesmo item. Registro operacional no banco consultado é identificado como tal;
seu vínculo com cada função publicada ainda não foi demonstrado.

| Item | Web | WhatsApp |
|---|---|---|
| Versão publicada | **Confirmado em produção:** health nos dois domínios declara SHA `5003f3c`, main/production | **Confirmado em produção para a instância consultada:** metadados Z-API apontam ao webhook Vercel e health do destino declara SHA `5003f3c`. **Não comprovado:** invocação e configuração efetiva por chamada; vínculo do número empresarial à instância não foi consultado |
| Disponibilidade e flags expostas | **Confirmado em produção:** health e banco básico `ok`; flags abaixo | **Confirmado em produção:** instância consultada conectada, destino e flags do health. **Não comprovado:** execução bem-sucedida de cada inbound e flags não expostas |
| Banco | **Confirmado em produção:** host no bundle público do cliente. **Não comprovado:** identidade do banco server-side da rota de conversa | **Não comprovado:** identidade efetiva do banco server-side do webhook/gerador; registros compatíveis no banco consultado são evidência adicional, sem fechar o vínculo |
| Core e instruções | **Confirmado somente em código/teste:** a rota stream usa `nucleoConducao`, voz/estilo, identidade de skills e formas; não carrega o Core editorial nessa montagem. **Não comprovado:** hash do pedido efetivamente executado em produção | **Confirmado somente em código/teste:** caminho experimental resolve Core Admin, cache de 60 s e fallback de código. E04 registra Core v12/admin em envios. **Não comprovado:** hash por turno e configuração do caminho para todo o canal |
| Skills de conversa | **Confirmado somente em código/teste:** consulta `specialist_prompt_templates` ativos; roteamento e montagem de identidade/contexto. E03 tem 13 skills com hashes | **Confirmado somente em código/teste:** classificação, DNA/formas e recuperação por skills no experimental. Não há hash das skills efetivamente consumidas por envio em E04 |
| Skill de curadoria | **Confirmado somente em código/teste:** ferramenta interna do agente; não integra automaticamente Admin ou runtime de conversa | Mesma condição; não há prova de execução da skill pela Ayla durante conversas |
| Nome e idade | **Confirmado somente em código/teste:** família autenticada, alvo da conversa e membro ativo; idade calculada da data de nascimento | **Confirmado somente em código/teste:** responsável, membros ativos, foco e idade do membro em foco |
| Perfil e interesses | **Confirmado somente em código/teste:** seleção por campos da skill, com variantes do piloto 4A | **Confirmado somente em código/teste:** Perfil Vivo, eventos, menções e bloco pertinente; limites e perdas na seção 5 |
| Histórico | **Confirmado somente em código/teste:** 12 turnos para o roteador, seis mensagens na montagem principal | **Confirmado somente em código/teste:** busca 12 recentes, renderiza até dez com filtros temporais; menções têm outra janela |
| Recuperador ativo de boas práticas | **Confirmado somente em código/teste:** recuperador compartilhado; E04 tem IDs de BPs enviadas em registros Web. **Não comprovado:** aplicação correta em resposta real e hash exato da unidade por chamada | **Confirmado somente em código/teste:** mesmo recuperador, até duas BPs no experimental. E04 tem contagens nos envios, mas não IDs/versões suficientes para provar o conteúdo exato |
| BIA / acervo integral da pós | **Não comprovado:** o módulo existe, mas o caminho examinado não chama `carregarBlocoBia`; chamadas localizadas apenas em testes | Mesma condição no experimental/orquestrador. Não confundir o módulo existente com recuperação ativa da pós integral |
| Modelo e provider | **Confirmado somente em código/teste:** seleção depende de `IA_PROVIDER`, rollout e overrides. E04 registra 29 gerações Web OpenAI/`gpt-5.6-luna` em 30 dias. **Não comprovado:** configuração global/por família atual | **Confirmado somente em código/teste:** experimental escolhe OpenAI diretamente, com override/default de modelo. E04 registra 184 envios OpenAI/`gpt-5.6-luna`. **Não comprovado:** configuração efetiva de todos os caminhos do canal |
| Primeira resposta útil | **Não comprovado:** duração disponível é somente geração do provider | **Não comprovado** semanticamente/no aparelho; há medida até primeira aceitação pelo provedor como aproximação, separada abaixo |
| Resposta completa | **Não comprovado:** falta medida ponta a ponta atual | **Não comprovado:** falta marco da última bolha/artefato entregue; trabalho pós-resposta não é duração da entrega |

**Flags efetivamente expostas no health, iguais nos dois domínios:**
`ayla_experimental_todas=true`, `ayla_aprofundamento_whatsapp=true`,
`ayla_pos_trial=true`, `ayla_planos_whatsapp=false`,
`kolo_extrator_sombra=true`, `kolo_extrator_escrita="todas"`.
`ayla_pos_trial` é período comercial pós-teste, não pós-graduação.
O health não expõe identidade do banco, `IA_PROVIDER`, modelo, estado do piloto
4A, flags BIA ou hashes das instruções de cada chamada. Chave presente não
comprova seleção de provider.

O bundle que contém o host é
`/_next/static/chunks/app/layout-5e5e1debba9bea79.js?dpl=dpl_DyvoeaF4TQxh2UUXVXw7N55KFZoa`,
SHA256 `0729d6a28b949f8993f6523f34339b30e7b29ebb506e9afcebb7b14d4663e3a5`.
O domínio `supabase.com` em outro chunk pertence ao SDK; não foi tratado como
segundo banco.

### Adendo: destino do webhook e funções correspondentes

GET `instance/me` da Z-API retornou HTTP 200 em 23/11 às 10h57 BRT. Instância
conectada, ID retornado correspondente à credencial consultada (somente hash
preservado). `receivedCallbackUrl`, `deliveryCallbackUrl` e
`messageStatusCallbackUrl` apontam a
`https://kolo-familia-web.vercel.app/api/ayla/webhook`, sem query. O health
desse host respondeu HTTP 200, main/production, SHA `5003f3c`, às 10h57m32 BRT.
Método documentado em [Dados da instância — Z-API](https://developer.z-api.io/instance/me).
Não foram chamados métodos de atualização ou de envio.

Isso comprova a configuração viva **da instância consultada**. Não consultamos
telefone empresarial ou uma família para fazer essa associação; a credencial
local sozinha não comprova o `ZAPI_INSTANCE_ID` do runtime Vercel. Essa distinção
permanece, embora o destino externo agora esteja identificado diretamente.

O mapeamento do SHA declarado pelo destino é:

1. `api/ayla/webhook/route.ts::POST`: verifica segredo se configurado,
   interpreta JSON e chama `whatsappSender.ts::parseZapiWebhook`.
2. Parser rejeita eco `fromMe` e payload sem remetente/conteúdo aceito.
   Callback ignorado não equivale a conversa respondida.
3. `createServiceRoleClient` constrói o cliente a partir das variáveis de
   ambiente do servidor. O código usa `NEXT_PUBLIC_SUPABASE_URL` e service role;
   seus valores efetivos por função não foram capturados.
4. `after()` agenda o processamento. Áudio pode passar por transcrição; texto
   segue para `orchestrator.ts::processInbound` e `processInboundInterno`.
5. `processInbound` cria `novoRastroTurno`; o fluxo interno resolve identidade,
   estado e portas especializadas antes do experimental. Ao final, registra
   `turno_externo`; essa fonte explica os registros agregados de latência.
6. No ramo experimental, `responderExperimental` recebe a classificação,
   carrega contexto/Core/BPs e chama o provider. `enviarEPersistir` faz o envio;
   `registrarPrimeiraResposta` registra apenas a primeira aceitação.

**Prova até a função:** passos 1–6 têm chamadas e hashes no código do SHA
declarado (E05/E10), e E04 tem registros operacionais compatíveis. **Falta a
prova por invocação:** não há captura autorizada de request/execução que amarre
essa instância, função, banco, ramo e hashes de instruções em um mesmo turno.
Não houve POST de teste ao webhook para contornar essa lacuna.

O `{ok:true,queued:true}` do webhook confirma enfileiramento em código, não
primeira resposta útil. O rastro marca a primeira aceitação e não a última
entrega completa. Os callbacks de envio/status estão no mesmo destino;
o caminho examinado não os converte em uma medição persistida de última
bolha visível. Portanto, os números ausentes não foram preenchidos por esse
ACK ou pelo trabalho pós-resposta.

Também foram inspecionadas alternativas existentes: `GET /api/admin/provider-check`
faz geração paga e `GET /api/admin/uso/snapshot` pode gravar dados de uso.
Não foram chamadas, pois GET por si só não garante ausência de efeitos.

## 3. Versões editoriais e registros operacionais

No banco consultado: Core **v12**, 24.261 caracteres, SHA256
`d11c8134f04e8b7a02c9b55bf725deda29776d03565ba28ceee1095b5d25c7a7`;
Trial **v5**, 11.048 caracteres, SHA256
`ea7f67bb5343f7beb4d6febc2bf966c71c62db08f4f680ece6fc6a32c5a6a2d7`;
13 skills e 372 boas práticas ativas. E03 conserva hashes individuais. Esse
inventário não certifica que todas as fontes originais estejam preservadas,
que cada BP tenha passado por revisão atual ou que todas cheguem ao modelo.

Em 30 dias, os 184 registros técnicos projetados de `ayla_send_log` indicam
Core v12/admin e OpenAI/`gpt-5.6-luna`, com status `enviada`: 181 experimental e
três pós-trial. Em sete dias são 42, todos experimental; 32 indicam BPs
injetadas. Contagem não demonstra qual trecho foi incluído, sua versão/hash ou
se foi aplicado corretamente. `enviada` também não comprova leitura no aparelho.

`conhecimento_consultado` tem 41 registros em 30 dias, 22 em sete dias, todos
Web. Há IDs enviados, mas `uso_efetivo="nao_observavel"`. A ausência de registro
WhatsApp nessa tabela não demonstra ausência de recuperação: o caminho desse
canal registra contagens em outro local. Essa assimetria é uma pendência de G04.

A candidata de Core, os três rascunhos dos livros e as correções locais
anteriores continuam fora de produção. Hash do diff funcional local,
preservado durante esta investigação:
`c4c25bc85642d366d0aeb4b9bcf6851cf9e461488f8e8c5f7c635e74ffa62c47`.

## 4. Por onde as informações chegam ao modelo

Os caminhos seguintes estão demonstrados no código do SHA de E05. São
rastreabilidade de código, não captura de execução de uma família.

**Web:** `api/conversar/stream/route.ts` → autenticação/família e alvo da
conversa → `ia/engine.ts::prepararRespostaStream` → skills ativas e
`ia/router.ts` (12 turnos anteriores) → `ia/context.ts::buildContext`
(membro, Perfil, família, diários/check-in, seis mensagens, referências) →
`ia/prompt.ts::assemblePrompt` (`conducao/diretrizes.ts`, voz, identidade,
formas e contexto) → `ia/provider.ts` → geração completa → inspeção de
fronteira → envio ao stream → persistência/billing → fechamento.
O nome stream não comprova transmissão de tokens durante a geração: a rota
examinada espera o texto e a inspeção antes do primeiro enqueue.

**WhatsApp experimental:** `api/ayla/webhook/route.ts` → cliente service role →
`ayla/orchestrator.ts::processInbound` → classificação e escolha do alvo →
`ayla/experimental.ts` → `montarContexto` (responsável, membros, histórico,
foco, menções, Perfil Vivo e eventos) → blocos de contexto/lacunas →
`ayla/documentos.ts::resolverDocumento("core")` e instruções condicionais →
DNA/formas → `conhecimento/recuperar.ts::recuperarBoasPraticas` → OpenAI →
envio/persistência → aprendizado do Perfil após a resposta. Rotina,
aprofundamento e pós-trial têm ramificações: não generalizar o experimental
para todos os tipos de saída. O destino externo da instância consultada está
confirmado em E09; falta amarrar execução/configuração por chamada.

**Conhecimento compartilhado:** `boas_praticas` → filtro por status, skills,
tags, idade e perfil → até 200 candidatas → ordenação/seleção limitada →
bloco enviado ao modelo. O experimental limita a duas unidades; Web padrão
usa até três. O piloto Web 4A modifica contexto/ranking/limite e aceita também
rascunhos. Seu estado em produção é desconhecido nesta coleta. Portanto,
“rascunhos não entram” só está comprovado para o padrão e as bancadas
explicitamente configuradas; não é garantia global enquanto esse rollout
não estiver verificado. G04 deve fechar essa fronteira antes de importar.

`lib/bia/contexto-ayla.ts` e `bia_chunks` formam uma implementação existente
distinta de BPs, mas não foi encontrada chamada desse módulo nos caminhos de
conversa examinados. Comentários sobre integração não substituem chamadas.
Diagnóstico da capacidade de expansão: relatório da biblioteca vinculado abaixo.

## 5. Memória — onde pode haver perda

G00 entrega diagnóstico. Nenhuma correção funcional foi feita nesta etapa.
Os testes da candidata anteriores pertencem à M02 e não foram apresentados
como correção publicada. Não houve acesso aos Perfis de famílias para estimar
a frequência real desses defeitos.

| Etapa | Possível perda no código examinado | Consequência / prova |
|---|---|---|
| Origem e alvo | Só membros ativos e selecionados entram no foco; alvo ausente/ambíguo impede associar dados com segurança | Nome/idade existentes em outro membro não autorizam atribuição automática. Falta reconstrução de caso operacional autorizado |
| Responsável WhatsApp | Filtro genérico recusa nome com menos de três caracteres; escolha de `como_chamar || nome_mae` precede validação | “Li” é rejeitado em E06. Apelido preenchido porém inválido pode impedir fallback para nome válido |
| Idade | Derivada de `data_nascimento`; ausente/inválida produz desconhecida | Idade escrita em texto de outra gaveta não equivale à identidade canônica. Não foi demonstrado defeito no cálculo com nascimento válido |
| Leitura | Diversas consultas aproveitam `.data` sem distinguir `.error` de dado inexistente | Falha pode virar contexto vazio e nova pergunta. Código demonstra risco; incidência não medida |
| Comunicação/data | Marca de antiguidade é removida na especialização do bloco; texto é rotulado “Comunicação hoje” | E06: dado de janeiro perde “há ~11 meses” na serialização |
| Interesses — leitura | Arrays de interesses/temas e textos `como_e`/`gostos` têm consumidores diferentes; texto geral pode entrar sem data por item | Dado visível numa gaveta pode não chegar ao consumidor estruturado; dado antigo pode parecer atual |
| Interesses — atualização | Adição em subcampo de lista substitui texto anterior no planejador do SHA examinado | E06: adicionar animais apaga trens no resultado planejado; reprodução sem escrita no banco |
| Interesses — recência | Data geral de preferências confirma a lista inteira | E06: uma data recente marca todos os itens como recentes; falta data da novidade por item |
| Web — campos | Perfil é limitado por `kolo_vivo_fields` e lista reconhecida; `gostos` não figura na lista de campos top-level reconhecidos | Um dado existente pode ser omitido antes do prompt. Piloto 4A muda o caminho, estado atual não comprovado |
| Orçamento | Blocos e textos têm cortes por relevância/tamanho | Informação pode cair fora antes da geração; existência no banco não comprova inclusão |
| Histórico | Web roteia com 12 turnos, mas modelo recebe seis mensagens; WhatsApp busca 12 e renderiza até dez, com filtros temporais | Foco/continuação e lembrança podem diferir entre classificação e geração; janela recente não é memória integral |
| Correção de identidade | Aprendizado textual do Perfil não comprova atualização canônica de `membros_atipicos.nome/data_nascimento` | “Corrigiu no chat” não garante que a próxima leitura canônica mude; definir e provar na M02 |

Prioridade da M02: distinguir leitura indisponível de ausência; preservar
identidade confiável e alvo; manter temporalidade e adição de interesses;
definir recência por informação; provar escrita conferida e leitura no turno
seguinte, com dois filhos, concorrência e falha. Observabilidade deve indicar
etapa sem expor conteúdo pessoal. G00 não autoriza essa implementação por si.

## 6. Baseline de latência

Janela principal: 16–23/11/2026 às 12h43 UTC, sete dias. Janela de apoio:
24/10–23/11/2026 às 12h43 UTC, 30 dias. Percentis por posição mais próxima
(`ceil(p*n)`), calculados somente sobre valores válidos. Durações abaixo em
milissegundos. São registros existentes no banco consultado; o vínculo com
runtime e a representatividade continuam limitados. Simulador excluído.

| Canal / métrica realmente disponível | Janela | Eventos | Medidos | Sem medida | P50 | P95 | Máximo |
|---|---|---:|---:|---:|---:|---:|---:|
| WhatsApp: até primeira aceitação pelo provedor | 7 dias, sete SHAs | 51 | 48 | 3 | 13.638 | 18.265 | 29.275 |
| WhatsApp: mesma métrica, só SHA `5003f3c` | 7 dias | 18 | 17 | 1 | 13.062 | 17.537 | 17.537 |
| WhatsApp: até primeira aceitação pelo provedor | 30 dias, 12 SHAs | 229 | 207 | 22 | 14.064 | 21.717 | 29.275 |
| Web: somente geração do provider | 7 dias | 22 | 22 | 0 | 6.816 | 13.338 | 14.067 |
| Web: somente geração do provider | 30 dias | 29 | 29 | 0 | 6.999 | 14.999 | 16.405 |

| Medida solicitada | Web | WhatsApp |
|---|---|---|
| Primeira resposta útil visível | n=0 comprovado; P50/P95 indisponíveis | n=0 validado semanticamente/no aparelho; a tabela anterior oferece aproximação até aceitação pelo provedor, não visibilidade/utilidade |
| Resposta completa visível | n=0 comprovado; P50/P95 indisponíveis | n=0 comprovado; P50/P95 indisponíveis |

**Limitações decisivas:**

- Web: `meta.ms = r.ms` mede geração, excluindo roteamento, contexto, inspeção,
  persistência e transporte. Não é TTFT nem duração da resposta completa.
- WhatsApp: aceitação da primeira bolha não comprova conteúdo útil, entrega ou
  leitura. `ms_apos_primeira_resposta` inclui aprendizado/trabalho posterior;
  somá-lo à primeira resposta não produz tempo da última bolha entregue.
- A amostra WhatsApp de sete dias mistura 45 textos e seis áudios, com 46
  saídas tratadas e cinco de capacidade/rotina. Em 30 dias há também oito
  botões e cinco `nao_tratada`; não estimar p95 de clique com o agregado.
- O recorte do SHA atual tem só 17 valores e P95 igual ao máximo; não é SLO
  estável. Os registros Web projetados não incluem SHA para recorte equivalente.
- Há 3/51 (5,9%) e 22/229 (9,6%) sem tempo no WhatsApp. Ausência não foi
  convertida em zero nem classificada automaticamente como falha de resposta.
- Os filtros de erros retornaram dois `billing_nao_gravou` em 30 dias e nenhum
  desses tipos em sete dias. São erros de persistência de billing, não prova
  de geração falha. O conjunto consultado não cobre toda falha possível;
  não cabe afirmar taxa geral de sucesso, entrega ou zero falhas.
- TTFT Web de frentes antigas não foi usado para preencher a lacuna atual.
  Health/db latency também não mede conversa. As bancadas candidatas não
  substituem baseline operacional.

A PEND-215 mantém seus limites e exigências anteriores; este agregado não
encerra seu aceite por tipo de turno. Medir resposta completa e comparar a
candidata depende de instrumentação/ambiente de teste previstos nos gates,
sem alterar produção neste G00.

## 7. Pendências para fechar G00 e passagem de fase

| Pendência obrigatória | Prova necessária | Situação |
|---|---|---|
| Destinos e configuração por canal | Leitura autorizada da implantação/configuração, com data e versão | Destino da instância Z-API confirmado às 10h57 BRT; configuração server-side e execução por chamada ainda não comprovadas |
| Banco efetivo das funções | Evidência de runtime por canal, sem segredos, relacionando a função ao banco consultado | Bundle do cliente e configuração local não bastam |
| Instruções/skills/retriever efetivos | Versão/hash e ramo selecionado por turno; conferir piloto 4A e elegibilidade editorial | Inventário e código preservados; falta amarração operacional |
| Primeira útil e completa | Tempos atuais por canal com marcos definidos, n, percentis e falhas; recepção/utilidade identificadas separadamente | Aproximação WhatsApp e geração Web disponíveis; demais medidas ausentes |

**Confirmado em produção:** disponibilidade, SHA e flags expostos pelos dois
healths; host incorporado ao cliente público; metadados vivos e destino da
instância Z-API consultada. **Somente código/teste:** mapas,
quatro reproduções de memória e candidata anterior. **Sem comprovação:** itens
obrigatórios acima. Nenhuma mudança desta investigação foi publicada.

G00 continua BLOQUEADO, sem autorizar avanço de uma dependência como concluída.
G01 pode continuar leitura/curadoria e G04 pode preparar o contrato de
rastreabilidade e expansão da biblioteca, vinculados à PEND-100. Correções de
memória ficam na M02. Revisão de Karina em G08 e gates necessários continuam
antes da publicação. Quadro completo atualizado na seção 11 da referência.

Ver também: [referência e gates](../AYLA-REFERENCIA-E-MISSOES-2026-11-23.md),
[auditoria da expansão da biblioteca](AYLA-BIBLIOTECA-EXPANSAO-2026-11-23.md)
e [estado oficial PEND-254/PEND-100/PEND-215](../PENDENCIAS.md).
