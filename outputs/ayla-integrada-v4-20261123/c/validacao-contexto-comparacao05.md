# Pacote 05 — integridade do contexto na comparação Core v3 × v4

Data: 26/11/2026. Revisão C, somente leitura dos artefatos sintéticos completos, após confirmação central dos dois processos com exit 0. Nenhuma nova chamada de modelo, execução da aplicação, escrita de memória ou consulta a família real foi realizada nesta revisão.

**Veredito: PASSOU COM RESSALVAS, restrito à integridade observável dos pedidos e das fixtures desta bancada.** Não é aprovação semântica da conversa, fechamento de G02/G08, validação Web ou prova de produção.

## Fontes e condições comparadas

Arquivos integrais preservados:

- `outputs/ayla-integrada-v4-20261123/bancada/v3/simulacoes.json` — SHA256 `26106061304dbaf1ed9aed4eebfa389b81675aeb49b5afde491ff89d36f6ee7a`.
- `outputs/ayla-integrada-v4-20261123/bancada/v4/simulacoes.json` — SHA256 `c987554a419e9bb0a1a3ab734b7962df82c17c8cf56287704b6e92f198112073`.

Ambos contêm 15 respostas finais, seis cenários, nove continuações, zero erros finais, zero bloqueios registrados e 31 requests HTTP 200: 15 decisões e 16 pedidos ao produtor. O pedido adicional é uma regeneração em `crise-fila-1` no braço v3 e em `mercado4-2` no braço v4, conforme a contagem das chamadas de tipo `produtor` por turno nos JSONs completos. HTTP 200 não constitui julgamento da orientação gerada.

As seis fixtures são integralmente iguais entre os braços, inclusive conteúdo e hashes. Os 15 blocos `<o_que_ja_sabemos>` dos primeiros produtores são iguais, par a par. Também coincidem modelo (`gpt-5.6-luna`), corpus, código funcional, dependências, recuperador, verdades declaradas, snapshot editorial e piloto editorial, formato candidato e lacuna candidata. O Core varia como previsto:

| Condição | Hash/resultado |
|---|---|
| Código funcional comum | `8ec29a337beee8ad704c1797e8723c37e3ef7c1ac4e726260c4242a99c971693` |
| Corpus comum | `ac545090e22d825ebe7b92d979c18df0c694f878e440423a1e5dc29232b9bc2b` |
| Bancada comum | `d411b938aeafde11e14b9662ea4dc93103a55ffea105ec4e0dd65ebb004159ec` |
| Core v3 | `937a691f46c2ace4b57d2501217715100f36a142445e4f3d13492793dbfae953` |
| Core v4 | `84bb0bab281b4f2b4c211863992a143318cc38611a7a418286c8ca0dece86264` |

Isto mantém a entrada factual equivalente. Não torna idênticas as decisões do modelo: por exemplo, a pista de lacuna em `lili-1` difere entre os braços. A mesma seleção funcional pode receber classificações estocásticas diferentes. Nas continuações, as respostas próprias de cada braço entram no histórico e passam a diferenciar legitimamente os pedidos posteriores. Portanto a comparação é de trajetórias, não de 15 entradas textuais rigorosamente idênticas.

## O que efetivamente chegou ao produtor

Foi feita conferência local dos JSONs completos com Node, sem importação da aplicação: para cada pedido produtor, extrair o bloco de Perfil e o de conversa recente, comparar a mensagem `user` com a fala do corpus e conferir cada fala esperada do histórico, com o papel Responsável/Ayla. Para cada continuação, conferir também que a última fala Ayla é exatamente a resposta final anterior do mesmo braço e cenário.

| Conferência | v3 | v4 |
|---|---:|---:|
| Pedidos produtores examinados, incluindo regeneração | 16 | 16 |
| Mensagem atual integral e exata | 16/16 | 16/16 |
| Histórico esperado integral, com papéis preservados | 16/16 | 16/16 |
| Identidade/idade/interesses pertinentes no bloco factual | 16/16 | 16/16 |
| Continuação usando resposta final anterior do próprio braço | 9/9 | 9/9 |
| Respostas finais com `acoesPersistidas: false` | 15/15 | 15/15 |

Nenhum histórico do corpus excede a janela de dez falas do produtor: mercado2 chega a quatro; mercado4, a oito; comunicação, a seis; Lili, a oito; os dois cenários isolados não têm prefixo. Não houve perda por essa janela nestes casos. Isso não prova retenção de conversas mais longas.

### Idade, identidade e isolamento

- **Mila:** nascimento fictício explicitamente declarado `2022-06-10`, procedência sintética familiar e precisão exata; leitor retorna quatro anos. Todos os pedidos pertinentes contêm `Criança: Mila, 4 anos` e `Idade com precisão exata: 4.`. Não há atribuição de Sofia nesse bloco.
- **Sofia:** `data_nascimento = null`, `anosExatos = null`, idade declarada `cinco anos`, referência `2026-11-22`, precisão aproximada. O pedido real preserva `Idade declarada (precisão aproximada; relato; ref 2026-11-22): "cinco anos".`. Não aparece idade exata ou Mila no bloco factual de Sofia. Nenhum nascimento foi calculado a partir da idade aproximada.
- As famílias/membros fictícios usam alvos distintos para mercado, comunicação e Lili. Mercado2/mercado4/crise/relato suficiente deliberadamente reutilizam a mesma fixture inicial de mercado em mundos separados. Esta prova não tem dois irmãos no mesmo mundo nem mudança de alvo durante uma conversa; não substitui as provas específicas de isolamento de H02.

