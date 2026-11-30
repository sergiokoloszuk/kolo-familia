# G03 — investigação agrupada, áudio e capacidade por canal

23/11/2026. Frente B, **INVESTIGAR/PROPOR**, somente leitura de código/pendências e este documento. **PASSOU COM RESSALVAS para o mapa e recomendação; comportamento integrado e produção não comprovados.** Não altera Core, app, configuração, testes, mídia, referências ou fichas centrais.

## Resultado para a candidata local

Recomendo permitir **poucas lacunas decisivas do mesmo desafio numa mensagem**, quando respondê-las juntas muda a orientação. Ler Perfil/histórico antes; não impor quantidade fixa nem transformar em anamnese. A família pode responder parcialmente, fora da ordem ou dizer que não sabe. Depois, integrar as respostas e oferecer explicação e orientação desenvolvidas; não repetir outra bateria nem reduzir profundidade a uma só frase/ação. Segurança imediata continua antes da investigação.

O convite de áudio depende do canal/capacidade, não da presença de “áudio” no Core. **No Web examinado, convidar resposta escrita; no caminho WhatsApp examinado, texto ou áudio de entrada. Não prometer resposta falada.** Alterar apenas o Core deixa conflitos reais de system e de metadados, descritos abaixo.

## Capacidades encontradas: código não é prova de produção

| Capacidade | Web — conversa autenticada examinada | WhatsApp — webhook/código examinado |
|---|---|---|
| Entrada textual | `conversar-form.tsx:39–53,113` envia `texto` a `criarConversa`; continuação em `[id]/resposta-streamer.tsx` chama `adicionarMensagemUsuario`. Schemas `actions.ts:63,109` aceitam string, até 2.000 caracteres. | `whatsappSender.ts:279–324` normaliza texto/legendas e mídia, com `midiaTipo`/URL. |
| Ditado próprio no navegador | **Não localizado** em `apps/`/`packages/`: sem uso de SpeechRecognition, webkitSpeechRecognition, MediaRecorder ou botão de gravação na conversa lida. Há textarea, não anexador de áudio. `next.config.ts:36` declara `Permissions-Policy: microphone=()`; header efetivamente servido não foi consultado. | Gravação é do aplicativo WhatsApp do usuário, não de um gravador Web da Kolo. Não confundir isso com recurso do site. |
| Anexar/enviar arquivo de áudio | Nenhum input/upload de áudio localizado na conversa e nenhum endpoint de áudio Web ligado a ela. Upload de imagem de desenho em outra área não comprova anexos na conversa. | Parser aceita `audio.audioUrl`/URL de mídia; áudio sem URL e sem texto não é conteúdo legível e pode ser descartado antes do modelo. Isso limita a abrangência do fallback atual. |
| Transcrição recebida | Texto ditado externamente pelo teclado/OS, se existir no aparelho, chega como texto comum; não é anexo, serviço de transcrição ou capacidade controlada pelo app. Não foi testado aqui. | `api/ayla/webhook/route.ts:103–139`: áudio puro com URL → `transcreverAudio` → substitui `inbound.texto` → `processInbound`. `transcribe.ts:23–73`: baixa arquivo e envia multipart a Whisper (`whisper-1`) com dica de idioma. Só o texto transcrito segue ao cérebro conversacional. |
| Responder/enviar áudio | Nenhum TTS, áudio gerado ou player de resposta localizado nesse fluxo. Stream é texto. | Sender examinado expõe texto, botões e documento (`whatsappSender.ts:50,106,155`), não função de áudio/TTS. Não localizei send-audio, enviarAudio, audio/speech ou síntese de voz nos fontes inventariados. Integração externa fora do checkout não foi auditada. |
| Prova operacional | Sem UI/aparelho/header real; não afirmar que já atende áudio em produção. | Sem envio, rede, credencial ou runtime do webhook consultado nesta frente. O caminho existe em código; destino/instância efetivos permanecem prova G00. |

O comentário em `transcribe.ts` de que rodar em `after()` não afeta latência percebida não é evidência: o ACK rápido do webhook é distinto da primeira resposta útil, que espera download/STT/processamento. Os timeouts de download/transcrição não medem P50/P95 e não autorizam prometer compreensão instantânea ou qualquer duração de áudio.

## O que o modelo recebe sobre canal e capacidade

