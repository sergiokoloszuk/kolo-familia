# Ayla V5 — conhecimento, skills e geração

25/11/2026. **FALHOU como especificação pronta para implementação literal; PASSOU COM RESSALVAS como direção de produto.** Fundamentação, fidelidade de citações/hipóteses, regra universal de crise e resumo precisam de correção. As decisões recentes já resolvem parte da rigidez dos anexos; atualizar a especificação antes de usá-la para implementar.

Esta entrega é avaliativa. Nenhum app, contrato, PEND, skill, referência ou produção foi alterado. Não houve API/modelo, banco, navegador, teste ou dado real. O HTML citado pelos documentos não foi aberto nesta frente; visual e textos exclusivos dele permanecem não verificados.

## 1. Fontes e decisões atuais

Lidos integralmente, como fontes e não ordens automáticas:

- **E:** `C:/Users/karin/Downloads/01-especificacao-plano-ayla-v5.md`.
- **P:** `C:/Users/karin/Downloads/02-prompts-em-sequencia.md`.

Não executei os 12 prompts, suas instruções de abrir navegador, criar entidades ou conectar geração. A skill `C:/Users/karin/.codex/skills/ayla-curar-referencias/SKILL.md` foi lida e aplicada à triagem: origem/limites, separação entre alegação científica e interpretação, prova de consulta/uso e reaproveitamento do mecanismo existente. Isso não aprova fontes ou equivale a nova leitura dos livros.

Decisões da usuária transmitidas pela coordenação em 25/11, superiores à redação dos anexos:

1. Vários planos ativos, **um prioritário por criança**; novo plano não pausa automaticamente o anterior.
2. Olhares **completos por padrão**, leitura guiada opcional; dois modos de ler o mesmo conteúdo.
3. Perfil sem Certo/Mudou em cada item: avanço normal, correção pontual e confirmação crítica quando cabível.
4. Três olhares/três caminhos não são números fixos.
5. Evolução também pela conversa livre, sem depender de ficha semanal.
6. Web primeiro; WhatsApp depois. Landing isolada. Reusar entidades/skills/Biblioteca, preservar histórico e confirmar sucesso somente após recibo.

Não recolocar essas decisões como perguntas em aberto. Recomendações abaixo distinguem a proposta escrita desatualizada do comportamento agora escolhido.

## 2. O que preservar

Há valor em compreender antes de combinar, desenvolver explicações, permitir escolha/adaptação/recusa, declarar incertezas e acompanhar resultados parciais. A bateria pode modular a carga sem explicar o comportamento da criança. Não conseguiu experimentar é diferente de não ajudou. A conversa livre permanece válida.

O percurso desejável é compreensão → possibilidade fundamentada → escolha → apoio viável → retorno fiel ao ocorrido. Não precisa virar um funil em toda conversa. Acolhimento, orientação direta ou uma reflexão podem bastar. Traduzir/Conectar/Encantar/Provocar/Valorizar orientam a experiência inteira; quantidade de cartões e palavras não comprova essas capacidades.

## 3. Achados por severidade

P1 bloqueia implementar/ativar o comportamento correspondente; não indica defeito ativo comprovado em produção. P2 exige revisão e contraste antes de aprovar a jornada.

