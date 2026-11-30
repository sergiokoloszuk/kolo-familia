# Fábrica e biblioteca de brincadeiras — SPEC

Nível de risco: **CRÍTICA** — conteúdo para criança, IA, mais de uma criança,
artefato persistente, link compartilhável, possível custo por imagem e
recomendação no WhatsApp/Web.

Estado: **DESENHADA EM RASCUNHO · AGUARDANDO APROVAÇÃO**.

Pendência oficial: [PEND-243](../PENDENCIAS.md#pend-243).

## 1. Problema e dono

**Quem prepara:** Karina/equipe, no Admin, importa, revisa, aprova texto e
imagem e decide publicar.

**Quem escolhe:** responsável familiar, em `Lúdico > Brincadeiras`, seleciona
a criança, entra num tema e abre uma atividade pertinente à idade.

**Quem participa:** a criança, que pode falar, apontar, mover-se, observar,
recusar, adaptar ou parar sem precisar provar desempenho.

**O que a Ayla faz:** envia link de atividade geral já publicada e, na área
autenticada, acrescenta orientação pessoal somente quando ela for útil.

**Frase que deve desaparecer:** “Eu queria brincar com meu filho, mas não sei
o que escolher nem como adaptar para ele.”

## 2. Descoberta e corpus inicial

A biblioteca precisa ser encontrável pelo menu, sem a pessoa conhecer a Ayla
ou saber o nome de uma atividade. A recomendação conversacional complementa a
biblioteca; não é a única porta de entrada.

| Situação | Esperado |
|---|---|
| Pessoa abre `Lúdico` | Vê a entrada `Brincadeiras`. |
| Escolhe uma criança de 5 anos | Vê temas e atividades publicadas cuja faixa inclui 5 anos. |
| Há duas crianças | Precisa saber claramente para qual delas está vendo o catálogo e o box pessoal. |
| “Quero uma brincadeira de comunicação.” | Ayla pode oferecer atividade publicada do tema, adequada à idade, com link. |
| “Quero uma brincadeira para a Ana, de 7 anos.” | Ayla confirma o alvo se necessário e não envia atividade fora da faixa. |
| “Ela adora dinossauros.” | Isso não altera quais itens aparecem no banco geral; pode influenciar apenas o box pessoal ou uma criação privada. |
| “Adapte esta brincadeira para o Theo.” | Ayla adapta a atividade aberta, sem reescrever a versão oficial. |
| Não há adaptação útil | Box não aparece ou informa, de forma curta, que pode ser feita como está. |
| Link é aberto sem login | Mostra somente a atividade geral, sem nome, perfil ou observação pessoal. |
| Atividade está em rascunho | Não aparece na biblioteca nem pode ser enviada pela Ayla. |
| Ayla cria uma brincadeira inédita para uma criança | Fica privada e não entra automaticamente no catálogo. |
| Imagem está somente no Drive | Não é servida diretamente à família; precisa ser aprovada e copiada ao storage da Kolo. |

Este corpus vira fixture antes da fiação da Ayla. Deve ganhar casos de falso
positivo, duas crianças, atividade indisponível, link revogado e falha de
personalização.

## 3. Comportamento e jornada

### Biblioteca geral

O caminho é `Lúdico > Brincadeiras > criança > tema > atividade`. O catálogo
usa somente **publicação, tema e idade** para decidir o que aparece. Interesses,
histórico, forma de comunicação e sensibilidade não filtram a lista.

O card mostra nome, tema, faixa etária e tempo. A atividade abre numa sequência
mobile com imagens, materiais, passos curtos, Voltar, Próximo, Compartilhar e
conclusão opcional. A quantidade de cenas é a necessária para ensinar a
atividade; cinco é referência, não obrigação. O final é natural, sem exigir
fala, sorriso, imitação, contato, comemoração ou flapping.

### Box pessoal

Na página autenticada pode existir o box **`Para fazer com <nome>`**. A Ayla
usa apenas dados permitidos da criança correta e mostra somente o que ajuda.
Não há lista obrigatória de campos. Uma ou mais destas formas podem aparecer:
facilitador, modo de participação, cuidado, fala do adulto ou alternativa.
Se não houver ganho real, o box fica ausente ou diz que a atividade funciona
como está. Ele não altera a atividade canônica nem aparece no link público.

### Abastecimento

Planilha/CSV/texto cria rascunhos e preserva o original. A aprovação de
conteúdo antecede imagens. Imagens podem ser geradas fora ou dentro da Kolo,
mas entram por upload conferido, vinculadas ao ID da atividade e à cena, e são
copiadas para storage controlado pela Kolo. Drive é origem editorial/arquivo,
não servidor de produção. A primeira versão aceita upload unitário e lote com
prévia; conexão direta ao Drive pode vir depois.

### Ayla e links

A Ayla consulta somente atividades publicadas, casa tema do pedido/conversa
com idade e envia nome, motivo curto, tempo e link permanente. O link nunca
carrega PII. A personalização acontece após identificar a criança de forma
inequívoca e não pode virar fato novo no Perfil sem confirmação humana.

### Estados mínimos

`Importada` → `Em estruturação` → `Em revisão` → `Conteúdo aprovado` →
`Imagens pendentes` → `Revisão visual` → `Pronta para publicar` → `Publicada`.
Falha, pausa, rejeição, arquivamento e retomada precisam ser explícitos.

## 4. Contrato do artefato

Cada atividade tem ID permanente, versão editorial, faixa etária, temas,
passos ordenados, imagens versionadas e estado. Publicar fixa uma versão; nova
edição cria revisão e não muda silenciosamente o link já compartilhado.

A família reencontra a atividade pela biblioteca e pelo link. Observação
pessoal pertence à família e à criança corretas, não ao objeto público. Reabrir
o mesmo link não cria duplicata. Exclusão/arquivamento editorial precisa ter
comportamento definido para links antigos antes da publicação real.

## 5. Portões

| Portão | Resultado | Data | Commit | Evidência |
|---|---|---|---|---|
| P1 Problema e dono | PASS | 21/10/2026 | — | Papéis de Admin, responsável, criança e Ayla separados nesta SPEC. |
| P2 Descoberta | BLOQUEADO | 21/10/2026 | — | Jornada e corpus desenhados; menu e testes ainda não existem. |
| P3 Conversa mínima e dados | BLOQUEADO | 21/10/2026 | — | Regra do box opcional definida; falta contrato de dados e prova. |
| P4 Jornada e canais | BLOQUEADO | 21/10/2026 | — | Web/Admin/WhatsApp desenhados, sem implementação ou retomada provada. |
| P5 Identidade, alvo e permissão | BLOQUEADO | 21/10/2026 | — | Falta prova com duas crianças e separação entre link público e box privado. |
| P6 Continuidade | BLOQUEADO | 21/10/2026 | — | Falta persistência, versionamento, reabertura e política para links antigos. |
| P7 Quando dá errado | BLOQUEADO | 21/10/2026 | — | Falta fila durável, custo limitado, métricas, pausa, retry e observabilidade. |
| P8 Prova e entrega | BLOQUEADO | 21/10/2026 | — | Sem código, testes, deploy, smoke mobile ou validação real. |

## 6. Fases autorizáveis

1. **Protótipo inerte:** página visível somente no Admin, com dados fictícios,
   para aprovar navegação e aparência; sem banco, IA, custo ou publicação.
2. **Admin editorial:** catálogo, versões, importação, aprovação e upload; só
   depois do backup/restauração da PEND-092 e do desenho de permissões.
3. **Biblioteca familiar:** tema + idade, visualizador e link público neutro.
4. **Ayla:** recomendação de link, box opcional e criação privada separada.
5. **Escala de imagens:** lote, pausa, retry, deduplicação e teto de gasto.

## 7. O que esta funcionalidade não faz

- Não usa interesses para esconder ou mostrar itens do banco geral.
- Não publica automaticamente texto, imagem ou criação da Ayla.
- Não serve imagem diretamente do Google Drive.
- Não coloca nome ou dado da criança em link público.
- Não força adaptação, cinco dicas, cinco cenas ou comemoração.
- Não cria outra IA, outra memória ou catálogo concorrente da Ayla.
- Não envia WhatsApp, gera imagem paga ou grava em massa sem autorização.
- Não declara benefício clínico nem transforma observação em diagnóstico.

## 8. Dívidas conhecidas

PEND-092 · PEND-109 · PEND-208 · PEND-218 · PEND-225 · PEND-232 · PEND-233 ·
PEND-235 · PEND-236 · PEND-237 · PEND-238 · PEND-241 · PEND-243.

