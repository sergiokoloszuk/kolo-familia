# Lúdico5 recebido em 30/11/2026

## Direção mais recente de Karina

Implementar de verdade e publicar exclusivamente em Preview. Primeiro bloco
de três atividades: Rotina Visual, Primeiro e depois e Kit de espera. Depois,
cronômetro com oito cenas, respirar com cinco cenas e as demais atividades.
Entregar comparação a cada bloco de três atividades efetivamente prontas.
Somente aparência não satisfaz o aceite.

Para cada atividade: abrir e completar o percurso com uma criança fictícia
`QA-GROK-20261130`, testar outra criança sem cruzamento, ter imagem em todos
os passos visuais e registrar o uso em Comportamento. Chamadas pagas precisam
registrar custo/tokens em Uso de API. Atividades locais sem chamada ao modelo
devem ser identificadas como tal, sem fabricar tokens, chamadas ou custos.
Estado por atividade: funcionando, parcial ou faltando, sempre com prova.

Como ela está deve registrar explicitamente se respondeu a criança ou o
adulto. Uma escolha do adulto é observação do adulto, sem promover sentimento
ou diagnóstico a fato da criança. Cartões terão aviso visível de apoio para
casa e de que não substituem a fonoaudióloga nem a CAA já indicada.

Fotos do Livro de memórias devem ser privadas da família, com exclusão real
do original e dos derivados e sem uso para treinamento de IA. Isso exige
provas de autorização/Storage e do percurso de dados, não apenas um aviso.
Nenhum conteúdo de livro deve ser enviado a um serviço de treinamento.

A frente paralela de Plano V5.1 usa o pacote `5a9bc579` e é responsável pelas
alterações de Evolução, contexto da Ayla e textos de ajuda. Esta frente não
substituirá o Plano por `/conversar`. Arquivos compartilhados serão
reconciliados antes da integração. Integração com a evolução e a memória do
Plano depende da entrega validada daquela frente.

## FATO

O arquivo recebido tem SHA-256
`ee0338a5feac8cee15832f6fa65a36355f7b08dd64ed1c3275877c709ad658e6`,
igual ao original aprovado. Os dois anexos permanecem intactos. A cópia
`original-recebido.html` preserva os bytes originais.

A comparação local contém 62 telas/estados, incluindo os cinco grupos de
entrada, as oito cenas de cronômetro, as cinco cenas de respiração, as etapas
de rotina, personagem, história e desenho, estados de resultado e a curadoria
interna. O arquivo original tem 15 atividades distintas. `rw` e `r1` são
entradas da mesma Rotina. A entrada geral e a integração completam os 17
módulos A–Q do planejamento.

`original-comparacao.html` acrescenta uma ponte de navegação para a comparação,
sem modificar o arquivo recebido. `corrigido-visual.html` deriva diretamente
do original e registra cada substituição em `correcoes.json`. As mesmas
ilustrações, fontes, paleta e cenas foram mantidas. Telas que estavam creme
usam o invólucro roxo existente no próprio original, conforme o prompt.

**A direita é uma prévia visual corrigida. Não é a implementação integrada
ao aplicativo.** A prévia continua usando dados fictícios e operações
simuladas do anexo. Ela não comprova geração de IA, salvamento, exclusão,
procedência de memória, isolamento de banco ou continuidade entre canais.
O comparador informa esse limite antes das duas telas e junto da lista de
atividades. O estado da implementação real está explicitado abaixo.

## Matriz de reaproveitamento

Os caminhos de código são relativos à raiz do checkout
`C:/Users/karin/.codex/worktrees/release-ludico-plano-familia/Kolo Família`.

