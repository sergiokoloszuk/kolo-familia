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

Antes dos temas, a família encontra um checklist curto, preenchido uma única
vez por criança:

1. como se comunica;
2. como compreende melhor;
3. como entra e permanece numa interação;
4. interesses atuais, qual ajuda mais e como ajuda.

Cada etapa confirmada é persistida imediatamente. `Ainda estou descobrindo` é
uma resposta válida. Abandono preserva as etapas já confirmadas; na volta, o
fluxo reabre na primeira lacuna.

### Entradas seguintes

O checklist não interrompe novamente. A família entra direto nos temas e pode
abrir `Retrato deste tema` para consultar:

- o Perfil Essencial usado em qualquer orientação;
- o que já está registrado naquele tema;
- quando o retrato foi atualizado.

`Atualizar informações` reabre o checklist preenchido. `Atualizar este tema`
permite corrigir o texto temático. Nenhuma atualização depende de encerrar uma
conversa.

### Uso pela Ayla

O Perfil Essencial vive no Perfil da criança, não numa memória paralela. É
injetado em todos os especialistas. Informação ausente não pode ser inventada;
informação conhecida não deve ser perguntada de novo. Interesses têm duas
camadas: o que a criança gosta e como isso ajuda a participar.

### Continuidade e identidade

- escopo por `family_account_id` e `membro_atipico_id` em toda leitura/escrita;
- troca de criança mostra checklist e retratos da nova criança;
- a segunda visita reencontra os dados sem depender da conversa anterior;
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
| P2 | primeira entrada descobre o fluxo sem palavra mágica |
| P3 | quatro etapas, sem repetir o que já está preenchido |
| P4 | abandono retoma da primeira lacuna; segunda visita vai aos temas |
| P5 | duas crianças e duas famílias isoladas |
| P6 | retrato é reencontrável e editável no dia seguinte |
| P7 | falha de escrita e tempos por etapa observáveis |
| P8 | testes focais, build, mobile e produção comprovados |

## Rollback

Reverter UI, action e injeção de contexto separadamente. O JSON já confirmado
permanece no Perfil; rollback de código não apaga dado de família.