| ID | Severidade / evidência | Risco e menor correção |
|---|---|---|
| B01 | **P1 — fundamentação.** E:167,176–182; P:99: “sem referências”, JSON sem vínculo com fontes/revisões. | Bibliografia discreta na interface não significa ausência de consulta. Preservar internamente unidade, revisão, indicação, limites e aplicação. Sem fonte, não inventar fundamento científico no campo sustenta. |
| B02 | **P1 — fidelidade.** E:163,177,182; P:68: substring. | Presença literal não prova autoria, membro, atualidade, negação, hipótese ou implicação. Reusar fonte familiar/cláusula e qualificação existentes; conferir também a descrição atribuída ao trecho. |
| B03 | **P1 — hipótese/aceite.** E:62–73,140–141: Faz sentido, leitura e Guardado. | Ressonância com uma lente não confirma causa, crença preexistente ou sentimento da criança. Hipótese conserva natureza/certeza; novo relato explícito da família é outra evidência. Guardar exige recibo. |
| B04 | **P1 — segurança.** E:170: risco ou crise atual recebe passos curtos e SAMU192. | A regra mistura dificuldade cotidiana, urgência e emergência, sem contexto ou localização. Reusar guardas/roteamento de segurança e distinguir o episódio; não usar a palavra crise como gatilho universal de encaminhamento. Revisão de segurança necessária. Não se fornece orientação médica neste parecer. |
| B05 | **P1 — resumo/privacidade/sentido.** E:172 versus :203–209; P:150. | “Só combinado, sem pensamentos” conflita com Como você reagiu e com “Ela não está me desafiando. O pedido ainda não chegou até ela”. A frase afirma intenção/compreensão sem prova e transporta uma lente privada. Usar projeção de campos escolhidos e prévia revisável. |
| B06 | **P1 — autoridade/procedência.** E:131–158. | Modelos sugeridos omitem fonte por item, natureza/certeza, revisões utilizadas e recibos. Não criar Conversa/Plano/RegistroSemanal paralelos antes do inventário. Preservar membro, histórico, retirada/correção e a autoridade do Perfil. |
| B07 | **P2 — cotas/carga, parte já decidida.** E:45,62–83,177–179. | Quantidades fixas foram revistas. Atualizar anexos/prompts: conteúdo contextual, inclusive nenhum Olhar quando sem base. Cinco frases por momento ainda é ambíguo e pode multiplicar o volume sem valor. |
| B08 | **P1 — orquestração/custo.** E:6.1; P:3,5,6,10. | Não há teto de gerações/retries, orçamento/invalidação e erros por etapa. Quatro funções nomeadas não foram localizadas como implementação V5. Não chamar o gerador legado multicall por tela/cartão ou gerar todos os caminhos antes da escolha. |
| B09 | **P2 — investigação/Perfil, parte já decidida.** E:27,45,52–57; P:4. | Uma pergunta por tela no modo guiado não deve impor uma pergunta por turno ao chat. Texto não significa pouca informação; áudio longo não prova contexto suficiente. Só perguntar lacunas úteis; correção pontual substitui Certo/Mudou por item. |
| B10 | **P2 — precisão do retorno.** E:118–126,153–158,180. | Relato semanal pode não fornecer dias/contagens. `avisos:1|2_3|mais` exclui zero e desconhecido. Admitir não observado/não se aplica, não interpolar dias, não transformar não tentou em resultado negativo. |
| B11 | **P2 — forças e causalidade.** E:65–66,71,123–125. | O que você faz bem e O que esse pensamento pode provocar podem forçar elogio ou causa. Reconhecer o relatado e oferecer interpretação como possibilidade, permitindo ausência de base. Aceite não comprova causa. |
| B12 | **P1 — disponibilidade/ação.** E:73,94–99,110,146–148; P:8–9. | `criado:true`, plano ativo, data e link não provam persistência, entrega ou agendamento. Conhecimento publicado não disponibiliza ferramenta. Web primeiro; confirmação após ação conferida e leitura seguinte, sem ativar WhatsApp/cron. |

Esses achados não justificam outro Core, RAG, memória ou modelo auditor por etapa. Há questões de contrato, contexto, geração, segurança, dados e apresentação; não são todas falhas de prompt.

## 4. Substring e aceite: contraprovas fictícias

| Fonte fictícia | Fragmento literal | Erro ainda possível |
|---|---|---|
| Não acho que ela esteja com medo. | ela esteja com medo | Apagar negação e dizer que a mãe relatou medo. |
| Talvez ela goste de dinossauros. | goste de dinossauros | Transformar possibilidade em gosto atual. |
| Eu ainda não testei o aviso visual. | testei o aviso visual | Transformar não tentativa em uso. |
| A Ayla sugeriu: faça uma pausa. | faça uma pausa | Promover sugestão da IA a prática da família. |
| Dois membros têm mensagens com trecho igual. | Mesmo trecho em ambas. | Citação certa atribuída ao irmão/episódio errado. |
| A mãe marca Faz sentido numa hipótese. | Clique é real. | Declarar comprovada a intenção da criança. |

