# Nota de integração — este material na Ayla

Nota para quem for avaliar como a Ayla consome este conteúdo. Não é conteúdo para famílias: é a lista de restrições que a conversão precisa respeitar.

## O que é

Dez arquivos markdown (`00` a `09`), ~14 mil palavras, adaptados de duas publicações da UNESCO IITE (2025) sobre IA e TIC na inclusão de crianças com autismo, TDAH e dificuldades de aprendizagem. O original é dirigido a educadores; esta versão é dirigida a famílias.

## Três restrições que a conversão não pode perder

### 1. Licença CC BY-SA 3.0 IGO — obrigação de produto, não de repositório

As fontes são CC BY-SA 3.0 IGO. Isso implica duas coisas:

- **Atribuição** à UNESCO IITE precisa estar acessível a quem consome o conteúdo — ou seja, no produto, não apenas no repositório. Se a Ayla responde usando este material, a atribuição precisa ser alcançável a partir dali (rodapé, "sobre as fontes", ou citação na resposta).
- **Share-alike**: o derivado herda a mesma licença. Isso vale para qualquer reescrita, resumo ou chunk gerado a partir daqui.

O texto de atribuição pronto está em `00-LEIA-ME.md`.

**Implicação para chunking:** se cada chunk vira contexto isolado, o chunk precisa carregar a fonte em metadado. Todos os arquivos já terminam com a linha de fonte por capítulo; se a estratégia de chunk cortar o fim do arquivo, a rastreabilidade se perde.

### 2. O nível de evidência está no texto e precisa sobreviver

O material foi escrito marcando deliberadamente o tamanho e o limite de cada estudo — "nove crianças", "quatro semanas", "a generalização para contextos reais permaneceu limitada", "não houve coleta formal de dados", "avaliado pela própria instituição que desenvolveu".

Isso não é ressalva decorativa. É o que impede a Ayla de transformar um piloto com quatro crianças em recomendação. **Se o pipeline resumir, sumarizar ou reescrever os chunks, essas marcações são a primeira coisa que um sumarizador descarta.**

Recomendação: não sumarizar. Chunkar preservando a seção "Limites" junto da prática correspondente — as seções foram escritas para serem lidas em par (`O que atravessa para casa` + `Limites`). Separá-las produz uma afirmação sem contorno.

### 3. Fronteira clínica e de produtos

Dois limites que o conteúdo respeita e que a Ayla precisa continuar respeitando:

- **Nada aqui é orientação clínica.** As publicações documentam práticas educacionais e tecnológicas. Diagnóstico, terapia, medicação e intervenção são de profissionais que acompanham a criança.
- **Nomes de ferramentas não são recomendações.** MARVoc, YanYana, Clicker 8, IssieBoard, ATLog, Ozim, Kahoot!, Mini Ada, Star Future, Global Symbols, FuturesBot aparecem porque estavam nos estudos. Vários não têm versão em português e alguns não são comercializados fora do país de origem. Se a Ayla citar um produto como sugestão de compra, está indo além da fonte.

## Estrutura dos arquivos, do ponto de vista de recuperação

| Arquivo | Tipo de conteúdo | Comportamento esperado na recuperação |
|---|---|---|
| `00-LEIA-ME.md` | Metadados, licença, índice | Provavelmente não deve ser recuperável como resposta; serve de referência de atribuição |
| `01-Principios-para-familias.md` | Conceitual (framework 6Ps + 4Cs) | Recuperação por diagnóstico — "por que não está funcionando". Termina com checklist de 10 perguntas, que é uma unidade e não deve ser fragmentada |
| `02-O-que-a-pesquisa-diz-sobre-familias.md` | Achados sobre pais e cuidadores | Alta sensibilidade emocional. Contém material sobre exaustão, custo financeiro e tokenismo — recuperar em contexto errado soa acusatório |
| `03` a `06` | Práticas adaptadas | Unidade natural de chunk = uma prática (título → limites). São 22 práticas ao todo |
| `07-Escolher-tecnologia-com-criterio.md` | Critérios, ética, privacidade | Contém as seis perguntas de adoção e a tabela ampliar/substituir — ambas são unidades |
| `08-Conversas-com-a-escola.md` | Pauta de negociação com escola | Contém tabela "o que pedir / recomendação de origem" — o par pedido+fonte é o que dá força ao conteúdo; separar esvazia |
| `09-Mapa-das-22-praticas.md` | Rastreabilidade | Índice, não conteúdo. Útil como tabela de lookup, ruim como resposta |

## Uma pergunta em aberto, de tom

A Ayla tem camadas de tom definidas (Camada 1 mais calorosa, Camada 2 com autoridade técnica e calor expresso por respeito). **Este material foi escrito em Camada 2**, com decisões deliberadas de não suavizar — especialmente no `02`, onde os achados desconfortáveis são apresentados sem atenuação.

Se a Ayla reescrever no momento da resposta, vale definir se a reescrita pode baixar o registro. A recomendação aqui é que não: o valor do material para uma família exausta está exatamente em não ser tranquilizador sobre coisas que não são tranquilas.

## O que este material não é

Não está no formato do banco de Boas Práticas do Kolo Família — não segue a estrutura híbrida de prosa/lista do banco nem o glossário técnico definido. É material-base adaptado. Converter para o formato do banco é uma passada separada.
