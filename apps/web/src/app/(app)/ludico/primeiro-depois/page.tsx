import Link from "next/link";
import { loadFamilyContext } from "@/lib/auth/require-user";
import { resolverCriancaAtivaId } from "@/lib/crianca-ativa";
import { capitalizarNome } from "@/lib/nome";
import { SeletorCrianca } from "../../seletor-crianca";
import { ConteudoDaCrianca } from "../rotinas/conteudo-crianca";
import { PrimeiroDepoisClient } from "./primeiro-depois-client";

export const metadata = {
  title: "Primeiro e depois — Kolo Família",
};

export default async function PrimeiroDepoisPage() {
  const { supabase, family } = await loadFamilyContext();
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
  const ativaId = (await resolverCriancaAtivaId(criancas)) ?? criancas[0]?.id ?? "";
  const nomeCrianca = criancas.find((crianca) => crianca.id === ativaId)?.nome ?? "";

  return (
    <div
      className="fixed inset-0 z-[100] overflow-x-hidden overflow-y-auto bg-[#3D2A6E] text-white"
      style={{ background: "radial-gradient(120% 70% at 50% 0%, #786A98, #3D2A6E)" }}
    >
      {criancas.length > 1 && ativaId ? (
        <div className="fixed right-4 top-20 z-[110] w-fit max-w-[calc(100vw-2rem)] md:right-8">
          <SeletorCrianca criancas={criancas} ativaId={ativaId} variant="screen" />
        </div>
      ) : null}

      <ConteudoDaCrianca
        membroId={ativaId || null}
        criancasIds={criancas.map((crianca) => crianca.id)}
        aviso="Carregando o primeiro e depois desta criança…"
      >
        {criancas.length === 0 ? (
          <div className="mx-auto flex min-h-[100svh] w-full max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
            <h1 className="font-heading text-3xl">Primeiro e depois</h1>
            <p className="text-white/80">Cadastre uma pessoa no Perfil para usar esta atividade.</p>
            <Link href="/kolo-vivo" className="inline-flex min-h-11 items-center rounded-full bg-[#F5B50E] px-6 font-bold text-[#1E1433]">
              Ir para o Perfil
            </Link>
          </div>
        ) : (
          <PrimeiroDepoisClient key={ativaId} nomeCrianca={nomeCrianca} />
        )}
      </ConteudoDaCrianca>
    </div>
  );
}