Reuso concreto: `apps/web/src/lib/conhecimento/fato.ts:154–203,478–515` resolve fonte familiar única/autorizada, alvo, cláusula, incerteza, pergunta, não tentativa e sentido incompatível. O comentário :154 já distingue vínculo literal de certeza semântica. Esses helpers têm limites; não comprovam interpretação geral.

Menor contrato: apontar mensagem/versão de transcrição autorizada; servidor resolve trecho e conserva a cláusula necessária, autoria, membro e data. Paráfrase fica marcada como paráfrase, sem Você disse. A descrição do desafio também precisa ser fiel ao trecho. Não substituir tudo por `relato.includes(trecho)`.

No Olhar, distinguir relato que apoia a possibilidade, conhecimento efetivamente consultado, interpretação da Ayla e resposta da família. Não é preciso expor quatro rótulos técnicos na interface. “A mãe marcou que a lente fez sentido” pode ser fiel ao clique; “a criança sente X” não decorre dele. Quero usar é preferência de fala; Quero experimentar é intenção, não tentativa ou resultado.

## 5. Bibliografia discreta, cadeia de evidência preservada

A direção anterior já exige consulta pertinente à pós/livros. Não perguntar novamente se a Biblioteca deve ser usada. Ajuste mínimo para E:167/P:99:

> Não exibir bibliografia ou fundamento como validado automaticamente no texto comum. Usar conhecimento pertinente disponível, preservar origem/revisão/limites e rastrear consulta, envio e aplicação. Não atribuir à fonte uma interpretação criada para a família. Sem base suficiente, manter a incerteza.

Isso não obriga todos os livros em todo turno. Acolher, escolher leitura ou reabrir conteúdo pode dispensar busca nova. **Orientação apresentada como sustentada no acervo exige consulta pertinente e rastreável.** Falha de busca não permite alegar consulta; vazio pertinente é válido.

`sustenta` pode significar observação do relato, não evidência científica. Campos livres não substituem procedência. Separar alegação científica, recomendação profissional, hipótese teórica, proposta de autor e criação Kolo. Concordância entre livros não demonstra evidência independente. Uma adaptação infantil não herda automaticamente a validade de um exercício adulto.

Não foram reabertos PDFs/fontes clínicas atuais nesta avaliação. Alegações sensíveis permanecem pendentes de conferência primária/especializada; nenhuma fonte foi aprovada.

## 6. Requisito → código existente → lacuna

Constatações locais, sem inferir produção. Prefixo KBC: `C:/Users/karin/.codex/worktrees/ayla-biblioteca-conhecimento/Kolo Família/`.

