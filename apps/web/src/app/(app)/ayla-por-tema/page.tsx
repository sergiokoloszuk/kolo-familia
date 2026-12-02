import { Bot, Leaf, Sparkles } from "lucide-react";
import { loadFamilyContext } from "@/lib/auth/require-user";
import { lerCriancaAtivaId, resolverCriancaAtiva } from "@/lib/crianca-ativa";
import { TEMAS_AYLA, resolverSkillDoTema } from "@/lib/ayla/ayla-por-tema";
import {
  lerPerfilEssencialEspecialistas,
  retratoDoTema,
} from "@/lib/ayla/perfil-essencial-especialistas";
import { AylaPorTemaClient } from "./ayla-por-tema-client";

type ContextoInicial = {
  origem?: string;
  tema?: string;
};

export default async function AylaPorTemaPage() {
  const { supabase, family } = await loadFamilyContext();
  const familyId = family!.id;

  const [membrosResult, skillsResult, conversasResult, perfisResult] = await Promise.all([
    supabase
      .from("membros_atipicos")
      .select("id, nome, data_nascimento")
      .eq("family_account_id", familyId)
      .eq("ativo", true)
      .order("created_at", { ascending: true }),
    supabase
      .from("specialist_prompt_templates")
      .select("name")
      .eq("ativo", true),
    supabase
      .from("conversas")
      .select("id, membro_atipico_id, contexto_inicial, created_at")
      .eq("family_account_id", familyId)
      .eq("encerrada", false)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("perfil_vivo_membro")
      .select("membro_atipico_id, sensorial, categorias_extras")
      .eq("family_account_id", familyId),
  ]);

  if (
    membrosResult.error ||
    skillsResult.error ||
    conversasResult.error ||
    perfisResult.error
  ) {
    throw new Error("Não foi possível carregar os especialistas agora.");
  }
  const membros = membrosResult.data;
  const skills = skillsResult.data;
  const conversas = conversasResult.data;

  const ativa = resolverCriancaAtiva(membros ?? [], await lerCriancaAtivaId());
  const perfilAtivo =
    ((perfisResult.data ?? []).find(
      (perfil) => perfil.membro_atipico_id === ativa?.id,
    ) as Record<string, unknown> | undefined) ?? null;
  const categoriasExtras =
    perfilAtivo?.categorias_extras && typeof perfilAtivo.categorias_extras === "object"
      ? perfilAtivo.categorias_extras
      : null;
  const perfilEssencial = lerPerfilEssencialEspecialistas(categoriasExtras);
  const skillsAtivas = (skills ?? []).map((row) => String(row.name));
  const conversaPorTema = new Map<string, string>();
  for (const conversa of conversas ?? []) {
    if (!ativa || conversa.membro_atipico_id !== ativa.id) continue;
    const contexto = conversa.contexto_inicial as ContextoInicial | null;
    if (
      contexto?.origem === "ayla_por_tema" &&
      contexto.tema &&
      !conversaPorTema.has(contexto.tema)
    ) {
      conversaPorTema.set(contexto.tema, conversa.id as string);
    }
  }

  const cards = TEMAS_AYLA.map((tema) => ({
    tema,
    disponivel: Boolean(resolverSkillDoTema(tema, skillsAtivas)),
    conversaId: conversaPorTema.get(tema.key) ?? null,
    retrato: retratoDoTema(tema.key, perfilAtivo),
  }));

  return (
    <div className="flex flex-col gap-10">
      <header className="relative overflow-hidden rounded-[32px] bg-white px-6 py-8 shadow-sm md:px-9 md:py-10">
        <span aria-hidden className="absolute -right-12 -top-16 size-52 rounded-full bg-brand-yellow/20 blur-3xl" />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-purple">
              <Bot className="size-4" aria-hidden />
              Ayla por tema
            </div>
            <h1 className="mt-3 font-heading text-3xl leading-tight text-foreground md:text-5xl">
              Em que você quer <em className="not-italic text-brand-purple">ajuda hoje?</em>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
              Cada tema abre a mesma Ayla, com um conhecimento diferente e o que já está registrado no Perfil.
            </p>
          </div>
          {ativa && (
            <div className="flex shrink-0 items-center gap-3 rounded-2xl bg-kolo-lilas-bg-2 px-4 py-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-brand-yellow text-brand-purple-dark">
                <Leaf className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Perfil em foco</p>
                <p className="font-heading text-lg text-foreground">{ativa.nome}</p>
              </div>
            </div>
          )}
        </div>
        <div className="relative mt-6 flex items-center gap-2 rounded-2xl border border-brand-purple/10 bg-kolo-lilas-bg-2/55 px-4 py-3 text-sm text-muted-foreground">
          <Sparkles className="size-4 shrink-0 text-brand-purple" aria-hidden />
          A Ayla usa o que já conhece sobre {ativa?.nome ?? "seu filho"} e aprende com o que você confirma nas conversas.
        </div>
      </header>

      <AylaPorTemaClient
        membroId={ativa?.id ?? null}
        membroNome={ativa?.nome ?? null}
        perfilEssencial={perfilEssencial}
        cards={cards}
      />
    </div>
  );
}
