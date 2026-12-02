import Link from "next/link";
import { VideoAjuda } from "@/components/video-guia";
import { ChevronRight, FileText } from "lucide-react";
import { Eyebrow } from "@/components/brand/eyebrow";
import { loadFamilyContext } from "@/lib/auth/require-user";
import { lerCriancaAtivaId } from "@/lib/crianca-ativa";
import { capitalizarNome } from "@/lib/nome";
import { SeletorCrianca } from "../seletor-crianca";
import { redirect } from "next/navigation";
import { PLANO_VISIVEL_PARA_FAMILIAS } from "@/lib/plano-visibilidade";

export default async function PlanosPage({ searchParams }: { searchParams?: Promise<{ membro?: string }> }) {
  if (!PLANO_VISIVEL_PARA_FAMILIAS) redirect("/painel");
  const { supabase, family } = await loadFamilyContext();
  if (!family) return <p>Família não inicializada.</p>;

  const [{ data: planos, error: erroPlanos }, { data: membros, error: erroMembros }] = await Promise.all([
    supabase
      .from("planos")
      .select("id, titulo, tema, resultado, created_at, membro_atipico_id, membros_atipicos(nome)")
      .eq("family_account_id", family.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("membros_atipicos")
      .select("id, nome")
      .eq("family_account_id", family.id)
      .eq("ativo", true)
      .order("created_at", { ascending: true }),
  ]);
  if (erroPlanos || erroMembros) return <p role="alert">Não foi possível confirmar seus planos anteriores.</p>;

  const criancas = (membros ?? []).map((m) => ({ id: m.id as string, nome: m.nome as string }));
  const solicitado = (await searchParams)?.membro || await lerCriancaAtivaId();
  const ativaId = solicitado ? membros?.find(m => m.id === solicitado)?.id ?? null : membros?.length === 1 ? membros[0].id : null;
  const lista = (planos ?? []).filter(p => ativaId && p.membro_atipico_id === ativaId);
  const semMembro = (planos ?? []).filter(p => p.membro_atipico_id === null);

  const RESULTADO_CHIP: Record<string, { label: string; classe: string }> = {
    funcionou: { label: "Funcionou", classe: "bg-emerald-500/10 text-emerald-700" },
    parcial: { label: "Mais ou menos", classe: "bg-brand-yellow/20 text-brand-purple-dark" },
    nao_funcionou: { label: "Não funcionou", classe: "bg-foreground/[0.06] text-muted-foreground" },
    nao_testou: { label: "A testar", classe: "bg-foreground/[0.06] text-muted-foreground" },
  };

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <div>
          <Eyebrow>Meus Planos</Eyebrow>
          <h1 className="mt-1 font-heading text-3xl text-foreground md:text-4xl">
            Seus planos <em className="not-italic text-brand-purple">guardados</em>
          </h1>
        </div>
        <Link className="inline-flex min-h-11 items-center text-sm text-brand-purple underline" href="/planos/desenvolvimento">Voltar ao Plano de Desenvolvimento</Link>
        {criancas.length > 1 && ativaId && (
          <div className="w-fit">
            <SeletorCrianca criancas={criancas} ativaId={ativaId} variant="screen" />
          </div>
        )}
      </header>

      {/* Ajuda contextual — invisível enquanto não houver URL em lib/video-ajuda. */}
      <VideoAjuda area="meus_planos" />
      {!ativaId && <section className="flex flex-col gap-2 text-sm"><p>Escolha a criança para consultar seus planos anteriores.</p>{criancas.map(c => <Link className="inline-flex min-h-11 items-center underline" key={c.id} href={`?membro=${encodeURIComponent(c.id)}`}>{c.nome}</Link>)}</section>}
      {semMembro.length > 0 && <details><summary className="min-h-11 cursor-pointer">Planos antigos sem criança vinculada</summary><p className="text-sm text-muted-foreground">Registros da família que não identificavam uma criança. Nenhum vínculo novo foi atribuído.</p><ul>{semMembro.map(p => <li key={p.id}><Link className="inline-flex min-h-11 items-center underline" href={`/planos/${p.id}`}>{p.titulo as string}</Link></li>)}</ul></details>}

      {!ativaId ? null : lista.length === 0 ? (
        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
          Você ainda não montou nenhum plano para esta criança. Abra o Plano de Desenvolvimento para conversar com a Ayla e escolher por onde começar.
        </p>
      ) : (
        <ul className="flex flex-col">
          {lista.map((p, i) => {
            const rel = p.membros_atipicos as
              | { nome: string }
              | { nome: string }[]
              | null;
            const nome = rel
              ? Array.isArray(rel)
                ? rel[0]?.nome ?? null
                : rel.nome
              : null;
            const data = new Date(p.created_at as string).toLocaleDateString("pt-BR", {
              day: "2-digit",
              month: "long",
            });
            return (
              <li key={p.id}>
                <Link
                  href={`/planos/${p.id}`}
                  className={`flex items-center gap-3 py-4 transition-colors hover:text-brand-purple ${
                    i > 0 ? "border-t border-kolo-linha" : ""
                  }`}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-yellow/20 text-brand-purple">
                    <FileText className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-foreground">
                      {p.titulo as string}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {[nome ? capitalizarNome(nome) : null, data].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  {p.resultado && RESULTADO_CHIP[p.resultado as string] && (
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        RESULTADO_CHIP[p.resultado as string].classe
                      }`}
                    >
                      {RESULTADO_CHIP[p.resultado as string].label}
                    </span>
                  )}
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground/70" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
