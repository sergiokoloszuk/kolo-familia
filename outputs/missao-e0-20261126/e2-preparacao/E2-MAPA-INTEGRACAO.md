# E2 — mapa mínimo de integração do §4 aprovado

27/11/2026 · PREPARAÇÃO LOCAL · **PASSOU COM RESSALVAS para o mapa; candidata integrada, modelos, banco e produção não foram executados.**

## Autoridade e integridade

- O §4 foi aprovado diretamente por Karina em 26/11, confirmado pelo LEIA-ME. O cabeçalho antigo de rascunho permanece histórico e não revoga a aprovação. Aplicar ao banco continua condicionado ao ok do pacote E2.
- CONTRATO-APROVADO-SECAO4.txt contém somente o corpo instrucional aprovado, sem reescrita:13 parágrafos/2518 caracteres, SHA256 fd841123b753e755da566ddf032f544d2be0e5ed53ee2410df5c13f0ccb7a0e3. O framing antigo de status não é instrução do overlay. Não é um contrato concorrente.
- Fonte integral: PACOTE_CODEX_COMUNICACAO_v01.md, SHA256 64e52caacb61ac49600a06af463f7fb4f94421ef9f0c4483f4e8ac3b80205236. O rascunho de condução não aprovado não foi lido nem usado.
- Main comparada: 8a18707de242ca877842bf102b7dba08e47d1eaa. PR168: 9b3339848b82427c8e1fa5732652057c253fbd0e. Consulta somente por git show; nenhum fetch, checkout, merge ou inferência do cwd/main local antigo.
- E0 Core Admin v12: d11c8134f04e8b7a02c9b55bf725deda29776d03565ba28ceee1095b5d25c7a7. Não alterar seus bytes/versão, não semear outro Core nem reconstruí-lo integralmente de excertos. Overlay futuro é adição local declarada, não mutação da E0.
- Staging autorizado: C:/Users/karin/.codex/visualizations/2026/11/23/01a2072a-7294-7d60-9ffa-553f2e30788b/e2-preparacao. Destino oficial após revisão/cópia por root: C:/Users/karin/.codex/worktrees/ayla-conhecimentos-v01-20261126/Kolo Família/outputs/missao-e0-20261126/e2-preparacao. A cópia deve preservar hashes e tentativas anteriores.

## Caminhos e menor integração futura

| Caminho | Base8a / proposta168 | E2 e limite |
|---|---|---|
| Web conversa | Núcleo em código;168 coloca APOIO_AO_ADULTO em PRINCIPIOS. VOZ_CONVERSA segue montagem própria. | Core Admin publicado não muda esse caminho. Overlay local deve consumir o MESMO corpo aprovado, com hash no pedido. Reconciliar instruções antigas, sem outra redação Web. |
| WhatsApp oficial / Admin | E0 usou Core Adminv12 em todos os turnos, sem fallback. | §4 exato como overlay local explícito sobre v12. Só depois do ok E2 planejar versão/publicação no domínio existente. Não chamar o override de Core ativo. |
| Fallback experimental |168 importa apoio e shared safety em experimental-prompt.ts:35,388. | Preservar bindings e testar fallback separadamente. Sua alteração não comprova mudança do Core Admin. |
| Legacy / botões / Plano | Núcleo/VOZ_LIMITES_E_FRONTEIRA com montagem própria;168 troca atalho CVV por shared safety no texto cheio. | Preservar proteção; conferir pedidos por caminho. Conversa testada não prova todos os artefatos. Capacidade, botão e recibo são dependências. |
| BPs / fontes |168 propõe crença apoiada no relato, tags editoriais seguras, falha de detalhe e minutas de2BPs. | E3 concilia com22 reescritas/14 ajustes/âncoras v04 em uma redação por ID. Não importar duplicatas nem mudar corpus na comparação de voz. |
| Rastro / tentativas |168 inclui turno_id/erro_na_consulta e log best-effort antes da geração. | Preservar correlação. Recuperado/enviado não prova aplicação correta; regenerações precisam ser contadas além do turno_id. Esse log não demonstra resolver a subcontagem E0. |

Se forem necessárias materializações no código Web e no Core Admin, ambas devem ter o mesmo texto/hash aprovado e controle de drift. Não criar biblioteca, skill de voz, contrato ou recuperador paralelos.

## Preservar seis linhas e segurança compartilhada do 168

Origem: diretrizes.ts:27–32 no commit168. SHA256 da constante de seis linhas: 4fffaa61511c50ea7552a2d5f143d4143593548de14f74f3345d64e017691dc7. É proposta de código preservada, sem promoção de status de PR/banco:

```text
Se a mãe estiver esgotada, acolha primeiro e reduza exigências; ajudar pode significar fazer menos agora.
Ao orientar a forma de falar, considere palavras, tom, momento e postura, e não apenas uma frase pronta.
Sustente limites com respeito e presença: acolher não significa permitir o que machuca nem abandonar o limite necessário.
Adapte a proposta à capacidade real do adulto, à sua disponibilidade e aos apoios que de fato existem.
Escolha a intervenção pertinente ao momento, sem transformar acolhimento, investigação ou orientação em um template obrigatório.
A Ayla não busca apenas modificar o comportamento da criança. Ela ajuda o adulto a compreender a situação, transformar sua própria forma de se relacionar e criar condições para o desenvolvimento da criança, respeitando as possibilidades de ambos.
```

