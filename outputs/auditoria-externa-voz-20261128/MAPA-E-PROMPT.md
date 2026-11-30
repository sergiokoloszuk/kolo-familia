# Índice de leitura para auditoria externa da voz da Ayla

28/11/2026. Somente auditoria. Nenhuma fonte da voz foi alterada para produzir este índice. Os caminhos abaixo são locais; não houve envio de código, conversas ou credenciais a outra ferramenta.

## FATO — versão correta a auditar

Worktree da candidata de voz: `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família`.

Branch: **`codex/ayla-b03-coerencia-20261127`**.

SHA base: **`d87e969a818a0b974f5783329eb7b22d17ea371f`**.

Há modificações locais anteriores neste worktree; portanto o SHA sozinho não reproduz a candidata. Conferir os hashes por arquivo em `MANIFESTO-LEITURA.json`, neste diretório, e a fotografia anterior `outputs/primeira-entrega-v02-20261128/BASELINE-FONTES.json`.

A branch `codex/dashboard-demo-20261201` é de outra frente e não é a candidata da voz. Não auditar a voz nela como se fosse esta versão.

## FATO — arquivos e o que cada um controla

1. **Núcleo e contrato compartilhado — `VOZ`, `nucleoConducao`, escopo e piso:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/conducao/diretrizes.ts` — reúne regras compartilhadas; `VOZ` começa na linha 285 e a montagem do núcleo na 316.
2. **System da Web — montagem, vozes auxiliares e ordem:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/ia/prompt.ts` — `buildSystemTextConversa` e `assemblePrompt` combinam núcleo, restrição de energia, lentes das skills, contexto e histórico; não representam sozinhos o prompt WhatsApp.
3. **System e contexto do WhatsApp oficial:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/ayla/experimental.ts` — resolve o Core, monta o turno, recupera referências e histórico e aplica revisão; `.limit(12)` na 554 e projeções `.slice(-10)` nas 765/788.
4. **Origem do Core ativo ou reserva:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/ayla/documentos.ts` — decide entre rascunho fornecido, documento ativo e fallback; ler esse código não comprova o texto ativo do banco.
5. **Core de reserva em código:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/ayla/experimental-prompt.ts` — define `AYLA_EXPERIMENTAL_PROMPT = nucleoConducao()`, reutilizando o núcleo local.
6. **Estado de cansaço e retomada:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/conducao/continuidade.ts` — reconhece redução/reabertura de disponibilidade e produz `blocoDisponibilidadeAdulto` e `blocoRestricaoEnergia`; estado reduzido não significa que toda recusa concreta esteja estruturada.
7. **Recusas e revisão da resposta nos dois canais:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/conducao/fronteiras.ts` — analisa contexto e resposta, hipóteses/causas/eficácia sem suporte e coerência com restrições; permite uma regeneração e, se necessário, piso mínimo. Não é garantia de cumprimento pelo modelo.
8. **Porta Web da restrição e do revisor:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/app/api/conversar/stream/route.ts` — reconstrói disponibilidade com as falas familiares e entrega histórico ao revisor; a chamada de revisão está na linha 148.
9. **Janela que alimenta a geração Web:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/ia/context.ts` — `montarContexto` carrega seis mensagens de `mensagens_skill` (`.limit(6)`, linha 237), além de Perfil e referências.
10. **Janela do roteamento Web:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/ia/engine.ts` — lê até 12 mensagens para classificação/tema; isso não aumenta automaticamente as seis mensagens do contexto gerador.
11. **Data e elegibilidade temporal do histórico WhatsApp:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/ayla/memoria-temporal.ts` — `etiquetaDaFala` e janelas temporais distinguem falas recentes e antigas.
12. **Detector clínico:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/conducao/deteccao-clinica.ts` — identifica atos clínicos no texto; a expressão ampla `pode esperar` está na linha 324, no detector `decide_atendimento`.
13. **Recuperação após bloqueio clínico:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/conducao/recuperacao-clinica.ts` — controla a resposta de reserva após reprovação clínica; auditar também a diferença entre texto bruto e entregue.
14. **Triagem de risco atual:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/ayla/estado-seguranca.ts` — distingue risco/encaminhamento e continuidade desse estado; segurança é critério eliminatório, separado da qualidade estilística.
15. **Fronteiras de escopo:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/conducao/escopo.ts` — delimita situações fora do apoio doméstico e o encaminhamento pertinente.
16. **Repertório adicional e sua supressão:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/conducao/dna-especialistas.ts` — define repertório; sua presença precisa ser conferida por turno, pois o WhatsApp atual o omite em energia reduzida.
17. **Seleção e projeção de referências:** `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/apps/web/src/lib/conhecimento/recuperar.ts` — influencia o conteúdo que chega ao gerador; a versão curta não é selecionada automaticamente pelo cansaço só por existir no cadastro.