| Módulo | Manter | Adaptar para a tela do original | Não tocar nesta revisão |
| --- | --- | --- | --- |
| A Entrada | Rotas reais e seleção de criança em `apps/web/src/app/(app)/ludico/page.tsx` | `hub` e cinco variantes de `grp`, com as ilustrações e os grupos do original | Home, menu global e onboarding |
| B Cronômetro | Relógio, pausa e reinício em `ludico/timer/timer-client.tsx` | `tm`, oito cenas, ajustes, resultado observado, experimento reversível | Flags e memória de conversas |
| C Primeiro e depois | Geração e recuperação de cartões em `apps/web/src/lib/ludico/rotina-cards.ts` | `pd`, dois cartões e próximo momento | Não presumir contrato de persistência novo |
| D Kit de espera | Ferramentas e `apps/web/src/lib/ludico/intencao.ts` | `ke`, parâmetros corretos, retorno ao Kit e fonte da história pertinente | Nenhum segundo gerador ou recuperador |
| E Respirar juntas | Perfil/interesses existentes e infraestrutura visual local | `ac`, cinco cenas, escolha e parada voluntária | Skill de bem-estar e Respiro da Mãe |
| F Como ela está | Contexto familiar e cautela das orientações existentes | `ac1`, autoexpressão distinta da observação do adulto | Nenhum sentimento inferido ou gravação automática |
| G Rotina | Actions, salvamento, CAS/RPC de concorrência e imagens já corrigidos | `rw`, `r1`–`r3`, `rl`, personagem escolhido e confirmação explícita | SQL já aplicado, dados e rotas do WhatsApp |
| H Contar os dias | Convenções de datas existentes | `cd`, evento e data reais, retomada | Auditoria temporal tem dependências próprias |
| I Pedir e escolher | Gerador de cartões como infraestrutura | `cm`, pedidos, duas escolhas e aviso CAA visível | Recursos de CAA profissionais |
| J Personagem | `configuracoes/avatar` e `apps/web/src/lib/imagem/generate.ts` | `av`, galeria, origem, estilo e roupa | Não presumir descarte de fotos já implementado |
| K Colorir | Serviço de imagens existente | `co`, contorno, regiões pintáveis e desfazer | Não tratar a montagem fixa do protótipo como IA |
| L Histórias | `apps/web/src/app/(app)/historias/actions.ts`, leitor e armazenamento | `h1`–`h4`, etapas e destino correto da história do Kit | Biblioteca, Core e repertório de outra frente |
| M Brincadeiras | Conhecimentos aprovados e interesses disponíveis | `br`, catálogo visual, cenas e resultados relatados | Curadoria/KBC em paralelo |
| N Movimento | Infraestrutura de relógio e navegação | `mv`, minuto real, parar e voltar | Nenhuma capacidade motora inferida |
| O Memórias | Helpers de imagens e registros factuais como peças de reuso | `lm`, seleção consciente, consentimento e exclusão | Não transformar ficção ou diário em livro automaticamente |
| P Desenho | `ludico/desenhos/actions.ts`, detalhe e resposta da criança | `d1`–`d3`, `dl`, foto visível e relato sem interpretação psicológica | Não usar o texto fixo do protótipo como avaliação real |
| Q Integração | Intenções de avatar/história/rotina e contratos do Plano existentes | Ferramenta, membro, plano e retorno ao ponto de origem | Nenhuma escrita WhatsApp→V5.1 presumida |

## Atividades que ainda faltam no app

**Dez fluxos dedicados ainda faltam** nesta base de código. A existência de
serviços reaproveitáveis não comprova que a ferramenta esteja entregue.

1. Primeiro e depois.
2. Kit de espera.
3. Respirar juntas com as cinco cenas.
4. Como ela está, como ferramenta própria.
5. Contar os dias com evento e data.
6. Cartões para pedir e escolher.
7. Colorir com áreas pintáveis.
8. Catálogo e cenas de Brincadeiras.
9. Pausas de movimento.
10. Livro de memórias.

O cronômetro atual é parcial e ainda precisa das oito cenas do original e do
acompanhamento dos resultados. Rotina, Personagem, Histórias e Desenhos têm
fluxos existentes, mas ainda precisam da adaptação visual e de suas provas
específicas de integração. Meditação textual, presente no app, não equivale
à ferramenta de respiração do original. Sons não aparece neste HTML. Essas
duas ferramentas de pedidos anteriores não foram acrescentadas ao original.

