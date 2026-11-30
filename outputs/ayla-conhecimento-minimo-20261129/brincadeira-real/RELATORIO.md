# Contribuição lúdica real para a candidata de Preview

**PASSOU COM RESSALVAS como curadoria/projeção local. Nenhum registro importado e nenhum modelo real executado.**

Identidade existente: `64f90e54-b620-474e-8ae8-d4788fa3d68e`, versão histórica1, peso0,5 e faixa4–6 preservados. Fonte: **K-BRI-12 — Faz de conta simples**, recebida no pacote78 com estado pronto_para_incorporacao_interna; Pós A05, `S1-t001421; S1-t005657; S1-t005731`. Não é BP nova, referência inventada ou normalização de peso100.

O candidato antigo apenas anexava duas orientações à BP histórica e preservava certezas sobre identidade própria/ética e cenários complexos. A candidata limpa usa **somente a síntese revisada recebida**: mostrar um uso simbólico curto, imitar/comentar se a criança fizer algo parecido, sem forçar papel/roteiro ou exigir essa modalidade antes de outras brincadeiras. A condição “Criança já usa objetos de forma funcional” passa a ser projetada. Não se atribui uma crença à criança.

Os dois itens de `atividades_praticas` são literais do conhecimento preparado; exemplos não viram roteiro obrigatório. A adaptação ao interesse, comunicação, energia e rotina continua sendo trabalho da Ayla, com a regra transversal aprovada e o Perfil da criança correta. Não foi fingida uma brincadeira completa criada pelo modelo.

## Provas locais

Oráculos, corpus e teste congelados antes de rodar. O recuperador, projetor e `assemblePrompt` reais foram executados com banco em memória e sem modelo.

- Ensaio A/B inicial:13checks,11passaram e2falharam **na versão histórica A**. B passou6/6, além do check de integridade. As falhas A são ausência da condição funcional e certeza causal legada; foram preservadas, não apagadas para parecer conjunto todo verde.
- O contexto montado para uma criança fictícia de5anos contém **a BP lúdica com atividades não vazias** e **a BP real C com sua crença adulta**, mais a comunicação por gestos do Perfil. A mãe fictícia expressou a crença de que só fala conta como comunicação, para não inventar um sentimento/crença familiar.
- No cansaço, o conhecimento pode continuar disponível, mas a restrição canônica chega ao system e não é injetado pedido automático de jogo. Isso prova **contrato entregue**, não que o modelo obedecerá ou que a seleção inteira do turno cansado já esteja adequada. A recuperação ainda pode escolher complementos inadequados no fallback; essa falha não foi escondida.
- O conteúdo lúdico selecionado não exige produzir sons quando a família os recusa. Isso não corrige a falha N01 do recuperador sobre a unidade sensorial S.
- Aos14anos a BP4–6 é excluída; não se ampliou a faixa para obter um teste positivo.

Para alcançar essa mesma identidade via comunicação/socialização, o payload de integração usa as três skills já declaradas em `K-BRI-12.skillsExistentes`, sem duplicar a BP. Três contrastes adicionais passaram: pedido explícito encontra a BP pela comunicação; pedido gestual sem pedido de jogo recebe C e não recebe a BP lúdica; adolescente14continua sem essa BP. Rodada conjunta: **16checks,14passaram,2falhas históricas A preservadas; os três testes de integração e os seis de B passaram.**

## Arquivos para integração controlada

- `BP-PREVIEW-INTEGRACAO.json`: payload nativo, com a mesma identidade/peso/faixa e atividade real revisada.
- `PREVIEW-BP-LUDICA-TRANSACIONAL.sql`: preparado, **não executado**. Confirma Preview externamente + barreira de sessão; preserva UUID; compara versão/campos da baseline e aborta mudanças de outra frente; verifica retorno da escrita; repetição idempotente.
- `MANIFESTO-IMPORT.json`: hash do payload e SQL; revisão2 é candidata planejada, não publicação confirmada.
- `EXECUCAO.json`, `EXECUCAO-INTEGRACAO.json`, `CAPTURAS.json`, `ORACULOS.json`: evidências completas e expectativas preservadas.

O SQL separado acrescenta uma **quinta identidade real** ao pacote4 já congelado; não altera seus arquivos nem transforma os141rascunhos de crenças em acervo. O payload da BP C é a origem da crença adulta comprovada nesta prova. Não existe afirmação de que todos os livros, crenças ou brincadeiras estejam consultados.

Validação de voz, resposta completa, uso pertinente pelo modelo, preview HTTP real, bancos/RLS e três canais continuam com o integrador. Nenhum gate G01/G04/G08 encerrado por estes testes.