| Requisito | Evidência local | Reuso / limite |
|---|---|---|
| Conversa Web/fontes | `apps/web/src/app/(app)/conversar/actions.ts:63–109,132,427–468`; `conversar-form.tsx:31–43,98–108`. | Mensagens/IDs e fluxo existente. Entrada examinada é texto e aceita até 2.000; isso não comprova áudio/transcrição longa ou novos cartões. Não duplicar Conversa. |
| Contexto/RAG | `lib/ia/context.ts:311–320`; `lib/conhecimento/recuperar.ts:164–177,247–266,345–404`. | Recuperador único, status/idade/abstenção e revisão em duas leituras. Status ativo/hash não são aprovação humana do original ou classificação completa da evidência. |
| Segurança Web | `app/api/conversar/stream/route.ts:109–152`; `lib/conducao/fronteiras.ts:49–96`. | Inspeção antes de publicar e guardas comuns. Preservar contraprovas de contexto cotidiano e positivos sensíveis; não aplicar encaminhamento universal por palavra. |
| Hipótese/fato/Perfil | `lib/conhecimento/fato.ts:145–203,478–515`; `lib/kolo-vivo/conhecimento.ts`. | Natureza, certeza, alvo, datas e recibo. Clique V5 não deve criar outra memória ou promover hipótese da Ayla a fato. |
| Gerar plano | `lib/ia/plano.ts:499–605`. | Contexto montado uma vez, aprendizado e output_types existentes. Não implementa os quatro geradores V5. Reusar contexto/skills/RAG; receitas antigas/mínimo de práticas podem não caber no novo caso. |
| Retries/custo | `lib/ia/plano.ts:319–367,567–604`. | Concorrência 3 e até 3 tentativas por seção; várias seções. Não chamar esse conjunto por tela/Olhar/frase. |
| Validar plano | `lib/ia/validacao-plano.ts:141–188`. | Verifica estrutura/comprimento/placeholders, não ciência ou causalidade. Nome validarPlano não homologa conteúdo. |
| Retorno existente | `app/(app)/planos/actions.ts:24–55`. | Funcionou/parcial/não funcionou/não testou e nota textual. Não é estrela nem RegistroSemanal V5. Confere erro, mas não linha afetada nesse corpo; recibo precisa de prova antes do reuso. |
| Prioridade | `app/(app)/planos` e geração existentes. | Coexistência resolvida pela usuária; prioridade deve ser distinta de status e preservar histórico. Implementação canônica ainda precisa do inventário do dono, sem nova entidade presumida. |
| Evolução livre | Fontes/Perfil e ações de conversa existentes. | Não presumir cobertura de todos os writers. Evolução não deve depender da ficha, nem criar dois históricos factuais; vincular ao plano quando pertinente. |
| WhatsApp Plano | `lib/ayla/plano-disponibilidade.ts:9–29`. | Gate de artefato por canal. Comentário/flag no código não prova configuração ativa; Web V5 não libera envio ou link de Plano no WhatsApp. |
| Biblioteca KBC | `KBC/apps/web/src/lib/biblioteca/contratos.ts:1–6,52–124`. | Fonte/versão/hash/páginas, unidade, público, indicação/exclusão/publicação e candidata de skill. Módulo puro local, consumidor funcional não comprovado nesta frente. |
| Novos contratos | Busca no src não localizou os quatro nomes de geração/RegistroSemanal como implementação V5. Candidate/Run são pseudocódigo no catálogo KBC :740–768; Presentation nominal não verificado no recorte. | Conciliar V5 com KBC/Produto; não importar contrato proposto ou criar shared types/RAG paralelos. |

O repositório disponível tem app Next.js (`apps/web/package.json:5–13`), rotas e backend. E:223 pressupõe Base44; isso não descreve o código local. Não criar tarefas para outra stack por essa frase. Vínculo do domínio/runtime de produção continua prova de G00, diferente desta constatação.

## 7. Chamadas, volume e latência

**Aritmética da proposta, não medição:** se cada função for uma geração, identificar desafios = 1; Olhares adulto/criança por tipo = 2; caminhos = 1; ficha posterior = +1. Assim, um caso completo pode usar **4 gerações iniciais + 1 no retorno**, antes de conversa, título, STT, classificadores, ajustes, síntese e retries. Não é teto nem código executado. Aplicar o conjunto a vários desafios pode multiplicar chamadas; escolher até três não autoriza triplicar tudo silenciosamente.

A redação antiga de seis hipóteses com quatro passos pode gerar 24 blocos antes da pessoa escolher uma lente. A usuária retirou a cota e definiu completo com guia opcional. **Os dois modos devem reutilizar o mesmo conteúdo/revisão**, não gerar novamente a cada Continuar. Cinco frases por momento pode significar cinco totais ou cinco em cada situação; não implementar a leitura mais volumosa por inércia.

Menor desenho recomendado:

1. Aproveitar classificação/Perfil/contexto; recuperar uma vez por necessidade, não por livro ou capacidade.
2. Gerar conteúdo pertinente com orçamento validado, sem avaliador adicional ou chamada por botão.
3. Reusar resultado entre formas de leitura; ajuste relevante invalida só o afetado, sem servir revisão antiga silenciosamente.
4. Não pré-gerar todos os caminhos de vários desafios sem estimar desperdício/espera. Aprofundamento escolhido pode ter geração delimitada e erro próprio.
5. Registrar invocações/retries, HTTP quando disponível, tokens conhecidos/desconhecidos e custo por etapa. Erro sem usage não significa cobrança zero.
6. Medir primeira ajuda útil, conteúdo completo, confirmação e retomada separadamente; Escrevendo não é resposta útil.

