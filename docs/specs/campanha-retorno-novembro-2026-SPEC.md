# Campanha de retorno — novembro de 2026 (proposta, não ativada)

**Nível:** CRÍTICA — acesso, cobrança e WhatsApp proativo. **Dona de produto:** Karina. **Estado em 19/10/2026:** desenho inicial; nenhum preço, trial, mensagem ou fluxo de produção foi alterado por esta SPEC. **Decisão posterior de Karina:** criar o preço de R$ 39,90 no Stripe em outro dia; não o criar nesta etapa. Design, código inerte e testes sem cobrança podem avançar, mas G3/G4 de pagamento real ficam bloqueados até essa operação.

## Decisões já dadas

- Em **01/11/2026, às 07h de Brasília**, iniciar a operação de envio, somente depois dos portões de liberação.
- Teste padrão de **15 dias** para novos cadastros a partir da virada. Quem estiver no teste de 7 dias terá **15 dias no total desde o começo**, não mais 15. Quem já terminou recebe **novos 15 dias a partir da virada**. A concessão a contas existentes é automática, independentemente da abertura da mensagem.
- Mensal de **R$ 39,90** para novas assinaturas, mantido nas renovações dessas assinaturas. O anual fica temporariamente oculto e indisponível para novo checkout na campanha. A troca futura do preço padrão não migra assinaturas existentes.
- Público da comunicação: pessoas cadastradas sem assinatura paga ativa, inclusive contas de cortesia e ex-assinantes. Assinantes pagantes ativos não recebem. A regra geral de cancelamento/exclusão **não muda** nesta campanha.
- **Decisão de 19/10:** a cortesia vigente é preservada integralmente; a campanha não a converte em trial de 15 dias nem encurta o prazo. A mensagem para cortesia informa a novidade comercial de forma própria, sem dizer que ganhou acesso que já tinha.
- Ex-assinante cuja conta foi excluída poderá criar uma nova com o mesmo e-mail e WhatsApp verificados, receber **uma única concessão específica** de 15 dias e ver o preço novo. Não prometer dados antigos: o identificador repetido não restaura dados apagados.
- Karina e Rosangela devem receber avisos quando uma assinatura for confirmada ou cancelada; a prova é o estado no Stripe, não um clique no checkout. Esta entrega tem SPEC separada.
- Não usar família real como QA. **Revisão de 20/10:** o checkout restrito de QA permanece uma intenção de produto, mas não faremos compra fictícia com cartão real no Stripe live. A prova controlada de pagamento, renovação, falha e cancelamento será no Stripe sandbox/test mode, com chaves, preço e conta de QA separados da produção. Depois da virada, a primeira compra genuína em produção terá acompanhamento operacional de ponta a ponta (Stripe → webhook → acesso → aviso), sem usar família real como teste.

## Fotografia ANTES (19/10/2026)

Health de produção às 15:58 BRT: SHA `25e8891daf1e0d5bd881512e6f128742fdcd0184`, mensal **R$ 54,90** (`5490` centavos), anual **R$ 603,90** ativo e ambos os preços tecnicamente válidos. `origin/main` no mesmo SHA. Migração `0081_iniciar_trial_se_apto.sql` concede 7 dias; `TRIAL_DIAS = 7`; páginas públicas, onboarding, gate, Ayla e PRD da conversa contínua contêm duração de sete dias. A nova jornada conversacional e o menu continuam com G0/G1 abertos no plano próprio. Este baseline não prova checkout, concessão, recebimento de mensagem ou qualidade atual.

## P1–P6 — experiência e contrato a fechar

### P1 · Problema e donos

A família precisa experimentar uma Ayla útil antes de decidir pagar; a campanha deve dar acesso verdadeiro, informar o valor correto e não convidar quem já paga. A pessoa cadastrada, a pessoa que cancelou/excluiu, a equipe e a criança têm necessidades distintas. Frase que queremos eliminar: “Voltei pelo convite, mas meu teste acabou / o preço não era aquele / ela não lembra do que contei”.

### P2 · Descoberta e segmentação

Não depender da palavra “promoção”. Web, checkout e fala comercial da Ayla exibem a oferta vigente pela mesma fonte. O WhatsApp usa uma campanha identificada, consentimento promocional verificável, opt-out e segmentos congelados com reconciliação no momento do envio. Incluir apenas quem continua elegível na hora do lote; assinatura feita entre fotografia e envio exclui. Ex-conta não recebe concessão prévia: recebe convite de recadastro quando houver contato e consentimento verificáveis.

