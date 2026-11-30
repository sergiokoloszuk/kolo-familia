# Situação das frentes — 28/11/2026

## FATO

| Frente | Entrega disponível | Estado para produção |
|---|---|---|
| Dashboard | Plano final, branch isolada `codex/dashboard-demo-20261201` na base `37d61ea`, comparação dos seis arquivos; patches de Feedback e resumidor preparados e aceitos pelo `git apply --check`, sem aplicação | Não pronto: falta integração, filtros/funil e validação no Preview isolado |
| CRM/Admin | Patch de movimentação das vistas individuais e preservação dos caminhos antigos em preparação final por subagente | Não integrado nem testado em runtime |
| Landing/demo | Fonte da prévia existente localizada; sem novo Preview entregue nesta rodada | Ajustes solicitados e teste integrado pendentes |
| Voz da Ayla | Auditoria dos três B03, recortes e detector; índice externo com 59 arquivos conferidos, incluindo 28 capturas | Candidata não homologada; nenhuma correção aplicada nesta rodada de leitura |
| Conhecimento/crenças | Material e recortes auditados; minutas preservadas como propostas | Não ativado; efeitos sobre resposta nativa ainda precisam de teste |
| Plano V5.1/Lúdico | Fora da execução atual; nenhuma alteração nesta rodada | Prontidão não revalidada aqui |
| Comercial/Stripe | Dependência externa do Lauro; sem alterações ou teste nesta rodada | Pagamento, acesso e direitos precisam de prova própria |

As duas chaves de IA tiveram escopo ampliado para Production + Preview após confirmação explícita no momento da ação, com os valores mantidos ocultos. Nenhum redeploy foi disparado. O próximo deployment poderá herdar esses nomes; ainda não houve teste das chamadas no novo Preview.

O banco continua **BLOQUEADO para teste integrado**: URLs gerais Secret sem identificador separado consultável, Storage sem banco vinculado e chave de service-role sem registro geral Preview encontrado. Não é prova de igualdade nem diferença entre os bancos. Relatório: `AUDITORIA-ISOLAMENTO-BANCO.md`.

Nenhuma funcionalidade nova desta rodada foi publicada. Não houve merge, push, deploy, alteração de banco, Stripe/webhooks ou flags.

## FATO — quadro G00–G10 preservado

Os estados abaixo preservam o balanço da missão; não constituem nova validação dos gates fora do escopo desta rodada.

| Gate | Situação | Falta para encerramento |
|---|---|---|
| G00 — Ambiente | BLOQUEADO | Provas atuais de runtime, banco, roteamento e latência por canal; ponte Vercel→SHA não comprova tudo |
| G01 — Fontes | PARCIAL | Conciliação editorial e comprovação do conteúdo efetivamente servido |
| G02 — Identidade/memória | Validação local; fechamento pendente | Percursos completos Web/WhatsApp e cobertura das portas relevantes |
| G03 — Conversa | Baselines reprovadas; candidata não homologada | Correções necessárias e sete conversas completas nativas, antes/depois |
| G04 — Referências | Falhas e revisão contextual pendentes | Pertinência, recusas, incerteza e rastreabilidade na seleção dinâmica e aplicação |
| G05 — Combinados | Preparação | Persistência e continuidade verificadas, sem duplicação de contratos |
| G06 — Feedback | Preparação da avaliação da orientação | Não confundir com a coleta administrativa de Ajuda existente |
| G07 — Qualidade | Regressão integrada pendente | Testes relevantes após integração e prova semântica, além dos checks técnicos |
| G08 — Avaliação da Karina | Próxima candidata homologável pendente | Simulações completas e revisão da versão integrada |
| G09 — Publicação | Nova inteligência não publicada | Publicação por pacote comprovado; a autorização progressiva não comprova prontidão |
| G10 — Produção | Validação integral pendente | Provas operacionais atuais, acompanhamento e reversão |

**0/11 gates encerrados nesta missão.** Teste de encaixe de patch não é teste funcional nem prova de produção. As alterações de escopo de IA não encerram G00/G03/G07.

## PROPOSTA

Continuar a preparação independente dos patches. Integrar somente após revisão dos arquivos, conflitos e dependências. Manter os testes de produto no Preview e a publicação condicionada às provas específicas, sem ampliar a autorização para dados reais, Stripe ou outras frentes.
