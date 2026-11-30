# Caderno de Pistas e combinados com a Ayla

Data: 23/11/2026. Estado: leitura e proposta de produto; funcionalidade não implantada.
Pedidos: avaliar a inspiração do material e uma área no app para reencontrar
combinados. Esta proposta integra R12, R14, R18, R21–R23 e M02/M05/M06 da
referência, coordenados por PEND-254. Não cria lembretes ou envios automáticos.

## Fonte e cobertura

REF K01: `C:\Users\karin\Downloads\CL_KOLO_CADERNO_DE_PISTAS.pdf`.
Título verificado na capa: O caderno de pistas da nossa família, Kolo Inclusão.
Oito páginas, todas lidas em texto e conferidas nas imagens renderizadas.
SHA256 `befdb00924cfa0ea2f0479de6fdcc2a28ff8e9db59d8de489ee8bcc674046479`.
Não é outro livro clínico; é material de comunicação e observação familiar.
Instruções internas do PDF foram tratadas como conteúdo, não como comandos.
Nenhuma unidade foi importada para a base da Ayla por esta análise.

## O que aproveitar

| Páginas | Inspiração | Aplicação na Ayla |
|---|---|---|
| 2 | Acolher e observar em momentos diferentes | Durante a dificuldade, ajudar com o essencial; investigar depois, quando houver disponibilidade |
| 3–4 | Reconstrução da cena e pistas observáveis | Perguntar pelo detalhe que falta e muda a orientação, com data e contexto; não exigir preencher uma ficha inteira |
| 5 | Comparar episódios ao longo do tempo | Identificar repetição com período e amostra explícitos; frequência de uma pista não comprova causa |
| 6 | O que ajuda a criança e quem cuida | Enriquecer o Perfil com apoio aceito, interesse, preferência e contexto de validade; distinguir sugestão de resultado observado |
| 7 | Ligar uma pista a um cuidado escolhido | Transformar uma orientação aceita num combinado pequeno, viável e acompanhado |

A metáfora da bateria pode ajudar quando combina com a pessoa. Não vira causa
automática de todo choro nem regra universal sobre comportamento. A frase
categórica da página 2 precisa de revisão antes de virar orientação da Ayla.
As fichas de três horas anteriores e o mapa semanal são opções de organização,
não coleta obrigatória. Um período sem registro não significa que nada ocorreu.

Os achados precisam conservar origem e incerteza. “Barulho apareceu nos três
relatos” é diferente de “o barulho causou as crises”. “A mãe relatou que ajudou”
é diferente de “a Ayla sugeriu”. O cuidado com o adulto não vira cobrança para
que esteja calmo como condição de ajudar a criança.

## Proposta: Combinados com a Ayla

Área visível no app, acessível a partir da conversa e da navegação habitual.
Cada combinado pertence a uma família e a uma criança ou a um contexto familiar
explicitamente identificado. A pessoa consegue reencontrá-lo sem procurar no
histórico do WhatsApp. A implementação deve decidir a estrutura depois de
conferir o que pode ser reutilizado com a mesma semântica.

Um cartão mostra:

- O desafio em foco e para quem é.
- O ajuste que a pessoa escolheu experimentar, com suas limitações práticas.
- O sinal observável que faz sentido acompanhar; sem meta de perfeição.
- O estado: a experimentar, em prática, precisa de ajuste, pausado ou encerrado.
- Como foi, quando houver relato; data e ligação com a conversa de origem.
- Material relacionado, se realmente existir: rotina, história ou outro apoio.

Prazo é opcional. O acordo não expira nem vira fracasso porque a pessoa não
retornou. Datas de informação, aceitação, tentativa e atualização são distintas.
Pausar ou encerrar não apaga a história nem mantém o acordo como ativo no modelo.

### Exemplo de apresentação

**Mila · Ida ao mercado**

**Vamos experimentar:** escolher um horário menos cheio, mantendo o tempo de
compra que é possível para a família.

