import { loadFamilyContext } from "@/lib/auth/require-user";
import { resolverCriancaAtivaId } from "@/lib/crianca-ativa";
import { capitalizarNome } from "@/lib/nome";
import { assinarImagem } from "@/lib/storage/imagens";
import { TimerClient } from "./timer-client";
import type { TimerThemeKey } from "./timer-scenes";

export const metadata = {
  title: "Cronômetro com bichinhos — Kolo Família",
};

const TEMAS_VALIDOS = new Set<TimerThemeKey>([
  "sapinho",
  "hipopotamo",
  "lagarta",
  "ninho",
  "tartarugas",
  "caleidoscopio",
  "jardim",
  "elevador",
  "bananas",
]);

function resolverTema(valor: string | string[] | undefined): TimerThemeKey {
  if (valor === "arco_iris") return "sapinho";
  if (valor === "piscina") return "tartarugas";
  return typeof valor === "string" && TEMAS_VALIDOS.has(valor as TimerThemeKey)
    ? valor as TimerThemeKey
    : "sapinho";
}

export default async function TimerPage({
  searchParams,
}: {
  searchParams: Promise<{
    depois?: string | string[];
    tema?: string | string[];
    duracao?: string | string[];
    origem?: string | string[];
  }>;
}) {
  const [params, contexto] = await Promise.all([searchParams, loadFamilyContext()]);
  const { supabase, family } = contexto;
  const { data: membros } = await supabase
    .from("membros_atipicos")
    .select("id, nome")
    .eq("family_account_id", family!.id)
    .eq("ativo", true)
    .order("created_at", { ascending: true });

  const criancas = (membros ?? []).map((membro) => ({
    id: membro.id as string,
    nome: capitalizarNome(membro.nome as string),
  }));
  const ativaId = (await resolverCriancaAtivaId(criancas)) ?? criancas[0]?.id ?? "sem-crianca";
  const nomeCrianca = criancas.find((crianca) => crianca.id === ativaId)?.nome ?? "";
  const { data: avatar } = ativaId !== "sem-crianca"
    ? await supabase
        .from("avatares_membros_atipicos")
        .select("imagem_url")
        .eq("membro_atipico_id", ativaId)
        .eq("family_account_id", family!.id)
        .order("selecionado", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle()
    : { data: null };
  const avatarUrl = await assinarImagem(
    supabase,
    (avatar?.imagem_url as string | null | undefined) ?? null,
  );
  const depoisInicial = typeof params.depois === "string"
    ? params.depois.slice(0, 80)
    : "ir para a mesa";
  const duracaoRecebida = typeof params.duracao === "string" ? Number(params.duracao) : 5;
  const duracaoInicial = [3, 5, 10, 15].includes(duracaoRecebida) ? duracaoRecebida : 5;
  const veioDoKit = params.origem === "kit-espera";

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#1E4A5C]">
      <TimerClient
        key={ativaId}
        depoisInicial={depoisInicial}
        temaInicial={resolverTema(params.tema)}
        duracaoInicial={duracaoInicial}
        retornoHref={veioDoKit ? "/ludico/kit-espera" : "/ludico"}
        retornoLabel={veioDoKit ? "Kit de espera" : "Lúdico"}
        nomeCrianca={nomeCrianca}
        avatarUrl={avatarUrl}
        avatarHref={ativaId !== "sem-crianca" ? `/configuracoes/avatar/${ativaId}?retomar=${encodeURIComponent("/ludico/timer")}` : null}
        storageScope={`${family!.id}:${ativaId}`}
      />
    </div>
  );
}
