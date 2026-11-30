# Pós: cobertura disponível e uso pela Ayla

Data: 23/11/2026, São Paulo. Missão: investigação, sem alteração funcional.
Veredito: PASSOU COM RESSALVAS para diagnóstico de cobertura e ligação;
uso efetivo em conversas atuais não validado nesta missão.

## Evidência atual

- Health público em 23/11, 04:02 BRT: produção `main`, SHA
  `5003f3cd12ae59bbd1ce8ecfc2259f7c8e830d5b`, experimental global e
  aprofundamento WhatsApp ligados. Health não mede uso da Pós.
- O código publicado foi inspecionado com `git show`/`git grep` nesse SHA.
  O checkout de trabalho está em `76dbad9` e possui mudanças de outras frentes;
  não foi tratado como cópia de produção.
- `aplicar-producao.mjs --verify`, exclusivamente GET, confirmou as quatro
  fichas editoriais com status, versões e conteúdo esperados: comunicação
  funcional `e1e083df` v1; iniciar/sustentar atividade `4f7f16aa` v2;
  ambiente do mercado `d5c505c5` v2; entrada no recreio `60263003` v1.
- Consulta de tabelas editoriais às 04:07 BRT: 372 BPs ativas, `bia_chunks`
  com zero linhas; documentos ativos Core v12 (24.261 caracteres) e Trial v5.
  Script reproduzível: `outputs/auditoria-pos-2026-11-23/consultar-acervo.mjs`.
  As leituras usam o banco configurado em `apps/web/.env.local`; não houve
  comparação de segredo/identidade desse banco com configuração da Vercel.
  Os resultados não devem ser confundidos com medição de tráfego do endpoint.

## Como a Pós chega hoje

1. **Fichas adaptadas:** `experimental.ts` recupera BPs por skill, relato e
   idade do membro, com limite de duas no modo normal; `blocoBoasPraticas`
   entra no `system`. As quatro fichas acima são elegíveis quando pertinentes,
   não são injetadas em todos os turnos.
2. **Critérios incorporados ao código:** `lacuna-decisiva.ts` contém e executa
   `ORDEM_DA_POS`, `ESCADA_COMUNICACAO` e `pesoDaPos`, que ordenam lacunas de
   investigação. Isso é adaptação prévia, não consulta do texto original.
   Confirmar que o mecanismo roda não homologa suas premissas clínicas.
3. **Core:** documentação histórica identifica limites/alertas derivados da
   Pós incorporados ao Core. O Core v12 atual contém vocabulário relativo a
   engasgo/disfagia, ronco/apneia, constipação e apraxia. Presença lexical não
   prova procedência ou aplicação; não houve nova validação clínica.
4. **Biblioteca completa:** `carregarBlocoBia` não tem chamador de produção no
   SHA servido (só definição e testes). `necessidadeConhecimento` pode indicar
   `pos_neurodesenvolvimento`/`combinacao`, mas não há consumo desse valor que
   realize tal busca no produtor/orquestrador inspecionados. Declarar a
   necessidade não equivale a consultá-la.
5. **Aprofundamento:** `gerarRespostaAprofundada` usa
   `montarContextoDeSecoes` → `buildContext`, com skills/BPs; não foi encontrada
   uma leitura separada da Pós integral nesse caminho. A dupla fonte não está
   comprovada. `AYLA_POS_TRIAL` significa teste comercial encerrado, não o
   material acadêmico da pós-graduação.

Os A/B de 24/09 mostram ganhos históricos das fichas em casos definidos. Não
são prova de qualidade ou frequência de uso em novembro. Não foram abertos
perfis, mensagens ou logs de famílias, nem executados modelos ou WhatsApp.
Não há percentual de aproveitamento do corpus que possa ser afirmado aqui.

## Cobertura dos materiais disponíveis

Escopo: leitura dos dois resumos integrais preservados em
`docs/documentos-ayla/material-pos-v1-ORIGINAL.md` (A, Manual) e
`material-pos-compendio-v1-ORIGINAL.md` (B, Compêndio). A classificação abaixo
avalia extensão e utilidade editorial, não eficácia ou validação científica.
Não representa toda a pós: Karina informou que os materiais completos estão
no NotebookLM e pode gerar nova extração com prompt dirigido.

