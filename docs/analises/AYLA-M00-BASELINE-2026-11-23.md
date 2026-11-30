# Baseline dos casos de conversa da Ayla

Data: 23/11/2026. Escopo: preparação dos casos mercado/crise e poucas palavras,
com modelo real, fontes editoriais capturadas e Perfil inteiramente fictício.
Nenhum dado de família ou mensagem real foi usado como cenário.

Este é o baseline da bancada candidata, não a latência operacional dos canais.
A investigação posterior somente leitura, a matriz Web × WhatsApp, o diagnóstico
do SHA declarado e o veredito G00 BLOQUEADO estão em
[G00 rastreabilidade e latência](AYLA-G00-RASTREABILIDADE-E-LATENCIA-2026-11-23.md).
Os números históricos desta bancada permanecem preservados abaixo.

## Estado preservado

- Código inspecionado e health: `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`,
  `main`, produção. Snapshot editorial: Core v12, 24.261 caracteres,
  SHA256 `d11c8134f04e8b7a02c9b55bf725deda29776d03565ba28ceee1095b5d25c7a7`;
  372 boas práticas e 13 skills ativas.
- Captura exclusivamente GET. Os turnos posteriores utilizam banco em memória;
  capacidade de escrita externa retirada e rede limitada ao endpoint do modelo.
  Rascunho do Core fornecido pelo mecanismo já existente do simulador.
- O vínculo entre banco editorial configurado localmente e configuração efetiva
  da Vercel ainda não foi confirmado. Health não mostra essa identidade.

## Antes da candidata

O decisor e o gerador oficiais foram executados em seis casos. O contexto
efetivamente enviado ao modelo contém Mila de 4 anos, a comunicação já relatada,
interesses e histórico fictícios. Essa prova não mede o webhook, debounce,
rede do banco, envio, RLS, jornada comercial nem gravação real de Perfil.

| Caso | Decisor e gerador em ms | Caracteres entregues |
|---|---|---|
| Mercado e choro agora | 5523 | 556 |
| Preparar a próxima ida | 10137 | 1028 |
| Aviso não ajudou na fila | 10713 | 925 |
| Poucas palavras no primeiro pedido | 9572 | 1042 |
| Aprofundar a brincadeira | 9198 | 1463 |
| Brincadeira não funcionou e autocrítica | 5517 | 602 |

São observações iniciais, uma por caso. Não estimam um P95 estável nem permitem
afirmar melhora ou piora em produção. O resultado bruto fica em
`outputs/ayla-referencias-piloto/baseline.json` e inclui pedidos enviados ao
modelo com dados fictícios, versões, decisões e trechos identificados por
comparação do conteúdo. Uso semântico exige revisão da resposta.

### Achados editoriais e suas causas

O Core ativo mantém padrão de uma a três frases e escolha de uma forma de
ajuda. O bloco compartilhado de formato já permite desenvolvimento maior.
Essa concorrência ajuda a explicar a variação de densidade; não é prova de
que mudar o Core sozinho resolve todos os casos. Há respostas organizadas,
mas também brincadeira detalhada em parágrafos muito longos.

No primeiro pedido de comunicação, a resposta sugere segurar objeto por alguns
segundos. Isso pode introduzir uma dificuldade desnecessária e precisa ser
confrontado com o objetivo de comunicação sem pressão. No retorno frustrado,
o modelo supõe que a criança ainda aprende a participar de trocas; o Perfil não
estabelece isso. Casos de antes/depois devem avaliar esses pontos.

Os mecanismos de Perfil já consultam informação antes de propor lacuna e
usam recência de interesses. Não há justificativa para criar outro Perfil.
Ainda faltam prova de persistência e uma política completa de atualização por
última novidade de cada assunto. A candidata não pode anunciar essas entregas
como concluídas.

## Limitação da primeira bancada identificada e corrigida

A primeira tentativa usou `BancoMemoria.or()`, que deliberadamente não filtra.
Isso permitia boas práticas de outras skills e invalidava conclusões sobre a
recuperação. O arquivo foi preservado como
`baseline-descartado-filtro-duplo.json` e não compõe a tabela acima.

A bancada ganhou um adaptador restrito às consultas de boas práticas, que
aplica skill ou tag antes do limite e mantém a segunda consulta por IDs.
Dois testes de comportamento passaram. Não foi alterado o banco simulado
compartilhado nem o código de recuperação do produto.

## Latência operacional

Consulta somente de campos técnicos de `turno_externo`, de 16 a 23/11, retornou
45 eventos no banco configurado, com 43 tempos de primeira aceitação e dois
sem tempo. Agregado entre sete SHAs: P50 13.690 ms, P95 18.265 ms e máximo
29.275 ms. Esses números misturam saídas e versões e não serão usados como
comparação isolada da candidata. O SHA atual aparece em 12 eventos.

Os dados não contêm texto, nome ou identificador de família/membro. Não há
tempo de recebimento no aparelho ou conclusão da leitura da resposta inteira.
É preciso segmentar versão e caminho, preservar os sem-tempo e confirmar o
vínculo do banco antes de fechar G00 operacionalmente.

## Solução candidata e recuo

Consolidar no rascunho do Core as decisões atuais de produto: profundidade
proporcional, um tema, repertório flexível, crenças com base, cuidados úteis,
Perfil antes de perguntar e ausência de confirmação falsa de escrita.
Seções de segurança, limites e capacidades são preservadas por comparação.
Os recortes novos serão testados na recuperação existente em memória, com
estado de rascunho preservado no arquivo e promoção apenas dentro da bancada.

A candidata não será ativada nem importada em produção nesta preparação.
Recuo da bancada é voltar ao snapshot; produção permanece no estado anterior.
G00 está PARCIAL, G01 é por unidade e G02 não foi fechado. PEND-254 segue aberta.