**Matriz de elegibilidade — proposta para corpus e consulta agregada; nenhum envio nesta fase**

| Estado conferido na virada | Acesso | WhatsApp da campanha | Guarda obrigatória |
|---|---|---|---|
| Assinatura paga ativa no Stripe | Não conceder trial | Não enviar | Estado Stripe prevalece sobre linha local obsoleta; não mexer no preço contratado |
| Trial de sete dias ainda ativo | Ajustar término para completar **15 dias desde o início real** | Informar extensão, sem dizer “mais 15” | Uma execução por família; não recomeçar D1 |
| Trial encerrado, conta preservada | Novo episódio de 15 dias desde 01/11 07h BRT | Informar reabertura e link correto | Não usar `created_at` antigo como D0; preservar Perfil |
| Ex-assinante cancelada, conta preservada | Novo episódio de 15 dias desde a virada | Convite de retorno com preço novo | Texto próprio; não chamá-la de “trial encerrado” (PEND-157) |
| Cortesia ainda válida | **Não alterar cortesia** | Notícia adaptada, sem alegar novo prazo de acesso | A cortesia não pode expirar por efeito da campanha |
| Cortesia vencida, sem assinatura | Novo episódio de 15 dias desde a virada | Convite de retorno | Não reativar a cortesia anterior por engano |
| Conta existente sem trial iniciado e onboarding incompleto | Não queimar 15 dias em 01/11; início após elegibilidade normal | Só enviar se consentimento promocional e contato verificados | Cadastro incompleto não vira “aproveitou o teste” |
| Ex-assinante cuja conta foi excluída | Nenhuma concessão até novo cadastro; depois, uma única concessão da campanha | Convite apenas com contato/consentimento comprovados | Verificar e-mail e WhatsApp; não prometer histórico recuperado |
| Pagamento pendente/falhou ou estado Stripe/Kolo divergente | **Reter para reconciliação** | Não enviar promoção até classificar | Não substituir cobrança pendente por trial; alertar equipe |
| Opt-out ou ausência de consentimento promocional | Direito de acesso é avaliado separadamente | **Não enviar** | Não inferir consentimento de uso prévio da Ayla |

Em todas as linhas, reavaliar assinatura, identidade, consentimento e opt-out **imediatamente antes** de reservar cada envio; uma fotografia antiga não autoriza mensagem. A regra de “conta sem trial iniciado” evita repetir o problema da PEND-114, mas precisa de conferência contra a decisão de concessão automática para *trials já consumidos*, que é distinta.

### P3 · Conversa mínima e dados

Não refazer onboarding. Para quem tem Perfil, Ayla parte dos três assuntos escolhidos e do que já sabe; para novo tema com lacuna decisiva, oferece tópicos úteis para um áudio, acolhe o que funciona e o que ainda é difícil, e devolve ajuda concreta antes de vender. Em Comunicação, **reconhecer uma palavra ou sugerir que a criança a repita não é entrega suficiente** quando a família quer ampliar as trocas: a devolutiva precisa conectar iniciativa, formas e funções de comunicação já relatadas ao objetivo da família; propor interações variadas e possíveis naquela cena; observar o que muda em outros contextos; e adaptar o próximo passo ao retorno, sem tomar tentativa única como habilidade adquirida. A simulação de Lia em `docs/analises/campanha-15-dias-falas-para-validacao.md` é candidata editorial, não fala ativa. O trial de 15 dias usa o PRD `AYLA-CONVERSA-CONTINUA-PRD.md` como fonte editorial candidata, mas **não** estica cegamente D1-D7: requer desenho e simulação explícitos de D8-D15, pouco uso, silêncio, troca de tema, registro e encerramento. G0/G1 da conversa não são presumidos aprovados por esta campanha.

