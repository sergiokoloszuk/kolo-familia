# Demo integrada — entrega local de 29/11/2026

**Veredito: PASSOU COM RESSALVAS para integração local. Preview e comportamento com modelo real: BLOQUEADOS pelas dependências abaixo.**

Branch de desenvolvimento: `codex/dashboard-demo-20261201`. Base observada: `5bafbefe8f2e840caee1110b54f6dc8bb78e5080`. Alterações desta frente não foram commitadas, enviadas ou publicadas. Nível CRÍTICO: IA para famílias, dados de conversa e envio proativo. PEND relacionada: **PEND-259**, sem edição ou baixa por este agente.

## FATO — causa e correção mínima

- `lib/demo/servico.ts` usava o Core do banco e o documento antigo `demonstracao`, exigindo documento ativo até para conversar. Isso era uma condução diferente da candidata integrada.
- A montagem agora chama **o mesmo `nucleoConducao()`** exportado de `lib/conducao/diretrizes.ts`, sem nova voz, modelo ou recuperador. `ABERTURA_CONVERSA` entra só enquanto ainda não há resposta anterior da Ayla. O documento antigo, rascunhos e Core do banco não são lidos pela demo. No registro já existente, `documento_versao` fica `null`, sem atribuir versão documental que não foi usada. O simulador interno devolve `origem: "integrada"`, `versao: null`.
- O recuperador existente de `boas_praticas`, o catálogo ativo, os quatro temas transversais, a regra de crenças, a idade e a restrição canônica de energia foram preservados. O rastro interno mantém IDs recuperados/enviados e distingue falha de consulta de ausência de conhecimento. Nenhum acervo novo foi inventado ou publicado.
- A identidade das skills selecionadas (objetivo, escopo, tom e limites) usa `blocoIdentidadeSkills` extraído pelo integrador da montagem Web para `lib/ia/router.ts`. A demo reutiliza o catálogo **já lido** para recuperação. Prova focal confirmou apenas uma leitura do catálogo, uma chamada de modelo e correspondência entre a skill/IDs reais da fixture e o contexto. Nenhum fallback fixo de sete skills foi criado.
- Emergência atual e incerteza médica explícita reutilizam os helpers canônicos **antes** de recuperar BPs ou gerar texto. Relato de padrão continua pelo caminho normal. Nenhum novo detector ou arquivo de voz foi criado.
- O envelope da demo deixa explícito que ela **não grava Perfil, não cria Plano/recursos e não agenda lembretes**. Somente o histórico desta sessão compõe o contexto, sem prometer persistência familiar.
- O código expira em dez minutos, o teto foi ajustado de cinco para **três tentativas**, e os três reenvios/cooldown/20 minutos/30 turnos existentes foram preservados.
- Após cinco falhas reproduzidas em seis cenários de concorrência, as mesmas portas passaram a comparar hash, prazo, contador lido e ausência de verificação no update, conferindo a linha devolvida. Um reenvio/confirmar atrasado perde com `concorrente`; código substituído, contador alterado ou prazo vencido não é aceito. Sem nova query, tabela ou RPC.
- O envio exige `messageId` não vazio do sender já existente. Resposta resolvida sem ID não afirma envio. ID significa **aceite pelo provedor**, não entrega nem leitura.
- O resumo gerado no encerramento é devolvido na resposta para a tela, reutilizando a chamada já existente. Uma reserva concorrente não é mais apresentada como resumo enviado. A confirmação de `resumo_enviado_em` verifica erro e linha atualizada.

## FATO — testes executados

| Prova | Resultado | Evidência |
|---|---:|---|
| Baseline original serviço + conhecimento + HTTP | 47/47 | `baseline/resultado.json` |
| Novos negativos antes da correção | 6 falhas / 29 casos | `baseline/negativos-antes-fixture-medica.json` |
| Novos negativos concorrentes OTP antes da correção | 5 falhas / 6 casos | `baseline/OTP-CONCORRENCIA-ANTES.json` |
| Identidade de skill roteada antes da integração | 1 falha / 21 casos | `baseline/SKILLS-ANTES.json` |
| Serviço + conhecimento + HTTP + concorrência OTP após correção | **62/62**, zero falha, zero pulado | `RESULTADOS-FINAIS.json` |
| ESLint dos arquivos runtime/testes alterados | exit 0 | comando listado em `APLICAR.md` |
| Sintaxe/transpilação dos oito arquivos de patch | zero diagnóstico | `PATCH-SINTAXE-HASHES.json` |
| `git diff --check` dos quatro arquivos alterados | exit 0 | executado após o congelamento |

Os oito novos casos cobrem núcleo sem Core/documento, três tentativas, incerteza médica sem modelo/BP, código sem aceite de envio, resumo textual sem chamada extra, concorrência do resumo sem falso sucesso, abertura só na primeira resposta e resumo sem aceite de envio. Os testes existentes de crença/brincadeira no contexto, energia, rastreabilidade, idade/irmãos, emergência e padrão continuaram passando.

Os seis contrastes OTP adicionais usam um duplo focal que congela as leituras **por valor**, como PostgREST, e barreiras para controlar a ordem. Cobrem três cliques na tentativa final, dois reenvios simultâneos no limite, código correto antigo após reenvio, ordem inversa (confirmar antes de reenvio atrasado), tentativa antiga após reenvio e falha de escrita devolvida. A correção da fixture antiga do índice único acrescentou somente o método `.gt` ao mock: o oráculo `ja_usou` foi preservado.