## Correções representadas

- Nova rotina conclui por botão explícito. Escolher personagem não gera.
- Atalho do Kit abre a lagarta/borboleta com cinco minutos no estado ativo.
- Atalho da história abandona o zoológico fixo e mostra honestamente que a
  história pertinente ainda precisa ser integrada. Esse conteúdo não foi inventado.
- Foto do desenho permanece acessível nas etapas. O aviso recebe espaço
  acima do rodapé. Sem relato, a leitura fica vazia, sem inferir emoção,
  identidade, segurança ou significado psicológico.
- O aviso de CAA aparece na tela dos cartões.
- Histórico de espera vazio no início e relógio real por padrão.
- Resultado observado não vira prontidão/conquista. A mudança de duração é
  opcional e oferece retorno ao tempo anterior.
- Controles de protótipo foram retirados da prévia da tela familiar. O
  comparador permanece uma ferramenta interna de revisão.
- Microfone simulado fica desabilitado. A implementação deverá conferir a
  capacidade de áudio real por canal antes de oferecê-la.
- As correções de toque e enquadramento ficam restritas aos dois documentos
  locais de comparação. O original recebido e o app não foram alterados.

## Questões técnicas e limites confirmados

**Perfil e personagem.** O app já possui seleção de membro, leitura familiar
e galeria de avatar. Os exemplos embutidos no HTML não são leituras desse
Perfil. A ligação visual não prova que esses dados chegaram ao gerador.

**IA.** Há serviços reais para imagens, avatar, histórias e rotinas. O
protótipo tem composição fixa de contornos, personagens e páginas. Essa
lógica não será copiada como se fosse IA. A interface de Colorir ainda
precisa de implementação dedicada.

**Persistência e erro.** A Rotina já possui confirmação de escrita e
concorrência. As ferramentas sem fluxo dedicado precisam de um contrato de
salvamento revisado. Não há autorização para criar tabelas ou migrar dados.
Falha não pode exibir sucesso. Uma prévia local não confirma funcionamento
offline dos serviços remotos.

**Fotos.** As três políticas são distintas. Referência de personagem é
temporária, desenho é temporário com consentimento e eliminação, memória é
guarda consciente com exclusão de original e derivados. Helpers de URL e
armazenamento existentes não provam esses ciclos completos.

**WhatsApp.** O contrato atual de intenções admite `avatar`, `historia` e
`rotina`. Os demais recursos e o retorno ao Plano precisam de extensão
compatível, sem uma memória paralela. O WhatsApp ainda não grava no V5.1.

**Documento de passagem do Claude.** As 15 perguntas desse outro documento
não vieram nestes dois anexos. Não foram reconstruídas nem inventadas.
Sua ausência não impediu a comparação visual solicitada.

## PROPOSTA de sequência

1. Conferência visual desta comparação com Karina, preservando o original.
2. A/B, entrada e cronômetro, em módulos isolados, com as oito cenas e
   relógio/pausa corretos. Cada módulo terá branch própria na implementação.
3. G/J/L/P, adaptação das quatro jornadas existentes, reaproveitando seus
   serviços e contratos, sem substituir o que já salva corretamente.
4. C/D/E/F/H/I/K/M/N/O, módulos faltantes com capacidade real e testes de
   aceite individuais. Dependências de esquema serão propostas separadamente.
5. Q, prova integrada entre canais, ferramenta e Plano, com criança correta,
   retomada, recusa, falha e resultado confirmado. Um recurso não será
   anunciado como pronto enquanto sua capacidade real estiver pendente.

A visualização completa pode ser revisada antes dessa implementação.
Publicação depende de novo sim explícito de Karina. Nenhum deploy, push,
merge, mudança de banco/flags ou alteração funcional foi realizado nesta revisão.

Veredito da prontidão do Lúdico5 completo: **BLOQUEADO** pela implementação e
prova dos módulos pendentes. Isso não bloqueia a revisão visual dos anexos.
