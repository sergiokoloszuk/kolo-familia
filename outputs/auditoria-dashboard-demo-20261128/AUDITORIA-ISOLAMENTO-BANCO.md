# Conferência do banco por ambiente — somente leitura

28/11/2026. Projeto Vercel `kolo-familia-web`. Conferência feita na interface autenticada, sem abrir valores, sem executar consultas e sem alterar variáveis de banco.

## FATO

| Nome da variável | Production | Preview geral | Overrides de Preview |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Presente, Secret | Presente, Secret | Config em `codex/ayla-qualidade-brincadeiras` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Presente, Secret | Presente, Secret | Config em `codex/ayla-qualidade-brincadeiras` |
| `SUPABASE_SERVICE_ROLE_KEY` | Presente, Secret | Não encontrado | Secret em `codex/ayla-visual-respostas` e `codex/ayla-qualidade-brincadeiras` |

- A busca por `DATABASE` e `POSTGRES` na aba Project não encontrou resultados. A busca por `SUPABASE` na aba Shared não encontrou resultados.
- A área Storage do projeto exibe o estado vazio para conectar/criar banco. Não há nessa tela vínculo consultável contendo identificador do projeto Supabase.
- As URLs gerais de Production e Preview são Secret e não exibem seu conteúdo ou um identificador separado. Não cliquei em revelar/editar valores ou ler histórico de valores para contornar isso.
- O código `apps/web/src/lib/supabase/server.ts:45–51` cria o cliente privilegiado com `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`. O mesmo módulo é usado pelo backend da demonstração. A falta de chave geral de Preview é uma dependência concreta, não uma prova de que o banco seja diferente.
- Identificador do projeto de banco em Production: **não obtido**. Em Preview geral: **não obtido**. Comparação igual/diferente: **não comprovada**.
- As alterações de escopo das duas chaves de IA, já autorizadas, são independentes. Nenhuma variável de banco foi modificada.

## INFERÊNCIA

Presença de variáveis em ambientes distintos não comprova bancos distintos. Segredo oculto, data de criação diferente e overrides antigos também não comprovam igualdade ou isolamento. A nova branch não pode reutilizar a prova de outra branch.

## PROPOSTA

Manter teste integrado bloqueado até haver identificação verificável do destino. Se a comparação autorizada confirmar o mesmo projeto, propor um projeto Supabase de teste separado, com estrutura mínima compatível, contas sintéticas e nenhuma cópia dos registros familiares. A criação/configuração depende do sim da Karina; não foi executada.

Se não for possível recuperar somente o identificador pelo gerenciamento do banco/Vercel, a alternativa é aprovar e configurar explicitamente um destino de teste conhecido, registrando seu identificador e vinculação ao Preview. Não reaproveitar chave privilegiada de Production como forma de testar esse isolamento.

**Veredito: BLOQUEADO — comparação dos identificadores indisponível pelos metadados consultados; banco isolado ainda não comprovado.** Isso não impede preparação dos patches, mas impede testar o painel, a demonstração ou operações de escrita contra esse Preview.

## Adendo — cruzamento Kolo Lab, Escola e Família

Depois da captura enviada pela Karina, conferi a sessão Supabase já autenticada no Chrome, apenas listas de organizações/projetos. Há duas organizações e três projetos acessíveis:

| Organização | Projeto | Identificador obtido do link de gerenciamento | Situação visível |
|---|---|---|---|
| Kolo Lab | `kolo-lab-pilot` | `jnnzyhznzvkqbfmqtpno` | Listado com tamanho NANO, sem indicação de pausa |
| Pessoal | `solar-quiz-master` | `eleptxmjfshabqarrrvw` | Project is paused |
| Pessoal | `ToDoo2` | `qofavyztjxdblxdnhusv` | Project is paused |

Não abri dados, tabelas, configurações de chave ou credenciais desses projetos. O identificador do Lab não é prova de destino da Família nem da Escola.

Fontes locais consultadas, sem abrir arquivos de ambiente:

- `C:/Códigos SAAS/KOLO ESCOLA Valido/Kolo Escola/docs/infraestrutura/ARQUITETURA.md`: documenta a referência Família como Next/Vercel + Supabase self-hosted no EasyPanel, e planeja instância própria para Escola; o próprio documento limita sua evidência a arquivos locais.
- `C:/Códigos SAAS/KOLO ESCOLA Valido/Kolo Escola/infra/pilot/README.md`: descreve encaminhamento do piloto Escola na Hostinger para API e Auth/Supabase de sua VPS; não é nova prova do runtime atual.
- `C:/Users/karin/.codex/worktrees/ayla-voz-unificada-20261127/Kolo Família/docs/aplicar-0077-ayla-documentos.md`: registra acesso operacional histórico do banco Família pelo EasyPanel.
- `C:/Users/karin/OneDrive/Documentos/ChatGPT/KOLO LAB/kolo-lab-s1-3/docs/DECISOES.md`: estabelece independência do MVP do Lab, com banco/autenticação próprios. As decisões não comprovam o provisionamento atual.

**Conclusão:** o painel da nuvem Supabase não constitui inventário de instâncias Supabase auto-hospedadas na Hostinger/EasyPanel. Não há base para concluir que os três produtos ou Preview/Production compartilhem `kolo-lab-pilot`. A identidade do destino efetivo da Família continua sem comprovação; o bloqueio de teste permanece. Não foi criado banco de teste, nem feita qualquer alteração nessas organizações/projetos.