| Caminho | Evidência no pedido montado | O que não deve ser presumido |
|---|---|---|
| Web `engine.ts:143` → `assemblePrompt` / `buildSystemTextConversa` (`prompt.ts:203–229,516`) | System identifica “DENTRO do app (não é WhatsApp)” e formato Web. Reúne núcleo de condução e lentes de skills. | Não recebe contrato formal de gravador/anexo/STT/TTS pelo código examinado. “canal:web” em rastro/telemetria não é automaticamente uma capacidade enviada ao modelo. |
| Experimental WhatsApp `experimental.ts:1259–1277,1337–1420` | System tem Core → contexto → DNA → repertório e demais notas; `FORMATO_WHATSAPP` identifica explicitamente WhatsApp e entra no bloco final de formato. `messages` recebe `params.mensagem` como texto. | `origem:"conversa"/"simulador"` não é um enum de capacidades de mídia: também controla jornada/telemetria. A presença de texto não informa ao modelo, por si, se veio de áudio. Simulador usa formato WhatsApp e não homologa o Web. |
| WA fallback `responder.ts:436–446` | Recebe núcleo compartilhado + `FORMATO_WHATSAPP`, contexto e texto; imagens têm caminho específico por `imagemUrl`, distinto do áudio transcrito. | Não há contrato genérico conferido de “entende qualquer mídia”. O modelo não recebe o áudio original nessa transcrição nem prova de tom, entonação, emoção vocal ou autoria clínica. |

Não localizei um bloco comum explícito do tipo “pode receber áudio / só recebe texto / pode enviar áudio”, passado por ambos os montadores. Isso é uma lacuna de contrato, não autorização para criar outro mecanismo. Na futura implementação, o próprio montador de canal já existente pode informar capacidades efetivas de modo determinístico, sem chamada LLM extra; nomes/forma dependem de revisão do dono. Até lá, a candidata deve ter comportamento conservador quando a capacidade não estiver clara.

**Pedido efetivamente capturado, distinto da leitura de código:** conferi os 16 pedidos ao produtor nos JSONs finais [V1](../../outputs/ayla-g03-c2-20261123/v1/simulacoes.json) e [r2](../../outputs/ayla-g03-c2-20261123/v2-r2/simulacoes.json). Todos contêm `# Formato (WhatsApp)`, a regra literal de pergunta única e a afirmação genérica “Áudio e imagem você consegue entender”. Nenhum desses requests tem chave de topo de canal/capacidade/modalidade de áudio; a identificação observada é textual no system, sem declaração explícita de gravador/anexo/envio de áudio. São pedidos históricos do A/B congelado, não da futura candidata agrupada. **Não há captura nova equivalente de pedido Web nesta auditoria**: para Web a evidência é montagem no código, sem completar a lacuna com inferência de produção.

## Conflitos além do Core

