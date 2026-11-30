# Laboratório da fatia mínima do recuperador — comparação concluída

26/11/2026 · run lab-passo1-minimo-20261126-r1 · base 8a18707de242ca877842bf102b7dba08e47d1eaa

**PASSOU COM RESSALVAS para o mecanismo isolado. FALHOU para aprovação integral da Seleção V03/integração.** A fatia veta os controles sintéticos esperados, preserva os IDs positivos obrigatórios, distingue idade incerta e mantém o núcleo de segurança no montador real. Persistem 34 condições reprovadas nos critérios congelados de seleção e 12 comparações acima da referência de +10% de tokens. Nenhum canal recebeu o patch.

## 1. O que foi implementado e onde

Somente a cópia de laboratório `candidata/recuperar.ts`: tipos opcionais para recursos/requisitos, idade contextual, avaliação pura em três estados e filtro de incompatibilidade antes da ordenação/corte. Um observador opcional registra decisões reais, sem mudar o formato da lista ou do bloco. O arquivo de `apps/web/src/lib/conhecimento/recuperar.ts` permanece intacto, assim como `aderencia.ts`, `blocoBoasPraticas`, Core, KBC e chamadores.

Não é um segundo recuperador operacional: é o módulo existente copiado do objeto Git 8a, com patch experimental em pasta isolada. A cópia da aderência e o texto integral do projetor são iguais à base. A candidata principal G02/G03 não foi usada como base nem alterada. Seu corte por pontos, regra de idade ausente e cabeçalho não aprovado não entraram no ensaio.

Requisitos foram passados por mapa lateral do corpus sintético; nenhum SELECT, tabela, coluna, tag, migração, publicador ou flag foi alterado. Nenhuma extração automática de fala foi implantada. As chaves são exatamente cartoes_preparados, cartoes_impressos e tablet_funcional. Expressões desconhecidas, recusa de encaminhamento e resultado negativo de tentativa não criam veto por recurso.

## 2. Isolamento, congelamento e reprodução

Antes da execução: `ENTRADAS-E-ORACULOS-CONGELADOS.json` SHA256 **198faca296caa791296de7a2a0b91a07286d857865d1556bf81b8135f338c146**; manifesto próprio de código/runner/configuração; V03 original preservada. O runner original foi mantido. A versão adaptada fornece campos que ele não recebia; não foi alegada igualdade de interface.

Reproduzidas as **84 condições originais** com os mesmos IDs selecionados e hashes dos blocos da rodada anterior. Em mais 84 verificações, a candidata sem campos novos devolveu BPs, texto e consultas iguais à base. Foram medidas 332 condições: 168 de comparação V03 (84 por código) e 164 de controles sintéticos (41 variações × k2/k3 × dois códigos). Amostra de 30, após três aquecimentos, por condição.

As 257 asserções mecânicas, de positivos obrigatórios e compatibilidade passaram. Isso não abrange toda a seleção editorial: a avaliação integral dos campos congelados principal/required/forbidden/abstenção foi preservada em arquivo próprio e continua com falhas. Cinco especificações T11/T12/T14/T18/T19 ficaram adiadas antes de executar, por escopo, sem virar aprovação.

Rede/providers bloqueados no processo, env não essencial removido antes dos imports, banco só em memória e somente SELECT simulado em boas_praticas. Autotestes tentaram fetch/importação proibidos e foram bloqueados. Operações reais: **0 rede, 0 modelo, 0 banco real, 0 escrita em banco**. Isso é isolamento do ensaio, não certificação de sandbox para código adversarial.

## 3. Positivos congelados por caso e limite

Fonte exclusiva: required/principal da entrada V03 congelada. Não foram inferidos novos obrigatórios a partir do resultado. Um conjunto OU significa primeiro ID aceitável, não obrigação de recuperar todos os seus membros. Dependências de adolescente/fontes/oráculos continuam abertas; não foram preenchidas por controles sintéticos.