| Linha | Conciliação com §4 |
|---|---|
|1–esgotamento/fazer menos | Parágrafo 9:redundância a preservar; não repetir como sermão nem inferir risco à vida só por cansaço. |
|2–palavras/tom/momento/postura | Parágrafos 3 e 7:preservar ensino concreto, com exemplos possíveis, não falas obrigatórias. |
|3–limite com respeito | Parágrafo 8:preservar compreender≠ceder, sem condicionar afeto/necessidade. |
|4–capacidade e apoios reais | Parágrafos 5 e 9:preservar; não afirmar que energia basta ou inventar co-cuidador. |
|5–sem template | Parágrafos 4 e 12:preservar; uma percepção não vira cota de parágrafos ou pergunta ritual. |
|6–relação/desenvolvimento de ambos | Parágrafos 1,6,8,9:preservar o foco relacional e reconhecer apenas capacidades efetivamente relatadas. |

SEGURANCA_COMPARTILHADA, diretrizes.ts:105–107 no 168, SHA256 76535ba13c084656c0c8a90b35bd32d40666b610f1562a9117ebe896f7d428b4. Preservar o conteúdo e o reuso em PISO/fallback/caminhos sem núcleo, sujeitos à prova E1. Clareza, escuta e redução não suspendem prioridade diante de perigo concreto. E2 não reescreve triagem, primeiros socorros ou protocolo clínico.

## Redundâncias e conflitos sem contrato concorrente

| Evidência | Conflito / sobreposição | Menor decisão futura |
|---|---|---|
|diretrizes8a:39–40 /168:49–50:necessidade profunda, PORQUÊ sobre cérebro e sequência acolhe→explica→orienta | Pode induzir mini-aula/emoção/causa presumida contra §4.168 não remove a regra. | Localizar no pedido e reconciliar a instrução antiga no pacote; não reescrever §4 nem presumir que adicionar texto vence outro comando. |
|recuperar8a:377:adulto provavelmente pensa +não corrigir | Contradiz reenquadrar crença expressa. | Preservar168:384, hipótese/apoio/no acusação. §4veda atribuir ideia não expressa; não dizer etiqueta interna nem proibir reenquadramento legítimo. |
|recuperar8a:376 /168:383:atividades já validadas | Validação global não é prova editorial/clínica; E0 teve fontes incompatíveis. | Dependência E3 por unidade. E2 não homologa a prática porque está no bloco. |
|formas8a/168:192,196:proíbe bullet único /uma pergunta | A primeira regra pode induzir ações extras quando §4 permite um passo/sóescuta. §4 não fixa número de perguntas. | Root concilia formato antes do ensaio; manter respiro/segurança, sem importar rascunho de condução ou candidatas antigas de coleta. Nada alterado aqui. |
|ia/prompt8a:90:em dúvida apenas CVV | Atalho não diferencia ambiguidade, cansaço e perigo. | Preservar substituição shared safety do 168 e depender da prova E1, sem chamar voz nova de correção ponta a ponta da segurança. |
|Core v12:170–172 e192–214 já têm hipótese/continuidade | E0falhou na aplicação apesar dessas regras. | Testar condução real/continuidade. §4é voz aprovada, não causa raiz exclusiva nem garantia de correção. |

## Dependências e limites

- Divergência textual a confirmar pela E3: §2.3 anuncia12 âncoras, mas enumera13 referências se TRA-01 e TRA-12 forem contadas separadamente. Conferir IDs/aliases antes de redigir, sem criar identidade extra. Isso não reabre a aprovação do §4.

- E3/Outra Codex: BPs/IDs/versões/faixas/condições e sobreposições. Não duplicar identidades; não aplicar MaterialA/confronto por esta preparação.
- K-SEG-01 a 07 retidas; apraxia, conteúdo de audição, marcos por idade e bilinguismo/COM-32 fora. Encaminhar avaliação de comunicação/audição/desenvolvimento no §4 não amplia conteúdo de audição.
- P2/Outra Codex: L06 T8 pede aproveitar bolhas existentes e recebe jogo novo; conferir gatilho lexical de brincadeira sem criar outra skill. A influência do gatilho ainda é inferência, não causa exclusiva.
- E1:triagem anterior ao acesso, continuidade de risco e primeira entrega. Shared safety preservada não prova essas portas.
- G02/G05/G06/UI:recibos, persistência, retomada de recusa/tentativa e capacidades dos botões. Core não salva nem concede capacidade por texto.
- Não incluir a mudança de deploymentEnabled/vercel.json do 168 no overlay de voz. Nenhum cron, pagamento, Stripe, landing, flag, PR, PEND ou código foi alterado.

**Produção comprovada por esta preparação: nenhuma.** PR168 foi lido no commit fixo; status atual de GitHub/painel não foi reconsultado. Ver plano e manifesto para a próxima revisão local, sem nova aprovação do §4 já dada.