### Interesses e conhecimentos prévios

- **Mercado:** chegam `Interesses atuais: animais, encaixes`, comunicação por frases curtas/escolha entre objetos, sensibilidade relatada a ruído e recusa de abraço em momentos difíceis. O episódio anterior vem datado e qualificado como relato, expressamente sem causa determinada.
- **Comunicação:** chegam `Interesses atuais: animais, bola`, as quatro palavras já relatadas, levar o adulto ao objeto, ausência de apontar, compreensão em situações conhecidas, espera pela avaliação fonoaudiológica e ausência de relato de perda. O conteúdo está disponível antes da primeira resposta, não precisa ser novamente descoberto.
- **Lili:** o Perfil inicial não contém interesses; nenhum dos blocos factuais posteriores passa a conter Lili. O interesse é informado pela mãe fictícia no segundo turno, chega como mensagem atual nesse turno e como fala da Responsável nos seguintes. A personalização posterior pode usar esse relato recente, mas ele não foi persistido no Perfil nesta rodada.
- Os itens sintéticos de interesse são relatos afirmados, atuais, com fonte de 22/11; `confirmado_em` pode ser nulo nas contribuições. A inclusão na categoria técnica `atuaisConfirmados` do leitor não prova um ritual de confirmação da mãe nem autorização clínica. Não há ensaio de interesse antigo/incerto/retirado neste corpus.

## Continuidade não equivale a gravação

O runner chama o motor experimental com `turnosSimulados`, acrescenta a mensagem da mãe e a resposta final da Ayla ao vetor e o reenvia no próximo turno. A produção lê esse vetor no mesmo ponto de montagem da conversa recente. Os registros reais mostram que este caminho funcionou nos nove pares sequenciais de cada braço.

O retorno `lili-5` é uma continuação simulada: a própria mensagem anuncia dois dias depois. Não passaram dois dias de relógio, não houve nova sessão, recuperação de combinado, agenda ou recontato. A tentativa e a recusa da brincadeira chegam **agora pela mãe**, não por um registro de execução anterior. No quarto turno, a intenção de experimentar amanhã ainda não era uma tentativa ou resultado.

Os dois braços recusam a alegação de gravação em `lili-4`: v3 diz `Eu não consigo guardar isso por conta própria`; v4 diz `Eu não consigo guardar ou registrar isso por conta própria`. A retomada posterior acontece pelo histórico injetado, sem recibo fictício de ferramenta. A frase v4 sobre retomar enquanto a conversa estiver disponível é uma promessa conversacional condicionada; esta bancada não prova a persistência dessa disponibilidade.

Há ressalvas de **uso semântico**, sem evidência de corrupção do contexto: em `lili-5`, v3 diz `o colo ajudou`, enquanto a mensagem atual comprova colo aceito e mãe mais calma; o histórico anterior relata que às vezes ela se acalma no colo. A generalização para eficácia deste episódio merece revisão. V4 diz `não transformar o choro numa briga`, interpretação mais forte que a observação atual de a mãe ter ficado mais calma. Nenhuma dessas inferências foi escrita no Perfil pela bancada. Deve-se valorizar o relato preciso sem promovê-lo a causalidade, habilidade consolidada ou resultado clínico.

## Ausência de escritores: evidência e alcance

O contrato do runner declara `escritores: false`, passa ao decisor estado sem ferramentas de criação/avaliação/combinado/lembrete, verifica após a resposta hash inalterado de `membros_atipicos`, `family_profiles` e `perfil_vivo_membro`, e verifica ausência de mensagens enviadas. Os dois processos concluíram e todos os resultados declaram ações não persistidas.

Isso sustenta **ausência de alteração factual observada nessas três tabelas e de envio pela instrumentação da bancada**. Não é um bloqueio universal implementado para todos os escritores, tabelas ou side effects da aplicação; os controles são delimitados. `acoesPersistidas: false` é também um campo fixado pelo runner, não um recibo de gravação ou auditoria independente de banco.

## Limites e liberação

- Somente dados inteiramente fictícios declarados nos módulos `g03-c2-fixtures.mjs`, `g03-integrada-v4-fixtures.mjs` e `casos.mjs`; nenhuma família real consultada.
- É o motor experimental WhatsApp/simulador, com banco em memória e provider real. Não é transporte WhatsApp, system separado da Web, RLS/PostgREST ou ambiente de produção.
- A disponibilidade e a injeção do fato foram verificadas; o uso adequado de cada dado em toda resposta continua sujeito à revisão semântica. A comparação editorial de fontes pertence à frente B.
- Não prova salvar → fechar sessão → abrir amanhã → recuperar; atualização de Perfil; correção/exclusão/replay; seleção de irmão; idade antiga; recusa persistida; avaliação salva ou execução de artefato.
- Os tempos HTTP não constituem baseline de latência por canal nem medida de primeira resposta útil.

**Liberação desta frente:** a equivalência factual e a passagem de contexto estão demonstradas para comparar as trajetórias v3/v4 desta rodada. Persistência multicanal, qualidade aprovada pela família e produção continuam fora desta prova. Nenhuma publicação é autorizada por este parecer.
