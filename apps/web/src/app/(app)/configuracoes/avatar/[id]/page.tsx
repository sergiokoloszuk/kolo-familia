import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { loadFamilyContext } from "@/lib/auth/require-user";
import { assinarImagens } from "@/lib/storage/imagens";
import { idadeAnos } from "@/lib/idade";
import { AvatarForm } from "./avatar-form";
import { AvataresGaleria } from "./avatares-galeria";
import { coerceEstilo, type AvatarDescricao } from "@/lib/imagem/avatar-prompt";
import { normalizarDestino } from "@/lib/auth/destino-link";
import { carregarIntencaoLudico } from "@/lib/ludico/intencao";

// Geração de imagem (GPT Image) leva dezenas de segundos; evita timeout da action.
export const maxDuration = 60;

export default async function AvatarMembroPage(
  props: PageProps<"/configuracoes/avatar/[id]">,
) {
  const { id } = await props.params;
  const searchParams = await props.searchParams;
  const origemWhatsapp = searchParams.origem === "whatsapp";
  const retomarBruto = typeof searchParams.retomar === "string" ? searchParams.retomar : null;
  const retomarHref = retomarBruto ? normalizarDestino(retomarBruto) : undefined;
  const { supabase, family } = await loadFamilyContext();
  const familyId = family!.id;
  const intencaoId = typeof searchParams.intencao === "string" ? searchParams.intencao : undefined;

  const [{ data: membro }, { data: avatares }] = await Promise.all([
    supabase
      .from("membros_atipicos")
      .select("id, nome, data_nascimento, idade, perfil")
      .eq("id", id)
      .eq("family_account_id", familyId)
      .maybeSingle(),
    supabase
      .from("avatares_membros_atipicos")
      .select("id, imagem_url, estilo, descricao_textual, selecionado, created_at")
      .eq("membro_atipico_id", id)
      .order("selecionado", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  if (!membro) notFound();
  const intencao = intencaoId
    ? await carregarIntencaoLudico(supabase, { id: intencaoId, familyId, membroId: id }).catch(() => null)
    : null;
  const intencaoHistoriaId = intencao?.artefato === "historia" ? intencao.id : undefined;

  // Bucket privado → assina cada avatar na leitura.
  const avatarUrls = await assinarImagens(
    supabase,
    (avatares ?? []).map((a) => (a.imagem_url as string | null) ?? null),
  );
  const lista = (avatares ?? []).map((a, i) => ({
    id: a.id as string,
    imagem_url: avatarUrls[i] ?? (a.imagem_url as string | null) ?? null,
    selecionado: Boolean(a.selecionado),
  }));

  // Defaults do formulário: parte da descrição do avatar selecionado (ou do
  // mais recente), pra facilitar criar uma variação.
  const base = (avatares ?? [])[0];
  const idadeRegistrada = typeof membro.idade === "number" && Number.isInteger(membro.idade) && membro.idade >= 0 && membro.idade <= 120 ? membro.idade : null;
  const idade = idadeAnos(membro.data_nascimento) ?? idadeRegistrada;
  const descricao = (base?.descricao_textual ?? {}) as Partial<AvatarDescricao>;
  const inicial: AvatarDescricao = {
    estilo: coerceEstilo(base?.estilo),
    idade: descricao.idade ?? idade,
    generoVisual: descricao.generoVisual ?? null,
    tomPele: descricao.tomPele ?? null,
    olhosCor: descricao.olhosCor ?? null,
    cabeloCor: descricao.cabeloCor ?? null,
    cabeloComprimento: descricao.cabeloComprimento ?? null,
    cabeloTextura: descricao.cabeloTextura ?? null,
    oculos: descricao.oculos ?? false,
    tracosMarcantes: descricao.tracosMarcantes ?? null,
    roupasFrequentes: descricao.roupasFrequentes ?? null,
  };

  const temAvatares = lista.some((a) => a.imagem_url);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <Link
          href="/ludico"
          className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft aria-hidden="true" className="size-3" />
          Lúdico
        </Link>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {temAvatares ? `Avatar de ${membro.nome}` : `Vamos criar o avatar de ${membro.nome}`}
        </h1>
        <p className="text-sm text-muted-foreground">
          {origemWhatsapp
            ? "Trouxemos o que já sabemos. Confira, ajuste se quiser e gere quando estiver tudo certo."
            : [idade !== null ? `${idade} anos` : null, membro.perfil].filter(Boolean).join(" · ")}
        </p>
      </header>

      {temAvatares && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Avatares de {membro.nome}</CardTitle>
            <CardDescription>
              Toque em <strong>Usar este</strong> pra escolher qual avatar entra nas
              Histórias, Rotinas, Cronômetros e ilustrações.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AvataresGaleria avatares={lista} />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {temAvatares ? "Criar outro avatar" : "Criar o avatar"}
          </CardTitle>
          <CardDescription>
            Quanto mais específico, mais consistente o personagem fica entre as
            ilustrações. Estilo deliberadamente cartoon/aquarela — não foto-realista.
            O novo avatar já entra como o escolhido.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AvatarForm
            membroId={membro.id}
            nome={membro.nome}
            inicial={inicial}
            temAvatar={temAvatares}
            retomarHref={retomarHref}
            intencaoId={intencaoHistoriaId}
          />
        </CardContent>
      </Card>
    </div>
  );
}
