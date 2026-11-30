"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Clock3,
  Mail,
  MessageCircle,
  Pencil,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { RespostaMarkdown } from "@/components/resposta-markdown";
import { PRECO_MENSAL_PREVIEW } from "../constants";

type Etapa = "desafio" | "dados" | "codigo" | "preparo" | "conversa" | "avaliacao";
type Mensagem = { de: "pessoa" | "ayla"; texto: string };

const assuntos = [
  ["comunicacao", "💬", "Comunicação"],
  ["socializacao", "🫂", "Socialização"],
  ["foco", "🎯", "Foco"],
  ["sono", "🌙", "Sono"],
  ["alimentacao", "🍽️", "Alimentação"],
  ["aprendizado", "🎒", "Aprendizado"],
  ["outro", "✨", "Outro assunto"],
] as const;

const respostasAyla = [
  `**O que já aparece no que você contou**

Há duas possibilidades que vale separar antes de escolher uma estratégia:

- a transição pode estar chegando sem uma pista clara do que vem depois;
- alguma parte da situação pode estar exigindo mais comunicação ou regulação do que parece.

Isso combina com o que você observa ou há algo importante que estou deixando de fora?`,
  `**Um primeiro passo para experimentar**

Antes da situação, experimente antecipar apenas o próximo movimento — sem explicar tudo de uma vez.

- **Como falar:** “Daqui a pouco vamos sair. Você quer levar o carrinho ou o livro?”
- **O que fazer:** mostre as duas opções e espere alguns segundos antes de repetir.
- **O que observar:** se a escolha reduz a tensão ou se o difícil começa antes mesmo do aviso.

Isso caberia na sua rotina? Qual parte seria mais difícil de colocar em prática?`,
  `**Nosso combinado**

- **Prioridade:** tornar a transição mais previsível sem aumentar a quantidade de falas.
- **O que experimentar:** um aviso curto e duas escolhas reais.
- **Como falar:** “Daqui a pouco vamos sair. Você quer levar o carrinho ou o livro?”
- **O que observar:** quando a tensão começa e se escolher um objeto muda a resposta.

Você não precisa fazer tudo perfeitamente. Uma tentativa já traz informação para decidir o próximo passo.`,
];

const criterios = ["Rapidez da resposta", "Compreensão do problema", "Utilidade da sugestão", "Clareza para colocar em prática"];