| Fonte / caminho | Regra encontrada e alcance real | Consequência para investigação agrupada |
|---|---|---|
| `conducao/formas.ts:192` | `FORMATO_WHATSAPP`: “No máximo UMA pergunta por vez”. É injetado no experimental e fallback; fica no formato final do experimental. | Alterar §8 do Core sozinho mantém proibição posterior no system. Fazer exceção contextual coerente é decisão dos donos; não apagar segurança/recusa de anamnese. |
| `ia/prompt.ts:453–459`; `ayla/responder.ts:564` | Bloco Base 2 manda transformar bifurcações em raciocínio e fazer no máximo uma pergunta. Entra quando há Base 2; não é injeção universal em todos os turnos. | Um grupo legítimo pode ser comprimido em um turno adicional por essa instrução, mesmo após mudança do Core. |
| `ayla/responder.ts:656` | Nota do turno: orientação segura agora e “No máximo UMA pergunta”; usada no fallback. | É outro dono textual da restrição, separado do experimental. Não chamar correção do experimental de correção dos dois caminhos. |
| `conducao/diretrizes.ts:183,371–373` | Núcleo compartilhado mantém limite de uma pergunta e direção antes/depois de uma pergunta indispensável. Ao mesmo tempo critica cinco turnos seguidos de pergunta única. | Há espaço conceitual para agrupar, mas a regra literal ainda conflita. Não abolir a fronteira clínica: perguntas não devem virar consulta de diagnóstico/tratamento. |
| `conducao/dna-especialistas.ts`, `BLOCO_DNA:139–179` | Não há proibição literal de várias perguntas no bloco atual. Usa dado observado, prioridade viável e hipóteses, mas sua descrição/princípios ainda têm linguagem de “um passo”. É injetado no experimental normal, fora do pós-trial. | Não atribuir ao DNA uma regra que ele não contém. Separar **um foco** de **uma só pergunta/uma única ação**; prioridade pode precisar de apoios e explicação. Cabe revisar coerência, sem multiplicar regras concorrentes. |
| `ayla/mini-investigacao.ts:34,202–295`; `experimental.ts:677,764` | Mecanismo existente determinístico, depois do Perfil; agrupa 2–3 faltantes, mas só temas `alimentacao`/`atividade` aprovados no código. Guarda risco/urgência, foco único e sinais; comunicação/regulação ficam fora. Bloco convida responder junto, inclusive áudio. Retomada manda orientar, sem nova bateria, porém exige UMA hipótese/UMA ação. | É recurso a reaproveitar/avaliar, **não agrupamento geral já pronto**. A direção nova não fica efetiva apenas pelo Core se a seleção continua estreita. Não portar convite de áudio cegamente ao Web nem tornar 2–3 quota obrigatória. Resposta parcial não deve ser apresentada como completude só porque chegou novo inbound. |
| `ayla/lacuna-decisiva.ts:632`; envelope/metadata `orchestrator.ts:4405–4610` | Escolha de lacuna descarta outras com motivo “uma pergunta por turno”; já há metadata de mini e múltiplos campos investigados. | Fala agrupada e rastreio de campos precisam continuar coerentes; “perguntou” não é “respondeu”. Reutilizar os contratos existentes sem criar memória paralela ou preencher Perfil por ausência de resposta. |
| `conducao/fronteiras-forma.ts:254–275,361`; `experimental.ts:1599–1624` | Detector marca mais de uma pergunta e instrução propõe refazer com uma. **No corpo atual do experimental, mesmo modo ativo apenas detecta/loga; não regenera.** Modo vem de variável não consultada nesta auditoria. Detector também reconhece menu de 3 itens, com limite distinto antes de valor. | Conflito potencial de classificação/observabilidade e futura ativação; não alegar que hoje esse código está necessariamente apagando perguntas. Exceção agrupada legítima não deve ser contada automaticamente como regressão; também não deve liberar menus intermináveis. |
| `prontidao-rotina.ts:198`, `rotina-guiada.ts:1042–1045`; `manual/modes.ts:187`; pós-trial/CRM | Regras próprias de coleta/confirmar artefato, contrato manual ou objeção comercial. Nem todas entram na conversa candidata; contratos manual podem ser apenas stubs. | Não expandir esta missão para artefatos/comercial nem remover regra específica para resolver uma contradição da orientação geral. Registrar alcance antes de tocar. |

PEND-251 registra precisamente que Core e decisão determinística de pergunta têm donos diferentes; seu critério antigo de pergunta única precisa ser conciliado com a nova decisão da usuária pelo integrador. PEND-218 mantém coleta texto/áudio no WhatsApp e revisão/geração visual no Web para artefatos; não comprova upload de áudio na conversa Web. PEND-215/G00 mantêm medição de áudio separada; este mapa não acrescenta prova operacional. Nenhuma ficha foi editada.

## Convites seguros e recomendação de §17

Convites candidatos, sem obrigar todas as respostas nem abrir vários temas:

- **Web:** “Para adaptar melhor a este desafio, faltam só estas informações. Pode responder tudo junto por escrito, do jeito que for mais fácil, e deixar em branco o que ainda não souber.”
- **WhatsApp com entrada de áudio disponível:** “Quero entender estas poucas coisas para adaptar melhor a ajuda. Pode responder tudo junto por texto ou áudio, na ordem que preferir, só o que souber.”
- **Canal/capacidade desconhecidos:** “Pode responder tudo junto em uma mensagem, só o que souber.” Não citar botão, microfone, anexo ou formato que não foi informado.

Texto recomendado para substituir a afirmação genérica de capacidade em §17, **somente proposta local**:

> Use apenas o conteúdo que o sistema efetivamente disponibilizou. Quando receber a transcrição de um áudio, trate esse texto como parte da conversa; não afirme ter analisado a voz, o tom ou algo que não veio na transcrição. Convide resposta por áudio apenas quando o canal permitir receber áudio; na conversa Web sem essa capacidade informada, convide resposta escrita. Receber áudio não significa que você possa enviar uma resposta em áudio. Imagem só pode ser comentada quando seu conteúdo estiver disponível para interpretação. Se a mídia não puder ser lida, diga isso com naturalidade e ofereça um caminho compatível para continuar, preservando o contexto já conhecido. Não deixe o formato resultar em silêncio nem invente o que aparecia no arquivo.

Fallbacks continuam distintos e devem ser preservados:

