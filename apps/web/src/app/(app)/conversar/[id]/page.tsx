import { notFound } from "next/navigation";
import Link from "next/link";
import { BookOpen, ChevronLeft, ChevronRight, History } from "lucide-react";
import { loadFamilyContext } from "@/lib/auth/require-user";
import { RespostaMarkdown, limparRespostaKolo } from "@/components/resposta-markdown";
import { ofereceuPlano } from "@/lib/ia/marcadores";
import { pedeUmPlano } from "@/lib/ia/pedido-plano";
import { RespostaStreamer } from "./resposta-streamer";
import {
  checagemEspecialista,
  extrairOpcoesAyla,
  lerFeedbackEspecialista,
  situacoesComunsDoTema,
  temaAylaPorKey,
} from "@/lib/ayla/ayla-por-tema";
import { idadeAnos } from "@/lib/idade";
import {
  idadeDeclaradaNaConversa,
  idadeEfetivaDaConversa,
} from "@/lib/ayla/idade-conversa";
import { resumoConversaAnterior } from "@/lib/ayla/resumo-conversa";

// "Montar plano completo" roda uma chamada longa do Sonnet (server action
// criarPlanoDaConversa) nesta rota. Sem isso, a função do Vercel estourava o
// timeout padrão e o plano "quebrava" no meio. 300s = mesmo teto da história.
export const maxDuration = 300;

type ContextoInicial = {
  origem?: string;
  tema?: string;
};

/**
 * Conversa individual (P-EST-5 + P-EST-6):
 *   - Mensagens como LEITURA CORRIDA (sem Cards retangulares)
 *   - Distinção Você/Kolo via micro-label Eyebrow-style + tipografia
 *   - Continuar conversa: textarea inline, sem Card "Continuar" wrapper
 *
 * Backend, schema e routing entre skills permanecem intactos.
 */