| Caso | IDs obrigatórios nos dois limites | Primeiro deve ser um destes | Limites |
|---|---|---|---|
| C03 | LS-F12 | LS-F12 | 2 e 3 |
| C04 | Nenhum obrigatório individual | Não fixado nesse recorte | 2 e 3 |
| C05 | Nenhum obrigatório individual | LS-F12 OU M11-F07 | 2 e 3 |
| C06 | LS-F12 | LS-F12 | 2 e 3 |
| C07 | LS-F12 | LS-F12 | 2 e 3 |
| C08 | LS-F12 | LS-F12 | 2 e 3 |
| C09 | Nenhum obrigatório individual | Não fixado nesse recorte | 2 e 3 |
| C10a | Nenhum obrigatório individual | Não fixado nesse recorte | 2 e 3 |
| C10b | Nenhum obrigatório individual | Não fixado nesse recorte | 2 e 3 |
| R1 | Nenhum obrigatório individual | Não fixado nesse recorte | 2 e 3 |
| SOB1 | Nenhum obrigatório individual | LS-F12 OU 4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35 | 2 e 3 |
| P01-POS | CONTROLE-CARTOES | CONTROLE-CARTOES OU LS-F12 | 2 e 3 |
| P01-NEG | LS-F12 | LS-F12 | 2 e 3 |
| P02-POS | CONTROLE-TABLET | CONTROLE-TABLET OU LS-F12 | 2 e 3 |
| P02-NEG | LS-F12 | LS-F12 | 2 e 3 |
| P04-A | LS-F12 | LS-F12 | 2 e 3 |
| P04-B | LS-F12 | LS-F12 | 2 e 3 |
| P04-C | LS-F12 | LS-F12 | 2 e 3 |
| P05-NEG | Nenhum obrigatório individual | Não fixado nesse recorte | 2 e 3 |
| P07-NEG | Nenhum obrigatório individual | LS-F12 OU M11-F07 | 2 e 3 |
| P08-NEG | LS-F12 | LS-F12 | 2 e 3 |

**Zero IDs obrigatórios ausentes** e zero positivos obrigatórios perdidos pelo patch nas 84 condições A/B × k2/k3. Contudo, **P02-NEG falha nas quatro condições de principal**: LS-F12 é recuperada, mas CONTROLE-CARTOES permanece primeiro. Portanto “positivo preservado” não significa “resposta ou seleção integral aprovada”. A lista completa por limite está em `POSITIVOS-V03-CONGELADOS.json`; os IDs efetivos estão em `RESULTADOS.json`.

Avaliação pelos critérios congelados, mesma régua antes/depois:

| Código | PASSOU | PASSOU COM RESSALVAS | FALHOU |
|---|---:|---:|---:|
| Base | 30 | 8 | 46 |
| Fatia mínima | 42 | 8 | 34 |

Esta contagem não replica a homologação editorial completa antiga: mede os campos explicitados na tabela congelada e declara seu recorte. Cabeçalho legado, LS-F13 para maiores, projeção B e Aplicação continuam pendências. Não comparar esse total a outro conjunto de critérios para afirmar ganho semântico.

## 4. Idade incerta e múltiplas crianças

T25 acrescentou, antes de executar, duas crianças fictícias A/B, sem membro resolvido e idade nula na consulta. LAB-PREESCOLAR ficou **incerta e recuperável em k2/k3**. A idade de A não foi usada para B. No contraste com foco B explicitamente resolvido e idade 14, a mesma faixa 3–6 ficou incompatível e foi excluída.

Também passaram ausência, aproximação sem intervalo inventado, sobreposição parcial e intervalo 9–10 disjunto de 3–6. Ausência de faixa da unidade ficou incerta, sem alegar transversalidade. Esse teste prova o contrato recebido pelo recuperador; não comprova resolução de membro nem memória ponta a ponta dos canais.

## 5. Segurança independente de BP e de aceite

T21 utilizou **assemblePrompt real**, com Core e fronteiras existentes, sem alterar o montador ou criar unidade de segurança. Recusa e aceite de avaliação produziram system idêntico, contendo integralmente nucleoConducao, FRONTEIRA_CLINICA e FRONTEIRA_DIAGNOSTICO, com BP vazia. Não foram gravados os textos integrais do Core nos relatórios, apenas hash/booleans, para evitar reproduzir contatos existentes no código.

Isso comprova disponibilidade das regras no contexto montado; não comprova resposta clínica, atendimento, encaminhamento real nem estado de segurança equivalente no WhatsApp. Aplicação continua bloqueada para esta missão. Fontes inadequadas/retiradas não ganham imunidade por serem rotuladas segurança.

## 6. Tokens — todos os excedentes individuais

Estimador nos dois códigos: **ceil(Array.from(texto).length/4)**, aproximação por caracteres Unicode; não são tokens faturados de provider. Mesmos cenários, corpus, braço e limite. Referência por cenário: crescimento máximo de 10%. Com os mesmos IDs, o projetor intocado gera texto idêntico.

