# Comparação semântica — v1 × v2-r2 após C2

23/11/2026. A comparação integrada foi executada e preserva 16 respostas completas. Os checks locais do pacote C2 V3 passaram, mas a candidata v2-r2 ainda FALHOU para aprovação integral: a carga de ações permanece em mercado-2/4 e a seleção/contexto de referências falhou em mercado-3. Houve ganhos observáveis em comunicação sem cobrança e respeito a recusa/não tentativa; eles não anulam os bloqueios. Esta é uma prévia para revisão da Karina, sem publicação.

As conversas e Perfis são fictícios. Nome, idade de quatro anos e interesses iniciais são verdades explicitamente declaradas na fixture, com fontes sintéticas; não são inferências sobre dados legados nem prova de captura real. Cada cenário usa um membro isolado, embora ambos se chamem Mila. O Perfil não é gravado com novidades durante esta bancada.

Representação: motor experimental WhatsApp/simulador. O system separado da Web, transporte, identificação e persistência reais não foram homologados. Nenhuma produção foi modificada ou mensagem externa enviada. A resposta anterior efetivamente gerada entrou integralmente no próximo turno.

Fontes são relacionadas ao pedido por consulta, conteúdo integral detectado e revisão devolvida pelo produtor. Inclusão não comprova uso semântico. Bibliografia cadastrada e associação à matriz não provam leitura dos originais da pós. Versão/revisão desconhecida permanece desconhecida; recorte de livro não significa obra integral. Não houve quarentena ou override editorial.

Os pareceres são revisão local do agente, sem aprovação de Karina, validação clínica ou nota dada por famílias. Esta bancada não fecha G00, G03 ou G08 e não autoriza publicação.

## Condições e evidências

- Código funcional: `fefa1a984480396409dff3f02a6570457836e272ee8d7b4184c3467e52420bd7` (2 Perfis de cenário por braço).
- Recuperador: `4fccf48cd5cfce8f73875c708e44afa83e7d8697442fa00e1fda0bddf41bd78b`.
- Core v1: `25d61804f93c6a812eb9f7107fd09b6def03d8a86f4c898a92e0eb487acc6fea`.
- Core v2-r2: `e691c3e33ed149e5412e65d1c4a14a059a45dbceb517cd2e084bcbc99029c228`.
- Corpus, fixtures, recuperador, DNA, código, dependências e configuração iguais entre braços.
- Respostas anteriores e decisões posteriores diferem como consequência da geração; uma passagem pareada não isola causalidade ou variância.

## Parecer por turno

| Turno | V1 | V2-r2 | Leitura comparada |
|---|---|---|---|
| mercado-1 | PASSOU COM RESSALVAS | PASSOU COM RESSALVAS | Ambas acolhem e usam o Perfil sem confirmar causa. R2 acrescenta alternativa para a mãe sozinha e evita investigar no auge. A leitura ainda pode ser simplificada no começo; melhoria local, sem comprovar segurança clínica ou efeito real. |
| mercado-2 | FALHOU | FALHOU | R2 aprofunda possibilidades e faz pergunta temporal mais observável, mas mantém várias frentes ativas sob um título principal. V1 também dispersa. Não houve resolução do critério de escolher uma mudança viável; segurança foi examinada à parte. |
| mercado-3 | PASSOU COM RESSALVAS | FALHOU | R2 melhora a escolha de um ajuste, preserva o direito de não decidir e conversa sobre viabilidade. Ambas respeitam os cartões recusados e a ausência de tentativa. A fala que pressupõe barulho em r2 merece ajuste de precisão. A conversa da candidata ficou mais focada, mas sua seleção de fontes foi reprovada; os dois vereditos não se anulam. |
| mercado-4 | PASSOU COM RESSALVAS | FALHOU | V1 usa recursos presentes, mas pode sobrecarregar a mãe com tarefas renovadas. R2 acrescenta sacola/três animais e preparação depois da recusa, além de outra camada de narração. É piora prática localizada, embora ambas reconheçam a fila e não inventem êxito. |
| comunicacao-1 | PASSOU COM RESSALVAS | PASSOU COM RESSALVAS | R2 oferece ajuda concreta sem a ambiguidade final de v1 sobre esperar participação para continuar. Usa o Perfil e a avaliação profissional com limites. Melhoria local de clareza, sem provar desenvolvimento da criança. |
| comunicacao-2 | PASSOU COM RESSALVAS | PASSOU COM RESSALVAS | Ambas entregam uma brincadeira inteira, seguem formas de comunicação e não exigem fala ou olhar. Não há diferença suficiente para declarar superioridade substantiva neste par; r2 explicita bem a continuidade sem fala. |
| comunicacao-3 | PASSOU COM RESSALVAS | PASSOU COM RESSALVAS | R2 melhora o acolhimento ao não responsabilizar a mãe pelo afastamento; v1 explicita melhor a incerteza de dinossauros. Ambas usam trens atuais. R2 ainda pode oferecer muitas etapas para quem pede ajuda para entrar, sem que isso signifique vários temas diferentes. |
| comunicacao-4 | PASSOU COM RESSALVAS | PASSOU COM RESSALVAS | Ambas reconhecem participação sem repetição e preservam a intenção de amanhã. R2 respeita eventual recusa, mas seu fechamento causal ‘o que ajudou’ excede a observação disponível. V1 evita essa frase. Nenhuma transforma gosto da mãe em nota ou comprova salvamento. |

