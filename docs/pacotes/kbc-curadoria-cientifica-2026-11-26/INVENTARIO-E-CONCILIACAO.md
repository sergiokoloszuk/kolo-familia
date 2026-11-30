# Inventário do acervo e conciliação P01–P05

## 1. Como ler este inventário

Cada linha diferencia cinco estados:

1. **localizado:** arquivo/registro identificado;
2. **processado:** texto ou ficha produzida com alguma rastreabilidade;
3. **indexado:** unidade disponível em índice consultável;
4. **recuperável:** caminho ativo consegue selecionar a unidade;
5. **aplicação comprovada:** resposta foi confrontada com fontes e contexto.

“Ativo”, “lido”, “estruturado” e “publicado” não são sinônimos. Contagens de
produção abaixo são a fotografia somente leitura registrada em 23/11/2026 no
Plano Mestre; não foram reconsultadas nesta missão.

## 2. Inventário por camada

| Acervo | Quantidade/evidência | Estado seguro em 26/11 | Conteúdo disponível para curadoria | Lacuna |
|---|---|---|---|---|
| `boas_praticas` | 383 totais; 372 ativas; 11 rascunhos na fotografia de 23/11 | recuperáveis no runtime; aplicação não comprovada | campos de conversa, passos, quando usar, evitar, skills/tags/idade | snapshot completo não está versionado; 5 sem referência textual; origem não normalizada |
| migração 0089 | 4 mudanças: 2 inserts + 2 updates | código em `origin/main`; auditoria histórica de recuperação | conteúdo integral no SQL e fixture de bancada | páginas, edição/licença e proveniência estruturada incompletas |
| corpus da pós | 45 IDs/hashes únicos; 28 fonte A, 17 fonte B | processado offline, não recuperável pelo caminho ativo | `data/bia/corpus-pos-v1.json` | 24/45 com faixa; 17 com cautela acima de baixa; não importar em bloco |
| documentos da pós | 2 fontes complementares + manifesto canônico | localizados e lidos; não são pacote KBC publicado | três Markdown canônicos referenciados no README | direitos/edição/páginas e classificação por afirmação |
| O Cérebro da Criança | relatório registra PDF de 310 páginas e hash | recebido e auditado parcialmente fora do repo; não publicado | mapa/curadoria em relatório KBC | arquivo não está no worktree; 36 alertas OCR e 9 páginas vazias na auditoria registrada |
| workbook O Cérebro da Criança | relatório registra PDF de 136 páginas e hash | recebido e auditado parcialmente fora do repo; não publicado | mapa/curadoria em relatório KBC | arquivo não está no worktree; 52 alertas OCR e 11 páginas vazias na auditoria registrada |
| Manual de Neurodivergência | relatório anterior registra 185 páginas OCR e hash | lido como referência; não normalizado/publicado | riscos e oportunidades na RFC de integração | público adulto; transposição para crianças bloqueada; licença/página visual |
| Caderno de Pistas | leitura editorial anterior | referência; não normalizado/publicado | padrões de observação e comparação | fonte/revisão/licença e unidades ainda não fechadas |
| Me Ajuda a Falar? | citado na missão | não comprovado no repo | nenhum conteúdo canônico localizado | arquivo, hash, edição, licença e leitura |
| Cérebro Singular | citado na missão | não comprovado no repo | nenhum conteúdo canônico localizado | arquivo, hash, edição, licença e leitura |

### 2.1 Métricas verificadas do corpus offline da pós

- 45 unidades, 45 IDs e 45 hashes únicos;
- hashes internos recomputados na auditoria: nenhuma divergência;
- 19 unidades com perguntas investigativas;
- 36 com hipóteses;
- 21 com estratégias;
- 44 com “o que evitar”;
- 17 com cautela moderada ou superior;
- nenhuma unidade acima de 600 caracteres no recorte compacto.

Essas fichas não equivalem a 45 `UnidadePortatil`, pois o modelo offline tem
outros campos, núcleos que não correspondem diretamente às skills e não fecha
licença, publicação e aplicabilidade.

## 3. As 13 skills

Catálogo de slugs usado na arquitetura KBC:

| Skill | Documento editorial neste checkout | Cobertura de BP na fotografia de 23/11 |
|---|---|---:|
| `emocional` | `docs/skills/emocional.md` | 86 total / 76 ativas |
| `rotina` | `docs/skills/rotina.md` | 45 / 45 |
| `meu_bem_estar` | **ausente** | 0 / 0 |
| `sensorial` | `docs/skills/sensorial.md` | 38 / 38 |
| `comunicacao` | `docs/skills/comunicacao.md` | 68 / 68 |
| `sono` | `docs/skills/sono.md` | 31 / 31 |
| `motor` | `docs/skills/motor.md` | 41 / 41 |
| `autonomia` | `docs/skills/autonomia.md` | 44 / 44 |
| `foco` | `docs/skills/foco.md` | 37 / 37 |
| `socializacao` | `docs/skills/socializacao.md` | 43 / 43 |
| `imitacao` | `docs/skills/imitacao.md` | 34 / 34 |
| `aprendizado` | `docs/skills/aprendizado.md` | 44 / 44 |
| `nutricional` | `docs/skills/nutricional.md` | 24 / 24 |