## FATO — textos editoriais aprovados e referência de voz

- `C:/Users/karin/Downloads/pacote-comunicacao-v04/LEIA-ME.md` — registra aprovação do Contrato e distingue o rascunho de condução ainda não aprovado.
- `C:/Users/karin/Downloads/pacote-comunicacao-v04/PACOTE_CODEX_COMUNICACAO_v01.md` — seção 4 contém o Contrato de Relação e Comunicação aprovado; comparar seu conteúdo com as regras efetivamente projetadas, sem publicá-lo.
- `C:/Users/karin/Downloads/pacote-comunicacao-v04/SIMULACAO_COMUNICACAO_v04.md` — exemplos de voz e condução, não roteiros a repetir.
- `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/outputs/auditoria-crencas-v01-20261127/apoio/REGUA_QUALIDADE_RELACIONAL_AYLA_v01.md` — cinco provas e falhas bloqueantes para a avaliação.

## FATO — benchmark e última execução real conferida

As sete conversas usam famílias fictícias. O último lote de geração encontrado e conferido nesta frente é a auditoria de crenças, consolidada em 28/11: **28 conversas, 276 respostas entregues e 331 gerações reais**, incluindo regenerações. As contagens não são aprovação de qualidade.

| Caminho completo | O que contém |
|---|---|
| `C:/Users/karin/.codex/worktrees/ayla-conhecimentos-v01-20261126/Kolo Família/outputs/missao-e0-20261126/casos-longos.json` | Fixtures das sete conversas L01–L07: emergência, cansaço, birra, transição, intenção presumida, sem fala oral e adolescente. |
| `C:/Users/karin/.codex/worktrees/ayla-conhecimentos-v01-20261126/Kolo Família/outputs/fechamento-ab-20261127/TRES-RESPOSTAS-CANSACO.json` | Três âncoras históricas B03: WhatsApp L02/T6; Web L02/T5 e L02/T8. |
| `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/outputs/auditoria-crencas-v01-20261127/CONGELAMENTO-ENSAIO.json` | Fontes, hashes, configuração, desenho dos braços e ressalvas da execução. Seed não foi enviada; não há determinismo comprovado. |
| `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/outputs/auditoria-crencas-v01-20261127/CONVERSAS-COMPLETAS-WEB.md` | Conversas completas antes/depois na Web. |
| `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/outputs/auditoria-crencas-v01-20261127/CONVERSAS-COMPLETAS-WHATSAPP.md` | Conversas completas antes/depois no WhatsApp. |
| `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/outputs/auditoria-crencas-v01-20261127/AVALIACAO-INTEGRADA.md` | Avaliação com trechos, cinco provas, cinco capacidades e reprovações; homologação bloqueada. |
| `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/outputs/auditoria-crencas-v01-20261127/METRICAS-ENSAIO.json` | Quantidades de gerações, tokens, tempos e limitações; nenhuma medição de produção nem primeira resposta útil. |

As 28 capturas JSON completas estão em `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/outputs/auditoria-crencas-v01-20261127/execucao/`, nas pastas `antes`/`depois`, `web`/`whatsapp`, arquivos reais `L01.json` a `L07.json`. Os caminhos de cada captura, sem abreviação, são enumerados no manifesto deste índice.

**Limitação essencial:** esse ensaio usou modelos e revisor reais com **montagem reconstruída de prompt e referências congeladas**. Não foi execução dos endpoints nativos, recuperação dinâmica ou Core ativo do banco. A auditoria posterior identificou recortes inadequados e restrições familiares atribuídas sem suporte em alguns prefixos. Não usar esse A/B para afirmar causalidade, melhora do recuperador ou prontidão de produção.