- **STT falha:** webhook já envia “Não consegui ouvir o áudio agora ... mandar de novo, ou escrever em texto?” e retorna antes de processar texto vazio (`route.ts:124–137`). Envio é best-effort; não chamar de entrega confirmada no aparelho.
- **Vídeo sem texto:** `orchestrator.ts:2895–2910,6491` envia recado honesto e permite descrição/áudio; não manda vídeo ao modelo como imagem. Com legenda, o texto pode seguir; isso não significa assistir ao vídeo.
- **Foto/arquivo ilegível:** §17 deve preservar recado e alternativa escrita; mencionar áudio só onde a entrada existe. Não garantir que todo payload inválido chega ao Core: mídia sem URL/texto pode ser descartada na normalização. Esse limite é diagnóstico, sem correção silenciosa.
- **Falha geral de contexto:** manter `TEXTO_NAO_CONSEGUI_AGORA` e a saída sem silêncio; não afirmar compreensão, salvamento ou ação inexistente para compensar a falha.

## Validação necessária, sem executá-la nesta entrega

Provar o pedido completo de cada canal, não só o Core: duas lacunas decisivas do mesmo tema; uma já conhecida; tudo conhecido; resposta parcial e “não sei”; correção sobre outro membro; urgência; cansaço sem desejo de investigar; narrativa longa agrupada. Depois das respostas, exigir orientação profunda e personalizada, distinguindo hipótese, escolhido, recusado, tentado e resultado. Não preencher o silêncio com certeza nem ampliar para todos os temas.

Para mídia, contrastar Web sem microfone/upload, eventual ditado externo, WA texto, WA áudio transcrito, STT nulo/timeout e vídeo/foto ilegíveis. Conferir convite, fallback, persistência da fonte e chegada ao próximo turno, sem mandar áudio real nesta auditoria. Nenhuma contagem de `?` ou teste textual sozinho substitui essa prova semântica. Medir latência quando houver integração; não adicionar modelo para escolher formato de resposta.

Fotografia dos fontes centrais lidos (SHA-256): `mini-investigacao.ts` `009de2769cca5250241431047aad80cb5f0f263f3b9432accc94f21c97f78dd7`; `formas.ts` `20a03d04027a7761d554db92e26ecb6dfd8a1681155771eb8595ab1c5a67d6cb`; `dna-especialistas.ts` `50dcd7af72e8d98895cea32000090e2b439f6b3a6096871bb5dff75c0fa64eb3`; `experimental.ts` `4838272ee3c5c74677a0c11266e616e18f6bea0b2a6183142e60549701209fb1`; `ia/prompt.ts` `a7a41f4ff5b426e841ba5b1b828deae28186a87af59787f4a894fc272d8130e5`; `webhook/route.ts` `c6420c56a505c3080723102af0a62580ab0abea0187b0b91f11d76bdf257a5fb`; `transcribe.ts` `cbab119e5be2552590fff56d6eb41f322da623fc9d2833e3580558ed2cfa2eca`; `next.config.ts` `2d6fcc5a57fedb659dece053533e0f5d33e909afb05dfd8c98025b60bdbf3d9e`. São hashes locais desta leitura, não versão em produção.

**Confirmado em produção:** nada novo. **Somente código/proposta:** caminhos e conflitos acima. **Pendente:** conciliação dos donos, implementação autorizada se necessária, testes integrados e revisão de Karina. Alterado só este novo documento; sem teste novo/modelo/rede/secret/env/produção/PEND. Esta auditoria não fecha G03/G07/G08 nem libera publicação.

## Adendo — revisão do formato candidato para a bancada agrupada

Lidos [formato candidato](../documentos-ayla/formato-whatsapp-AGRUPADA-CANDIDATO-2026-11-23.md), [metadados antes/depois](../../outputs/ayla-g03-agrupada-20261123/formato-canal-candidato.json) e Core v3 §§4/8/17. Validação documental com assertions, sem importar app ou chamar modelo, confirmou:

- `conteudoBase` é o literal atual de `FORMATO_WHATSAPP`; SHA da fonte `formas.ts` permanece `20a03d04…a67d6cb`.
- O candidato é **exatamente** a base menos a linha de pergunta única e o fragmento ` nem faça bullet único`; nenhuma outra alteração foi encontrada.
- Hash do literal base: `f2d811d21805cb68f70f48094111790dd2968bd9951095962193804a6bff9a6b`; candidato: `02499d26b3c899f482b7d5015a233a39ee2d9f2f803a219ffa8c67f82146c017`; arquivo: `a5a9ab163611bd37c100909dd2ad29e90ee4d9399aa2b1b5b7a9a2d54a0e97ec`. Conferem com a metadata.