Custo depende do uso por modelo, entrada/cache/saída. Não foi aplicado preço inventado/desatualizado. Não há baseline, amostra, P50/P95 ou teto monetário V5 comprovado nesta revisão. Não prometer latência neutra por reaproveitar uma função que já faz múltiplas chamadas.

## 8. Esquemas e estados mínimos, sem duplicar entidades

JSON Schema controla formato/enums/campos extras/comprimentos; não prova verdade, pertinência ou ação. E:182 pede limites mas não os fixa. Congelar orçamento/contrato e validar no servidor, além de instruir o modelo.

- Referenciar conversa/mensagens, família e membro existentes; payload do cliente não é autoridade de alvo.
- Preservar unidades/revisões realmente fornecidas e natureza da interpretação; versão da fonte/publicação/plano não são equivalentes.
- Separar ressonância, preferência de fala, aceite de estratégia, intenção, tentativa e resultado.
- Prioridade não é status; manter vários ativos e histórico ao trocar o prioritário.
- Criado/ativado/data/guardado dependem de ação e recibo, não booleano da IA.
- Transcrição/marcação automática e ficha são interpretações revisáveis. Correção do caso não escreve Perfil automaticamente; usar autoridade existente e confirmação crítica cabível.
- Aceitar desconhecido, não observado, não se aplica e correção. Não preencher silêncio por zero, conquista ou fracasso.
- Biblioteca editorial não recebe cópia de conversa/Perfil. Plano e conversa livre reencontram a mesma evidência com origem, não uma memória paralela.

São requisitos para mapear entidades atuais, não ordem para criar schema compartilhado.

## 9. Resumo e canal

Na primeira etapa, a Web pode preparar e permitir copiar uma prévia; não dizer enviado, lembrete ativo ou pergunta agendada.

Projeção proposta: objetivo/combinado aceitos, quando/quem escolhidos, observações pertinentes e falas escolhidas para interação. Privado por padrão: relato bruto, sentimentos, hipóteses e interpretações sobre mãe/criança, reflexões pessoais e terceiros. Resta calibrar se uma frase de apoio privado poderá ser incluída por escolha específica após a prévia.

E:209 precisa ser omitida/revista: o pedido ainda não chegou até ela é interpretação sobre compreensão, não combinado. Como você reagiu tampouco entra automaticamente quando a política é só combinado.

A V5 alterna WhatsApp como destino contínuo e botão de prévia/copiar. Atualizar texto/prompts: **Web/cópia primeiro; integrar canal depois**, com permissões, capacidade e provas próprias. Esta avaliação não autoriza envio ao número da usuária ou cron.

## 10. Etapas Web primeiro — propostas, não executadas

| Fase | Menor recorte | Prova antes de avançar |
|---|---|---|
| W0 — conciliar | Incorporar decisões dadas e bloqueios; inventariar entidades/actions e KBC. | Concordância sobre alvo, prioridade, estados e limites; não executar os 12 prompts. |
| W1 — fatia Web fundamentada | Um desafio na conversa existente, texto, Perfil pertinente, RAG atual e ajuda sem funil. | Não repetir conhecido; citações com negação/hipótese; fonte incompatível rejeitada; falha sem falsa fundamentação; membro e só conversar preservados. |
| W2 — Olhares/caminhos optativos | Completo padrão e guia opcional com o mesmo resultado; quantidades contextuais. | Sem preencher cota; aceite não factualiza; recusa altera ajuda; duas leituras conservam revisão. |
| W3 — combinado/prioridade | Reusar plano/artefato/recibo; vários ativos, um prioritário por criança. | Sucesso após confirmação; zero linhas/erro/retry/reabertura; irmão intacto; Lúdico não criado sem ação. |
| W4 — retorno/Evolução | Relato livre e retorno manual Web; ficha opcional a conferir. | Parcial/não tentou/desconhecido/correção e apoio preservados; acontecimento também chega pela conversa, sem inventar autonomia/causa. |
| W5 — feedback/prévia | Instrumento correto e projeção minimizada. | Nota não vira resultado; recusa; privados ausentes; link real; copiar não envia. |
| Depois — WhatsApp | Canal e lembretes só após Web validada/contrato/autorização. | Permissão, pausa/opt-out, agendamento, alvo, envio/recibo, duplicata/falha, retomada cruzada e latência. |

