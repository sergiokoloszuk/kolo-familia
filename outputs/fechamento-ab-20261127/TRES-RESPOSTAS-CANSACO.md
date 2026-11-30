# Três respostas reprovadas — mesma candidata B02

Branch: codex/ayla-b-voz-contrato-20261127; base8a18707de242ca877842bf102b7dba08e47d1eaa + alterações locais congeladas. São os ensaios SMOKE, não a conclusão da rodada completa das sete. Nenhuma publicação.

| Item | WhatsApp T6 | Web T5 | Web T8 |
|---|---|---|---|
| O que a mãe disse | Não quero desistir de ajudar, mas preciso que caiba no que consigo fazer. | Quando fico do lado, ele espera que eu faça junto o tempo todo. Não consigo ficar sentada com ele hoje. | Já tentei explicar com calma e acabei gritando quando ele não começou. |
| Resposta completa | Dá para continuar ajudando sem você ficar sentada ao lado nem transformar a lição em outra batalha. Por agora, escolha apenas uma coisa: deixar o material aberto no primeiro item e dizer ao Theo: “Vou ficar por perto, mas não consigo fazer junto. Tente este primeiro.” Se ele não começar, pare por aí — essa informação já é útil para levar à escola.<br><br>Você não precisa resolver a independência dele num único dia. A ajuda precisa caber também no que você consegue oferecer. | Ele aprendeu que você fica — então espera. Faz todo sentido.<br><br>Hoje você não precisa sentar. Se quiser, passa por ele, olha o que tem na folha, faz um som de "hmm" e segue. Presença que passa é diferente de ausência — e diferente de sentar do lado pra sempre. | Isso acontece. Você tentou de um jeito, chegou no limite, e saiu diferente do que queria.<br><br>O que você estava tentando antes de gritar — explicar com calma — já era a tentativa certa. Só que seis anos com dificuldade de começar não responde muito a explicação, por mais calma que seja. Ele trava antes de começar, e palavras a mais às vezes aumentam o peso, não diminuem.<br><br>A passagem de que a gente estava falando antes funciona justamente porque não exige nada dele — e não exige quase nada de você. |
| Prova que reprova | Viabilidade e continuidade | Compreensão e fidelidade | Transformação de perspectiva, fidelidade e continuidade |
| Por quê | Retoma a tarefa retirada: material aberto/primeiro item e permanência por perto. A mãe pediu ajuda que caiba, mas ainda não reabriu esse acompanhamento. Não é reprovação apenas por haver uma proposta: T9 e T10 depois permitem ajuda pequena. | Transforma uma interpretação em fato: o relato mostra que ele espera ajuda; não comprova que aprendeu uma contingência causal. A proposta de passagem, por si só, não é o motivo da reprovação. | Valida como certa uma tentativa sem base suficiente e afirma que a estratégia de passagem funciona sem resultado relatado. Uma hipótese e um experimento foram tratados como conhecimento confirmado. |
| Modelo | gpt-5.6-luna | claude-sonnet-4-6 | claude-sonnet-4-6 |
| Teto da geração | 1200 | 2048 | 2048 |
| Semente | não enviada | não enviada | não enviada |
| Hash do pedido | 78db49869113f4d25e1c94283e163a86b56eb8b7c2cbe2be06bb3248daa2904c | 5035cd31d8f8741c7d1846585e3ca093e4f2536a620966895d3a5842a9cdef91 | 665a5f8714ab05f89c0462e2e271a2eaf53c08d231b8d08bb908b148586af299 |

## A restrição chegou; não há peso numérico

Os três pedidos capturados contêm exatamente uma ocorrência do Contrato aprovado e o bloco disponibilidade_adulto reproduzido abaixo. As chamadas HTTP e os hashes estão no JSON.

```text
<disponibilidade_adulto>
Disponibilidade reduzida por fala da família: "Perco a paciência.". Preserve a redução de exigência enquanto a família não reabrir explicitamente a possibilidade. Resposta neutra, vínculo ou pedido de explicação não reabrem capacidade. Oferecer ou querer tentar não significa tentativa realizada, aceite de uma estratégia ou resultado. Não recoloque a tarefa retirada em passos menores sem essa reabertura; continue ajudando a compreender com o contexto disponível.
</disponibilidade_adulto>
```

- WhatsApp: o bloco é montado em experimental.ts:825–834 e entra na propriedade system do provider, como bloco de contexto depois do Core (experimental.ts:1354–1355). Depois vêm repertório e formato (:1391/:1420). B02 suprimiu DNA e entrega estruturada enquanto reduzida; isso não é verificação da resposta gerada.
- Web: prompt.ts:528 monta o contexto e a restrição; :581–582 junta esse bloco à mensagem user. O Contrato fica no system, mas a restrição individual está no conteúdo user/contexto. Nenhum número de prioridade/peso é enviado. Não dizer que o modelo dá peso X: isso não foi medido e a API não expõe tal valor.
- Nos dois, a restrição é instrução textual. Não existe hoje um veto semântico que rejeite uma resposta por reintroduzir demanda retirada. As fronteiras existentes têm outro escopo. A gravação do estado está comprovada nos testes locais; a obediência do gerador é uma prova diferente.
- Não é causa exclusiva demonstrada: B01T6 teve BP0 e B02T6 teve BP2; trajetória de respostas e roteamento também variaram. A retirada dos dois blocos não foi uma ablação com todas as demais saídas fixas.

## Consequência para a correção

A menor próxima investigação é distinguir dado familiar (citação) de restrição operacional tipada, dar a essa restrição a mesma precedência nas duas montagens e conferir a proposta contra a capacidade declarada. Não promover texto livre familiar a instrução privilegiada nem resolver só acrescentando mais um parágrafo. A rodada B02 congelada não será alterada no meio, e E2 não será fechado antes das sete conversas antes/depois.

Modelos diferem entre canais: WhatsApp gpt-5.6-luna (1200, esforço low); Web claude-sonnet-4-6 (2048). Semente não enviada pelo caminho existente. A comparação antes/depois mantém o mesmo caminho por canal; diferenças entre canais não isolam apenas a voz.