export default async function ConversaPage(props: PageProps<"/conversar/[id]">) {
  const { id } = await props.params;
  const { supabase, family } = await loadFamilyContext();
  const familyId = family!.id;

  const { data: conversa } = await supabase
    .from("conversas")
    .select(
      "id, titulo, created_at, encerrada, membro_atipico_id, contexto_inicial, membros_atipicos(nome, data_nascimento)",
    )
    .eq("id", id)
    .eq("family_account_id", familyId)
    .maybeSingle();

  if (!conversa) notFound();

  const { data: mensagens } = await supabase
    .from("mensagens_skill")
    .select("id, papel, conteudo, skills_acionadas, metadata, created_at")
    .eq("conversa_id", conversa.id)
    .order("created_at", { ascending: true });

  const msgs = mensagens ?? [];
  const temResposta = msgs.some((m) => m.papel === "assistant");
  const temMensagemUsuario = msgs.some((m) => m.papel === "user");
  const ultima = msgs[msgs.length - 1];
  const feedbackDaUltima = lerFeedbackEspecialista(ultima?.metadata);
  const precisaResposta =
    ultima?.papel === "user" &&
    (!feedbackDaUltima || feedbackDaUltima.requer_resposta);

  // O botão "Montar plano" aparece quando a Kolo OFERECEU o plano na última
  // resposta (marcador) OU quando a própria mãe PEDIU o plano na última
  // mensagem dela — assim ela nunca fica presa esperando a IA decidir oferecer
  // (mesmo gatilho-por-pedido que a ponte do WhatsApp usa). Antes disso, a
  // conversa fica limpa.
  const ultimaResposta = [...msgs].reverse().find((m) => m.papel === "assistant");
  const ultimaMensagemMae = [...msgs].reverse().find((m) => m.papel === "user");
  const ultimaMensagemUsuario = ultimaMensagemMae
    ? String(ultimaMensagemMae.conteudo ?? "")
    : null;
  const planoOferecido =
    ofereceuPlano(ultimaResposta?.conteudo as string | undefined) ||
    pedeUmPlano(ultimaMensagemMae?.conteudo as string | undefined);

  const membrosRel = conversa.membros_atipicos as
    | { nome: string; data_nascimento: string | null }
    | { nome: string; data_nascimento: string | null }[]
    | null;
  const membro = membrosRel
    ? Array.isArray(membrosRel)
      ? membrosRel[0]
      : membrosRel
    : null;
  const membroNome = membro?.nome ?? null;
  const contexto = conversa.contexto_inicial as ContextoInicial | null;
  const especialista =
    contexto?.origem === "ayla_por_tema" && contexto.tema
      ? temaAylaPorKey(contexto.tema)
      : null;
  const opcoesResposta =
    especialista && ultimaResposta?.conteudo
      ? extrairOpcoesAyla(String(ultimaResposta.conteudo))
      : [];
  const respostasDaAyla = msgs.filter((m) => m.papel === "assistant").length;
  const idadePerfil = idadeAnos(membro?.data_nascimento ?? null);
  const idadeNaConversa = idadeDeclaradaNaConversa({
    textos: msgs
      .filter((m) => m.papel === "user")
      .map((m) => String(m.conteudo ?? "")),
    nome: membroNome,
  });
  const situacoesIniciais =
    especialista && !temMensagemUsuario
      ? situacoesComunsDoTema(
          especialista.key,
          idadeEfetivaDaConversa(idadePerfil, idadeNaConversa),
        )
      : [];
  const checagem =
    especialista && temMensagemUsuario && ultimaResposta && !precisaResposta
      ? checagemEspecialista(msgs)
      : null;
  let conversasAnteriores: Array<{
    id: string;
    resumo: string;
    created_at: string;
  }> = [];

  if (especialista && conversa.membro_atipico_id) {
    const { data: candidatas } = await supabase
      .from("conversas")
      .select("id, created_at, contexto_inicial")
      .eq("family_account_id", familyId)
      .eq("membro_atipico_id", conversa.membro_atipico_id)
      .order("created_at", { ascending: false })
      .limit(50);

    const conversasDoTema = (candidatas ?? [])
      .filter((candidata) => {
        if (candidata.id === conversa.id) return false;
        const contextoCandidata =
          candidata.contexto_inicial as ContextoInicial | null;
        return (
          contextoCandidata?.origem === "ayla_por_tema" &&
          contextoCandidata.tema === especialista.key
        );
      });
    const idsAnteriores = conversasDoTema.map((candidata) => candidata.id as string);
    const primeiraFalaPorConversa = new Map<string, string>();

    if (idsAnteriores.length > 0) {
      const { data: falas } = await supabase
        .from("mensagens_skill")
        .select("conversa_id, conteudo, created_at")
        .eq("family_account_id", familyId)
        .eq("papel", "user")
        .in("conversa_id", idsAnteriores)
        .order("created_at", { ascending: true });

      for (const fala of falas ?? []) {
        const conversaId = fala.conversa_id as string;
        if (!primeiraFalaPorConversa.has(conversaId)) {
          primeiraFalaPorConversa.set(conversaId, String(fala.conteudo ?? ""));
        }
      }
    }

    conversasAnteriores = conversasDoTema.map((candidata) => ({
        id: candidata.id as string,
        resumo: resumoConversaAnterior(
          primeiraFalaPorConversa.get(candidata.id as string),
        ),
        created_at: candidata.created_at as string,
      }));
  }

  return (
    <div className={especialista ? "mx-auto w-full max-w-4xl overflow-hidden rounded-[32px] bg-kolo-lilas-bg-2 shadow-xl" : "flex flex-col gap-10"}>
      <header
        className={especialista ? "flex flex-col gap-2 px-6 py-7 text-white md:px-9" : "flex flex-col gap-2"}
        style={especialista ? { backgroundColor: especialista.cor } : undefined}
      >
        <Link
          href={especialista ? "/ayla-por-tema" : "/estrategias"}
          className={especialista ? "flex w-fit items-center gap-1 text-sm text-white/80 hover:text-white" : "flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"}
        >
          <ChevronLeft aria-hidden="true" className="size-3" />
          Voltar
        </Link>
        <h1 className={especialista ? "mt-3 font-heading text-3xl text-white md:text-4xl" : "font-heading text-2xl text-foreground md:text-3xl"}>
          {conversa.titulo ?? (especialista ? `Ayla · ${especialista.nome}` : "Conversa")}
        </h1>
        {membroNome && (
          <p className={especialista ? "text-sm font-medium text-white/85" : "text-sm text-muted-foreground"}>
            {especialista ? especialista.subtitulo : `Sobre ${membroNome}`}
            {especialista && membroNome ? ` · Sobre ${membroNome}` : null}
          </p>
        )}
        {especialista && membroNome && (
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-start">
            <Link
              href={`/ayla-por-tema?retrato=${especialista.key}`}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-brand-purple-dark shadow-sm transition hover:bg-brand-yellow"
            >
              <BookOpen className="size-4" aria-hidden />
              O que a Ayla sabe sobre {membroNome}
            </Link>
            <details className="group w-full sm:w-auto">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center gap-2 rounded-full bg-white/15 px-4 py-2.5 text-sm font-bold text-white ring-1 ring-white/30 transition hover:bg-white/25 [&::-webkit-details-marker]:hidden">
                <History className="size-4" aria-hidden />
                Conversas anteriores ({conversasAnteriores.length})
              </summary>
              <div className="mt-2 max-h-72 overflow-y-auto rounded-2xl bg-white p-2 text-foreground shadow-xl sm:min-w-80">
                {conversasAnteriores.length > 0 ? (
                  <ul className="flex flex-col gap-1">
                    {conversasAnteriores.map((anterior) => (
                      <li key={anterior.id}>
                        <Link
                          href={`/conversar/${anterior.id}`}
                          className="flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm transition hover:bg-kolo-lilas-bg-2"
                        >
                          <span>
                            <span className="line-clamp-2 block font-semibold leading-snug text-foreground">
                              {anterior.resumo}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {formatarDataConversa(anterior.created_at)}
                            </span>
                          </span>
                          <ChevronRight className="size-4 shrink-0 text-brand-purple" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-3 py-2 text-sm text-muted-foreground">
                    Esta é a primeira conversa deste tema.
                  </p>
                )}
              </div>
            </details>
          </div>
        )}
      </header>

      <div className={especialista ? "flex flex-col gap-8 p-4 md:p-8" : "contents"}>

      <ul className="flex flex-col gap-8">
        {(mensagens ?? []).map((m) => (
          <li key={m.id} className={especialista && m.papel === "user" ? "ml-auto max-w-[88%]" : undefined}>
            {m.papel === "user" ? (
              <div className={especialista ? "rounded-3xl bg-brand-purple px-5 py-4 text-white shadow-sm" : undefined}>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  Você
                </span>
                <p className={`mt-2 whitespace-pre-wrap text-base leading-relaxed ${especialista ? "text-white/95" : "text-foreground/75"}`}>
                  {m.conteudo}
                </p>
              </div>
            ) : (
              <div className={especialista ? "rounded-3xl border border-white/70 bg-white px-5 py-5 shadow-sm md:px-7 md:py-6" : undefined}>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple">
                  {especialista ? "Ayla" : "Kolo"}
                </span>
                <RespostaMarkdown
                  texto={limparRespostaKolo(m.conteudo)}
                  className={especialista ? "mt-3 flex flex-col gap-5 text-[17px] leading-8 text-foreground" : "mt-2 flex flex-col gap-3 text-base text-foreground"}
                />
              </div>
            )}
          </li>
        ))}
      </ul>

      {/* Resposta em streaming → caixa de resposta → ações (abaixo). */}
      <RespostaStreamer
        conversaId={conversa.id}
        precisaResposta={precisaResposta}
        temResposta={temResposta}
        assistantCount={respostasDaAyla}
        planoOferecido={planoOferecido}
        assistantLabel={especialista ? "Ayla" : "Kolo"}
        atalhos={especialista && !temMensagemUsuario ? especialista.atalhos : []}
        opcoesResposta={opcoesResposta}
        situacoesIniciais={situacoesIniciais}
        checagem={checagem}
        especialistaVisual={Boolean(especialista)}
        ultimaMensagemUsuario={ultimaMensagemUsuario}
      />
      </div>
    </div>
  );
}

function formatarDataConversa(iso: string): string {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "Data não informada";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  }).format(data);
}