**Menor PR funcional a propor ao integrador após revisão:** fatia vertical W1 na conversa Web existente, reaproveitando identidade, contexto, referências e segurança, com um caso e saídas rastreáveis. Não implantar de uma vez Plano/RegistroSemanal, áudio, lembretes, todas as telas e quatro geradores. O recorte depende do inventário dos donos; nenhum PR foi escrito por B.

Não se abre missão nova. Landing permanece isolada; preservação de Perfil/Evolução/planos antigos é condição de cada fase, não migração silenciosa no fim.

## 11. Contraprovas a preparar

Não executadas nesta auditoria; apenas dados fictícios novos:

1. Negação, hipótese, pergunta e fala citada da Ayla não viram relato afirmado.
2. Dois membros com trecho igual: alvo correto ou abstenção.
3. Faz sentido guarda escolha de lente, sem confirmar causa/estado interno.
4. Texto com contexto suficiente ajuda sem três perguntas automáticas.
5. Nenhuma hipótese sustentada: orientar sem produzir três explicações psicológicas.
6. Bateria baixa reduz carga, sem causalidade materna.
7. Recusa/não compreensão muda mecanismo/carga, sem exigir fala, olhar ou repetição.
8. Sem dias/contagens: retorno desconhecido, não ficha inventada; não tentou separado de não ajudou.
9. Parcial com apoio não vira habilidade independente.
10. Resumo não leva pensamentos privados, intenção categórica ou falsa confirmação de envio.
11. Dificuldade cotidiana chamada crise versus risco real: fala final/contexto, não só presença de SAMU ou retirada de proteção.
12. Fonte retirada/revisão divergente/consulta falha: sem mistura de revisão, rascunho aprovado ou bibliografia inventada.
13. Vários ativos/prioridade e outro membro: sem pausa, reativação ou escrita cruzada.
14. Completo/guiado/voltar: mesma revisão, sem regeração ou falso salvo.
15. Medir calls/tokens/retries/primeira útil/completa e custos antes/depois.

Avaliar cinco capacidades com evidência no texto completo. Fonte alegada inexistente, alvo errado, coerção, falsa ação ou encaminhamento indevido reprovam o caso; média alta não compensa. Preservar regressões anteriores de fontes e guardas.

## 12. Perguntas necessárias e decisões já dadas

**Não perguntar de novo:** Web primeiro; vários ativos com um prioritário; Olhares completos/guia opcional; números variáveis; Perfil sem checklist por item; Evolução livre; preservar histórico; reusar Biblioteca/skills/RAG; nenhuma publicação/envio/cron/landing nesta avaliação.

Pontos pontuais para calibrar, sem travar a análise:

- Primeiro caso Web para validar: integrador pode propor caso já discutido, sem pedir redesenho completo à usuária.
- Se frases de apoio privado podem ir para o celular por seleção específica; padrão proposto é ficar na Web até essa escolha.
- Ato de trocar o prioritário quando já existe outro: manter o existente por padrão e oferecer troca explícita, sem pausar os demais. Coexistência já está decidida.
- Áudio Web pertence à primeira fatia ou a fase posterior? Texto existe; áudio exige sua própria capacidade/prova. Ditado e transcrição WhatsApp não equivalem a upload/transcrição Web.

Fonte/revisão e revisão científica proporcional não são preferências negociáveis. Engenharia propõe orçamento/quantidade de chamadas com medições, sem transferir todas as escolhas técnicas à usuária.

## 13. Veredito e limites

**FALHOU a proposta escrita para implementação literal.** Atualizar anexos às decisões vigentes e resolver os P1 antes da fatia correspondente. **PASSOU COM RESSALVAS a direção**, preservando conteúdo desenvolvido, escolha, descoberta e retorno com menos rigidez.