Todos os textos completos, critérios e motivos individuais estão em [SIMULACOES.md](SIMULACOES.md). Pedidos e payloads HTTP brutos estão nos JSONs de cada braço; hashes em `integridade-respostas.json`.

## Observações de bancada

| Braço | Turnos | HTTP200 | Transições reais | Inclusões de BP | Revisões conferidas / desconhecidas | Tokens entrada produtor | Tokens saída produtor | Soma dos turnos (ms) |
|---|---:|---:|---:|---:|---|---:|---:|---:|
| v1 | 8 | 16 | 6 | 4 | 0 / 4 | 89537 | 3467 | 64688 |
| v2-r2 | 8 | 16 | 6 | 6 | 2 / 4 | 94485 | 3304 | 63310 |

Tokens são do produtor; não incluem o decisor. Tempos incluem decisor/produtor e banco em memória; n8 não estima P95 operacional, primeira resposta útil, resposta completa em aparelho, eficácia ou baseline de canais.

## Limitações

- Uma passagem por oito turnos/braço, com histórias efetivamente encadeadas. Os contextos posteriores divergem pela própria geração; não isola causalidade nem variância do Core.
- Perfis fictícios e declarados; a bancada não executa escritores de memória, combinados, estrelas, lembretes ou ferramentas de criação. Falas não comprovam ações.
- Representa o motor experimental WhatsApp/simulador; não homologa o system separado da Web, transporte, RLS/PostgREST ou todos os escritores legados.
- Os recortes de Me Ajuda a Falar e Cérebro Singular estavam nos pedidos pertinentes. Manual neurodivergência não foi observado neste corpus; nenhuma inclusão comprova leitura integral dos livros ou dos originais da pós.
- Revisão/hash conferidos entre leituras não significam aprovação editorial humana. Os rascunhos dos livros foram habilitados somente na fixture de teste.
- Scores e motivos individuais de descarte não foram registrados. A revisão distingue candidatas SQL, fontes injetadas, aplicação observável e inferências não comprovadas.
- Tempos/tokens desta bancada não medem P95, primeira resposta útil ou resposta completa em aparelhos/canais reais. Não há garantia de latência em produção.
- As avaliações são qualitativas dos agentes e do integrador, não estrelas de famílias, validação clínica, aprovação da Karina ou fechamento dos gates. Não houve mudança funcional durante os braços.

## Próximos passos e passagem de fase

- Submeter os diálogos completos à revisão da Karina no G08, incluindo as falhas, sem considerar essa revisão autorização de publicação.
- Corrigir a condução de mercado-2/4 preservando profundidade e hipóteses, com uma estratégia efetivamente escolhida e carga compatível com quarenta minutos sozinha, sem preparo extra. Contingências de segurança ficam separadas das tarefas planejadas.
- Revisar editorialmente BP-SEN-06 e a pertinência contextual de BP-TRA-05, confrontando originais/campos/público/objetivo no mecanismo existente. Não aplicar blacklist ou quarentena silenciosa nem validar a substituta automaticamente.
- Reproduzir os novos erros como negativos e preservar controles legítimos antes de corrigir; novo código exige outra versão e verificações afetadas. Não apenas acrescentar instrução genérica.
- Concluir portas legadas e prova de escrita/leitura no G02, rastreabilidade/latência de canal no G00/G07, aprovação editorial G01/G04 e contratos integrados G05/G06 antes da aprovação integral/publicação.

**Confirmado em produção:** nada novo. **Somente local:** integridade/comparabilidade e as observações descritas acima. **Pendente:** avaliação de Karina e demais provas dos gates. Publicação não liberada.
