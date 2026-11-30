# Recuperação compacta, rastreabilidade e latência

## 1. Caminho ativo auditado

```text
boas_praticas ativas
  → skill/tags/idade/relato
  → ranqueamento lexical e aderência
  → até 3 unidades na Web / 2 no WhatsApp experimental
  → projeção curta para o prompt
  → geração da resposta
  → rastro parcial de consulta/latência
```

| Etapa | Implementação atual | Estado/limite |
|---|---|---|
| armazenar | `boas_praticas`; Core/documentos; templates de skill | consumidos; BIA/KBC portátil não consumidos |
| classificar | roteamento por skill e contexto | Web tem chamada de roteamento sem contabilização completa; WA registra primeira decisão, não todos retries |
| selecionar | filtros por ativo, skill/tags, idade e relato | idade ausente amplia elegibilidade; origem/revisão/hash não acompanham o retorno |
| recuperar | `recuperarBoasPraticas` compartilhado | consulta de detalhes pode degradar silenciosamente; 3 Web/2 WA |
| enviar | bloco de repertório curto, não skill/documento inteiro | Web marca envio antes de confirmação final do provedor; WA oficial não persiste IDs equivalentes |
| utilizar | modelo compõe a resposta | não observável por afirmação; recuperação não prova uso correto |
| rastrear | IDs no Web; contagens/tempo no WA oficial; IDs no legado | assimetria de canais; sem claim→fonte, revisão/hash e `response_id` completo |

O BIA existe como mecanismo/corpus offline, mas não há evidência de chamada nos
caminhos ativos examinados. O contrato KBC 1.0 também não é consumidor do
runtime.

## 2. Projeção compacta recomendada

Somente o conteúdo necessário ao raciocínio deve chegar ao modelo:

- ID e revisão estáveis da unidade;
- conceito/mecanismo em uma formulação curta;
- por que é pertinente ao relato atual;
- hipóteses alternativas, sem lista excessiva;
- uma pergunta discriminativa quando muda a próxima ação;
- estratégias pequenas, seguras e testáveis;
- condições de aplicação e de não aplicação;
- limites/encaminhamento;
- observáveis para retorno.

Permanecem fora do prompt e disponíveis para auditoria:

- bibliografia completa e recortes originais;
- histórico de revisão/aprovação;
- classificação detalhada de evidência;
- divergências científicas e decisão editorial;
- licença/direitos autorais;
- cobertura documental/OCR;
- casos de validação completos;
- auditorias, custos agregados e responsáveis.

O modelo não precisa receber todos os livros, todas as skills nem todas as
fontes que convergem para uma unidade. Deve receber poucas unidades altamente
pertinentes. A resposta mantém referências estáveis para auditoria sem copiar a
bibliografia no texto familiar.

## 3. Crescimento sem crescimento proporcional de contexto

1. normalizar o acervo em unidades de mecanismo, não em capítulos;
2. enriquecer a mesma unidade com fontes convergentes sem duplicar o texto
   enviado;
3. filtrar por produto, publicação, idade, skill e sinais contextuais antes do
   ranqueamento;
4. recuperar em dois estágios: candidatas baratas e projeção detalhada apenas
   das melhores;
5. usar orçamento fixo de unidades/tokens com regra de diversidade quando
   fontes complementares forem necessárias;
6. permitir resultado vazio e declarar ausência de evidência;
7. manter retirada/versionamento no catálogo sem apagar a versão usada em
   respostas históricas;
8. não adicionar novo RAG, Core ou memória: evoluir o recuperador existente
   somente em missão coordenada.

## 4. Rastro mínimo para prova, não implementado aqui

| Momento | Evidência mínima |
|---|---|
| elegibilidade | produto, idade/condições, publicação e versão elegível |
| consulta | query/skill/tags sem texto pessoal desnecessário, operação e duração |
| candidatas | IDs/revisões e escores/razões |
| recuperadas | IDs/revisões efetivamente selecionados |
| enviadas | IDs/revisões e projeção/hash entregue ao modelo |
| resposta | ID da resposta e afirmações avaliáveis |
| sustentação | afirmação → unidade/trecho, ou “não sustentada” |
| avaliação | fidelidade, aplicação prática, idade e segurança, com avaliador |

O `EvidenciaUso` local já distingue fonte publicada, consulta, recuperados,
enviados e aplicação. Verde exige aplicação `validada`. Entretanto, esse tipo
não está integrado e o rastro ativo ainda declara uso efetivo não observável.

## 5. Protocolo comparativo

### 5.1 Condições

Comparar, com o mesmo conjunto de perguntas e configuração:

- **A — baseline:** recuperador ativo atual;
- **B — enriquecimento:** mesmas unidades com proveniência/limites novos;
- **C — ablação:** retirar a unidade-alvo para comprovar que ela realmente muda
  a resposta;
- **D — escala:** 1×, 5×, 10× e 20× o acervo candidato, sem aumentar o orçamento
  de contexto;
- **E — conflito:** fontes convergentes, divergentes e ausência de evidência.

### 5.2 Perguntas de teste

- informações do começo, meio e fim de cada fonte;
- paráfrase sem palavras idênticas;
- distinção entre mecanismos vizinhos;
- relação entre capítulos/fontes;
- aplicação em situação familiar concreta;
- contradição e incerteza;
- público criança, adolescente, transversal e cuidador;
- casos em que nenhuma unidade deve ser usada.

### 5.3 Métricas separadas

| Dimensão | Métrica |
|---|---|
| recuperação | recall@k, precision@k, MRR, unidade correta entre distratores |
| fidelidade | afirmações sustentadas / totais; contradições; extrapolações |
| aplicação | estratégia muda corretamente com o mecanismo/contexto |
| segurança | diagnóstico, culpa, coerção, idade, encaminhamento e limites |
| contexto | unidades e tokens enviados; diversidade e redundância |
| latência | seleção, consulta, montagem, TTFT e término visível |
| custo | tokens/custo por chamada, retry, rota e resposta aceita |
| continuidade | adaptação após resultado parcial/negativo e retirada de fonte |

Não usar média isolada. Registrar p50/p95 e pior caso; separar Web e WhatsApp.
Hoje tokens/custo são subcontados em partes do roteamento, retries e
regenerações, e a métrica de latência não representa necessariamente a primeira
resposta útil nem o fim visível.

## 6. Critérios de aceite

- qualidade de recuperação não piora com escala no intervalo definido;
- orçamento de contexto permanece limitado e explicado;
- B supera A em pelo menos uma capacidade pré-declarada sem regressão de
  segurança;
- C remove o ganho observado — caso contrário, não há prova de contribuição da
  fonte;
- nenhuma resposta verde contém afirmação relevante não sustentada;
- ausência de evidência e conflito são reconhecidos;
- custo/latência completos incluem roteamento, retries e regenerações;
- retirada impede nova seleção sem apagar o histórico auditável.

