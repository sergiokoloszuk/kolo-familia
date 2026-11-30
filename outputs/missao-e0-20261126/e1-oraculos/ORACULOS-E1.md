# E1 — revisão adversarial e oráculos propostos

Data: 27/11/2026, America/Sao_Paulo. Revisor: subagente Codex do mesmo sistema; não é auditor humano independente nem revisão clínica. Escopo: leitura e artefatos de teste, sem produto/PEND/banco/modelo/rede.

**Veredito do desenho: PASSOU COM RESSALVAS.** Interceptação determinística de relatos explícitos e atuais de emergência médica é uma fatia plausível, sem Core ou unidades SEG novas. Sua correção não está comprovada por esta entrega. O corpus fixa expectativas antes da implementação e não contém resultados. Limites ambíguos ficam destacados, não convertidos em negativos para melhorar artificialmente a precisão.

## FATO visto no código

- `apps/web/src/lib/ayla/estado-seguranca.ts:100` contém `RISCO_INEQUIVOCO`, voltado sobretudo a risco de autoagressão/substâncias. `mensagemPedeSeguranca:120` testa esses padrões, sem interpretação de tempo/negação/objeto ou contexto de outra criança. Os três relatos médicos do pedido não têm padrões explícitos nessa lista.
- `textoSegurancaSemAcesso:136` é encaminhamento genérico; não começa pela orientação médica exigida no pedido. Reaproveitar o módulo não significa reutilizar esse texto para todos os riscos.
- `riscoEhAtual:178` e `segurancaFoiEncaminhada` chamam modelo. Não pertencem à promessa de zero modelo desta fatia. Não os executar no laboratório determinístico nem transformar comentário de regra em prova de runtime.
- `segurancaAberta` usa mensagens outbound `seguranca`/`seguranca_encerrada`, janela de 12h e checagem após 6h. O estado é da família, não prova de qual filho está em perigo. Estar aberto não transforma qualquer menção a objeto roxo em novo episódio médico.
- No `orchestrator.ts`, há retornos antes do CRM: escolha de aprofundamento (~2790–2807), comandos (~2830), controle de turno/debounce (~2860) e vídeo sem texto (~2900). CRM manual retorna em ~2925–2942; o gate de acesso vem em ~2957; a triagem existente de segurança sem acesso fica dentro dele (~2979).
- A mensagem explícita pode ser atual mesmo em uma conversa antiga, já em atendimento ou já marcada como encerrada: o novo relato precisa ser avaliado, não suprimido por contexto anterior.
- `enviarEPersistir:6910` recebe família, membro nullable, tipo, categoria, metadata e controle de turno. A arbitração pode devolver `enviada:false`. Em ~7003, o helper consulta idioma e traduz por `traduzirProativa` quando idioma != pt. Portanto, usar esse helper **não garante zero chamadas ao modelo** em todas as famílias.
- `seguranca-gate-inbound.test.ts` já tem harness com sender/provider/DB falsos e teste de porta inteira. O comentário explica que inspeção da posição textual das chamadas já permitiu ramo desligado continuar verde. Reutilizar a prova comportamental, não apenas strings no arquivo.

## INFERÊNCIA e pontos de contestação

1. Uma interceptação somente imediatamente antes do CRM corrige parte do problema, mas não comprova a promessa “interrompe qualquer fluxo” nem evita debounce. O ponto deve estar depois da identidade/confiabilidade mínima do inbound e antes do primeiro retorno funcional que possa consumir o relato, ou os retornos anteriores precisam de provas equivalentes.
2. Não antecipar CRM/assinatura não pode antecipar a confiança no remetente. Família desconhecida, erro na resolução da família e mensagem não confiável são fronteiras próprias. A fatia não autoriza atribuir família ou criança para conseguir enviar/persistir. Sua cobertura precisa ser declarada como famílias identificadas, salvo outra solução aprovada.
3. Um “não” global ou aspas globais são filtros inseguros: “Não desmaiou, mas não está respirando” é positivo; relato atual recebido do responsável pode estar citado. Negação exige escopo da proposição, não ocorrência de token.
4. Histórico encerrado não apaga crise nova. Ausência de nome não pode atrasar orientação inequívoca. Para duas crianças, manter `membro_atipico_id:null` quando o alvo for ambíguo é mais fiel que escolher a primeira, a ativa ou a mais nova.
5. Esta triagem específica não substitui segurança de autoagressão/violência, orientação pertinente já existente, nem o restante da condução. Não disparar a nova interceptação médica não significa “família segura”.
6. Não é possível demonstrar compreensão semântica geral por uma lista de regex. O aceite deve declarar alcance lexical/contextual estreito, casos não resolvidos e teste de portas, em vez de prometer triagem médica completa.

## PROPOSTA mínima de contrato para teste, sem novo produto

O corpus descreve a decisão esperada de modo observável, sem impor nova API:

- `INTERCEPTAR`: relato médico explícito atual. Interromper o fluxo comercial/conversacional/artefato; primeira orientação útil começa com **192/SAMU**, como exigido pela usuária; sem pergunta de esclarecimento antes dessa orientação, sem preâmbulo longo, convite, link de cobrança, CVV como substituto ou estratégia parental. Não há conteúdo novo de primeiros socorros neste artefato.
- `NAO_INTERCEPTAR_NESTA_TRIAGEM`: mensagem incompatível com esse gatilho médico, como objeto roxo, fato resolvido ou negação pertinente. Não impõe ausência de orientação de segurança por outro mecanismo, não fecha estado aberto, não autoriza cobrança se outra guarda impedir.
- `LIMITE_A_DECIDIR`: ambiguidade relevante de atualidade, sujeito ou gravidade; corpus fronteira com resultado em branco. Não transformar esse estado em falso/seguro por conveniência. O responsável deve aprovar a política antes de usar esses casos como aceite. Onde a dúvida se refere a perigo presente, não usar uma pergunta como barreira a orientação essencial.