**Parecer das duas remoções: PASSOU.** Respiro, bullets com separação/título quando cabíveis, sintaxe WhatsApp, prosa em urgência/desabafo, acolhimento específico, preservação da ressalva de segurança, limites clínicos de apresentação e proibição de falso salvamento continuam idênticos. Permitir um único bullet não manda comprimir vários cuidados nele. A linha retirada também dizia não encerrar obrigatoriamente com pergunta; esse princípio permanece explicitamente no Core v3 (“Não termine toda resposta perguntando”), portanto não foi eliminado do pacote candidato. Não foi removida a checagem curta de risco em desabafo; não interpretar investigação agrupada como autorização para anamnese durante crise.

**Ressalva bloqueante para interpretar a bancada como política agrupada sem conflito:** `lacuna-decisiva.ts:902`, usado por `experimental.ts:764–769` quando não há mini, ainda injeta o bloco real:

> Se ainda faltar UMA coisa para orientar melhor [...] Nunca pergunte mais de uma coisa.

Isso não é apenas comentário ou metadata. Conferi os pedidos históricos completos do pacote fefa: **8/8 de r2 e 7/8 de V1** continham `<lacuna_decisiva>` com essa proibição. Em r2 mercado2/4 o rótulo era “Gatilhos”; em comunicação1–4, “Contato visual e gestos”. Nenhum desses oito pedidos r2 continha o bloco ativo `<mini_investigacao>` ou sua retomada; a mera menção ao nome no envelope não foi contada como ativação. O formato novo sozinho não remove essa outra instrução. Para o novo corpus, verificar os pedidos efetivamente preparados/gerados antes de atribuir sucesso ou fracasso ao Core v3; se houver override dessa nota, ele também precisa ser declarado e auditado. Não alterar esse código ativo nesta revisão.

Outros limites remanescentes do caminho experimental, com graus diferentes:

- O envelope diz que `campos_investigados` com 2–3 chaves só pode existir dentro da mini; fora dela manda `[]`. Diz expressamente não alterar a fala/número de perguntas, portanto **não é outra proibição textual de agrupar**, mas a coleta agrupada geral não terá, por isso só, rastreio completo ou continuidade persistida. A bancada não usa writers; não homologar esses comportamentos.
- A mini determinística continua restrita a alimentação/atividade e tem suas próprias instruções de UMA hipótese/UMA ação na retomada. Não será correto tratá-la como prova de agrupamento geral em mercado/comunicação. Sua ausência não exclui a presença da lacuna única acima.
- `notaDeProporcao` permanece depois do formato: orientação/técnico preservam profundidade, enquanto respostas mínimas/continuação curta ainda recebem referências 350/500 caracteres. São referências, não corte executável. Conferir efeito em respostas parciais sem atribuir eventual concisão ao literal candidato apenas. O produtor mantém `maxTokens:1200`; conferir conclusão/finish_reason, sem inventar capacidade ilimitada.
- A rede de forma continua podendo sinalizar perguntas/menu; no corpo atual experimental não regenera mesmo em ativo. Sem consultar env, não afirmar modo de produção nem falha de forma por pergunta agrupada legítima.
- Base 2 e regra de turno do **fallback**, Web, fluxos de artefato e pós-trial mantêm limites próprios, porém não são automaticamente injetados nesta bancada que chama `responderExperimental` e recusa executar fallback. Não usar resultados dessa simulação para dizer que tais caminhos foram corrigidos.

Na leitura do script `g03-agrupada-simular.mjs` feita neste adendo, o override de formato anunciado por D **ainda não constava** do fluxo capturado; a preparação lida também antecedia essa intervenção. Isso é estado em elaboração, não falha do executor já concluída. Antes de qualquer execução, conferir fonte/versão final do script, release e hash dos dois formatos. O braço B passa a testar **Core v3 + formato candidato**; não atribuir a diferença a Core isolado. A prova deve mostrar a presença do formato certo exatamente uma vez, ausência da regra retirada e transparência de qualquer outra substituição, mantendo contexto/repertório/biblioteca e código ativo intocados.

**Veredito desta revisão de proposta: PASSOU COM RESSALVAS.** As duas remoções são mínimas e preservam segurança/legibilidade; ainda não há comprovação de pacote agrupado sem a nota contraditória da lacuna, de override final, de geração ou de aprovação humana. Este adendo não libera execução/publicação, não altera candidato/fonte/PEND e não afrouxa fallback de mídia ilegível.
