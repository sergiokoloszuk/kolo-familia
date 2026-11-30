import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  calcularJanelaNovoCadastroBlackFriday,
  GRUPOS_BLACK_FRIDAY,
  resumirPublicoBlackFriday,
  type LinhaAssinaturaBlackFriday,
} from "@/lib/admin/black-friday-2026";
import { lerOfertaBlackFridayNoStripe } from "@/lib/billing/oferta-black-friday";

export const dynamic = "force-dynamic";

const COLUNAS = [
  "family_account_id",
  "status",
  "trial_ends_at",
  "created_at",
  "cortesia",
  "cortesia_ate",
  "stripe_subscription_id",
  "pagamento_falhou_em",
].join(", ");

export default async function BlackFriday2026Page() {
  const { supabase } = await requireAdmin();
  const [{ data, error }, preco] = await Promise.all([
    supabase.from("subscription_accesses").select(COLUNAS),
    lerOfertaBlackFridayNoStripe(),
  ]);

  const resumo = error
    ? null
    : resumirPublicoBlackFriday(
        (data ?? []) as unknown as LinhaAssinaturaBlackFriday[],
        Date.now(),
        true,
      );
  const exemploUltimoDia = calcularJanelaNovoCadastroBlackFriday(
    "2026-11-30T10:00:00.000Z",
  );

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <Link
          href="/admin/campanhas"
          className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft aria-hidden="true" className="size-3" />
          Campanhas
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Preparação da Black Friday 2026
          </h1>
          <Badge variant="outline">Somente simulação</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Esta página não envia mensagens, não altera períodos gratuitos e não
          cria cobranças.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <ResumoCard
          titulo="Preço promocional"
          valor={preco.ok ? "R$ 39,90/mês" : "Precisa de conferência"}
          detalhe={
            preco.ok
              ? "Encontrado no Stripe; ainda desligado da compra."
              : preco.problema ?? "Não foi possível conferir."
          }
        />
        <ResumoCard
          titulo="Receberiam a mensagem"
          valor={resumo ? String(resumo.receberiam) : "—"}
          detalhe="Trials em curso, encerrados e ex-assinantes."
        />
        <ResumoCard
          titulo="Ficariam de fora"
          valor={resumo ? String(resumo.excluidas) : "—"}
          detalhe="Pagantes, cortesias e casos que precisam de revisão."
        />
      </div>

      {error && (
        <Card className="border-destructive/40">
          <CardHeader>
            <CardTitle className="text-base">Não consegui ler o público</CardTitle>
            <CardDescription>
              A simulação parou sem incluir ninguém. Motivo: {error.message}
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {resumo && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Separação do público</CardTitle>
            <CardDescription>
              Retrato atual de {resumo.total} registros. Ex-assinantes estão
              incluídos nesta prévia; isso ainda pode ser desligado antes da aprovação.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {GRUPOS_BLACK_FRIDAY.map((grupo) => (
              <div
                key={grupo.value}
                className="flex flex-col justify-between gap-1 rounded-md border p-3 text-sm sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-medium">{grupo.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {grupo.tratamento}
                  </p>
                </div>
                <span className="font-mono text-lg font-semibold">
                  {resumo.porGrupo[grupo.value]}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Regras preparadas</CardTitle>
          <CardDescription>
            Nenhuma delas foi aplicada ao banco.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>• Campanha pública: de 1º a 30 de novembro de 2026 — o mês inteiro.</p>
          <p>• Novo cadastro durante a campanha: 15 dias completos de período gratuito, mesmo que terminem depois de novembro.</p>
          <p>• Depois do período gratuito: mais 7 dias apenas para decidir e assinar por R$ 39,90/mês, sem acesso gratuito adicional.</p>
          <p>• Período gratuito em curso: completar 15 dias no total, sem encurtar acesso.</p>
          <p>• Período gratuito encerrado: simular 15 novos dias.</p>
          <p>• Cortesia: preservar exatamente como está.</p>
          <p>• Assinante atual: excluir da mensagem promocional.</p>
          <p>• Pagamento em recuperação e dados incompletos: parar para revisão humana.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Exemplo do último dia</CardTitle>
          <CardDescription>
            Prova da regra para quem entrar em 30 de novembro, às 7h de Brasília.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>Cadastro: 30/11/2026 às 7h.</p>
          <p>Período gratuito termina: 15/12/2026 às 7h.</p>
          <p>Preço promocional disponível até: 22/12/2026 às 7h, sem ampliar o acesso gratuito.</p>
          <p className="text-xs text-muted-foreground">
            Cálculo interno: {exemploUltimoDia.podeAssinarAte}. Esta tela é apenas
            uma prévia e não altera nenhuma conta.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Decisão depois da campanha</CardTitle>
          <CardDescription>
            O fim da Black Friday não muda automaticamente a duração normal do trial.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>Em 1º de dezembro, a divulgação promocional pode sair da landing.</p>
          <p>
            A escolha entre manter 15 dias ou voltar para 7 dias será feita
            separadamente, depois de comparar uso, percepção de utilidade e conversão.
          </p>
          <p className="text-xs text-muted-foreground">
            Nenhuma volta automática para 7 dias está autorizada nesta preparação.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Texto da campanha</CardTitle>
          <CardDescription>Rascunho para revisão — não enviar.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="rounded-md bg-muted/50 p-3">
            <p className="font-medium">Para quem ainda está experimentando</p>
            <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
              Oi! Preparamos uma condição especial de novembro para você conhecer
              a Kolo Família com mais calma: seu período gratuito poderá completar
              15 dias. Depois, se fizer sentido para sua família, a assinatura fica
              por R$ 39,90 por mês. Você decide — nada será cobrado automaticamente
              por esta mensagem.
            </p>
          </div>
          <div className="rounded-md bg-muted/50 p-3">
            <p className="font-medium">Para quem já terminou o período gratuito</p>
            <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
              Oi! Em novembro, queremos te convidar a conhecer novamente a Kolo
              Família: serão 15 novos dias de acesso e, se você quiser continuar,
              a assinatura fica por R$ 39,90 por mês. Você decide — nada será
              cobrado automaticamente por esta mensagem.
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            Ainda faltam sua aprovação do texto, a data final da oferta e o link correto.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function ResumoCard({
  titulo,
  valor,
  detalhe,
}: {
  titulo: string;
  valor: string;
  detalhe: string;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription>{titulo}</CardDescription>
        <CardTitle>{valor}</CardTitle>
      </CardHeader>
      <CardContent className="text-xs text-muted-foreground">
        {detalhe}
      </CardContent>
    </Card>
  );
}