Uma prática pode pertencer a várias skills; a soma não é contagem de unidades
únicas. O runtime consulta `specialist_prompt_templates` ativos dinamicamente;
documentos Markdown não provam ativação. Os núcleos do corpus da pós também não
são slugs de skill: por exemplo, `regulacao_emocional`, `foco_executivas` e
`alimentacao` exigem mapeamento explícito para `emocional`, `foco` e
`nutricional`.

`comportamento_e_limites` aparece como template histórico inativo e não deve
ser contado como 14ª skill ativa.

## 4. Quatro conhecimentos reais da migração 0089

| ID real | Versão no SQL | Núcleo | Skills | Proveniência/limite |
|---|---:|---|---|---|
| `e1e083df-15ea-4297-9652-69530f8780e7` | 1 | gesto, objeto, som, aproximação de palavra e ecolalia podem ter função comunicativa | `comunicacao` | insert declara Manual §1/§3 + Compêndio Tema 2; existe tensão com trecho da fonte A que recomenda aguardar olhar/reter item; a BP faz override seguro e deve registrar a divergência |
| `4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35` | 2 | distinguir compreender, iniciar, sustentar, executar e pré-requisito | `foco`, `aprendizado`, `comunicacao`, `emocional`, `autonomia` | update preserva `texto_original`/origem anteriores; nova proveniência não foi gravada de forma estruturada |
| `d5c505c5-03cf-4d5b-9dc9-562bfb6c327d` | 2 | mudar uma variável ambiental e observar antes de concluir desatenção/sensorial | `sensorial`, `foco`, `emocional`, `rotina`, `comunicacao` | alinhada à ficha `pos-a-07-sensorial-publico`; update também não fecha proveniência por página |
| `60263003-e70e-4246-a2dc-cc7e49caa37e` | 1 | distinguir preferência, tentativa sem entrada e conflito; construir ponte no recreio | `socializacao`, `comunicacao`, `emocional` | Compêndio Tema 6/ficha `pos-b-t6-sociometria`; sem edição/página/licença normalizadas |

O SQL confirma somente parte do conteúdo quando reexecutado: inserts conferem
ID/status/versão/título; updates conferem principalmente título e versão de
conversa. Os testes históricos passaram com ressalvas. Isso não é prova atual
de produção nem prova de aplicação correta.

## 5. Matriz de conciliação P01–P05

Os pilotos foram fornecidos apenas com título. “Novo” abaixo significa
**potencialmente novo**; a decisão final depende de ficha completa.

| Piloto | Equivalente/relacionado real | Já contemplado | Potencial novidade/lacuna | Skills | Decisão provisória |
|---|---|---|---|---|---|
| P01 — Reconhecimento de sinais comunicativos | `e1e083df-15ea-4297-9652-69530f8780e7` v1; E1 “O pedido que já existe” | reconhecer gesto/objeto/som/aproximação/ecolalia funcional; responder ao sentido; modelar um passo sem exigir fala/olhar | CAA, sinais idiossincráticos, distinção espontâneo×prompt e evidência por população, se realmente presentes na fonte | `comunicacao`, com possível `autonomia`/`emocional` | **enriquecer**, não criar; reconciliar a divergência da fonte A |
| P02 — Disponibilidade para conversar durante a desregulação | princípio transversal de baixa demanda/segurança; `emocional` e `comunicacao`; nenhum ID exato demonstrável no repo | contexto antes de intervenção, não entrevistar durante sobrecarga, adaptar forma de comunicação | critérios observáveis de disponibilidade, como checar sem pressionar, quando pausar/retomar e diferenciação de risco | `emocional`, `comunicacao`, `sensorial`, `meu_bem_estar` | **preservar como princípio + investigar unidade**; comparar catálogo integral antes de criar |
| P03 — Barreiras de iniciação de atividades | `4f7f16aa-f67a-44d1-bf4b-ce23c54f7e35` v2; E3 “O primeiro passo visível” | compreender×começar×sustentar×executar×pré-requisito; ajuda curta e observação | mecanismos específicos de iniciação/função executiva apenas se mudarem pergunta, apoio e observável | `foco`, `aprendizado`, `autonomia`, `comunicacao`, `emocional` | **enriquecer** a unidade existente; desmembrar só se houver mecanismos recuperados em contextos distintos |
| P04 — Autocrítica e capacidade disponível do cuidador | princípio transversal; E5 “Trocar culpa por curiosidade”; skill `meu_bem_estar` sem BPs na fotografia | considerar realidade do adulto, reduzir culpa, propor passo viável | mecanismo de autocrítica, linguagem de autocompaixão, capacidade/limite e quando encaminhar; risco de transplantar material adulto para orientação infantil | `meu_bem_estar`, `emocional`; transversal às demais na viabilidade | **desmembrar** princípio de unidade recuperável; criar/enriquecer só após comparar catálogo e fechar fonte/limites |
| P05 — Variação de desempenho conforme o contexto | `d5c505c5-03cf-4d5b-9dc9-562bfb6c327d` v2; E2 “Uma mudança por vez” | contexto cheio, hipótese sensorial, uma variável e resposta observável | contextos não sensoriais, pessoas, demandas, previsibilidade e generalização — se o piloto for mais amplo | `sensorial`, `foco`, `emocional`, `rotina`, `comunicacao`; possivelmente `aprendizado`/`socializacao` | **enriquecer** a unidade para ambiente sensorial; **desmembrar** apenas se a fonte provar outro mecanismo |