export function DemonstracaoPreview({ modoReal = false }: { modoReal?: boolean }) {
  const [etapa, setEtapa] = useState<Etapa>("desafio");
  const [assunto, setAssunto] = useState("");
  const [desafio, setDesafio] = useState("");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [segundos, setSegundos] = useState(20 * 60);
  const [texto, setTexto] = useState("");
  const [turno, setTurno] = useState(0);
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [notas, setNotas] = useState<Record<string, number>>({});
  const [aceitaNovidades, setAceitaNovidades] = useState(false);
  const [pendente, setPendente] = useState(false);
  const [telefoneMascarado, setTelefoneMascarado] = useState("");
  const [retomadaPendente, setRetomadaPendente] = useState(false);

  useEffect(() => {
    if (etapa !== "conversa" || segundos <= 0) return;
    const timer = window.setInterval(() => setSegundos((atual) => Math.max(0, atual - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [etapa, segundos]);

  const relogio = useMemo(() => `${String(Math.floor(segundos / 60)).padStart(2, "0")}:${String(segundos % 60).padStart(2, "0")}`, [segundos]);
  const progresso: Record<Etapa, number> = { desafio: 1, dados: 2, codigo: 3, preparo: 4, conversa: 5, avaliacao: 6 };

  function avancarDesafio(e: FormEvent) {
    e.preventDefault();
    if (!assunto) return setErro("Escolha o assunto principal desta conversa.");
    if (!desafio.trim()) return setErro("Conte em uma frase o que está pesando hoje.");
    setErro(null);
    setEtapa("dados");
  }

  async function avancarDados(e: FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !email.includes("@") || whatsapp.replace(/\D/g, "").length < 10) {
      return setErro("Preencha nome, e-mail e WhatsApp para visualizar a próxima etapa.");
    }
    setErro(null);
    if (!modoReal) {
      setEtapa("codigo");
      return;
    }

    setPendente(true);
    try {
      const resposta = await fetch("/api/demonstracao/codigo/solicitar", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ nome, email, whatsapp, assunto, desafio, aceitaNovidades }),
      });
      const resultado = (await resposta.json()) as {
        ok?: boolean;
        motivo?: string;
        segundosRestantes?: number;
        telefoneMascarado?: string;
      };
      if (!resposta.ok || !resultado.ok) {
        const mensagem =
          resultado.motivo === "cooldown"
            ? `Aguarde ${resultado.segundosRestantes ?? 60} segundos para pedir outro código.`
            : resultado.motivo === "max_reenvios"
              ? "Você já pediu códigos demais hoje. Confira o número e tente novamente mais tarde."
              : resultado.motivo === "envio_falhou"
                ? "Não conseguimos enviar o código. Confira o número e tente novamente."
                : resultado.motivo === "invalido"
                  ? "Confira nome, e-mail, WhatsApp e o desafio informado."
                  : "A confirmação está temporariamente indisponível. Tente novamente em alguns minutos.";
        setErro(mensagem);
        return;
      }
      setTelefoneMascarado(resultado.telefoneMascarado ?? whatsapp);
      setEtapa("codigo");
    } catch {
      setErro("Não conseguimos pedir o código agora. Verifique sua conexão e tente novamente.");
    } finally {
      setPendente(false);
    }
  }

  async function validarCodigoPreview(e: FormEvent) {
    e.preventDefault();
    if (!modoReal) {
      if (codigo !== "123456") return setErro("Nesta prévia, use o código fictício 123456.");
      setErro(null);
      setEtapa("preparo");
      return;
    }
    if (codigo.length !== 6) return setErro("Digite os 6 números recebidos no WhatsApp.");

    setPendente(true);
    setErro(null);
    try {
      const resposta = await fetch("/api/demonstracao/codigo/confirmar", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ codigo }),
      });
      const resultado = (await resposta.json()) as {
        ok?: boolean;
        estado?: "verificada" | "retomar";
        motivo?: string;
        segundosRestantes?: number;
      };
      if (!resposta.ok || !resultado.ok) {
        const mensagem =
          resultado.motivo === "codigo_errado"
            ? "Código incorreto. Confira a mensagem recebida e tente novamente."
            : resultado.motivo === "expirado"
              ? "O código expirou. Volte e peça um novo."
              : resultado.motivo === "max_tentativas"
                ? "O limite de tentativas foi atingido. Volte e peça um novo código."
                : resultado.motivo === "ja_usou"
                  ? "Este WhatsApp já concluiu a demonstração gratuita."
                  : "Não conseguimos confirmar o código agora. Tente novamente.";
        setErro(mensagem);
        return;
      }
      setRetomadaPendente(resultado.estado === "retomar");
      if (resultado.segundosRestantes && resultado.segundosRestantes > 0) {
        setSegundos(Math.min(20 * 60, resultado.segundosRestantes));
      }
      setEtapa("preparo");
    } catch {
      setErro("Não conseguimos confirmar agora. Verifique sua conexão e tente novamente.");
    } finally {
      setPendente(false);
    }
  }

  function iniciarConversa() {
    setMensagens([
      {
        de: "ayla",
        texto: `Olá${nome.trim() ? `, ${nome.trim().split(" ")[0]}` : ""}. Obrigada por reservar este momento.\n\n**Nosso foco:** ${assunto}\n\nVocê me contou: **${desafio.trim()}**\n\nPara eu não te dar uma resposta genérica, qual é a idade da sua criança e em que situação concreta isso aconteceu por último?`,
      },
    ]);
    setEtapa("conversa");
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    const mensagem = texto.trim();
    if (!mensagem) return;
    const resposta = respostasAyla[Math.min(turno, respostasAyla.length - 1)];
    setMensagens((atuais) => [...atuais, { de: "pessoa", texto: mensagem }, { de: "ayla", texto: resposta }]);
    setTexto("");
    setTurno((atual) => atual + 1);
  }

  function reiniciar() {
    setEtapa("desafio");
    setAssunto("");
    setDesafio("");
    setNome("");
    setEmail("");
    setWhatsapp("");
    setCodigo("");
    setErro(null);
    setSegundos(20 * 60);
    setTexto("");
    setTurno(0);
    setMensagens([]);
    setNotas({});
    setAceitaNovidades(false);
    setPendente(false);
    setTelefoneMascarado("");
    setRetomadaPendente(false);
  }

  if (etapa === "conversa") {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="overflow-hidden rounded-[30px] border border-brand-purple/12 bg-white shadow-2xl shadow-brand-purple/10">
          <div className="flex items-center justify-between border-b border-kolo-linha px-5 py-4 md:px-7">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-brand-purple font-bold text-white">A</span>
              <div>
                <p className="font-semibold text-brand-purple-deep">Ayla · inteligência artificial da Kolo</p>
                <p className="text-xs text-muted-foreground">conversa visual de demonstração</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-kolo-lilas-bg px-3 py-1.5 font-mono text-sm text-brand-purple-deep">
              <Clock3 className="size-4" aria-hidden /> {relogio}
            </span>
          </div>

          <div className="max-h-[58vh] min-h-[430px] space-y-5 overflow-y-auto p-5 md:p-7">
            {mensagens.map((mensagem, index) =>
              mensagem.de === "pessoa" ? (
                <div key={index} className="ml-auto max-w-[86%] rounded-3xl rounded-tr-md bg-brand-purple px-5 py-4 text-sm leading-relaxed text-white md:text-base">
                  {mensagem.texto}
                </div>
              ) : (
                <div key={index} className="max-w-[92%] rounded-3xl rounded-tl-md bg-kolo-lilas-bg-2 p-5 text-sm text-foreground md:text-base">
                  <RespostaMarkdown texto={mensagem.texto} />
                </div>
              ),
            )}
          </div>

          <div className="border-t border-kolo-linha bg-white p-4 md:p-5">
            {turno >= respostasAyla.length ? (
              <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                <p className="text-sm text-muted-foreground">O resumo já está pronto nesta prévia.</p>
                <button type="button" onClick={() => setEtapa("avaliacao")} className="inline-flex items-center gap-2 rounded-full bg-brand-purple px-6 py-3 font-semibold text-white hover:bg-brand-purple-dark">
                  Finalizar e avaliar <ArrowRight className="size-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={enviar} className="flex gap-3">
                <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={2} placeholder="Escreva com suas palavras…" className="min-h-14 flex-1 resize-none rounded-2xl border border-kolo-linha bg-kolo-lilas-bg-2 px-4 py-3 text-base outline-none focus:border-brand-purple/40" />
                <button type="submit" disabled={!texto.trim()} aria-label="Enviar resposta" className="flex size-14 shrink-0 items-center justify-center self-end rounded-2xl bg-brand-purple text-white disabled:opacity-40">
                  <Send className="size-5" aria-hidden />
                </button>
              </form>
            )}
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Respostas fixas para validar a experiência. Nenhum modelo está sendo chamado.
        </p>
      </div>
    );
  }

  if (etapa === "avaliacao") {
    return (
      <div className="mx-auto max-w-3xl rounded-[32px] border border-brand-purple/10 bg-white p-7 shadow-2xl shadow-brand-purple/10 md:p-10">
        <div className="text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-yellow text-brand-purple-deep"><Sparkles className="size-5" /></span>
          <h1 className="mt-5 text-3xl text-brand-purple-deep md:text-4xl">Como foi conversar com a Ayla?</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">A avaliação é opcional e, na versão real, ficará ligada à conversa exata — sem confundir agradecimento com resultado.</p>
        </div>
        <div className="mt-8 space-y-3">
          {criterios.map((criterio) => (
            <div key={criterio} className="flex flex-col justify-between gap-3 rounded-2xl bg-kolo-lilas-bg-2 p-4 sm:flex-row sm:items-center">
              <span className="text-sm font-medium text-foreground">{criterio}</span>
              <div className="flex gap-1" aria-label={`${criterio}: ${notas[criterio] ?? 0} de 5`}>
                {[1, 2, 3, 4, 5].map((nota) => (
                  <button key={nota} type="button" onClick={() => setNotas((atuais) => ({ ...atuais, [criterio]: nota }))} className="rounded-md p-1 text-brand-yellow" aria-label={`${nota} estrelas`}>
                    <Star className={`size-6 ${nota <= (notas[criterio] ?? 0) ? "fill-brand-yellow" : "fill-transparent"}`} />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-3xl bg-brand-purple-deep p-6 text-white md:p-8">
          <p className="text-sm font-semibold text-brand-yellow">Hoje, um desafio.</p>
          <h2 className="mt-2 text-2xl text-white md:text-3xl">Imagine ter este apoio também nos outros momentos do dia a dia.</h2>
          <p className="mt-3 text-sm leading-relaxed text-white/65">Na experiência assinada, a Ayla pode continuar no WhatsApp, reencontrar combinados autorizados e ajudar a adaptar o próximo passo. {PRECO_MENSAL_PREVIEW} por mês.</p>
          <button type="button" disabled className="mt-6 w-full rounded-full bg-brand-yellow px-6 py-4 font-bold text-brand-purple-deep disabled:opacity-75">Assinatura será ligada só depois da aprovação</button>
        </div>
        <button type="button" onClick={reiniciar} className="mx-auto mt-6 flex items-center gap-2 text-sm font-medium text-brand-purple"><RotateCcw className="size-4" /> Rever o fluxo desde o início</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 flex items-center gap-2" aria-label={`Etapa ${progresso[etapa]} de 6`}>
        {Array.from({ length: 6 }, (_, index) => (
          <span key={index} className={`h-1.5 flex-1 rounded-full ${index < progresso[etapa] ? "bg-brand-purple" : "bg-brand-purple/10"}`} />
        ))}
      </div>

      <section className="rounded-[32px] border border-brand-purple/10 bg-white p-6 shadow-2xl shadow-brand-purple/10 md:p-10">
        {etapa === "desafio" && (
          <form onSubmit={avancarDesafio}>
            <span className="inline-flex items-center gap-2 rounded-full bg-kolo-lilas-bg px-3 py-1.5 text-xs font-semibold text-brand-purple"><Sparkles className="size-3.5" /> Conversa gratuita</span>
            <h1 className="mt-5 text-3xl leading-tight text-brand-purple-deep md:text-5xl">Qual assunto você quer trabalhar hoje?</h1>
            <p className="mt-3 text-sm text-muted-foreground">Escolher um foco ajuda a organizar a conversa.</p>

            <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-3">
              {assuntos.map(([valor, emoji, label]) => (
                <button
                  key={valor}
                  type="button"
                  onClick={() => setAssunto(label)}
                  aria-pressed={assunto === label}
                  className={`rounded-2xl border p-4 text-left transition ${assunto === label ? "border-brand-purple bg-brand-purple text-white shadow-lg shadow-brand-purple/15" : "border-brand-purple/10 bg-kolo-lilas-bg-2 text-brand-purple-deep hover:border-brand-purple/30"}`}
                >
                  <span className="text-xl" aria-hidden>{emoji}</span>
                  <span className="mt-2 block text-sm font-semibold">{label}</span>
                </button>
              ))}
            </div>

            <label className="mt-7 grid gap-2 text-sm font-semibold text-brand-purple-deep">
              Conte o desafio em uma frase
              <textarea value={desafio} onChange={(e) => setDesafio(e.target.value)} rows={4} placeholder="Ex.: meu filho se desespera toda vez que precisamos sair de casa…" className="w-full resize-none rounded-2xl border border-kolo-linha bg-kolo-lilas-bg-2 px-4 py-4 text-base font-normal leading-relaxed outline-none focus:border-brand-purple/40" />
            </label>
            <Erro texto={erro} />
            <button type="submit" className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-purple px-6 py-4 font-semibold text-white hover:bg-brand-purple-dark">Continuar <ArrowRight className="size-4" /></button>
          </form>
        )}

        {etapa === "dados" && (
          <form onSubmit={avancarDados}>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-purple">Para liberar sua conversa</p>
            <h1 className="mt-4 text-3xl text-brand-purple-deep md:text-4xl">Só faltam seus dados de contato.</h1>

            <div className="mt-6 overflow-hidden rounded-[26px] bg-[linear-gradient(135deg,#762fe0_0%,#4f20b9_58%,#2d56da_100%)] p-5 text-white shadow-xl shadow-brand-purple/15 md:p-6">
              <div className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-yellow text-brand-purple-deep shadow-lg shadow-black/10">
                  <MessageCircle className="size-5" aria-hidden />
                </span>
                <div>
                  <h2 className="text-xl text-white">Seu resumo chega no WhatsApp.</h2>
                  <p className="mt-2 text-sm leading-relaxed text-white/82">Somente o WhatsApp será confirmado por código. Isso evita que informações sejam enviadas para um número digitado incorretamente.</p>
                </div>
              </div>
              <div className="mt-4 grid gap-2 text-xs text-white/78 sm:grid-cols-2">
                <span className="rounded-xl bg-white/10 px-3 py-2">✓ Código de confirmação</span>
                <span className="rounded-xl bg-white/10 px-3 py-2">✓ Resumo após a conversa</span>
              </div>
            </div>

            <div className="mt-7 grid gap-4">
              <Campo label="Seu nome" type="text" value={nome} onChange={setNome} placeholder="Como você quer ser chamada(o)?" />
              <Campo label="WhatsApp para o código e o resumo" type="tel" value={whatsapp} onChange={setWhatsapp} placeholder="(11) 99999-9999" />
              <Campo label="E-mail para receber uma cópia" type="email" value={email} onChange={setEmail} placeholder="voce@exemplo.com" />
            </div>

            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-brand-purple/12 bg-kolo-lilas-bg-2 p-4 text-sm leading-relaxed text-brand-purple-deep">
              <input
                type="checkbox"
                checked={aceitaNovidades}
                onChange={(e) => setAceitaNovidades(e.target.checked)}
                className="mt-0.5 size-4 shrink-0 accent-brand-purple"
              />
              <span>
                <strong className="block font-semibold">Quero receber novidades, conteúdos e ofertas da Kolo Família pelo WhatsApp.</strong>
                <span className="mt-1 block text-xs text-muted-foreground">Opcional. Você pode cancelar a qualquer momento e não precisa aceitar para fazer a demonstração.</span>
              </span>
            </label>

            <div className="mt-4 flex items-start gap-3 rounded-2xl bg-brand-yellow/12 p-4 text-xs leading-relaxed text-brand-purple-deep"><ShieldCheck className="mt-0.5 size-4 shrink-0" /> {modoReal ? "O código será enviado somente para confirmar seu WhatsApp. Novidades e ofertas dependem da opção separada acima." : "Nesta prévia, nenhum código, resumo ou mensagem é enviado. Os dados ficam apenas nesta tela."}</div>
            <Erro texto={erro} />
            <div className="mt-7 flex gap-3">
              <button type="button" onClick={() => setEtapa("desafio")} className="rounded-full border border-brand-purple/15 px-5 py-3 text-sm font-semibold text-brand-purple">Voltar</button>
              <button type="submit" disabled={pendente} className="flex-1 rounded-full bg-brand-purple px-6 py-3 font-semibold text-white disabled:opacity-60">{pendente ? "Enviando código…" : "Continuar"}</button>
            </div>
          </form>
        )}

        {etapa === "codigo" && (
          <form onSubmit={validarCodigoPreview}>
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-kolo-lilas-bg text-brand-purple"><MessageCircle className="size-5" /></span>
            <h1 className="mt-5 text-center text-3xl text-brand-purple-deep md:text-4xl">Confirme seu WhatsApp</h1>
            <p className="mx-auto mt-3 max-w-lg text-center text-sm leading-relaxed text-muted-foreground">{modoReal ? `Enviamos um código para ${telefoneMascarado || "o número informado"}. Ele vale por 10 minutos.` : `Na versão real, enviaremos um código para ${whatsapp || "o número informado"}. Depois da conversa, o resumo seguirá para esse mesmo WhatsApp. Nesta prévia, nada será enviado.`}</p>
            {!modoReal ? <div className="mx-auto mt-7 max-w-sm rounded-2xl border border-brand-yellow/30 bg-brand-yellow/10 p-4 text-center"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-purple">Código fictício da prévia</p><p className="mt-2 font-mono text-2xl font-bold tracking-[0.3em] text-brand-purple-deep">123456</p></div> : null}
            <input value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" maxLength={6} placeholder="000000" className="mx-auto mt-5 block w-full max-w-sm rounded-2xl border border-kolo-linha px-4 py-3 text-center font-mono text-2xl tracking-[0.3em] outline-none focus:border-brand-purple/40" />
            <Erro texto={erro} />
            <button type="submit" disabled={pendente} className="mt-6 w-full rounded-full bg-brand-purple px-6 py-4 font-semibold text-white disabled:opacity-60">{pendente ? "Confirmando…" : "Confirmar"}</button>
            <button type="button" onClick={() => setEtapa("dados")} className="mx-auto mt-4 flex items-center gap-2 text-sm text-muted-foreground"><Pencil className="size-3.5" /> Corrigir dados</button>
          </form>
        )}

        {etapa === "preparo" && (
          <div>
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-yellow text-brand-purple-deep"><Check className="size-5" strokeWidth={3} /></span>
            <p className="mt-5 text-center text-sm font-semibold text-brand-purple">{retomadaPendente ? "Conversa localizada" : "Tudo pronto"}</p>
            <h1 className="mt-2 text-center text-3xl text-brand-purple-deep md:text-5xl">{nome.trim().split(" ")[0] || "Você"}, reserve 15 a 20 minutos.</h1>
            <p className="mx-auto mt-4 max-w-2xl text-center text-base leading-relaxed text-muted-foreground">Escolha um momento com poucas interrupções. Quanto mais concreta for a situação, mais útil tende a ser a orientação.</p>
            <div className="mt-8 grid gap-3 md:grid-cols-3">
              <Aviso icon={Clock3} texto="O relógio começa somente quando você apertar o botão." />
              <Aviso icon={MessageCircle} texto="Responda com suas palavras; não existe resposta certa." />
              <Aviso icon={Mail} texto="Ao final, o resumo aparece na tela e, na versão real, segue para o WhatsApp e o e-mail." />
            </div>
            {modoReal ? (
              <div className="mt-8 rounded-2xl border border-brand-purple/12 bg-kolo-lilas-bg-2 p-5 text-center">
                <p className="font-semibold text-brand-purple-deep">WhatsApp confirmado com segurança.</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">A conversa real da Ayla será ligada na próxima etapa. Até lá, esta tela não consome sua demonstração.</p>
              </div>
            ) : (
              <button type="button" onClick={iniciarConversa} className="mt-8 w-full rounded-full bg-brand-purple px-6 py-4 text-lg font-semibold text-white hover:bg-brand-purple-dark">Começar agora</button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function Erro({ texto }: { texto: string | null }) {
  return texto ? <p role="alert" className="mt-4 rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive">{texto}</p> : null;
}

function Campo({ label, type, value, onChange, placeholder }: { label: string; type: string; value: string; onChange: (valor: string) => void; placeholder: string }) {
  return <label className="grid gap-2 text-sm font-medium text-brand-purple-deep">{label}<input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="rounded-2xl border border-kolo-linha bg-kolo-lilas-bg-2 px-4 py-3 text-base font-normal text-foreground outline-none focus:border-brand-purple/40" /></label>;
}

function Aviso({ icon: Icon, texto }: { icon: typeof Clock3; texto: string }) {
  return <div className="rounded-2xl bg-kolo-lilas-bg-2 p-4"><Icon className="size-5 text-brand-purple" aria-hidden /><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{texto}</p></div>;
}

