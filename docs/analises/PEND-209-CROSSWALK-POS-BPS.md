# PEND-209 — Crosswalk Pós × Boas Práticas

Data: 2026-09-19. Natureza: descoberta editorial; nenhuma BP, banco, Core,
retrieval, ranking ou geração foi alterado.

## Fonte e inventário

A fonte operacional é `public.boas_praticas` no Supabase, lida por GET com a
credencial de serviço local, sem expor seu valor e sem qualquer escrita. Em
19/09/2026 havia **370 BPs ativas**. O runtime recupera a ficha por
`recuperarBoasPraticas()` e injeta `versao_conversa`, `quando_usar`, passos,
atividades e crença adulta em `blocoBoasPraticas()`.

| Campo disponível em BPs ativas | Quantidade |
|---|---:|
| `versao_conversa` | 370 |
| `quando_usar` | 367 |
| `passos_praticos` | 248 |
| `atividades_praticas` | 367 |
| `crencas_adulto` | 367 |
| `erros_comuns` | 0 |
| com mais de uma skill | 120 |

As skills predominantes são emocional (75), comunicação (66), rotina (45),
autonomia (44), socialização (42), motor (41), aprendizado (39), sensorial
(38), foco (35), imitação (34), sono (31) e nutricional (27). Há ainda as
skills legadas/transversais `transicoes`, `regulacao_emocional` e
`comportamento_e_limites`, com uma BP cada.

## Como ler A–E sem falsear a taxonomia

As classes A–C descrevem BPs existentes. D descreve uma ausência do catálogo;
E descreve conteúdo-fonte que não é seguro para runtime. Portanto, D e E não
são uma partição das 370 linhas. A triagem estrutural de todas as BPs usou:
condição de uso + ação + observável explícito + leitura condicional. Ela deu
**A: 8, B: 359, C: 3**. É uma triagem de estrutura, não uma certificação clínica
ou editorial: B precisa de curadoria individual antes de qualquer alteração.

As três C estruturais são fichas extremamente curtas: “Aviso prévio de 5
minutos com linguagem concreta”, “Baixar o estímulo antes de tentar conversar”
e “Limite firme + acolhimento na mesma frase”. Não são erradas; apenas não
carregam sozinhas condição, leitura do efeito e limite. Não devem receber texto
automaticamente.

### A — já suficiente (8)

Há condição, ação, observável e leitura condicional no próprio material. Amostra:
desfralde sem treinamento, curiosidade diante de “por quê?”, alcance com pequena
distância, regulação fisiológica do bebê, permanência de objeto, luz azul/tela,
nomeação de emoção observada e intervalo pós-mamada. Regra: não enriquecer só
para uniformizar.

### B — enriquecível (359)

Há ação e contexto, mas o catálogo não representa de modo consistente: por que
essa ação pode ajudar, o efeito específico esperado e a leitura segura do
resultado. O dado mais revelador é `erros_comuns: 0/370`: o runtime atual não
tem uma fonte estruturada para limite ou contrapeso editorial.

Prioridade pequena e verificável, sem mudar ranking:

| BP / família de BPs | Ganho rastreável da Pós | Não inferir |
|---|---|---|
| iniciar uma tarefa / organização do primeiro passo | demanda vaga pode sobrecarregar memória de trabalho; testar microprimeiro passo | preguiça, oposição ou diagnóstico |
| transição e tela | previsibilidade e aviso antecipado organizam a mudança; observar aceitação da transição | ansiedade sem sinais |
| explosões, bater, crise | comportamento como comunicação e registro da cena; observar mudanças após alternativa segura | raiva, intenção ou causa única |
| rotina de sono | sequência ambiental consistente pode sinalizar início de rotina; observar desaceleração e padrão de despertares | causa emocional ou clínica |
| autonomia e ajuda | descrever qual parte a criança fez e qual parte recebeu de adulto | que menos ajuda sempre é melhor |

### C — semanticamente inadequada no caso, não “consertável” com guia

O catálogo contém exemplos que não podem ser promovidos apenas porque compartilham
skill: a BP de ansiedade para relato de tablet sem evidência emocional; “Te odeio”
para agressão física recorrente; e BPs que nomeiam sentimento como se ele tivesse
sido relatado. A PEND-209 já corrigiu a seleção de tablet; esta análise não muda
ranking. A regra editorial é: guia não torna uma ficha adequada para relato cujo
gatilho, condição ou estado interno não foi informado.

### D — lacunas reais candidatas a BP futura

1. Fazer em casa e não fazer na escola (generalização/contexto).
2. Observar grau de mediação, sem recomendar retirada de apoio.
3. Preparar uma conversa com a escola com dados úteis e combinado escrito.
4. Entender se a atividade preserva objetivo de aprendizagem com outra via.
5. Observar participação/pertencimento, além de presença e comportamento.

São frentes de interface família–escola; não devem ser preenchidas à força em
BPs domésticas de sono, alimentação ou crise.

### E — manter como fonte, limite ou referência interna

Não automatizar: explicações diagnósticas, protocolos clínicos, instrumentos de
triagem/escore, etiologias, reduções de apoio, orientação jurídica de caso
concreto, manejo de crise grave/contenção e dados acadêmicos sem pequena ação
familiar segura. A Pós Canônica já veda a promoção direta de instrumentos,
protocolos profissionais e material etiológico.

## Origem e uso da Pós

`material-pos-v1-ORIGINAL.md` sustenta, com cautela editorial, início de tarefa,
previsibilidade, transição, comunicação funcional e ambiente. O Compêndio traz
sobretudo limites de sono e sensorial; não autoriza diagnóstico. O Canônico
define ambos como corpus de referência ainda não ativo: nenhuma passagem deve
ir diretamente ao prompt sem curadoria, proveniência e limite.

## Conclusão de guia_de_teste

O guia ainda vale para BPs que já sejam semanticamente pertinentes. O menor
contrato futuro é opcional: `mecanismo`, `observacao`, `interpretacao`
(`se_melhorar`, `se_nao_mudar`), `limite` e `fontes`; a ação deve reutilizar
`passos_praticos` ou `atividades_praticas` quando possível. `quando_usar` já
cobre condição. Não adicionar guia às 370 fichas em lote.
