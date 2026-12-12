"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Apple,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  Copy,
  Focus,
  HeartHandshake,
  MessageCircle,
  MoonStar,
  Pencil,
  PersonStanding,
  Sparkles,
  Sprout,
  Users,
  Waves,
  X,
  type LucideIcon,
} from "lucide-react";
import { TEMAS_AYLA, type TemaAyla } from "@/lib/ayla/ayla-por-tema";
import {
  OPCOES_COMO_INTERESSE_AJUDA,
  OPCOES_COMUNICACAO_ESSENCIAL,
  OPCOES_COMPREENSAO_ESSENCIAL,
  OPCOES_INTERACAO_ESSENCIAL,
  OPCOES_INTERESSES_ESSENCIAL,
  perfilEssencialCompleto,
  primeiraEtapaPendente,
  textoDoPerfilEssencial,
} from "@/lib/ayla/perfil-essencial-especialistas";
import {
  atualizarRetratoTema,
  iniciarConversaEspecialista,
  salvarPerfilEssencialEspecialistas,
} from "./actions";

const ICONES: Record<string, LucideIcon> = {
  apple: Apple,
  "book-open": BookOpen,
  "calendar-days": CalendarDays,
  copy: Copy,
  focus: Focus,
  "heart-handshake": HeartHandshake,
  "message-circle": MessageCircle,
  "moon-star": MoonStar,
  "person-standing": PersonStanding,
  sprout: Sprout,
  users: Users,
  waves: Waves,
};

type CardInfo = {
  tema: TemaAyla;
  disponivel: boolean;
  retrato: { texto: string; atualizadoEm: string | null };
};

