"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { criarRotinaVisual } from "./actions";
import { passosDoTexto } from "@/lib/ludico/interesses";

/**
 * A FÓRMULA ÚNICA da Rotina Visual, no percurso do ludico5 (tela roxa, uma
 * etapa por vez). O modelo preenche os passos; "Do zero" deixa a família
 * escrever. não se pergunta o tipo — é sempre uma sequência.
 *
 * Uma rotina visual também prepara a criança pra uma experiência, não só
 * representa a agenda do dia.
 *
 * Sem horário: era a maior fonte de rotina barrada, e a mãe não precisa saber a
 * que horas nada acontece pra a criança entender a ordem.
 */

const MODELOS: { emoji: string; nome: string; passos: string[] }[] = [
  { emoji: "🏫", nome: "Dia de escola", passos: ["Acordar", "Café da manhã", "Escovar os dentes", "Ir para a escola"] },
  {
    emoji: "🦷",
    nome: "Ida ao dentista",
    passos: ["Sair de casa", "Sala de espera", "Sentar na cadeira", "Abrir a boca", "Voltar para casa"],
  },
  { emoji: "🦁", nome: "Passeio", passos: ["Sair de casa", "Chegar ao zoológico", "Ver a cobra", "Lanchar", "Voltar para casa"] },
  { emoji: "✏️", nome: "Hora da lição", passos: ["Brincar", "Aviso do sapinho", "Lição", "Brincar de novo"] },
];

const EXEMPLO = [
  "Estou em casa",
  "Coloco o sapato",
  "Vou de carro até o dentista",
  "Chego ao consultório",
  "Espero minha vez",
  "Entro na sala do dentista",
  "Sento na cadeira",
  "Abro a boca para o dentista olhar",
  "O dentista cuida dos meus dentes",
  "Termino e vou embora",
  "Volto para casa",
];
/**
 * O exemplo começa FECHADO. Onze passos abertos dominam a tela e fazem a
 * criação parecer trabalho — quem já sabe o que quer escrever passa direto,
 * quem não sabe abre e entende que a rotina visual também prepara pra uma
 * experiência, não só representa a agenda do dia.
 */
const LINHAS_INICIAIS = 4;

/**
 * Sugestões pra quem não tem interesse registrado no perfil — ou tem, mas
 * quer outro. Não é catálogo nem categoria: tema é só uma instrução visual, e
 * "princesas" não é mais especial que "dinossauros".
 */
const TEMAS_POPULARES = [
  "Princesas",
  "Dinossauros",
  "Animais",
  "Futebol",
  "Espaço",
  "Carros",
  "Super-heróis",
  "Natureza",
];

