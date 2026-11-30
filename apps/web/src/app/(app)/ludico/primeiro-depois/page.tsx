import Link from "next/link";
import { loadFamilyContext } from "@/lib/auth/require-user";
import { resolverCriancaAtivaId } from "@/lib/crianca-ativa";
import { capitalizarNome } from "@/lib/nome";
import { carregarApoios } from "@/lib/ludico/apoio-dados";
import { SeletorCrianca } from "../../seletor-crianca";
import { ConteudoDaCrianca } from "../rotinas/conteudo-crianca";
import { PrimeiroDepoisClient } from "./primeiro-depois-client";

export default async function PrimeiroDepoisPage() {
  const { supabase, family } = await loadFamilyContext();
  const { data: membros } = await supabase
    .from("membros_atipicos")
    .select("id, nome")
    .eq("family_account_id", family!.id)
    .eq("ativo", true)
    .order("created_at", { ascending: true });
  const criancas = (membros ?? []).map((m) => ({ id: m.id as string, nome: capitalizarNome(m.nome as string) }));
  const ativaId = (await resolverCriancaAtivaId(criancas)) ?? criancas[0]?.id ?? "";
  const apoios = ativaId ? await carregarApoios(supabase, ativaId) : null;
  const nome = criancas.find((c) => c.id === ativaId)?.nome ?? "";

  return (
    <div>
      {criancas.length > 1 && ativaId ? (
        <div className="mb-3 w-fit">
          <SeletorCrianca criancas={criancas} ativaId={ativaId} variant="screen" />
        </div>
      ) : null}
      <ConteudoDaCrianca membroId={ativaId || null} criancasIds={criancas.map((c) => c.id)} aviso="Carregando o que é desta criança…">
        {criancas.length === 0 || !apoios ? (
          <p className="text-base text-muted-foreground">
            Cadastre uma pessoa no <Link href="/kolo-vivo" className="font-semibold text-brand-purple">Perfil</Link> para usar o primeiro e depois.
          </p>
        ) : (
          <PrimeiroDepoisClient
            key={ativaId}
            membroId={ativaId}
            nomeCrianca={nome}
            primeiroInicial={apoios.primeiroDepois.primeiro}
            depoisInicial={apoios.primeiroDepois.depois}
            persistencia={apoios.persistencia}
          />
        )}
      </ConteudoDaCrianca>
    </div>
  );
}
