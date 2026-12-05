import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { loadFamilyContext } from "@/lib/auth/require-user";
import { RespostaMarkdown, limparRespostaKolo } from "@/components/resposta-markdown";
import { ofereceuPlano } from "@/lib/ia/marcadores";
import { pedeUmPlano } from "@/lib/ia/pedido-plano";
import { RespostaStreamer } from "./resposta-streamer";
import {
  checagemEspecialista,
  opcoesEspecialistaParaTurno,
  lerFeedbackEspecialista,
  situacoesComunsDoTema,
  temaAylaPorKey,
} from "@/lib/ayla/ayla-por-tema";
import { idadeAnos } from "@/lib/idade";

// "Montar plano completo" roda uma chamada longa do Sonnet (server action
// criarPlanoDaConversa) nesta rota. Sem isso, a função do Vercel estourava o
// timeout padrão e o plano "quebrava" no meio. 300s = mesmo teto da história.
export const maxDuration = 300;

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
  const contexto = conversa.contexto_inicial as {
    origem?: string;
    tema?: string;
  } | null;
  const especialista =
    contexto?.origem === "ayla_por_tema" && contexto.tema
      ? temaAylaPorKey(contexto.tema)
      : null;
  const respostasDaAyla = msgs.filter((m) => m.papel === "assistant").length;
  const opcoesResposta =
    especialista && ultimaResposta?.conteudo
      ? opcoesEspecialistaParaTurno(String(ultimaResposta.conteudo), respostasDaAyla)
      : [];
  const mensagensDaFamilia = msgs.filter((m) => m.papel === "user").length;
  const situacoesIniciais =
    especialista && !temMensagemUsuario
      ? situacoesComunsDoTema(
          especialista.key,
          idadeAnos(membro?.data_nascimento ?? null),
        )
      : [];
  const checagem =
    especialista && ultimaResposta && !precisaResposta
      ? checagemEspecialista(msgs)
      : null;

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
        userCount={mensagensDaFamilia}
        planoOferecido={planoOferecido}
        assistantLabel={especialista ? "Ayla" : "Kolo"}
        atalhos={especialista && !temMensagemUsuario ? especialista.atalhos : []}
        opcoesResposta={opcoesResposta}
        situacoesIniciais={situacoesIniciais}
        checagem={checagem}
        especialistaVisual={Boolean(especialista)}
      />
      </div>
    </div>
  );
}