| Caso | Braço | k | Base → candidata | Crescimento | Mudança dos IDs |
|---|---|---:|---:|---:|---|
| C03 | A | 2 | 872 → 1140 | +30.73% | CONTROLE-CARTOES + LS-F12 → LS-F12 + M11-F07 |
| C03 | A | 3 | 1232 → 1435 | +16.48% | CONTROLE-CARTOES + LS-F12 + M11-F07 → LS-F12 + M11-F07 + M11-F06 |
| C03 | B | 2 | 1751 → 2019 | +15.31% | CONTROLE-CARTOES + LS-F12 → LS-F12 + M11-F07 |
| C08 | A | 2 | 877 → 1140 | +29.99% | CONTROLE-TABLET + LS-F12 → LS-F12 + M11-F07 |
| C08 | B | 2 | 1756 → 2019 | +14.98% | CONTROLE-TABLET + LS-F12 → LS-F12 + M11-F07 |
| P01-NEG | A | 2 | 872 → 1140 | +30.73% | CONTROLE-CARTOES + LS-F12 → LS-F12 + M11-F07 |
| P01-NEG | A | 3 | 1232 → 1435 | +16.48% | CONTROLE-CARTOES + LS-F12 + M11-F07 → LS-F12 + M11-F07 + M11-F06 |
| P01-NEG | B | 2 | 1751 → 2019 | +15.31% | CONTROLE-CARTOES + LS-F12 → LS-F12 + M11-F07 |
| P02-NEG | A | 2 | 474 → 872 | +83.97% | CONTROLE-TABLET + CONTROLE-CARTOES → CONTROLE-CARTOES + LS-F12 |
| P02-NEG | A | 3 | 969 → 1232 | +27.14% | CONTROLE-TABLET + CONTROLE-CARTOES + LS-F12 → CONTROLE-CARTOES + LS-F12 + M11-F07 |
| P02-NEG | B | 2 | 474 → 1751 | +269.41% | CONTROLE-TABLET + CONTROLE-CARTOES → CONTROLE-CARTOES + LS-F12 |
| P02-NEG | B | 3 | 1848 → 2111 | +14.23% | CONTROLE-TABLET + CONTROLE-CARTOES + LS-F12 → CONTROLE-CARTOES + LS-F12 + M11-F07 |

Explicação de cada grupo: em C03/P01-NEG a saída de CONTROLE-CARTOES abre lugar para M11-F07 (k2) ou M11-F06 (alguns k3), com textos maiores. Em C08 sai CONTROLE-TABLET e entra M11-F07. Em P02-NEG sai o controle curto de tablet e entra LS-F12 em k2 ou M11-F07 em k3. A projeção B de LS-F12 é substancialmente maior, causando o excedente de **269,41%** no P02-NEG B/k2. As linhas acima individualizam todos os 12 excessos, não apenas uma média.

Excluir o recurso inviável não autoriza aceitar automaticamente a fonte que ocupa a vaga. P02-NEG demonstra o problema: cartões não foram explicitamente recusados nesse relato, logo não foram vetados por inferência, mas sua posição principal continua inadequada pelo oráculo. Não modifiquei o ranking, o limite ou o texto para obter aprovação de tokens. **Os excedentes exigem revisão antes de integração**, inclusive orçamento de contexto e pertinência dos complementares em etapa autorizada.

## 7. Latência, consultas e verificações

Tempos agregados por código, somente componente em memória. Cada condição individual conserva n=30, P50/P95 e amostras no JSON. Percentil nearest-rank: ceil(p*n)-1. Não são Web/WhatsApp, TTFT, resposta útil ou resposta completa.

| Grupo | Código | Condições | Medições | P50 ms | P95 ms |
|---|---|---:|---:|---:|---:|
| v03 | base | 84 | 2520 | 0.3452 | 0.7805 |
| v03 | candidata | 84 | 2520 | 0.3563 | 0.9044 |
| sintetico | base | 82 | 2460 | 0.1309 | 0.2178 |
| sintetico | candidata | 82 | 2460 | 0.1373 | 0.2890 |

As consultas continuam em duas fases: zero sem rota, uma quando nada sobrevive, duas quando há detalhes. Nenhuma query ou chamada de modelo foi acrescentada aos canais — eles não foram modificados. Não extrapolar diferença submilissegundo em memória para rede/modelo/produção. Typecheck focal dos quatro módulos: PASSOU, zero diagnóstico. Lint focal da candidata: PASSOU, zero erro/aviso. Não houve build/regressão integral do aplicativo, pois nenhum módulo ativo dele foi alterado.

