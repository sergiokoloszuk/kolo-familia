import { Logo } from "@/components/brand/logo";
import { AssinaturaActions } from "./assinatura/assinatura-actions";

/**
 * Bloqueio global de quem ainda não tem pagamento ou cortesia válida.
 * A demonstração pública de 20 minutos acontece fora do app e não libera esta
 * área. Registros históricos `trialing` também chegam aqui.
 */
export function AssinaturaGate({
  ofertaBlackFriday = false,
  ofertaBlackFridayIndisponivel = false,
  precoMensal = null,
  precoAnual = null,
  economiaAnual = null,
}: {
  ofertaBlackFriday?: boolean;
  ofertaBlackFridayIndisponivel?: boolean;
  precoMensal?: string | null;
  precoAnual?: string | null;
  economiaAnual?: string | null;
}) {
  const titulo = ofertaBlackFriday
    ? "Sua condição de preço continua disponível"
    : ofertaBlackFridayIndisponivel
      ? "Estamos conferindo sua condição de preço"
      : "Assine para continuar";
  const descricao = ofertaBlackFriday
    ? "O preço individual registrado para esta conta continua preservado. O acesso começa após a confirmação do pagamento."
    : ofertaBlackFridayIndisponivel
      ? "Seu preço está preservado, mas o pagamento está temporariamente indisponível. Tente novamente mais tarde ou fale com o suporte."
      : "Escolha um plano para acessar o onboarding, o app e as conversas completas com a Ayla. Seus dados de cadastro continuam guardados.";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-kolo-page px-6 py-12">
      <div className="w-full max-w-md rounded-3xl border border-foreground/[0.08] bg-white px-6 py-8 text-center shadow-sm">
        <div className="mb-5 flex justify-center"><Logo size={28} /></div>
        <h1 className="font-heading text-2xl text-foreground">{titulo}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{descricao}</p>

        {!ofertaBlackFridayIndisponivel && (precoMensal || precoAnual) && (
          <div className="mt-6 flex flex-col gap-2 text-left">
            {precoMensal && (
              <div className="flex items-baseline justify-between rounded-xl border border-foreground/[0.08] px-4 py-3">
                <span className="text-sm text-foreground">Mensal</span>
                <span className="text-sm font-semibold text-foreground">{precoMensal}<span className="font-normal text-muted-foreground">/mês</span></span>
              </div>
            )}
            {precoAnual && (
              <div className="flex items-baseline justify-between rounded-xl border border-brand-purple/25 bg-brand-purple/[0.04] px-4 py-3">
                <span className="text-sm text-foreground">Anual{economiaAnual && <span className="ml-1 text-xs text-brand-purple">economiza {economiaAnual}</span>}</span>
                <span className="text-sm font-semibold text-foreground">{precoAnual}<span className="font-normal text-muted-foreground">/ano</span></span>
              </div>
            )}
          </div>
        )}

        {!ofertaBlackFridayIndisponivel && (
          <div className="mt-6 flex justify-center">
            <AssinaturaActions
              status="canceled"
              temCustomerId={false}
              precoMensal={precoMensal}
              precoAnual={precoAnual}
              mostrarAnual={!ofertaBlackFriday}
            />
          </div>
        )}

        <p className="mt-5 text-xs text-muted-foreground">
          A demonstração de 20 minutos é gratuita e separada da assinatura. Ela não cria Trial nem acesso ao app.
        </p>
      </div>
    </div>
  );
}