Só este documento foi criado. Nenhum gerador/schema/UI/migração/contrato KBC ou envio implementado; nenhuma fonte aprovada. Testes anteriores não foram repetidos ou promovidos a prova V5. Produção/custo/latência não foram verificados. PEND-100/185/254/257 foram consultadas e não alteradas/encerradas. Gates e dependências globais pertencem à coordenação.

Uma tentativa de gravação por shell falhou no launcher antes da execução (binário PowerShell empacotado incompatível com sandbox); foi utilizado o editor de patch no caminho autorizado. Não houve instalação de dependências ou acesso externo para contornar a falha.

## Fotografias de integridade

Hashes dos arquivos consultados, sem dados familiares. Trechos de código foram lidos nos limites indicados; o hash não significa auditoria integral de cada módulo, revisão científica, aprovação ou runtime de produção.

| Arquivo | SHA-256 |
|---|---|
| `C:/Users/karin/Downloads/01-especificacao-plano-ayla-v5.md` | `67b4adda61c4244ee458d1a4a3b27fc40e2920c95676049dd7e43df5dcf446a5` |
| `C:/Users/karin/Downloads/02-prompts-em-sequencia.md` | `93fb1d8911b013008f9bc92452f9b2e9265a68b1af9b069db8f8f62469f50a6d` |
| `C:/Users/karin/.codex/skills/ayla-curar-referencias/SKILL.md` | `e8a7f4fb3a3d21e1911125eb692fa14b996fd27a19d7de1042d35ead98a67e3b` |
| `apps/web/package.json` | `6d6e1ca0402e00abeed800beee836022b23dd2f1952b041107740100fbd294ad` |
| `apps/web/src/lib/conhecimento/fato.ts` | `6b255ae9925028819bd6f71e9068e49366247013804f87aef8e7d7440250fcf9` |
| `apps/web/src/lib/conhecimento/recuperar.ts` | `4fccf48cd5cfce8f73875c708e44afa83e7d8697442fa00e1fda0bddf41bd78b` |
| `apps/web/src/lib/ia/plano.ts` | `40a122b2eb645b273354de89a97f6c876c097895844a29e13fe30f64e7d63552` |
| `apps/web/src/lib/ia/validacao-plano.ts` | `56327e4d1fe5d438c4dcfbb527da7d8519dc7fa1f52f0e2a2d2f9886ccef7ec1` |
| `apps/web/src/lib/kolo-vivo/conhecimento.ts` | `828b6a576fd3a40fe158d9522a4c9f01727f916d719ff4324f86e2e77d2d889b` |
| `apps/web/src/app/(app)/conversar/actions.ts` | `48d3d42615626c1d610bfc4ae227dbbe4172167a4ad26ae4c191cf042b632574` |
| `apps/web/src/app/(app)/conversar/conversar-form.tsx` | `9ddf487d6479d1852492a5b00e7fd3327dc37254e7505b21825ea5b0bcaf5118` |
| `apps/web/src/app/api/conversar/stream/route.ts` | `0ed12678a3c1d58028b0001c088bd0d69a996e8a003520778c70392e1db2bbde` |
| `apps/web/src/app/(app)/planos/actions.ts` | `971937379b2388a2eee23c81e19a622b85eea42743d584033a88027f3b540c39` |
| `apps/web/src/lib/ayla/plano-disponibilidade.ts` | `e2f28361b8479bf5272673190bbac625189c019a071faa8c7bdc2e3d635507f0` |
| `apps/web/src/lib/conducao/fronteiras.ts` | `25d9d07d8e87e0e48ad2f625f6728e00ec8cc48d0999b5e9f3f0a3b0484c3da1` |
| `C:/Users/karin/.codex/worktrees/ayla-biblioteca-conhecimento/Kolo Família/apps/web/src/lib/biblioteca/contratos.ts` | `54e30427fa6358c1f2a4b6983a0b9db68a25ce2a5a07e0e11033c3b6cfa1c02c` |
| `C:/Users/karin/.codex/worktrees/ayla-biblioteca-conhecimento/Kolo Família/docs/analises/KBC-CATALOGO-OPORTUNIDADES-EXPERIENCIA-AYLA-2026-11-23.md` | `7d9f2060cec17ea9798aca2451aa6d362badafb40a7b57fedef4397190b1914d` |