**Arco editorial candidato, sujeito a validação da Karina:** D1 escolhe um dos três temas do onboarding e recebe primeira ajuda profunda; D2–D4 retomam apenas um passo combinado e adaptam a resposta ao que aconteceu; D5–D7 oferecem, conforme a necessidade relatada, brincadeiras completas, leitura de crenças/necessidades ou um recurso útil, e devolvem o que foi aprendido até ali; D8–D11 aprofundam o mesmo tema ou mudam com permissão, sem nova entrevista sobre fatos já conhecidos; D12–D14 mostram uma síntese factual do que a família contou, do que tentou e do que segue aberto; D15 oferece continuidade e assinatura **depois** da entrega de valor. Não são 15 mensagens automáticas nem 15 perguntas de satisfação. Cada contato proativo exige permissão e cadência; quem chega tarde, fica em silêncio ou pede preço antes do D15 recebe condução coerente ao estado real.

### P4 · Jornada e canais

Entrada pela landing/preços/convite → cadastro ou login → verificação e consentimento → concessão de 15 dias → primeira ajuda → acompanhamento conforme permissão → preço/checkout correto → confirmação de acesso. Quem interrompe o cadastro não pode ser tratado como se tivesse aproveitado 15 dias. Após compra, não receber convite promocional. Cancelamento segue a regra geral atual; a campanha não desfaz exclusão.

### P5 · Identidade e permissão

Vincular concessão e dados à família correta; dois irmãos não alteram o direito comercial. Para ex-conta, exigir e-mail e WhatsApp verificados e confronto seguro com direito de campanha; não usar só número de telefone reciclável nem abrir histórico de outra conta. A exceção não pode permitir trials repetidos fora da campanha. Se não houver prova de consentimento promocional, não enviar WhatsApp àquele contato.

### P6 · Continuidade

Conta preservada mantém seu Perfil/registro. Conta excluída começa nova, salvo recuperação individual separada, comprovada e solicitada pela pessoa. O preço de R$ 39,90 fica no item Stripe de quem assinar, mesmo que o preço padrão mude depois. O acesso e seu vencimento precisam sobreviver a retry, login noutro dispositivo e virada de dia; Ayla deve consultar o estado real, não prometer “15 dias” para quem está em outro estado.

**Causa técnica já localizada:** `estadoTrialDe` calcula o dia com `subscription_accesses.created_at`. Reabrir apenas `trial_ends_at` de um teste antigo concede acesso, mas atribui um D muito alto à jornada. A concessão de novembro precisa registrar o começo do **novo episódio** de teste e fazer Web, Ayla, cron e analytics lerem a mesma referência. Não reescrever `created_at` histórico para fingir que a assinatura nasceu em novembro. A duração comercial de 15 dias também não deve alterar janelas independentes de sete dias (retenção por inadimplência, link, rotina, cooldown e métricas móveis).

## P7 · Falhas, medição e rollback

**Central de comunicação existente (auditoria de código em 20/10, SHA `25e8891`):** `/admin/campanhas` já permite escrever texto e marcar segmentos, mas o botão atual tenta enviar até 200 mensagens no request e o cron até 500 por rodada; não há pausa depois do início, nem reserva durável específica por campanha/destinatário. A segmentação `assinante` não distingue assinatura paga de cortesia. Para esta campanha, a central só será liberada após seleção por união sem duplicatas, conferência do estado pago/consentimento imediatamente antes de cada envio, lotes pequenos com pausa, status conferido e relatório. O texto pode incluir link de Instagram, YouTube ou Kolo; anexos PDF/imagem ficam em etapa própria até upload, acesso e envio serem provados. O botão existente **não é** o caminho aprovado para 01/11.

- **Reserva durável por campanha e destinatário** antes de envio; lote pequeno, espaçamento, pausa/cancelamento que interrompem pendentes, prioridade de inbound e rastreio enviado/falhou/pulado. PEND-109 é a infraestrutura já exigida; não usar script solto.
- Concessão idempotente por família/campanha: replay não estica prazo. Escrita confere `error` e a linha resultante. Tratar conta excluída, cortesia, assinatura paga, trial ativo/vencido, onboarding incompleto e falta de consentimento em testes separados.
- Cortesia vigente nunca perde acesso por causa da concessão. Seu registro de trial não é sobrescrito; mensagem distinta comunica apenas o novo preço e a possibilidade de assinar, sem urgência inventada nem prazo falso de acesso.
- Checkout confere em tempo real moeda BRL, 3990 centavos e recorrência mensal; anual recusado também por URL/API direta enquanto oculto. Pagamento confirmado sem acesso vira erro observável/reconciliação, não sucesso aparente (PEND-002).
- Contagens: elegíveis por segmento; concedidos; sem contato/permissão; enviados, aceitos pelo provedor, entregues, falhas/retries; abertura/uso do acesso; primeira ajuda útil; feedback explícito; visita ao checkout; pagamento confirmado; acesso conferido; cancelamento. Não inferir satisfação de clique ou silêncio.
- Reverter a oferta visível e o preço padrão para *novas* compras é possível; assinatura já criada a R$ 39,90 mantém esse valor, como decidido. Concessões já feitas não são retiradas no rollback. Envio já aceito não é reversível; pausa impede novos lotes.