**Mudanças explícitas de oráculos:** os testes antigos e a primeira saída foram preservados em `baseline/`. Os oráculos relativos ao documento antigo e a cinco tentativas foram atualizados pela autorização expressa para núcleo compartilhado e três tentativas. O mock do sender passou a retornar um ID fictício, imitando o contrato real do sender. Um primeiro teste de incerteza usou `Ele bate a cabeça`, que não contém incerteza médica explícita; preservou-se essa execução em `baseline/negativos-antes.json` e corrigiu-se a fixture **antes do patch** para `Acho que ele desmaiou`, que representa o critério canônico. Não se ampliou o detector para fazer o primeiro enunciado passar.

Todos os dados foram fictícios; provider e sender eram falsos. Nenhuma rede, WhatsApp físico, modelo pago, banco real ou Preview foi acessado nesta validação. A transpilação não equivale a typecheck/build, e os testes HTTP executados são os do checkout, **não comprovam ainda o patch HTTP isolado da landing**.

## FATO — página preparada, ainda não aplicada na landing

`landing-patch/apps/web/src/app/(preview)/nova-home/demonstracao/` contém página e componente de cliente com:

- nome, e-mail, WhatsApp e aceite desmarcado de termos/código/resumo, conforme contrato existente;
- `/api/demo/codigo` e `/confirmar`, expiração visível, três tentativas, cooldown e reenvios; após três reenvios aparece o suporte já aprovado;
- `/api/demo/mensagem`, histórico real da sessão, cronômetro, erro sem apagar o texto e encerramento ao esgotar limite;
- `/api/demo/encerrar`, resumo textual da chamada existente, estado honesto de envio/pendência e botão **Assinar** para o cadastro existente, sem chamar pagamento;
- aviso de prévia, metadados sem indexação, campos/botões com pelo menos 44 px, entrada por texto; não anuncia áudio inexistente;
- token e dados mantidos apenas no estado da página, sem gravação em localStorage nem código OTP no frontend.

O patch HTTP foi preparado a partir da **versão já isolada da landing**, preservando `previa.ts`, banco dedicado `DEMO_PREVIEW_*`, rejeição de origem e falha fechada de configuração. Acrescenta apenas os cabeçalhos de prévia já existentes. **Não substituir esse arquivo pelo HTTP do dashboard**, que não contém o isolamento da landing. Nada foi escrito fora do checkout autorizado.

## Pendências e limites confirmados por leitura

1. **Ambiente Preview:** dependências de tabelas `demonstracoes_ayla`/`demonstracao_mensagens`, configuração dedicada da branch, catálogo/BPs revisados, providers e transporte OTP para teste. O código da landing ainda chama o sender físico; não foi inventada rota pública de OTP simulado nem liberado número arbitrário. Responsável: integrador/Karina conforme acesso autorizado.
2. **Contrato de entrada:** o backend exige nome/e-mail/aceite; ainda não suporta a tela só com celular. Não foi removida validação nem inventada coleta de marketing. O aceite desta tela **não inclui ofertas**.
3. **Exceção de testes ilimitados:** não implementada. O índice único existente continua impondo uma demonstração por número confirmado. Uma lista local no frontend não contornaria esse índice com segurança; fica para conciliação autorizada separada.
4. **Concorrência OTP:** corrigida localmente pelo CAS descrito acima, depois de reprodução focal. Ainda exige validação nas tabelas reais do **banco de teste**, sem dados de famílias. Não equivale a validação no Postgres ou produção.
5. **Resumo:** o texto não é armazenado em coluna própria. Em novo encerramento de resumo já enviado, só se confirma o envio anterior; a tela informa que não pode reexibir o texto em vez de fazer nova chamada. Se o envio falhar, o serviço mantém o erro e permite retry; o resumo não é entregue à tela nesse retorno de erro. Sessão sem mensagens pode deixar a reserva ocupada no caminho atual; a primeira resposta diz corretamente que não há resumo, mas uma repetição pode mostrar pendência. São limitações, não prova de continuidade integral.
6. **Retomada:** recarregar a página perde o token em memória; não se promete reabrir uma demo já confirmada. Não cria memória familiar ou Perfil.
7. **Acervo e semântica:** recuperação/contexto com fixtures passou; a disponibilidade de BPs reais revisadas e a qualidade da conversa com modelo real continuam sem prova. A integração não ativa unidades de segurança retidas.
8. **Privacidade:** `noindex` não restringe acesso. A proteção de Preview da Vercel e a política de retenção/exclusão precisam permanecer verificadas pelo integrador. Não houve teste de usuário em Preview nesta frente.

## INFERÊNCIA

Reutilizar o núcleo reduz a divergência de condução entre canais. Isso não prova que o modelo produzirá a voz desejada, respeitará toda recusa ou usará cada referência corretamente. A chamada de geração por turno não aumentou; as consultas ao Core/documento antigo foram removidas. Tokens e latência reais não foram medidos e o núcleo completo pode ser maior que o texto anterior.

## PROPOSTA — próxima prova e reversão

Aplicar somente os arquivos delimitados na landing, preservar seu isolamento HTTP e incorporar as dependências compartilhadas da mesma candidata. O integrador executa uma única rodada de typecheck/build, testes HTTP no checkout da landing e navegador desktop/celular. Com banco/OTP de teste autorizados e bloqueios de concorrência resolvidos, fazer demonstração longa com modelo real, rotina versus emergência, cansaço persistente, crença como hipótese e resumo. Os IDs ficam na auditoria interna; respostas completas vão para revisão da Karina.

Reversão: retirar os arquivos novos de demonstração e restaurar **somente os hunks desta frente** em `servico.ts`, `regras.ts` e simulador Admin a partir da baseline/hash. Não reverter arquivos inteiros compartilhados nem a branch, não tocar no Core do banco, em flags ou em dados. Nenhum gate ou produção foi homologado por esta entrega.