export function AylaPorTemaClient({
  membroId,
  membroNome,
  perfilEssencial: perfilInicial,
  cards,
  retratoInicialKey = null,
}: {
  membroId: string | null;
  membroNome: string | null;
  perfilEssencial: import("@/lib/ayla/perfil-essencial-especialistas").PerfilEssencialEspecialistas;
  cards: CardInfo[];
  retratoInicialKey?: string | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [temaPendente, setTemaPendente] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [perfilEssencial, setPerfilEssencial] = useState(perfilInicial);
  const [editandoPerfil, setEditandoPerfil] = useState(false);
  const [cardsAtuais, setCardsAtuais] = useState(cards);
  const [retratoAberto, setRetratoAberto] = useState<CardInfo | null>(
    () => cards.find((card) => card.tema.key === retratoInicialKey) ?? null,
  );
  const perfilCompleto = perfilEssencialCompleto(perfilEssencial);

  function abrir(card: CardInfo) {
    if (!membroId || pending || !card.disponivel) return;
    setErro(null);
    setTemaPendente(card.tema.key);
    startTransition(async () => {
      const resultado = await iniciarConversaEspecialista({
        tema: card.tema.key,
        membroId,
      });
      if (!resultado.ok) {
        setErro(resultado.error);
        setTemaPendente(null);
        return;
      }
      router.push(`/conversar/${resultado.conversaId}`);
    });
  }

  const desenvolvimento = cardsAtuais.filter(
    (card) => card.tema.grupo === "desenvolvimento",
  );
  const bemEstar = cardsAtuais.filter((card) => card.tema.grupo === "bem_estar");

  return (
    <div className="flex flex-col gap-10">
      {erro && (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {erro}
        </p>
      )}
      {!membroId && (
        <p className="rounded-2xl border border-brand-yellow/40 bg-brand-yellow/10 px-4 py-3 text-sm text-brand-purple-dark">
          Cadastre uma pessoa no Perfil para começar uma conversa por tema.
        </p>
      )}

      {membroId && editandoPerfil ? (
        <PerfilEssencialCard
          membroId={membroId}
          membroNome={membroNome ?? "seu filho"}
          inicial={perfilEssencial}
          podeCancelar
          onCancelar={() => setEditandoPerfil(false)}
          onAtualizar={setPerfilEssencial}
          onConcluir={(perfil) => {
            setPerfilEssencial(perfil);
            setEditandoPerfil(false);
          }}
        />
      ) : membroId && perfilCompleto ? (
        <section className="relative overflow-hidden rounded-[28px] border border-brand-yellow/45 bg-white px-5 py-5 shadow-sm md:px-7">
          <span aria-hidden className="absolute inset-y-0 left-0 w-2 bg-brand-yellow" />
          <div className="flex flex-col gap-4 pl-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-brand-purple">
                Perfil Essencial
              </p>
              <h2 className="mt-1 font-heading text-xl text-foreground">
                A Ayla já sabe como orientar {membroNome ?? "seu filho"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Você só precisa atualizar quando alguma coisa mudar.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditandoPerfil(true)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-brand-yellow px-5 py-2.5 text-sm font-bold text-brand-purple-dark shadow-sm transition hover:brightness-95"
            >
              <Pencil className="size-4" aria-hidden />
              Ver e atualizar
            </button>
          </div>
        </section>
      ) : membroId ? (
        <section className="flex flex-col gap-3 rounded-2xl border border-brand-purple/10 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-foreground">
              Quer deixar as orientações mais pessoais?
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Adicione informações ao Perfil quando quiser. Isso não impede a conversa.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditandoPerfil(true)}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-brand-yellow px-5 py-2.5 text-sm font-bold text-brand-purple-dark"
          >
            <Pencil className="size-4" aria-hidden />
            Completar Perfil (opcional)
          </button>
        </section>
      ) : null}

      {membroId ? (
        <>
          <GrupoCards
            titulo="Desenvolvimento e habilidades"
            cards={desenvolvimento}
            abrir={abrir}
            membroId={membroId}
            pending={pending}
            temaPendente={temaPendente}
          />
          <GrupoCards
            titulo="Regulação e bem-estar"
            cards={bemEstar}
            abrir={abrir}
            membroId={membroId}
            pending={pending}
            temaPendente={temaPendente}
          />
        </>
      ) : null}

      {retratoAberto && membroId && (
        <RetratoDialog
          card={retratoAberto}
          perfil={perfilEssencial}
          membroId={membroId}
          membroNome={membroNome ?? "seu filho"}
          onFechar={() => setRetratoAberto(null)}
          onEditarPerfil={() => {
            setRetratoAberto(null);
            setEditandoPerfil(true);
          }}
          onAtualizarTema={(texto, atualizadoEm) => {
            setCardsAtuais((atuais) =>
              atuais.map((card) =>
                card.tema.key === retratoAberto.tema.key
                  ? { ...card, retrato: { texto, atualizadoEm } }
                  : card,
              ),
            );
            setRetratoAberto((atual) =>
              atual ? { ...atual, retrato: { texto, atualizadoEm } } : null,
            );
          }}
        />
      )}
    </div>
  );
}

function PerfilEssencialCard({
  membroId,
  membroNome,
  inicial,
  podeCancelar,
  onCancelar,
  onAtualizar,
  onConcluir,
}: {
  membroId: string;
  membroNome: string;
  inicial: import("@/lib/ayla/perfil-essencial-especialistas").PerfilEssencialEspecialistas;
  podeCancelar: boolean;
  onCancelar: () => void;
  onAtualizar: (
    perfil: import("@/lib/ayla/perfil-essencial-especialistas").PerfilEssencialEspecialistas,
  ) => void;
  onConcluir: (
    perfil: import("@/lib/ayla/perfil-essencial-especialistas").PerfilEssencialEspecialistas,
  ) => void;
}) {
  const [perfil, setPerfil] = useState(inicial);
  const [etapa, setEtapa] = useState(
    perfilEssencialCompleto(inicial) ? 0 : primeiraEtapaPendente(inicial),
  );
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const etapas = [
    {
      titulo: `Como ${membroNome} se comunica hoje?`,
      apoio: "Marque todas as formas que aparecem no cotidiano.",
      campo: "comunicacao" as const,
      opcoes: OPCOES_COMUNICACAO_ESSENCIAL,
      valores: perfil.comunicacao,
    },
    {
      titulo: `Como ${membroNome} costuma compreender melhor?`,
      apoio: "Isso ajuda a Ayla a escolher palavras, demonstrações e apoios.",
      campo: "compreensao" as const,
      opcoes: OPCOES_COMPREENSAO_ESSENCIAL,
      valores: perfil.compreensao,
    },
    {
      titulo: `Como ${membroNome} entra na interação?`,
      apoio:
        "Não é sobre obedecer. É como percebe um chamado, responde e consegue sustentar a troca.",
      campo: "interacao" as const,
      opcoes: OPCOES_INTERACAO_ESSENCIAL,
      valores: perfil.interacao,
    },
  ];
  const atual = etapas[etapa];
  const progresso = ((etapa + 1) / 4) * 100;

  function alternar(campo: "comunicacao" | "compreensao" | "interacao", valor: string) {
    setPerfil((anterior) => {
      const lista = anterior[campo];
      const descoberta = valor.includes("descobrindo");
      const proximos = descoberta
        ? [valor]
        : lista.includes(valor)
          ? lista.filter((item) => item !== valor)
          : [...lista.filter((item) => !item.includes("descobrindo")), valor];
      return { ...anterior, [campo]: proximos };
    });
  }

  function alternarInteresse(valor: string) {
    setPerfil((anterior) => {
      const descoberta = valor.includes("descobrindo");
      const proximos = descoberta
        ? [valor]
        : anterior.interesses.includes(valor)
          ? anterior.interesses.filter((item) => item !== valor)
          : [...anterior.interesses.filter((item) => !item.includes("descobrindo")), valor];
      return { ...anterior, interesses: proximos };
    });
  }

  function alternarComoAjuda(valor: string) {
    setPerfil((anterior) => ({
      ...anterior,
      como_interesse_ajuda: anterior.como_interesse_ajuda.includes(valor)
        ? anterior.como_interesse_ajuda.filter((item) => item !== valor)
        : [...anterior.como_interesse_ajuda, valor],
    }));
  }

  async function salvarEtapa() {
    setErro(null);
    setSalvando(true);
    const resultado =
      etapa < 3 && atual
        ? await salvarPerfilEssencialEspecialistas({
            membroId,
            campo: atual.campo,
            valores: perfil[atual.campo],
          })
        : await salvarPerfilEssencialEspecialistas({
            membroId,
            campo: "interesses",
            valores: perfil.interesses.length
              ? perfil.interesses
              : [perfil.outro_interesse],
            outroInteresse: perfil.outro_interesse,
            interessePrincipal: perfil.interesse_principal,
            comoAjuda: perfil.como_interesse_ajuda,
          });
    setSalvando(false);
    if (!resultado.ok) {
      setErro(resultado.error);
      return;
    }
    const salvo = { ...perfil, atualizado_em: resultado.atualizadoEm };
    setPerfil(salvo);
    onAtualizar(salvo);
    if (etapa === 3) onConcluir(salvo);
    else setEtapa((valor) => (Math.min(3, valor + 1) as 0 | 1 | 2 | 3));
  }

  const podeAvancar =
    etapa === 3
      ? perfil.interesses.length > 0 || Boolean(perfil.outro_interesse.trim())
      : Boolean(atual?.valores.length);

  return (
    <section className="relative overflow-hidden rounded-[32px] border border-brand-yellow/50 bg-white p-6 shadow-lg md:p-9">
      <span aria-hidden className="absolute inset-x-0 top-0 h-2 bg-brand-yellow" />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple">
            Antes de começar · {etapa + 1} de 4
          </p>
          <h2 className="mt-2 font-heading text-2xl text-foreground md:text-3xl">
            Um retrato rápido de {membroNome}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Isso orienta as atividades e o jeito de falar. Você responde uma vez e atualiza somente se quiser.
          </p>
        </div>
        {podeCancelar && (
          <button
            type="button"
            onClick={onCancelar}
            className="rounded-full p-2 text-muted-foreground hover:bg-foreground/5"
            aria-label="Fechar atualização"
          >
            <X className="size-5" aria-hidden />
          </button>
        )}
      </div>
      <div className="mt-5 h-2 overflow-hidden rounded-full bg-brand-purple/10">
        <span
          className="block h-full rounded-full bg-brand-yellow transition-all"
          style={{ width: `${progresso}%` }}
        />
      </div>

      {etapa < 3 && atual ? (
        <div className="mt-7">
          <h3 className="text-lg font-semibold text-foreground">{atual.titulo}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{atual.apoio}</p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {atual.opcoes.map((opcao) => {
              const selecionada = atual.valores.includes(opcao);
              return (
                <EscolhaPill
                  key={opcao}
                  selecionada={selecionada}
                  onClick={() => alternar(atual.campo, opcao)}
                >
                  {opcao}
                </EscolhaPill>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mt-7 flex flex-col gap-6">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              Quais são os interesses de {membroNome} hoje?
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Marque quantos quiser. Gostar de algo e esse interesse ajudar são informações diferentes.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {OPCOES_INTERESSES_ESSENCIAL.map((opcao) => (
                <EscolhaPill
                  key={opcao}
                  selecionada={perfil.interesses.includes(opcao)}
                  onClick={() => alternarInteresse(opcao)}
                >
                  {opcao}
                </EscolhaPill>
              ))}
            </div>
            <label className="mt-4 block text-sm font-semibold text-foreground">
              Outro interesse
              <input
                value={perfil.outro_interesse}
                onChange={(evento) =>
                  setPerfil((anterior) => ({
                    ...anterior,
                    outro_interesse: evento.target.value,
                  }))
                }
                placeholder="Conte com suas palavras"
                className="mt-2 w-full rounded-2xl border border-foreground/10 px-4 py-3 font-normal outline-none focus:border-brand-purple/40"
              />
            </label>
          </div>
          <div className="rounded-3xl border border-brand-yellow/45 bg-brand-yellow/[0.10] p-5">
            <label className="block text-sm font-semibold text-foreground">
              Qual interesse mais ajuda a envolver {membroNome} hoje?
              <input
                value={perfil.interesse_principal}
                onChange={(evento) =>
                  setPerfil((anterior) => ({
                    ...anterior,
                    interesse_principal: evento.target.value,
                  }))
                }
                placeholder="Ex.: dinossauros, água, uma música específica"
                className="mt-2 w-full rounded-2xl border border-brand-yellow-dark/25 bg-white px-4 py-3 font-normal outline-none focus:border-brand-purple/40"
              />
            </label>
            <p className="mt-4 text-sm font-semibold text-foreground">Como costuma ajudar?</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {OPCOES_COMO_INTERESSE_AJUDA.map((opcao) => (
                <EscolhaPill
                  key={opcao}
                  selecionada={perfil.como_interesse_ajuda.includes(opcao)}
                  onClick={() => alternarComoAjuda(opcao)}
                  amarelo
                >
                  {opcao}
                </EscolhaPill>
              ))}
            </div>
          </div>
        </div>
      )}

      {erro && <p className="mt-5 text-sm text-destructive">{erro}</p>}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-foreground/[0.07] pt-5">
        <button
          type="button"
          onClick={() => setEtapa((valor) => (Math.max(0, valor - 1) as 0 | 1 | 2 | 3))}
          disabled={etapa === 0 || salvando}
          className="text-sm font-semibold text-brand-purple disabled:invisible"
        >
          Voltar
        </button>
        <button
          type="button"
          onClick={() => void salvarEtapa()}
          disabled={!podeAvancar || salvando}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-yellow px-6 py-3 text-sm font-bold text-brand-purple-dark shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {salvando ? "Salvando…" : etapa === 3 ? "Concluir retrato" : "Salvar e continuar"}
          {!salvando && <ArrowRight className="size-4" aria-hidden />}
        </button>
      </div>
    </section>
  );
}

function EscolhaPill({
  selecionada,
  onClick,
  amarelo = false,
  children,
}: {
  selecionada: boolean;
  onClick: () => void;
  amarelo?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selecionada}
      onClick={onClick}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2.5 text-left text-sm font-medium transition ${
        selecionada
          ? amarelo
            ? "border-brand-yellow-dark bg-brand-yellow text-brand-purple-dark shadow-sm"
            : "border-brand-purple bg-brand-purple text-white shadow-sm"
          : "border-foreground/10 bg-white text-foreground hover:border-brand-purple/35 hover:bg-brand-purple/[0.04]"
      }`}
    >
      {selecionada && <Check className="size-3.5 shrink-0" aria-hidden />}
      {children}
    </button>
  );
}

function GrupoCards({
  titulo,
  cards,
  abrir,
  membroId,
  pending,
  temaPendente,
}: {
  titulo: string;
  cards: CardInfo[];
  abrir: (card: CardInfo) => void;
  membroId: string | null;
  pending: boolean;
  temaPendente: string | null;
}) {
  return (
    <section aria-labelledby={`grupo-${titulo}`}>
      <div className="mb-4 flex items-center gap-3">
        <span aria-hidden className="h-1 w-9 rounded-full bg-brand-yellow" />
        <h2 id={`grupo-${titulo}`} className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
          {titulo}
        </h2>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = ICONES[card.tema.icone] ?? Sparkles;
          const carregando = pending && temaPendente === card.tema.key;
          const disabled = !membroId || !card.disponivel || pending;
          return (
            <li key={card.tema.key}>
              <button
                type="button"
                onClick={() => abrir(card)}
                disabled={disabled}
                aria-label={`${carregando ? "Abrindo" : "Iniciar nova conversa sobre"} ${card.tema.nome}`}
                className="group relative flex min-h-60 w-full flex-col overflow-hidden rounded-[28px] p-6 text-left text-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0 disabled:hover:shadow-sm"
                style={{ backgroundColor: card.tema.cor }}
              >
                <span className="flex size-11 items-center justify-center rounded-2xl bg-white/18 ring-1 ring-white/25">
                  <Icon className="size-6" strokeWidth={1.8} aria-hidden />
                </span>
                <span className="mt-5 font-heading text-2xl leading-none">{card.tema.nome}</span>
                <span className="mt-1 text-sm font-semibold text-white/90">{card.tema.subtitulo}</span>
                <span className="mt-3 max-w-[28ch] text-sm leading-relaxed text-white/82">{card.tema.ajuda}</span>
                <span className="mt-auto flex items-center justify-between gap-3 pt-5 text-xs font-bold uppercase tracking-[0.11em]">
                  <span>
                    {!card.disponivel
                      ? "Skill ainda não ativa"
                      : carregando
                        ? "Abrindo…"
                        : "Iniciar nova conversa"}
                  </span>
                  {card.disponivel && <ArrowRight className="size-4" aria-hidden />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function RetratoDialog({
  card,
  perfil,
  membroId,
  membroNome,
  onFechar,
  onEditarPerfil,
  onAtualizarTema,
}: {
  card: CardInfo;
  perfil: import("@/lib/ayla/perfil-essencial-especialistas").PerfilEssencialEspecialistas;
  membroId: string;
  membroNome: string;
  onFechar: () => void;
  onEditarPerfil: () => void;
  onAtualizarTema: (texto: string, atualizadoEm: string) => void;
}) {
  const [editando, setEditando] = useState(false);
  const [texto, setTexto] = useState(card.retrato.texto);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const resumo = useMemo(
    () => textoDoPerfilEssencial(perfil).split("\n").filter(Boolean),
    [perfil],
  );
  const observacoesTema = useMemo(() => {
    const compartilhadas = new Set(resumo.map(normalizarBullet));
    return texto
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean)
      .filter((item) => !compartilhadas.has(normalizarBullet(item)));
  }, [resumo, texto]);

  async function salvarTema() {
    setSalvando(true);
    setErro(null);
    const resultado = await atualizarRetratoTema({
      membroId,
      tema: card.tema.key,
      texto,
    });
    setSalvando(false);
    if (!resultado.ok) {
      setErro(resultado.error);
      return;
    }
    onAtualizarTema(texto.trim(), resultado.atualizadoEm);
    setEditando(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-brand-purple-dark/45 p-0 backdrop-blur-sm sm:items-center sm:p-5">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="retrato-titulo"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[32px] bg-kolo-creme p-5 shadow-2xl sm:rounded-[32px] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-brand-purple">
              Memória deste tema
            </p>
            <h2 id="retrato-titulo" className="mt-1 font-heading text-3xl text-foreground">
              O que a Ayla sabe sobre {membroNome}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{card.tema.nome}</p>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="rounded-full bg-white p-2 text-muted-foreground shadow-sm"
            aria-label="Fechar retrato"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <div className="mt-6 rounded-3xl border border-brand-yellow/50 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-full bg-brand-yellow text-brand-purple-dark">
              <Check className="size-4" aria-hidden />
            </span>
            <h3 className="font-semibold text-foreground">
              Informações compartilhadas entre especialistas
            </h3>
          </div>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-foreground/80">
            {resumo.map((item) => (
              <li key={item} className="flex gap-2">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-yellow-dark" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onEditarPerfil}
            className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-purple"
          >
            <Pencil className="size-4" aria-hidden />
            Atualizar informações
          </button>
        </div>

        <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold text-foreground">
              Observações de {card.tema.nome}
            </h3>
            {card.retrato.atualizadoEm && (
              <span className="rounded-full bg-brand-yellow/20 px-3 py-1 text-xs font-semibold text-brand-purple-dark">
                Atualizado {formatarData(card.retrato.atualizadoEm)}
              </span>
            )}
          </div>
          {editando ? (
            <>
              <textarea
                rows={8}
                value={texto}
                onChange={(evento) => setTexto(evento.target.value)}
                className="mt-4 w-full resize-y rounded-2xl border border-brand-purple/15 px-4 py-3 text-sm leading-6 outline-none focus:border-brand-purple/45"
                placeholder="Conte o que é importante a Ayla saber neste tema."
              />
              {erro && <p className="mt-2 text-sm text-destructive">{erro}</p>}
              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button type="button" onClick={() => setEditando(false)} className="rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground">
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => void salvarTema()}
                  disabled={salvando}
                  className="rounded-full bg-brand-yellow px-5 py-2.5 text-sm font-bold text-brand-purple-dark disabled:opacity-50"
                >
                  {salvando ? "Salvando…" : "Salvar atualização"}
                </button>
              </div>
            </>
          ) : (
            <>
              {observacoesTema.length > 0 ? (
                <ul className="mt-3 space-y-2 text-sm leading-6 text-foreground/80">
                  {observacoesTema.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-purple" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm leading-6 text-foreground/80">
                  {texto.trim()
                    ? "As observações deste tema já aparecem nas informações compartilhadas acima."
                    : "Ainda não há observações registradas neste tema. As situações que você confirmar e as descobertas das conversas vão construir este retrato."}
                </p>
              )}
              <button
                type="button"
                onClick={() => setEditando(true)}
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-purple"
              >
                <Pencil className="size-4" aria-hidden />
                Atualizar este tema
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function formatarData(iso: string): string {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "recentemente";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(data);
}

function normalizarBullet(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function cardsAylaPorTemaVazios(): CardInfo[] {
  return TEMAS_AYLA.map((tema) => ({
    tema,
    disponivel: false,
    retrato: { texto: "", atualizadoEm: null },
  }));
}
