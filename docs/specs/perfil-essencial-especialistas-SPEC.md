# SPEC — Perfil Essencial e Retrato dos Especialistas

**Data:** 02/12/2026
**Risco:** CRÍTICO — persiste dado comportamental de criança e o entrega à IA
**Canal desta entrega:** Web, em `/ayla-por-tema`

## Problema e dona

A família não deve repetir em cada tema como a criança se comunica, compreende,
entra numa interação e quais interesses ajudam. Karina é a dona de produto; a
responsável é quem responde e consulta; a criança é o alvo exclusivo dos dados.

Frase que deve desaparecer:

> “A orientação poderia servir melhor se a Ayla soubesse como meu filho
> compreende e participa.”

## Contrato aprovado

### Primeira entrada na seção

A família encontra os temas imediatamente. Um convite curto e opcional permite
completar o Perfil Essencial da criança, mas não bloqueia nenhum especialista e
não precisa ser lido antes de conversar.

Quando a família escolhe completar o Perfil, encontra um checklist curto:

1. como se comunica;
2. como compreende melhor;
3. como entra e permanece numa interação;
4. interesses atuais, qual ajuda mais e como ajuda.

Cada etapa confirmada é persistida imediatamente. `Ainda estou descobrindo` é
uma resposta válida. Abandono preserva as etapas já confirmadas; a família pode
cancelar, conversar e retomar depois na primeira lacuna.

### Entradas seguintes

O checklist não interrompe novamente. A família entra direto nos temas. Tocar
em qualquer parte de um card sempre cria uma conversa nova, limpa e focada no
tema escolhido; uma conversa anterior nunca é carregada automaticamente.

Já dentro da conversa, a família encontra dois acessos secundários:

- `Conversas anteriores`, limitado à mesma família, criança e tema;
- `O que a Ayla sabe sobre [criança]`, que abre a memória sob demanda para
  consultar:

- o Perfil Essencial usado em qualquer orientação;
- o que já está registrado naquele tema;
- quando o retrato foi atualizado.

`Atualizar informações` reabre o checklist preenchido. `Atualizar este tema`
permite corrigir o texto temático. Nenhuma atualização depende de encerrar uma
conversa. A apresentação resumida não altera nem apaga os dados originais.
Cada item de `Conversas anteriores` usa a primeira fala da família como
assunto curto e a data como apoio. Conversa aberta sem fala aparece como
`Ainda sem assunto`; o resumo é calculado na leitura, sem modelo e sem
reescrever a mensagem original.

### Uso pela Ayla

O Perfil Essencial vive no Perfil da criança, não numa memória paralela. É
injetado em todos os especialistas. Informação ausente não pode ser inventada;
informação conhecida não deve ser perguntada de novo. Interesses têm duas
camadas: o que a criança gosta e como isso ajuda a participar.

### Continuidade e identidade

- escopo por `family_account_id` e `membro_atipico_id` em toda leitura/escrita;
- troca de criança mostra checklist e retratos da nova criança;
- a segunda visita reencontra os dados sem depender da conversa anterior;
- cada entrada por um tema cria uma conversa nova e preserva todas as antigas;
- o histórico dentro da conversa lista somente o mesmo tema e a mesma criança;
- atualização substitui o valor confirmado daquela dimensão e não cria cópia;
- situações confirmadas e fatos explícitos continuam alimentando o tema ao
  longo da conversa pelo mecanismo já publicado.

## Performance

O checklist não chama modelo. Turnos disparados por escolhas estruturadas
(`situações`, `próxima porta` e ajuste de feedback) não chamam o classificador
de intenção: a skill e o tema já estão fixados e a própria ação define que é
continuidade. Texto livre mantém o classificador, inclusive para preservar tom
de crise/desabafo.

A inspeção de fronteiras continua antes de qualquer texto ser exibido. A rota
registra tempos de preparação, classificação, contexto, geração e persistência
sem guardar conteúdo adicional da família.

## Quando dá errado

- falha ao salvar mantém a pessoa na etapa e mostra erro;
- a escrita confere `error`; nunca avança como se tivesse salvado;
- tema sem dado mostra estado vazio, não uma inferência;
- skill indisponível continua indisponível;
- atualização de um irmão nunca lê nem escreve o outro.

## Portões

| Portão | Critério |
|---|---|
| P1 | checklist resolve lacuna real e tem dona |
| P2 | primeira entrada mostra todos os temas; Perfil opcional não bloqueia conversa |
| P3 | quatro etapas, sem repetir o que já está preenchido |
| P4 | abandono do Perfil não bloqueia; cada escolha de tema abre conversa nova |
| P5 | duas crianças e duas famílias isoladas |
| P6 | conversa nova oferece histórico antigo e memória reencontrável/editável |
| P7 | falha de escrita e tempos por etapa observáveis |
| P8 | testes focais, build, mobile e produção comprovados |

## Rollback

Reverter UI, action e injeção de contexto separadamente. O JSON já confirmado
permanece no Perfil; rollback de código não apaga dado de família.