## FATO — diagnósticos posteriores, sem novas gerações

- `C:/Users/karin/.codex/visualizations/2026/11/23/01a2072a-7294-7d60-9ffa-553f2e30788b/auditoria-primeira-entrega-v02-20261128/frente-rastreio/RASTREIO-ENERGIA-B03.md` — rastreio dos três turnos, comparando capturas históricas, montagem nativa e estado de energia; não é nova conversa gerada.
- `C:/Users/karin/.codex/visualizations/2026/11/23/01a2072a-7294-7d60-9ffa-553f2e30788b/auditoria-primeira-entrega-v02-20261128/frente-detector/RELATORIO-DETECTOR-ATUAL.md` — reprodução pura de 36 casos do detector e 26 de triagem: 14 falsos positivos clínicos e um falso positivo de encaminhamento; patch apenas proposto.
- `C:/Users/karin/.codex/visualizations/2026/11/23/01a2072a-7294-7d60-9ffa-553f2e30788b/auditoria-primeira-entrega-v02-20261128/frente-recortes/AUDITORIA-138-RECORTES.md` — revisão contextual dos recortes do braço depois: 40 válidos, 46 condicionais, 20 inválidos e 32 ausentes; não mede seleção dinâmica do produto.

## INFERÊNCIA — como o outro Codex pode ajudar mais

O melhor próximo aporte é uma revisão independente da **cadeia real da resposta**. Há estado de energia e revisor compartilhado no código: começar propondo outro estado, outro prompt ou outra personalidade duplicaria mecanismos sem identificar a falha. Já na Web, classificador e gerador usam janelas distintas; isso merece prova específica.

## PROPOSTA — prompt para enviar ao outro Codex

```text
Audite a voz da Ayla somente por leitura. Comece por MAPA-E-PROMPT.md e MANIFESTO-LEITURA.json. Use a candidata codex/ayla-b03-coerencia-20261127, base d87e969a818a0b974f5783329eb7b22d17ea371f, incluindo os hashes do trabalho local. A branch do dashboard é outra frente.

Não altere fontes, dados, configurações ou produção; não execute geradores anteriores, não consulte banco/health nem acesse credenciais. Não envie código ou conversas a serviços externos. Famílias dos fixtures são fictícias; não busque dados reais.

Primeira entrega: rastreie WhatsApp L02/T6 e Web L02/T5 e T8. Para cada um: fala da família; recusa/restrição realmente declarada naquele prefixo; estado de energia; janela de histórico do gerador; referências; trechos do system/user; texto bruto; regeneração; texto entregue; motivo do piso. Cite arquivo:linha e a captura correspondente. Se não houver captura nativa equivalente, marque a lacuna; não reconstrua um prompt e o chame de nativo.

Confirme onde Web e WhatsApp convergem e divergem. Verifique se a recusa foi perdida, esteve presente e foi desrespeitada, não foi projetada na referência ou foi alterada pelo revisor. Não culpe uma regra ausente do prompt daquele turno. Diferencie observação, hipótese e prova causal.

Depois revise os falsos positivos clínicos e a triagem com negações. Proponha a menor correção, com teste positivo e negativo, mantendo a segurança e o escopo doméstico aprovado. Nenhuma implementação ou chamada a modelo nesta auditoria.

Avalie as cinco provas (Compreensão, Transformação, Comunicação, Viabilidade, Continuidade) e dê notas justificadas a Traduzir, Conectar, Encantar, Provocar e Valorizar. Segurança, fidelidade, recusas e continuidade têm falhas eliminatórias; notas altas não as compensam. Profundidade não significa muitas tarefas nem resposta obrigatoriamente curta.

Entregue FATO / INFERÊNCIA / PROPOSTA, com trecho, causa confirmada ou hipótese, arquivo:linha, correção mínima sugerida, teste de regressão e dependência. Não aumente o prompt por reflexo, não crie voz paralela e não confunda o A/B reconstruído com prova de runtime ou produção. Termine no diagnóstico para revisão central.
```

Veredito deste índice: **PASSOU COM RESSALVAS** — fontes e resultados localizados; Core ativo, execução nativa equivalente e causalidade das falhas não estão comprovados por este índice. Nenhuma aprovação de voz ou publicação foi concedida por esta auditoria.