| Tema | Oferta efetiva dos resumos | Cobertura editorial e lacuna |
|---|---|---|
| Comunicação | A §3/§7/§10: iniciativa, gestos, atenção compartilhada, imitação, turnos, modelos curtos. B Tema 2: meios e funções, ecolalia; Tema 3: apraxia e avaliação profissional. | Uma das áreas mais desenvolvidas. Falta repertório revisado para diferentes níveis, combinar palavras, recusar/comentar e comunicação alternativa. A escada rígida e ações coercivas do original precisam de revisão, não ativação automática. |
| Sensorial | A §4/§7; B Tema 4: sensibilidade, baixo registro, busca de estímulos, relação com ambientes e adaptações. | Forte em distinções conceituais, com alguns exemplos. Falta variedade prática por situação, preferências e faixa etária; não equivale a protocolo terapêutico. |
| Autonomia, rotina e funções executivas | A §5–7: microetapas, escolhas de ordem, pistas, retomada, interesses; B Tema 5/parte etária: funcionamento adaptativo. | Forte como leitura da tarefa e organização. Poucas sequências completas; base para decidir quando uma rotina visual ajuda, não catálogo pronto de cartões. |
| Socialização e escola | B Tema 6; A §7: entrada no grupo, regras implícitas, papéis, apoio adulto e pares, narrativas. | Boa base de participação social; mais restrita em adaptações pedagógicas, conflitos, bullying e diálogo com a escola. Não atribuir intenção ou déficit a uma fala isolada. |
| Emoções e crises | A §6/§7; B diretriz transversal: ambiente, presença adulta, transições e mudança súbita. | Moderada. Falta aprofundamento por causa/contexto e continuidade depois da crise; não concluir que todo choro é sobrecarga ou falta de previsibilidade. |
| Brincadeiras | A §3/§7: seguir interesse, imitar e trocar turnos; B Tema 6: jogos e narrativas sociais. | Princípios e poucos exemplos; não biblioteca de três brincadeiras distintas e completas por tema/idade. |
| Alimentação | B Tema 5 e alertas transversais; A §4/§8: sentidos, participação e limites. | Parcial. Faltam repertório de refeições, receitas, acesso nutricional e acompanhamento; há intervenções profissionais/coercivas descritas que não devem virar instrução doméstica. |
| Desfralde e autocuidado | B Tema 5; A §5: postura, previsibilidade, constipação e etapas. | Parcial e concentrada em banheiro. Pouco desenvolvimento de banho, dentes, cabelo, roupas e higiene cotidiana. |
| Sono | Alertas respiratórios e menções na parte etária de B. | Pouco desenvolvido para rotina de dormir, despertares e acompanhamento. |
| Aprendizagem | A §5/§6: organizar início/retomada e usar interesse; B idade escolar. | Apoia acesso à tarefa, não métodos de alfabetização, leitura, escrita ou matemática. |
| Motor | A §4; B Tema 3/parte etária: coordenação, planejamento e avaliação. | Mais descritivo/clínico; poucas adaptações domésticas e atividades revisadas. |
| Adolescência e vida adulta | A §5; B Tema 7/parte etária: agência, organização, comunicação social, trabalho, adaptações e mascaramento. | Adultos têm bom recorte laboral; puberdade, sexualidade, identidade e vida diária são mais citadas que desenvolvidas. |
| Bem-estar de quem cuida | A: acolhimento, culpa e parceria; B: contexto familiar pontual. | Pouco desenvolvido para exaustão, autocompaixão, rede de apoio e divisão de cuidados. |

Classificação diagnóstica, etiologia, instrumentos e marcos por idade ocupam
espaço considerável nos resumos, mas não podem ser tratados como diagnóstico,
régua rígida ou aplicação de testes pela Ayla. As referências numéricas de B
dependem do conjunto de fontes do NotebookLM; não são bibliografia completa
e rastreável por si sós. Verificar as fontes antes de promover afirmações.

## Próximo insumo do NotebookLM

Primeiro solicitar um inventário por tema com fontes identificáveis e
localizadores, indicando a profundidade real e as lacunas. Depois aprofundar
os recortes prioritários, preservando contexto, condições e limites. Não
pedir uma nova simulação ou um prompt de identidade da Ayla como substituto
da extração de conhecimento. Não devolver classificação página a página à
Karina: a equipe prepara e ela revisa o pacote.

Cada novo livro deve ser comparado a essa base para distinguir complemento,
aprofundamento, duplicata e conflito. Preservar a preferência de Karina por
respostas desenvolvidas e bem organizadas. A skill de curadoria continua
solicitada e ainda não foi criada/instalada; o diagnóstico vem primeiro por
orientação posterior da Karina.

Pendências: PEND-104 atualizada; PEND-185/225/100 relacionadas e abertas.
Sem migração, ingestão, ativação, envio, commit ou deploy nesta investigação.