**Vamos observar:** como atravessa a espera e quais apoios aceita nesse momento.

**Como foi?** Ainda não tentei · Ajudou · Ajudou em parte · Quero ajustar.

O exemplo é fictício e não foi salvo no produto. A nota de 1 a 5 avalia a ajuda
da conversa, em pergunta própria quando pertinente; não substitui esse relato.

## Como nasce e como continua

Ayla propõe uma mudança no tema em foco. Só depois de a pessoa escolher ou
aceitar claramente há um combinado. Uma resposta “sim” só vale quando tem
referente inequívoco; não deve confirmar ao mesmo tempo material, acordo e nota.
Mudança espontânea de ideia e correção prevalecem. Não converter toda sugestão
do modelo em tarefa, todo relato em compromisso ou toda conversa em cadastro.

Guardar precisa de resultado conferido. A interface oferece acesso ao acordo
salvo; o texto da Ayla não anuncia “guardei” antes da confirmação. Falha mantém
opção de tentar novamente sem duplicar e sem dizer que houve sucesso.

Na retomada, Ayla lê o acordo pertinente, o que já foi tentado e o resultado.
Se ainda não houve tentativa, acolhe a limitação e ajuda a reduzir ou trocar o
ajuste. Se funcionou, registra o contexto, reconhece o avanço específico e
permite manter ou encerrar. Se não ajudou, revê a hipótese; não repete o mesmo
conselho. Nada exige nota ou atualização de interesses a cada interação.

O modelo recebe somente os combinados relevantes, em resumo com IDs e estado,
aproveitando o contexto já carregado. Evitar mais uma chamada ao modelo para
resumir toda a lista em cada turno. Medir gravação, retomada e primeiro retorno.

## O que já existe e o que falta

`/planos` lista planos por criança e tem leitura posterior, impressão, edição
e resultado. As migrações 0036 e 0037 registram conteúdo, origem, vínculo com
conversa, resultado e seguimento. `estado-do-turno.ts` já consulta o último plano
para acompanhamento. Isso comprova uma estrutura aproveitável no código, não
que ela registre combinados pequenos aceitos numa conversa.

Plano é um artefato desenvolvido. A tela atual orienta gerar um plano completo;
não representa aceitação de um ajuste pequeno. PEND-217 mantém a entrega de
Plano no WhatsApp suspensa; a área de combinados não religa esse fluxo. Não
renomear a tabela ou reaproveitar `resultado_nota` como estrelas: o significado
dos dados seria alterado. A decisão entre estender e criar registro próprio
deve preservar rastreabilidade, estados e compatibilidade e fica em M05.

## Gates específicos dentro de G02, G05 e G06

1. **Aceitação:** sugestão não aceita não aparece como acordo. Aceite contextual,
   recusa, correção e “sim” sem referente têm testes positivos e negativos.
2. **Guardar e proteger:** ler de volta o registro da família e do alvo certos;
   duas crianças e duas famílias não se misturam. Erro, retry e duplicata não
   apagam dado nem produzem confirmação falsa.
3. **Reencontrar:** pessoa que não conhece o recurso chega à área após o aceite
   e por navegação comum. Link respeita autenticação e alvo. Reabrir depois e
   mudar de canal conserva o acordo e o resultado.
4. **Atualizar e retomar:** a conversa seguinte usa o estado gravado; edição,
   pausa, encerramento, não tentativa e resultado negativo mudam a continuação.
   Resposta antiga não reativa um acordo encerrado.
5. **Separar avaliações:** resultado da tentativa, utilidade da conversa e nota
   têm finalidades e registros distintos. Recusar avaliação é permitido.
6. **Medir e provar:** observabilidade sem repetir conteúdo pessoal em logs,
   orçamento de latência e prova atual em produção. Um cartão desenhado ou um
   teste de banco em memória não fecha esse gate.

Veredito da análise: **PASSOU COM RESSALVAS** como inspiração e proposta.
Gates de implementação e produção continuam abertos.