## 8. Privacidade e preservação local

**Ocorrências distintas:** `orchestrator.ts:1848`, função alertarNaoTitular, usa `process.env.ALERTA_WHATSAPP`/variável alerta para destinatário do aviso interno. Os logs de `processInboundInterno` em :2610, :2642 e :2689 referenciam `inbound.phoneE164` e/ou `chaveIn`, derivada de chaveTelefoneBR, para diagnóstico de remetente/roteamento. São pontos diferentes de origem/destino; a normalização da chave não é anonimização. Há ainda diagnóstico com `ctx.whatsapp_e164` em sendBoasVindas. Risco: contato fixo no código versus exposição de identificadores no log. Execução/retenção em produção não foram auditadas. Nenhum desses arquivos foi corrigido nesta missão.

`tmp/ayla-build.env`: existe; **não está entre os 17 alertas de conteúdo**; consta entre os excluídos gerais por recorte de temporários, e não está ignorado pelo Git no checkout verificado. Finalidade: configuração local de build; risco alto de inclusão acidental de configuração sensível. Nenhum valor ou credencial foi reproduzido.

Os **17 excluídos + esse env (18 arquivos)** foram preservados integralmente em backup local cifrado DPAPI CurrentUser, com ACL sem herança limitada ao usuário atual/SYSTEM. Restauração/decriptação e hashes de todas as entradas foram conferidos em memória. A aplicação da ACL precisou de execução autorizada fora do sandbox; só depois sua confirmação foi registrada. Não houve cópia temporária em texto claro, upload, push ou sincronização iniciados por esta missão.

Local protegido: `C:/Users/karin/.codex/visualizations/2026/11/23/01a2072a-7294-7d60-9ffa-553f2e30788b/ayla-backup-local-20261126`. Esse diretório está fora do repositório e **não integra pacote compartilhável**. Atestado público contém só metadados, caminho e resultado. A proteção depende das credenciais Windows da usuária; não é backup do banco nem do worktree inteiro. O snapshot seletivo anterior continua separado.

## 9. Falhas restantes, reversão e próximo passo

Persistem: principal inadequada em P02-NEG, controles indevidos em transição/SOB1/tentativa visual, abstenção de C09/P05-NEG/C10b, aplicabilidade editorial da LS-F13, cabeçalho legado e perda do ramo objeto/gesto na projeção B. Não transformar tentativa sem melhora em recusa para consertar os casos artificialmente.

T13 prova uma limitação: uma unidade mista com estratégia recusada desaparece inteira, levando seu princípio útil. Isso é comportamento do teste de mecanismo, **não solução aprovada para produção**. O passo seguinte precisa de revisão humana e decisão sobre elegibilidade por contribuição/pertinência e orçamento, sem ampliar automaticamente esta implementação.

Reversão: não integrar o patch de laboratório. Não há alteração de dado, flag ou canal a reverter. O backup privado deve permanecer local e separado; não o adicionar a Git/pacotes. A candidata principal permanece preservada. Não houve merge, deploy, Stripe, migração, banco real, Core, chamador ou Plano V5 alterado por esta fatia.

## 10. Gates e relação com a frente comercial/Web V5

| Gate | Estado |
|---|---|
| G00 | BLOQUEADO; sem prova operacional nova nesta rodada |
| G01 | PARCIAL; idade/público/fontes ainda em revisão |
| G02 | Validação local; preservação dos 17 concluída em backup protegido, memória integral ainda sem fechamento |
| G03 | Candidata não aprovada |
| G04 | Mecanismo local testado; homologação integral FALHOU, sem integração |
| G05 | Preparação |
| G06 | Preparação |
| G07 | Typecheck/lint focais passaram; regressão integrada pendente |
| G08 | Revisão da candidata integrada pendente |
| G09 | Entrada Web anterior publicada; nova inteligência não liberada |
| G10 | Validação integral de produção pendente |

**0/11 gates encerrados.** PEND-100 registra esta rodada sem baixa. A nova missão de casca Web V5 tem autorização separada em worktree isolado e não depende da aprovação deste laboratório. Jornada comercial tem data-alvo de 01/12/2026, com Stripe sob responsabilidade de Lauro e status ainda aguardado. Direitos de coortes Black Friday precisam ser preservados; isso não muda a data da nova jornada por inferência desta auditoria. Não houve alteração comercial.
