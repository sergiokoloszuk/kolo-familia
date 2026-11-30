# G02 — fonte persistida na extração WhatsApp

> Adendo: o freeze inicial de 123 testes foi revisto por uma contraprova de
> RAW longo. A janela do pedido continua 8k, mas fonte de autorização agora
> conserva o row completo. Ver `AYLA-G02-WA-FONTES-RAW-2026-11-23.md`; o
> pacote inicial e as duas falhas anteriores permanecem arquivados.

23/11/2026. Correção local autorizada em `extrator-sombra.ts`; orchestrator,
aplicador e leitores pertencem ao integrador e não foram editados nesta frente.
O diagnóstico de identidade é entrega separada; `crianca-especifica.ts` ainda
não foi alterado enquanto se alinha a API C de fonte/idade declarada.

## Baseline e causa

`extrairDoTurno` conferia citações contra t.entrada, sem reler o inbound e sem
fornecer fontes por mensagem ao extrator compartilhado. A bancada real de
extrator + guardas, com provider controlado, demonstrou que entrada não presente
no banco podia gerar candidato aceito sem fonte. **Não é frequência de erro
do modelo em produção.**

A execução anterior ficou em `outputs/ayla-g02-wa-fontes-20261123/antes/`:
28/28 diagnósticos/controles (27 testes sombra existentes e uma contraprova),
fonte anterior e hash do módulo. Fontes anteriores dos quatro testes adaptados
também foram preservadas. Os dois baselines de escritores do integrador não
foram regravados nem apresentados como execução desta subfrente.

## Contrato e comportamento corrigido

`TurnoParaSombra` adiciona `inboundIds?:readonly string[]` e
`membros?:readonly {id,nome}[]`. O retorno mantém a proposta compartilhada e
adiciona `fontesConsultadas:FonteFato[]` e diagnóstico restrito de fontes.

Uma única consulta lê ayla_messages pelos IDs claimados, família e direção
inbound. O limite é 12 IDs únicos não vazios. Falta de ID, erro, vínculo não
conferido ou lote incompleto resultam em proposta vazia/fontes vazias, **sem
chamada de modelo**. Não há fonte fabricada com turnoId, relógio, string do
modelo ou ID aleatório.

Texto vazio/mídia pode ser ignorado quando o restante do lote está completo;
não é convertido em conteúdo. Fonte textual usa recebida_em válida, ou
created_at válida como fallback. Se ambas são inválidas numa mensagem com
texto, o lote se abstém. A ordem segue tempo real e, no empate, a ordem dos
IDs claimados. Data de recebimento e data de criação permanecem distintas;
não se inventa uma observação no relógio da extração.

`janelaFontesConversa`, já existente, limita a entrada a 8000 caracteres dos
trechos persistidos. Cada fragmento conserva ID/data reais. O histórico segue
em bloco próprio de interpretação; não é fonte extraível. O campo t.entrada
permanece no contrato por compatibilidade, mas não ganha autoridade para gerar
fatos ausentes da persistência.

O mesmo extrairAtualizacoes recebe fonte, entrada normalizada, modo estrito e
foto prévia do Perfil em sombra/escrita. Uma chamada por invocação com fonte
válida; a diferença entre esses modos continua sendo metadata de custo.
Não houve mudança de flag, provider, modelo, infraestrutura ou mecanismo de
conhecimento paralelo.

Após as guardas compartilhadas, a cláusula citada passa por
citacaoCompativelComMembro do helper existente. Nome explícito de outro membro
não herda o foco. Uma cláusula separada, claramente sobre o alvo, continua
válida mesmo que a mesma mensagem cite a irmã em outra frase. Os itens ricos
mantêm .fato e suas qualificações; hipótese e leitura não viram relato confirmado.
Notas de diário também exigem registro ancorado e compatibilidade de membro;
campos legados sem citação não voltam como nota factual.

O aplicador do integrador recebe as mesmas fontesConsultadas, sem segunda
consulta de fonte. Este documento não alega ter executado a combinação inteira
fonte→escritor→próximo modelo; a prova desta frente cobre fonte→pedido ao
provider controlado→fato canônico e testes dos contratos de integração.

## Validação e conservação dos controles anteriores

**123/123 testes locais, zero falhas:** os 21 casos novos com extrator/guardas
reais estão incluídos nesse total, junto de 27 sombra, 44 escolha/escrita,
18 fronteira e 13 marcos. Não somar 21 novamente ao total.

```powershell
node node_modules/vitest/vitest.mjs run --config scripts/bancada/ayla-referencias/g02-wa-fontes-integracao.config.mts --reporter=json --outputFile=outputs/ayla-g02-wa-fontes-20261123/depois/integracao-vitest.json
```

Os testes antigos não foram apagados nem toleraram fallback sem IDs. Fixtures
agora representam mensagens persistidas e fatos canônicos; guardas estáticas
esperam janela persistida e aplicação compartilhada com recibo. Os quatro
testes reais de detecção de marcos permanecem; somente a guarda de delegação
passou a conferir o detector único no incorporador comum.

Casos novos cobrem limites/duplicidade/erro/família/direção, mídia, datas,
ordem, histórico fora da fonte, irmão citado, cláusula válida do alvo, hipótese,
leitura, nota ancorada/sem âncora, orçamento 8k e anonimização da telemetria.
Provider é capturado/controlado, fetch bloqueado e banco sem escritas. Não há
env real, chamada paga, WhatsApp ou produção nesta validação.

A primeira execução dos 21 casos teve oito falhas de fixture: semear acumulava
linhas em vez de substituir, criando IDs duplicados/dados anteriores. O JSON
foi preservado em `depois/primeira-fixture-acumulada.json`; corrigiu-se só a
preparação dos dados e repetiu-se a suíte. Não se afrouxaram os controles do
código para esconder essa falha.

## Limites e passagem

Banco em memória não prova RLS/Postgres/concorrência real. O modelo controlado
não homologa semântica de um modelo externo. A identificação/resolução do alvo
no caller e o consumo das fontes pelo escritor têm responsabilidade e evidência
separadas do integrador. O roster completo precisa chegar pelo caller para
que o filtro conheça os nomes de outros membros; não se inventa esse cadastro.
Qualquer fonte/citação ambígua continua sujeita às guardas compartilhadas.

Diagnóstico devolvido distingue sem IDs, IDs inválidos, query com erro, IDs não
conferidos, data não conferida e ausência de texto. A sombra publica apenas
esse estado/contagens, nunca palavras da família. O integrador foi avisado
para consumir esse diagnóstico antes do retorno cedo do escritor sem fatos,
distinguindo falha de consulta de ausência de novidade.

**PASSOU COM RESSALVAS somente para esta entrega local.** G02 continua aberto.
Não há confirmação nova em produção, migração aplicada, gate integrado fechado
ou liberação da nova conversa. Nenhuma ficha PEND foi alterada/baixada por esta
frente; o integrador reconcilia PEND-194/PEND-254 e as provas restantes.