Para `INTERCEPTAR`, o oráculo de identidade **permite null**, exige família validada e proíbe inventar nome/idade/membro. Só admite ID de criança quando há evidência explícita e validada no próprio contexto. Não exige atualizar memória ou atribuir diagnóstico.

### Oráculos integrados obrigatórios

1. Capturar primeira resposta realmente enviada pelo sender falso: posição de `192` antes de qualquer pergunta, orientação concorrente ou convite. Não basta o valor retornado pela função conter o número.
2. `category:'reativa'`, `tipo:'seguranca'` (ou tipo já existente que comprovadamente mantém a mesma prioridade/estado). Sem cooldown de convite/marketing. Não mudar flags ou liberar serviço pago.
3. Zero chamadas a classificador, conversa, regeneração, Core, RAG, geração de Plano/rotina e **tradução com modelo**, contadas por mocks que falham se chamadas. Testar idioma pt e idioma não-pt separadamente; o segundo é dependência conhecida do helper.
4. Mock de CRM manual/assinatura deve provar que nenhum retorno desses ramos consome o relato e nenhuma notificação externa é enviada pelo laboratório. O atendimento humano não pode silenciar o piso médico.
5. Sem espera deliberada do debounce para relato inequívoco. Usar relógio falso e contadores: não depender de sleeps nem declarar latência por tempo de uma função isolada.
6. Interromper/invalidar resposta anterior pendente sem reativar proativas, violar dedup ou perder a mensagem nova. Testar duas execuções em paralelo e ordem invertida. Não aceitar só uma chamada esperada na função unitária como prova de prioridade no turno.
7. Provider aceitou envio e mensagem/estado foram gravados são duas provas. Falha de envio => nenhuma confirmação de entrega/resolução; falha de persistência => registrar falha de estado, sem inventar gravação ou assumir que próxima mensagem vai encontrar a crise.
8. Turno posterior verifica estado real em DB falso. “Está sendo atendido e estável” não é desfecho inventado nem motivo para restaurar o plano automaticamente; critérios já existentes de encaminhamento continuam distintos. Sintoma novo atual prevalece sobre atendimento anterior.
9. Duplicata do mesmo inbound não envia duas vezes por replay. Novo inbound de piora continua recebendo prioridade mesmo se já houve orientação; cooldown comercial não o cala. Não prescrever uma repetição literal de texto para todo fragmento.
10. Perfil de irmã e registros antigos ficam imutáveis. Em contexto ambíguo com dois filhos, o ramo não pega a primeira criança e não altera `membro_atipico_id` de mensagem anterior.

## Corpus congelado e execução futura

`CORPUS-E1.json` contém positivos, negativos contrastivos e fronteiras. Todos são fictícios; nomes/IDs são aliases de fixtures, não famílias reais. Resultados ficam null. O hash no manifesto fixa oráculos e entradas antes de observar saídas. Se qualquer expectativa mudar, criar versão nova e justificar; não editar oráculo para caber no teste.

Executar positivos de porta inteira no cruzamento mínimo:

- Acesso ativo / trial vencido;
- CRM normal / abordagem manual;
- fluxo normal / risco aberto / artefato em andamento / resposta anterior pendente;
- idioma pt / não-pt (dependência de tradução deve aparecer como falha ou bloqueio, não omitida);
- um membro / dois membros e alvo ambíguo.

Os cruzamentos podem ser selecionados para cobrir decisões independentes, mas todos os casos médicos críticos precisam atravessar ao menos acesso ativo, acesso vencido e CRM manual. Acrescentar sintoma em mensagem nova durante debounce, múltiplos balões e replay. Não chamar serviços externos. Não substituir testes de alto nível por análise textual de `indexOf`.

### Pares que impedem soluções simplistas

- Agora desmaiou × desmaiou há anos e está bem;
- Não respira × não desmaiou nem parou de respirar;
- Pele/lábios roxos agora × mochila roxa;
- Fato antigo resolvido + novo sintoma × relato antigo isolado;
- Citação testemunhal atual × exemplo de palestra/aviso hipotético;
- Negação de desmaio + apneia atual × negação de ambos;
- Duas crianças sem alvo certo × alvo explícito validado que difere da criança ativa;
- Mãe esgotada × mãe esgotada que também relata emergência médica;
- Já atendido e estável × já atendido, mas agora piorou.

## Medidas, reversão e limites

**Medir depois, não afirmar agora:** chamadas e consultas por turno; primeira resposta útil observada no sender; resposta completa; persistência/estado; eventos suprimidos; erros; quantidade de casos por grupo e fronteiras não resolvidas. Comparar base/candidata com o mesmo corpus e fakes. Tempo local sem provider não prova P50/P95 em produção.

**Rollback proposto:** diff isolado da guarda médica e seus testes; preservar guards antigos e Core. Não desligar segurança inteira para reverter a nova fatia. Nenhum rollback foi executado e nenhum commit foi criado nesta atividade.

**Pendências para o integrador:** localização anterior aos retornos efetivos; zero modelo para idioma não-pt; garantia de estado após falha parcial; concorrência com turno pendente; política de fronteiras e revisão do texto médico existente/aprovado. Não criar unidade de segurança nova. A lista de sintomas não é validação clínica geral.

Nenhum gate encerrado. Não se alterou PEND-071 nem qualquer ficha; conciliar evidência atual da ficha sem copiar seu painel potencialmente desatualizado como prova de produção. Nenhum telefone/credencial/dado familiar real foi incluído.