export function CriarRotinaVisual({
  membroId,
  nomeMembro,
  interesses,
  temAvatar,
  avatarUrl,
}: {
  membroId: string;
  nomeMembro: string;
  /** Interesses reais DESTA criança. Vazio = só "outro tema". */
  interesses: string[];
  temAvatar: boolean;
  /** Miniatura do personagem já criado, quando existe. */
  avatarUrl?: string | null;
}) {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [linhas, setLinhas] = useState<string[]>(() => Array(LINHAS_INICIAIS).fill(""));
  const [tema, setTema] = useState("");
  const [temaLivre, setTemaLivre] = useState("");
  const [usarAvatar, setUsarAvatar] = useState(temAvatar);
  const [verExemplo, setVerExemplo] = useState(false);
  const [etapa, setEtapa] = useState(0);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, iniciar] = useTransition();

  const passos = useMemo(() => linhas.map((l) => l.trim()).filter(Boolean), [linhas]);
  const avatarHref = `/configuracoes/avatar/${membroId}?retomar=${encodeURIComponent("/ludico/rotinas")}`;

  /**
   * Os interesses REAIS da criança vêm primeiro — é o que faz o cartão ter a
   * cara dela. Os populares entram depois, pra quem não tem nada registrado
   * não ficar diante de um campo vazio. Sem repetir o que já apareceu.
   */
  const sugestoes = useMemo(() => {
    const vistos = new Set(interesses.map((i) => i.toLowerCase()));
    return [...interesses, ...TEMAS_POPULARES.filter((t) => !vistos.has(t.toLowerCase()))].slice(0, 9);
  }, [interesses]);
  const podeGerar = passos.length > 0 && !enviando;
  const noFim = (etapa === 2 && usarAvatar) || etapa === 3;
  const total = usarAvatar ? 3 : 4;

  /**
   * A mãe cola um bloco — foi o que ela fez em todos os testes reais. Colar em
   * uma linha espalha nas linhas seguintes em vez de virar um parágrafo só.
   */
  function escrever(i: number, valor: string) {
    const partes = passosDoTexto(valor);
    setLinhas((atual) => {
      const novo = [...atual];
      if (partes.length > 1) {
        novo.splice(i, 1, ...partes);
      } else {
        novo[i] = valor;
      }
      while (novo.length && novo[novo.length - 1]?.trim() === "" && novo.length > i + 2) novo.pop();
      if (novo[novo.length - 1]?.trim() !== "") novo.push("");
      return novo;
    });
  }

  function gerar() {
    if (!podeGerar) return;
    setErro(null);
    const temaFinal = (tema === "__outro" ? temaLivre : tema).trim();
    iniciar(async () => {
      const r = await criarRotinaVisual({
        membroAtipicoId: membroId,
        nome: nome.trim(),
        passos,
        tema: temaFinal,
        usarAvatar: temAvatar && usarAvatar,
      });
      if (!r.ok) {
        setErro(r.error);
        return;
      }
      router.push(`/ludico/rotinas/${r.rotinaId}`);
    });
  }

  function escolherModelo(passosModelo: string[]) {
    setLinhas([...passosModelo, ""]);
    setNome("");
    setEtapa(1);
  }

  function voltar() {
    if (etapa === 0) {
      router.push("/ludico");
      return;
    }
    setEtapa((atual) => Math.max(0, atual - 1));
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-3rem)] min-w-0 w-full max-w-[1100px] flex-col">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={voltar}
          aria-label={etapa === 0 ? "Voltar ao Lúdico" : "Voltar à etapa anterior"}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-white/15 text-xl text-white transition-colors hover:bg-white/25"
        >
          ←
        </button>
        <div className="min-w-0">
          <b className="block truncate font-heading text-xl text-white">Nova rotina</b>
          <span className="text-sm text-white/80">Passo {Math.min(etapa + 1, total)} de {total}</span>
        </div>
      </header>

      {!temAvatar ? (
        <aside className="mx-auto mt-3 flex w-full max-w-2xl flex-wrap items-center gap-3 rounded-3xl border border-white/25 bg-white/12 p-3 text-white shadow-lg backdrop-blur-sm">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-2xl text-[#6A1FB0]" aria-hidden>✦</span>
          <p className="min-w-44 flex-1 text-sm leading-snug text-white/90">
            <strong className="block text-white">Quer {nomeMembro || "a criança"} nos cartões?</strong>
            Crie o personagem uma vez. A rotina continua disponível mesmo sem ele.
          </p>
          <Link href={avatarHref} className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#F5B50E] px-4 text-sm font-extrabold text-[#1E1433] shadow-md">
            Criar avatar{nomeMembro ? ` de ${nomeMembro}` : ""}
          </Link>
        </aside>
      ) : null}

      <div className="mx-auto mt-3 grid w-full max-w-2xl gap-1.5" style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }} aria-hidden>
        {Array.from({ length: total }, (_, k) => (
          <i key={k} className={k <= etapa ? "h-1.5 rounded-full bg-[#F5B50E]" : "h-1.5 rounded-full bg-white/25"} />
        ))}
      </div>

      <div className="mx-auto flex min-w-0 w-full max-w-2xl flex-1 flex-col justify-start gap-4 py-8 md:justify-center md:py-12">

      {etapa === 0 && (
        <section className="flex min-w-0 flex-col gap-4">
          <h2 className="px-2 text-center font-heading text-3xl font-semibold leading-tight md:text-4xl">Que rotina vamos montar?</h2>
          <div className="grid min-w-0 grid-cols-2 gap-3">
            {MODELOS.map((m) => (
              <button
                key={m.nome}
                type="button"
                onClick={() => escolherModelo(m.passos)}
                aria-label={`${m.nome}, ${m.passos.length} passos`}
                className={`flex min-h-11 min-w-0 flex-col items-center gap-1 rounded-3xl border-4 bg-white px-2 py-4 text-center text-[#1E1433] transition-transform hover:-translate-y-0.5 sm:px-3 ${m.nome === "Passeio" ? "border-[#F5B50E]" : "border-transparent"}`}
              >
                <span className="text-4xl" aria-hidden>{m.emoji}</span>
                <b className="text-[17px]">{m.nome}</b>
                <small className="text-[13px] text-[#62586F]">{m.passos.length} passos</small>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setLinhas(["", "", ""]);
                setEtapa(1);
              }}
              className="flex min-h-11 min-w-0 flex-col items-center gap-1 rounded-3xl border-4 border-transparent bg-white px-2 py-4 text-center text-[#1E1433] sm:px-3"
            >
              <span className="text-4xl" aria-hidden>＋</span>
              <b className="text-[17px]">Do zero</b>
              <small className="text-[13px] text-[#62586F]">Eu escrevo os passos</small>
            </button>
          </div>
        </section>
      )}

      <section className={etapa === 1 ? "flex flex-col gap-3" : "hidden"}>
        <h2 className="text-center font-heading text-3xl font-semibold">Os passos, na ordem</h2>
        <div className="rounded-3xl bg-white p-3.5 text-[#1E1433]">
          <label htmlFor="rv-nome" className="text-sm font-semibold">Como vamos chamar? <span className="font-normal text-[#62586F]">(opcional)</span></label>
          <input
            id="rv-nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex.: Dia do dentista"
            maxLength={80}
            className="mt-1 w-full rounded-xl border border-[#E8DFD1] px-3 py-2 text-[15px]"
          />
          <div className="mt-3 flex flex-col gap-2">
            {linhas.map((valor, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-6 shrink-0 text-sm font-bold text-[#6A1FB0]">{i + 1}</span>
                <input
                  value={valor}
                  onChange={(e) => escrever(i, e.target.value)}
                  onPaste={(e) => {
                    const texto = e.clipboardData.getData("text/plain");
                    if (passosDoTexto(texto).length <= 1) return;
                    e.preventDefault();
                    const campo = e.currentTarget;
                    const inicio = campo.selectionStart ?? campo.value.length;
                    const fim = campo.selectionEnd ?? inicio;
                    escrever(i, campo.value.slice(0, inicio) + texto + campo.value.slice(fim));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const proximo = document.getElementById(`rv-passo-${i + 1}`);
                      if (proximo instanceof HTMLInputElement) proximo.focus();
                    }
                  }}
                  id={`rv-passo-${i}`}
                  maxLength={120}
                  placeholder={i === 0 ? "Estou em casa" : ""}
                  aria-label={`Passo ${i + 1}`}
                  className="min-h-11 flex-1 bg-transparent text-[15px] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Tirar"
                  onClick={() => setLinhas((atual) => (atual.length <= 1 ? atual : atual.filter((_, j) => j !== i)))}
                  className="inline-flex size-11 items-center justify-center rounded-full text-[#62586F]"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setLinhas((a) => [...a, ""])} className="mt-2 min-h-11 font-semibold text-[#6A1FB0]">
            + Adicionar passo
          </button>
        </div>
        {!verExemplo ? (
          <button type="button" onClick={() => setVerExemplo(true)} className="min-h-11 w-fit text-sm font-semibold text-[#F5B50E]">
            Ver exemplo · Dia do dentista →
          </button>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#F5B50E] bg-white/10 p-4">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#F5B50E]">Exemplo · Dia do dentista</p>
            <ol className="mt-2 flex flex-col gap-1 text-[15px]">
              {EXEMPLO.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ol>
            <p className="mt-2 text-sm italic text-white/80">
              Uma rotina visual também prepara {nomeMembro || "a criança"} pra uma experiência —
              não é só a agenda do dia.
            </p>
            <button type="button" onClick={() => setVerExemplo(false)} className="min-h-11 text-sm font-semibold text-[#F5B50E]">
              Fechar exemplo
            </button>
          </div>
        )}
        <button
          type="button"
          disabled={passos.length < 2}
          onClick={() => setEtapa(2)}
          className="min-h-11 rounded-full bg-white/15 font-bold disabled:opacity-45"
        >
          {passos.length < 2 ? "Adicione pelo menos 2 passos" : "Próximo"}
        </button>
      </section>

      {etapa === 2 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-center font-heading text-3xl font-semibold">Quem aparece nos cartões?</h2>
          {/* QUEM APARECE NOS CARTÕES — decisão diferente do tema (que é o cenário).
              "Avatar" é palavra do produto, não da família. */}
          {temAvatar ? (
            <div className="flex flex-col gap-3">
              <p className="text-center text-[15px] font-semibold">
                Quer que {nomeMembro || "a criança"} apareça nos cartões?
              </p>
              <button
                type="button"
                onClick={() => setUsarAvatar(true)}
                className={`grid min-h-11 grid-cols-[56px_1fr] items-center gap-x-3 rounded-3xl border-4 bg-white p-4 text-left text-[#1E1433] ${usarAvatar ? "border-[#F5B50E]" : "border-transparent"}`}
              >
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarUrl} alt="" className="size-14 rounded-2xl object-cover" />
                ) : (
                  <span className="text-center text-3xl">✦</span>
                )}
                <span>
                  <b className="block text-[19px]">Sim, usar {nomeMembro || "a criança"} como personagem</b>
                  <small className="text-[#62586F]">Ajuda a se reconhecer.</small>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setUsarAvatar(false)}
                className={`min-h-11 rounded-3xl border-4 bg-white p-4 text-left text-[#1E1433] ${!usarAvatar ? "border-[#F5B50E]" : "border-transparent"}`}
              >
                <b className="block text-[19px]">Personagens de um tema</b>
                <small className="text-[#62586F]">Bichos, princesas, dinossauros…</small>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="rounded-3xl bg-white p-4 text-[#1E1433]">
                Quer que {nomeMembro || "a criança"} seja personagem dos cartões?{" "}
                <Link href={avatarHref} className="font-semibold text-[#6A1FB0]">
                  Criar personagem {nomeMembro ? `d${nomeMembro.endsWith("a") ? "a" : "o"} ${nomeMembro}` : ""} →
                </Link>
              </p>
              <button
                type="button"
                onClick={() => setUsarAvatar(false)}
                className="min-h-11 rounded-3xl border-4 border-[#F5B50E] bg-white p-4 text-left text-[#1E1433]"
              >
                <b className="block">Personagens de um tema</b>
                <small className="text-[#62586F]">Bichos, princesas, dinossauros…</small>
              </button>
            </div>
          )}
          {!usarAvatar && (
            <button type="button" onClick={() => setEtapa(3)} className="min-h-11 rounded-full bg-white/15 font-bold">
              Próximo
            </button>
          )}
          <button type="button" onClick={() => setEtapa(1)} className="min-h-11 text-sm text-white/80">
            ← Voltar aos passos
          </button>
        </section>
      )}

      {etapa === 3 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-center font-heading text-3xl font-semibold">Qual tema?</h2>
          <div className="flex flex-wrap gap-2">
            {sugestoes.map((it) => (
              <button
                key={it}
                type="button"
                aria-pressed={tema === it}
                onClick={() => setTema(tema === it ? "" : it)}
                className={tema === it ? "min-h-11 rounded-full bg-[#F5B50E] px-4 font-semibold text-[#1E1433]" : "min-h-11 rounded-full bg-white px-4 text-[#1E1433]"}
              >
                {it}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={tema === "__outro"}
              onClick={() => setTema(tema === "__outro" ? "" : "__outro")}
              className={tema === "__outro" ? "min-h-11 rounded-full bg-[#F5B50E] px-4 font-semibold text-[#1E1433]" : "min-h-11 rounded-full bg-white px-4 text-[#1E1433]"}
            >
              Outro tema
            </button>
          </div>
          {tema === "__outro" && (
            <label className="flex flex-col gap-1.5 text-sm">
              Qual tema você quer?
              <input
                value={temaLivre}
                onChange={(e) => setTemaLivre(e.target.value)}
                placeholder="Ex.: fundo do mar, cavalos, trens, unicórnios…"
                maxLength={40}
                className="min-h-11 rounded-xl bg-white px-4 text-[15px] text-[#1E1433]"
              />
            </label>
          )}
          <button type="button" onClick={() => setEtapa(2)} className="min-h-11 text-sm text-white/80">
            ← Voltar
          </button>
        </section>
      )}

      {erro && (
        <p role="alert" className="text-sm font-medium text-[#F5B50E]">
          {erro}
        </p>
      )}

      <button
        type="button"
        onClick={gerar}
        disabled={!podeGerar}
        className={
          noFim
            ? "min-h-[60px] w-full rounded-full bg-[#F5B50E] px-6 text-[19px] font-extrabold text-[#1E1433] disabled:opacity-45"
            : "hidden"
        }
      >
        {enviando ? "Criando…" : "Criar a rotina"}
      </button>
      </div>

      {enviando && (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-[#1E1433]/70 px-4" role="status" aria-live="polite">
          <div className="w-full max-w-md rounded-[30px] bg-white p-7 text-center text-[#1E1433] shadow-2xl">
            <div className="mx-auto mb-5 flex w-fit gap-2" aria-hidden>
              {passos.slice(0, 3).map((passo, i) => (
                <span key={`${passo}-${i}`} className="grid size-16 place-items-center rounded-2xl bg-[#F6F1E8] text-2xl shadow-sm">
                  {i === 0 ? "✦" : i === 1 ? "●" : "★"}
                </span>
              ))}
            </div>
            <h2 className="font-heading text-2xl font-semibold">Desenhando os cartões…</h2>
            <p className="mt-2 text-sm text-[#62586F]">A rotina já está sendo salva. Você poderá sair e voltar sem perder o que escreveu.</p>
          </div>
        </div>
      )}
    </div>
  );
}