### 5.1 Dados mínimos faltantes por piloto

Nenhum dos cinco pode seguir a `aprovado_para_teste` sem:

- fonte, edição/versão e hash;
- páginas PDF e impressas;
- conteúdo parafraseado completo;
- população e aplicabilidade etária;
- mecanismo, perguntas discriminativas e observáveis;
- condições de aplicação e não aplicação;
- limites profissionais, contraindicações e classificação de evidência;
- comparação explícita com os IDs acima e com o catálogo integral;
- pelo menos um caso positivo, um negativo e um de ausência de evidência.

## 6. Matriz fontes × conhecimentos

| Fonte | Contribuições mais prováveis | Unidades/experiências relacionadas | Cuidado editorial |
|---|---|---|---|
| Pós — Manual A | sobrecarga, escolha, comunicação, sensorialidade, funções executivas | P01–P05; E1–E5 | contém simplificações/condutas que exigem override editorial explícito |
| Pós — Compêndio B | perfil funcional, mediação de pares, observação e apoio | P01/P03/P05; E1–E4 | não promover classificação em diagnóstico ou regra universal |
| O Cérebro da Criança | conexão, regulação, narrativa, integração e reparação | E2, E4, E6, E7 | metáforas de neurociência não são explicação literal nem evidência suficiente |
| Workbook | reflexão do adulto, planejamento, tentativa e acompanhamento | P04; E3, E5, E8 | respostas preenchidas pertencem ao Produto/família, nunca à KBC |
| Manual de Neurodivergência | autocompaixão ativa, sobrecarga, necessidades, interesses, autodefesa | P02/P04/P05; E2, E5, E6 | público adulto; não transplantar automaticamente para crianças |
| Caderno de Pistas | observar, comparar contextos, levantar hipóteses | P02/P03/P05; E2, E3, E8 | inspiração não equivale a unidade com fonte/licença fechadas |
| Me Ajuda a Falar? | não avaliado | possivelmente P01/E1 | material não localizado; nenhuma conclusão permitida |
| Cérebro Singular | não avaliado | possivelmente transversal | material não localizado; nenhuma conclusão permitida |

## 7. Experiências E1–E8

| ID | Experiência | Base relacionada | Estado seguro |
|---|---|---|---|
| E1 | O pedido que já existe | BP `e1e083df…`, comunicação funcional | proposta/laboratório |
| E2 | Uma mudança por vez | BP `d5c505c5…`, observação contextual | proposta/laboratório |
| E3 | O primeiro passo visível | BP `4f7f16aa…`, barreiras | proposta/laboratório |
| E4 | Ponte para participar | BP `60263003…`, mediação de pares | proposta/laboratório |
| E5 | Trocar culpa por curiosidade | capacidade do cuidador e perspectivas alternativas | desenho editorial |
| E6 | Brincadeira com a cara da criança | interesses, habilidades e segurança | candidata; gate editorial |
| E7 | História do próximo passo | narrativa + artefato oficial | candidata; depende de contrato/artefato |
| E8 | Mapa do que funcionou | tentativa, observáveis e continuidade | capacidade transversal; depende de rastro/Produto |

`ExperienceCandidate`, `ExperienceRun` e `ExperiencePresentation` ainda não são
contratos funcionais. O catálogo orienta a curadoria, mas não autoriza afirmar
que a Ayla ou a Web oferece essas experiências.

## 8. Lacunas prioritárias

1. normalizar proveniência/licença das quatro BPs da migração 0089;
2. obter snapshot completo e versionado de `boas_praticas`, sem dados pessoais;
3. fechar conteúdo/páginas dos cinco pilotos;
4. documentar `meu_bem_estar` e revisar sua ausência de BP ativa;
5. tratar divergência científica e override editorial da comunicação funcional;
6. fechar cobertura página a página, figuras, tabelas e OCR das fontes em PDF;
7. criar, em RFC futura, revisão/hash de unidade e proveniência por afirmação;
8. provar recuperação semântica e aplicação correta com Ayla real;
9. provar portabilidade por round-trip e adaptação independente por produto;
10. localizar e auditar Me Ajuda a Falar? e Cérebro Singular.

