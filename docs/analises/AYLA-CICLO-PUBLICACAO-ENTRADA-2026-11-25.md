# Ayla — publicação isolada da entrada Web e limites da rodada

Registro de 25/11/2026, 23h27 BRT. Integração central com revisões independentes B, C e D. A autorização posterior de Karina permite publicação incremental; não substitui homologação editorial, técnica ou dos onze gates.

## Resultado operacional

PR [#166](https://github.com/sergiokoloszuk/kolo-familia/pull/166), head `111a53434bc8eafb9c4ef1c5655b8e3a7c2bf65f`, integrado pelo fluxo normal às23h24 BRT. Merge/main `8a18707de242ca877842bf102b7dba08e47d1eaa`. O preflight exigiu base5003, oito arquivos exatos, CI/build aprovados, status Vercel aprovado, mergeable clean e ausência de revisão solicitando mudanças; não houve bypass de proteção.

Às23h27 BRT, **os dois domínios retornaram HTTP200, SHA8a18707, main/production e db.ok=true**. Às23h25 ainda serviam5003; ambas as coletas estão preservadas. Isso comprova o deploy do recorte, não uma conversa autenticada executando as funções alteradas.

**Reconfirmação — 26/11/2026, 07h41 BRT:** os dois domínios novamente retornaram HTTP200, `main`/`production`, `db.ok=true` e o merge completo `8a18707de242ca877842bf102b7dba08e47d1eaa`. A coleta começou às10h41 UTC e está preservada em `outputs/ayla-integrada-v4-20261123/root/health-publico-20261126-pos-pr166-03.json`. Esta reconfirmação não altera o histórico de25/11, não demonstra uma escrita autenticada e não encerra gate.

O recorte altera três arquivos funcionais: ação/formulário de entrada e chamador de Estratégias. Exige alvo explícito quando há ambiguidade, preserva assinatura pública e gate comercial, confere conversa e mensagem persistidas e verifica ator/família/membro/conteúdo nos retries. Mais quatro arquivos de testes e uma exclusão CI específica da fixture em quarentena. Nenhuma migração, Core, fonte editorial, WhatsApp, landing, demonstração, checkout ou Stripe foi incluído.

**Veredito do incremento: PASSOU COM RESSALVAS.** Publicação comprovada; funcionamento autenticado ponta a ponta ainda não comprovado. Duas escritas não transacionais podem deixar conversa parcial; chave de retry vale para a instância montada do formulário; não há promessa de recuperação após reload ou tombstone durável. G02 não está encerrado.

Evidências em `outputs/ayla-publicacao-20261125/`: `pull-request.json`, `merge-preflight-1795659874300.json`, `merge-result-1795659877159.json` e `github-status-1795659641168.json`. Healths em `outputs/ayla-integrada-v4-20261123/root/health-publico-20261125-pos-pr166-01.json` e `...-02.json`.

## Engenharia e revisão paralela

| Frente | Resultado revisado | Limite |
|---|---|---|
| A — integração | Oito arquivos isolados, CI e preview aprovados, merge normal, SHA confirmado nos dois domínios | Sem smoke autenticado de escrita/leitura |
| B — referências | Recontagem independente do pacote05; 125/125 casos de aderência incluídos na ampla | Sem aprovação semântica ou publicação dessa correção |
| C — memória | Migração local revisada, SHA `2cb7425cd1307bf2b2e47a707be9c4529ca4299ee38655ffea7548d021a98527`; desenho PASSOU COM RESSALVAS | DDL/helper C2 NÃO estão no PR166; não foram aplicados |
| D — revisão | Oito blobs conferem o head; sem bloqueio adicional para merge deste recorte | DBmem/SSR e limites de atomicidade/retry permanecem |

Recorte isolado, versão3: **61/61 testes afetados, tipos0, lint0erros/1aviso e build0**. Duas falhas30s da rodada inicial foram reproduzidas nos cenários legados; mocks da fábrica service-role/SDK auxiliar foram isolados mantendo os quinze cenários, corpos e asserções. Os dezenove contratos do provider continuam; o erro401 usa resposta controlada em vez de HTTP sem chave. Saídas vermelhas anteriores preservadas. CI remoto posterior aprovado; não inventar sua contagem de testes a partir da contagem local.

Pacote integrado05, separado do recorte publicado: **4.769 testes, 4.762 pass, zero fail, sete skip, zero erros não tratados**, 266 arquivos (263 pass/3 skip). Duas suítes explicitamente fora dos totais: contrato externo do provider e fixture declarada como Perfil QA, cujas condições de uso não foram verificadas. **Tipos, lint e build exit0; lint com15avisos/zeroerros**, build finalizado às23h28 BRT. Fontes e verificações imutáveis em cada etapa concluída. Hash código `8ec29a337beee8ad704c1797e8723c37e3ef7c1ac4e726260c4242a99c971693`; verificações `0bb1d6973b4824188771b5b80ed75983e1f32439786bb72e71d21ae8a32a38d6`. Os125 testes de recuperação já estão nesses4.762, não são soma adicional.

## Infraestrutura: o acesso foi resolvido, o rastreamento por turno não

Karina autenticou a Hostinger. O console oficial abriu root na VPS Família `82.29.56.121`, sem redefinir credenciais/chaves. `docker ps` identificou `n8n_supabase-db-1` e serviços rest/kong/auth/storage. SQL somente de metadados confirmou banco `postgres`, PostgreSQL15.8 e existência de `conversas`, `family_profiles` e `membros_atipicos`. As duas colunas `identidade_proveniencia` e o índice `membros_identidade_criacao_conversacional_uidx` não constam nesse banco. DNS de `api-supabase.4oydba.easypanel.host` resolveu para essa VPS; o serviço REST aponta para `db:5432`.

**Limite:** isso não substitui o vínculo exato entre domínio, proxy, container/banco e cada invocação Web/WhatsApp. Não foi consultado conteúdo de famílias. Uma primeira tentativa de consulta recebeu erro de sintaxe por colagem duplicada no terminal; a saída foi reconhecida e as consultas de metadados seguintes executadas separadamente. Nenhum DDL foi executado.

O preflight da migração deve conferir tipos/defaults, objetos homônimos, triggers, RLS, tamanho/locks e schema efetivo; `IF NOT EXISTS` não garante equivalência. Execução futura transacional, ON_ERROR_STOP e timeouts limitados. Rollback inicial de código, mantendo colunas aditivas/histórico. A migração C2 não é requisito demonstrado do PR166 e não foi aplicada apenas por o CI desse PR passar.

## Conhecimento e qualidade: evidência restrita

Leitura editorial autorizada dos sete IDs conhecidos: quatro unidades da pós ativas e hashes correspondentes; três IDs de pilotos dos livros ausentes. Não é inventário completo do acervo. Não houve promoção editorial, ingestão de livros ou prova de que toda a pós esteja sendo consultada.

A prova com provedores reais conseguiu duas respostas, uma por canal/motor, com fonte da pós integral no pedido. Banco e classificação eram controlados em memória. O motor WhatsApp utilizou snapshot Core12, não a candidata Corev4. Os dois textos completos e as notas Traduzir/Conectar/Encantar/Provocar/Valorizar estão em [prova real](AYLA-PROVA-FONTES-REAL-2026-11-25.md). **Ambos FALHOU na homologação semântica integral.** Injeção correta não basta para uso fiel: Web acrescentou interpretações sem suporte e generalização; WhatsApp deixou ambiguidade de reter acesso ao brinquedo para provocar pedido. Nenhum desses textos foi publicado como nova instrução.

| Medida | Web | WhatsApp |
|---|---|---|
| Runtime publicado | Health8a18707/production | Mesmo serviço de deploy; execução do webhook não provada pela coleta |
| Core/instruções/skills por invocação | Não comprovado | Não comprovado |
| Perfil/memória/fontes em produção por turno | Não comprovado | Não comprovado |
| Primeira resposta útil em produção | N=0; P50/P95 não disponíveis | N=0; P50/P95 não disponíveis |
| Resposta completa em produção | N=0; P50/P95 não disponíveis | N=0; P50/P95 não disponíveis |
| Prova sintética com HTTP real | N=1, Anthropic200,29.616ms | N=1, OpenAI200,4.291ms |

Tempos sintéticos não são baseline de produção, não medem primeira resposta útil e usam modelos/contextos/tamanhos diferentes. Não inferir superioridade de canal nem P95 representativo. As primeiras duas tentativas da bancada falharam em transporte, sem HTTP de resposta; estão preservadas separadamente.

## Quadro dos onze gates

| Gate | Estado | Próxima prova necessária |
|---|---|---|
| G00 Ambiente | BLOQUEADO | Vínculo runtime/banco/Core/configuração por canal e tempos útil/completo; acesso Hostinger já disponível |
| G01 Pós/livros | PARCIAL | Originais e aprovação editorial; cobertura completa e entrada Admin ponta a ponta |
| G02 Memória | PARCIAL | Entrada publicada; smoke autenticado, C2 completo, migração e portas legadas ainda pendentes |
| G03 Conversa | CANDIDATA NÃO HOMOLOGADA | Comparação integrada e avaliação semântica; preservar casos anteriores |
| G04 Referências | PARCIAL |125 testes locais e prova de injeção; pertinência/aplicação e percurso em produção pendentes |
| G05 Combinados | PREPARAÇÃO | Contratos compartilhados, recibos, edição/recusa e retomada |
| G06 Feedback | PREPARAÇÃO | Feedback real de utilidade/viabilidade/satisfação e vínculo persistido |
| G07 Qualidade | PARCIAL | Ampla05/tipos/lint/build aprovados localmente; canais/latência abertos |
| G08 Avaliação Karina | PENDENTE | Próxima candidata integrada com diálogos completos e rubrica |
| G09 Publicação | PARCIAL | PR166 publicado; candidata de conversa não liberada tecnicamente |
| G10 Produção | PARCIAL | Deploy/health comprovados para o recorte; ação autenticada, continuidade/fontes/latência faltam |

**0/11 gates encerrados.** Próxima distribuição: central A fecha provas do incremento e reconcilia documentação; D prepara nova comparação offline; B libera vaga para preparação E de contratos de combinados/feedback; C revisa dependência C2/migração sem aplicar. Nenhuma aprovação da prévia deve encerrar G02/G07 ou ser tomada como aprovação editorial.
