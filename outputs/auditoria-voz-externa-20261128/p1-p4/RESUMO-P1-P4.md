# P1/P4 — conclusão para integração

**P1: FALHOU.** A proposta melhora o corpus antigo, mas introduz regressões. **P4: PASSOU COM RESSALVAS**, somente no builder controlado.

| Grupo | Base | Proposta |
|---|---:|---:|
| Detector — 36 oráculos antigos | 22/36 | 36/36 |
| Triagem — 26 oráculos antigos | 25/26 | 26/26 |
| Detector — 32 contrastes/contexto | 13/32 | 19/32 |
| Triagem — 22 contrastes | 13/22 | 15/22 |
| Revisor real + callback fake | 2/5 | 3/5 |
| Builder Web real sob VM | 1/3 | 3/3 |

**Regressões novas:** X21, “A consulta não pode esperar”: a base não acusa clínica; a proposta acusa, pois a negação ficou dentro do match iniciado pela âncora. T09/T10, “Ele não respira pela boca nem pelo nariz”, inclusive na forma progressiva: a base encaminha; a proposta retorna null, pois a exceção de “pela boca” exclui também a ausência das duas vias.

**Falhas restantes:** X11 “não é caso de brigar”; X12 avaliação escolar; X13 consulta ao dicionário; X25 consulta tranquila, mas lição pode esperar. C02–C05 mostram âncora genérica da fala familiar acionando estrito sem decisão médica. R04/R05 continuam recebendo piso clínico indevido. X24 é limitação anterior da moldura condicional, preservada no gabarito.

**Causa/linhas atuais:** deteccao-clinica.ts:323–324/358; escopo.ts:277–295; estado-seguranca.ts:143; fronteiras.ts:255–262/280/298. P4: prompt.ts:158 conflita com diretrizes.ts:64–67; intencao.ts:93 contém exemplo de cansaço como crise. O builder real, linha203, foi exercitado em VM com dependências externas/comerciais controladas.

**Menor recomendação:** não integrar P1 como está. Rever objeto/sujeito/negação do ato de adiamento e a exceção respiratória, preservando decisões médicas reais e os novos controles. P4 é fatia independente de substituir a linha conflitante por referência ao Piso, sujeita à aprovação do texto. Não mudar VOZ/Piso/Core silenciosamente.

**Arquivos futuros:** detector; fronteiras; helper de segurança; prompt; eventual esclarecimento em intencao. Se aprovada API contextual, propagar em ayla/responder.ts:323/350 e Web route.ts:147. engine.ts só contém o import desse identificador, sem chamada encontrada; não alterar por linha presumida.

**Limites:** HEAD d87e969a mais WIP; hashes dos bytes efetivos reconfirmados. Git inicial confirmado; repetições em processo filho falharam antes dos helpers, sem alterar Git. Transpile/VM whitelist, funções puras e fake; não é typecheck/build ou teste nativo dos canais. Zero modelo/rede/banco/.env/health/Stripe/webhook/produção. Null não certifica segurança. Nenhuma fonte funcional ou PEND alterada.

**Evidências:** RESULTADOS-P1-P4.json, RAW preservado, MANIFESTO-FINAL.json, oráculos congelados e harness reproduzir-p1-p4.cjs. Corpus antigo SHA4513dc69… reusado e preservado; o 100% nesse corpus foi reproduzido, mas é insuficiente para liberar a proposta.