## P8 · Gates de liberação

1. **G0 — baseline e decisões:** população e consentimento, checkout e falhas, duração e fala atuais, status de G0/G1 da conversa, PENDs relacionadas, textos por segmento e decisão sobre cortesia sem reduzir acesso existente. Congelar ANTES.
2. **G1 — SPEC aprovada:** Karina valida mensagens e jornada 15 dias (incluindo D8–D15), fonte de preço, caso ex-conta, limites de comunicação e rollback. A autorização de campanha de PEND-109 é confirmada antes do lote real.
3. **G2 — implementação isolada:** seleção configurável e desligada, anual indisponível para novas compras quando ativado, concessão/novo episódio de trial e ledger da campanha, comunicação e alertas; testes de transição, repetição, concorrência, falha e falsos positivos. O preço novo no Stripe é uma **dependência adiada por decisão da Karina**, não parte desta etapa. Migração/DDL somente após gate de backup PEND-092.
4. **G3 — QA antes do envio:** CI, build e checkout completo no Stripe sandbox/test mode, com conta fictícia, webhook → acesso → aviso à equipe → renovação/cancelamento conforme roteiro seguro; limpar QA. Simular relógio 15 dias e canais com dados fictícios. Conferir configuração live sem cobrança de QA. A primeira compra genuína em produção exige monitoramento operacional; nenhuma família real é usada como teste.
5. **G4 — publicação:** SHA/health, configuração e Core/acervo ativos, preço/checkout, anual bloqueado, grants/flags, contagens de elegibilidade e nenhuma assinatura paga alcançada. Pode-se publicar inerte antes de 01/11; ativação só quando gates fecharem.
6. **G5 — 01/11, 07h BRT:** concessão idempotente automática a contas elegíveis, conferência das linhas e início dos lotes autorizados. Observar falhas e pausar imediatamente se preço, acesso, identidade ou consentimento divergirem. Prova por segmento em produção sem expor conteúdo de famílias.

**Regra de liberação:** se G2–G4 não fecharem a tempo, não disparar a mensagem nem prometer a oferta. Registro de estado usa PASSOU · PASSOU COM RESSALVAS · FALHOU · BLOQUEADO; build local não é prova de produção.

## Falas candidatas para aprovação — não são mensagens agendadas

**Quem tinha conta e terminou o teste**

> *Uma nova oportunidade para conhecer a Ayla* 💛
>
> Seu acesso à Kolo ganhou 15 dias gratuitos a partir de hoje. Você pode voltar com o mesmo login e continuar de onde parou.
>
> Se depois quiser seguir, o plano mensal está em R$ 39,90. [Link autenticado conferido]

**Ex-assinante cuja conta foi excluída**

> *Um convite para voltar à Kolo* 💛
>
> Você pode se cadastrar novamente com o mesmo e-mail e WhatsApp e experimentar a Ayla por 15 dias gratuitos. Se quiser continuar depois, o plano mensal é R$ 39,90.
>
> [Link de cadastro conferido]

Não usar “seus registros estão guardados” para a segunda pessoa. Não dizer que haverá cobrança automática depois do teste se isso não corresponder ao checkout real. O texto final depende da revisão da Karina, da permissão de marketing e do template/canal aprovado.

## Relações com a fonte oficial

PEND-002 (pagamento confirmado sem acesso); PEND-021/023/038 (valor, utilidade e latência); PEND-092 (backup); PEND-109 (campanha segura); PEND-112/113 (recuperação e funil); PEND-114/115 (início do teste e preço na fala); PEND-122 (política geral que não será alterada por esta campanha); PEND-126/152/157 (jornada e ex-assinante); PRD/Plano da conversa contínua, ainda não publicados. IDs novos só após reconciliação com `origin/main` e outros worktrees; esta SPEC não baixa nenhuma PEND.
