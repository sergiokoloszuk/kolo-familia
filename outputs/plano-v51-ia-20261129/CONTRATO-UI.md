# Conversa do Plano — contrato para integração da UI

Enviar para `conversarNoPlanoAction`:

```ts
{
  membroId: string;      // UUID escolhido explicitamente; nunca o primeiro filho
  planoId?: string;      // UUID do plano realmente aberto
  conversaId?: string;   // somente quando recebido/carregado do servidor
  turnoId: string;       // crypto.randomUUID(), estável até a confirmação deste envio
  texto: string;
}
```

O array `mensagens` do navegador não é usado como histórico, nem como prova de autoria. `familyId` e `autorId` vêm do contexto autenticado no servidor. `contextoAutorizado` pode expor `userId`; sem ele a autoria da fala fica com `autor_user_id: null`, sem inventar qual adulto falou.

Resposta:

```ts
{
  texto: string;
  conversaId: string;
  turnoId: string;
  historico: Array<{ id: string; papel: "user" | "assistant"; texto: string; em: string }>;
  persistido: boolean;
  aviso?: string;
}
```

- Substituir a visão local pelo histórico confirmado, sem anexar outra cópia da mensagem repetida. `persistido: true` comprova **essas mensagens**, não atualização de Perfil, combinado, conquista ou lembrete.
- Repetir o mesmo `turnoId`/texto confirmado devolve a resposta existente sem modelo. Não mudar o texto de um UUID usado; uma correção explícita usa novo turno. Não gerar outro UUID automaticamente após timeout: primeiro retomar/checar o anterior.
- Gravação parcial sem resposta confirmada retorna erro explícito e não dispara modelo de novo no replay. Não apresentar como concluído nem prometer recuperação automática. Para reenvio deliberado com novo UUID, a UI deve explicar que é uma nova solicitação e recarregar o histórico/reserva antes.
- Uma resposta de cuidado pode voltar com `persistido: false`: mostrar o texto curto imediatamente e o aviso de que a gravação não foi confirmada. Não marcar etapa como feita.
- Desabilitar envio concorrente na UI. O servidor também protege o turno com CAS no `updated_at` da conversa; não há fila ou lease automático.

Retomada: `carregarConversaPlano(db, familyId, { membroId, planoId?, conversaId? })`, exportado de `lib/plano-v51/servico.ts`, devolve `{ conversaId: string | null, historico }`. O root cria a Server Action de leitura usando o contexto autenticado; a função não recebe família do browser. Carregar página não cria mensagem/conversa nem avança etapas.

Entrada antes de existir plano: omitir `planoId` e `conversaId` no primeiro envio; o servidor usa o UUID do primeiro turno como ID da conversa. Ao convidar para criar o plano, usar **`requisicaoId = conversaId`**. As tabelas são distintas e o vínculo fica determinístico. Depois usar ambos os IDs retornados. Não tentar vincular conversa com outro ID a plano sem vínculo; não copiar histórico entre assuntos.

Troca de criança/plano: limpar a projeção local até a leitura confirmada do novo escopo. Mensagem, tentativa, resultado e Perfil da irmã não são histórico do plano atual. Não manter nonce/histórico visível sob o nome de outro membro.

Custos: a geração usa `api_calls.meta` com `plano_id`, `conversa_id`, `turno_id`, `chamada_id`, membro, referências e aceitação/recusa da saída. Encaminhamento determinístico não inventa chamada paga. O leitor de custo precisa respeitar os mesmos escopos; não ler tabela privilegiada diretamente do browser.
