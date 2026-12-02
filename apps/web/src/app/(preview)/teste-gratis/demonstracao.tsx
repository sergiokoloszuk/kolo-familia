"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";

type Etapa = "entrada" | "codigo" | "conversa" | "resumo";
type Mensagem = { papel: "pessoa" | "ayla"; texto: string };
type Resposta = { ok: boolean; motivo?: string; aviso?: string; campo?: string; demoId?: string; token?: string; resposta?: string; sugestoes?: string[]; segundosRestantes?: number; estado?: string; resumo?: string; resumoEnviado?: boolean; linkCadastro?: string };
const BOTAO = "inline-flex min-h-11 items-center justify-center rounded-2xl bg-[#6B298A] px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50";
const CAMPO = "min-h-11 w-full min-w-0 rounded-xl border border-purple-200 bg-white px-3 py-3 text-base outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100";
const SUPORTE = "Não recebeu? Fale com a gente: (11) 94037-7337";
const ERROS: Record<string, string> = {
  desligada: "O teste grátis está indisponível no momento. Você já pode assinar.",
  fora_do_teste: "O teste grátis ainda está em fase final de ajustes e abre em breve. Enquanto isso, você já pode assinar.",
  dados_invalidos: "Confira os campos e o aceite antes de continuar.",
  ja_usou: "Você já fez o seu teste grátis com este número. Agora é só assinar para continuar com a Ayla.",
  max_reenvios: SUPORTE,
  limite_global: "Há muitos pedidos agora. Aguarde um pouco antes de tentar novamente.",
  envio_falhou: "O envio pelo WhatsApp não foi confirmado. Tente novamente.",
  expirado: "Este código expirou. Peça um novo código.",
  sem_pedido: "Este pedido de código não está mais disponível. Peça outro código.",
  codigo_errado: "O código não confere. Confira os seis números no WhatsApp.",
  max_tentativas: "Você usou as três tentativas deste código. Peça outro código.",
  token_invalido: "Sua sessão não está disponível. Volte à entrada para conferir o acesso.",
  concorrente: "Outro pedido ainda está sendo processado. Aguarde antes de tentar novamente.",
  indisponivel: "A Ayla não conseguiu responder agora. Sua mensagem continua aqui para você tentar novamente.",
  erro: "Não foi possível concluir agora. Tente novamente.",
};

async function chamar(rota: string, corpo: Record<string, unknown>): Promise<Resposta> {
  const r = await fetch(`/api/demo/${rota}`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify(corpo), cache: "no-store", credentials: "same-origin",
  });
  const json: unknown = await r.json();
  if (!json || typeof json !== "object" || !("ok" in json)) throw Error("Resposta inválida da demonstração.");
  return json as Resposta;
}

export function Demonstracao({ preco, assinarHref }: { preco: string; assinarHref: string }) {
  const [etapa, setEtapa] = useState<Etapa>("entrada");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [aceite, setAceite] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [demoId, setDemoId] = useState("");
  const [token, setToken] = useState("");
  const [reenvios, setReenvios] = useState(0);
  const [reenvioEm, setReenvioEm] = useState(0);
  const [codigoExpiraEm, setCodigoExpiraEm] = useState(0);
  const [expiraEm, setExpiraEm] = useState(0);
  const [agora, setAgora] = useState(0);
  const [historico, setHistorico] = useState<Mensagem[]>([]);
  const [sugestoes, setSugestoes] = useState<string[]>([]);
  const campoResposta = useRef<HTMLTextAreaElement>(null);
  const [texto, setTexto] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [fim, setFim] = useState<Resposta | null>(null);
  const trava = useRef(false);
  const finalDaConversa = useRef<HTMLDivElement>(null);
  useEffect(() => { const id = window.setInterval(() => setAgora(Date.now()), 1000); return () => window.clearInterval(id); }, []);
  useEffect(() => { finalDaConversa.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [historico, ocupado]);
  const segundos = Math.max(0, Math.ceil((expiraEm - agora) / 1000));
  const cooldown = Math.max(0, Math.ceil((reenvioEm - agora) / 1000));
  const codigoExpirou = codigoExpiraEm > 0 && agora >= codigoExpiraEm;

  async function executar(acao: () => Promise<void>) {
    if (trava.current) return;
    trava.current = true; setOcupado(true); setErro(""); setAviso("");
    try { await acao(); } catch { setErro("Não conseguimos acessar a demonstração agora. Nada foi confirmado; tente novamente."); }
    finally { trava.current = false; setOcupado(false); }
  }

  const [mostrarAssinar, setMostrarAssinar] = useState(false);

  function explicar(r: Resposta) {
    setMostrarAssinar(["ja_usou", "fora_do_teste", "desligada"].includes(r.motivo ?? ""));
    if (r.motivo === "cooldown") { setReenvioEm(Date.now() + (r.segundosRestantes ?? 60) * 1000); setErro("Aguarde um minuto entre os pedidos de código."); }
    else setErro(ERROS[r.motivo ?? "erro"] ?? ERROS.erro);
  }

  function pedir(e?: FormEvent<HTMLFormElement>) {
    e?.preventDefault();
    void executar(async () => {
      const r = await chamar("codigo", { nome, email, whatsapp, aceite });
      if (!r.ok || !r.demoId) { explicar(r); return; }
      if (etapa === "codigo") setReenvios(n => n + 1);
      setDemoId(r.demoId); setCodigo(""); setEtapa("codigo");
      const t = Date.now(); setAgora(t); setReenvioEm(t + 60_000); setCodigoExpiraEm(t + 600_000);
      setAviso("Enviamos o código para o seu WhatsApp. Pode levar um momento para chegar.");
    });
  }

  function confirmar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void executar(async () => {
      const r = await chamar("confirmar", { demoId, codigo });
      if (!r.ok || !r.token) { explicar(r); return; }
      setToken(r.token); const t = Date.now(); setAgora(t); setExpiraEm(t + (r.segundosRestantes ?? 0) * 1000); setEtapa("conversa");
    });
  }

  async function finalizar() {
    const r = await chamar("encerrar", { token });
    if (!r.ok) { explicar(r); return; }
    setFim(r); setEtapa("resumo");
  }

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const atual = texto.trim(); if (!atual) return;
    void executar(async () => {
      const r = await chamar("mensagem", { token, texto: atual });
      if (!r.ok) {
        if (["encerrada", "tempo_esgotado", "turnos_esgotados"].includes(r.motivo ?? "")) { await finalizar(); return; }
        explicar(r); return;
      }
      if (!r.resposta) { setErro("A resposta chegou vazia. Sua mensagem não foi apagada."); return; }
      setHistorico(h => [...h, { papel: "pessoa", texto: atual }, { papel: "ayla", texto: r.resposta! }]);
      setSugestoes(r.sugestoes ?? []);
      if (r.aviso) setAviso(r.aviso);
      setTexto(""); const t = Date.now(); setAgora(t); setExpiraEm(t + (r.segundosRestantes ?? 0) * 1000);
      if (r.estado && r.estado !== "ativa") await finalizar();
    });
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-sm">
      <div className="border-b border-purple-100 px-5 py-6 sm:px-8">
        <p className="mb-2 text-sm font-semibold text-[#6B298A]">Teste grátis · uma conversa com a Ayla</p>
        <h1 className="text-2xl font-semibold sm:text-3xl">Um desafio da sua rotina. Um novo olhar.</h1>
        <p className="mt-3 text-sm leading-relaxed text-gray-600">Depois, se fizer sentido para você, assine a Kolo Família por {preco}/mês.</p>
      </div>
      <div className="space-y-5 px-5 py-6 sm:px-8">
        {etapa === "entrada" && <form onSubmit={pedir} className="space-y-4">
          <div className="space-y-3 rounded-2xl bg-[#FAF8F4] p-4 text-sm leading-relaxed sm:p-5">
            <p className="font-semibold">Como funciona</p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>São até <strong>20 minutos</strong> de conversa com a Ayla, com calma, sobre um desafio real da sua rotina.</li>
              <li>O teste é <strong>gratuito e acontece uma vez só</strong> por número de celular.</li>
              <li>Pedimos o seu WhatsApp para confirmar que o número é seu, com um código.</li>
              <li>No fim, você recebe o <strong>resumo da conversa no seu WhatsApp</strong>.</li>
            </ul>
          </div>
          <p>Para começar, confirme seu WhatsApp. A conversa abre depois do código correto.</p>
          <label className="block space-y-2"><span>Como posso chamar você?</span><input className={CAMPO} autoComplete="given-name" maxLength={120} minLength={2} required value={nome} onChange={e => setNome(e.target.value)} /></label>
          <label className="block space-y-2"><span>E-mail</span><input className={CAMPO} type="email" autoComplete="email" maxLength={200} required value={email} onChange={e => setEmail(e.target.value)} /></label>
          <label className="block space-y-2"><span>Celular com WhatsApp e DDD</span><input className={CAMPO} type="tel" autoComplete="tel" inputMode="tel" required value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="DDD e número" /></label>
          <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed"><input type="checkbox" className="mt-1 size-5 shrink-0" required checked={aceite} onChange={e => setAceite(e.target.checked)} /><span>Li os <Link href="/termos" className="underline">Termos</Link> e a <Link href="/privacidade" className="underline">Política de Privacidade</Link> e autorizo o código e o resumo deste teste pelo WhatsApp. Este aceite não inclui ofertas.</span></label>
          <button className={`${BOTAO} w-full`} disabled={ocupado}>{ocupado ? "Pedindo código…" : "Receber código"}</button>
          <p className="text-xs leading-relaxed text-gray-600">Um teste por número. A conversa é usada só para este teste e para o seu resumo.</p>
        </form>}
        {etapa === "codigo" && <div className="space-y-4">
          <h2 className="text-xl font-semibold">Confira seu WhatsApp</h2>
          <p className="text-sm">O código tem seis números e vale por 10 minutos. Você tem até três tentativas por código.</p>
          <form onSubmit={confirmar} className="space-y-4">
            <label className="block space-y-2"><span>Código de verificação</span><input className={CAMPO} autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={codigo} onChange={e => setCodigo(e.target.value.replace(/\D/g, ""))} /></label>
            {codigoExpirou && <p className="text-sm text-amber-800">Este código expirou. Peça um novo.</p>}
            <button className={`${BOTAO} w-full`} disabled={ocupado || codigo.length !== 6 || codigoExpirou}>{ocupado ? "Conferindo…" : "Confirmar e conversar"}</button>
          </form>
          <button className="min-h-11 w-full rounded-xl border border-purple-200 px-4 py-3 disabled:opacity-50" disabled={ocupado || cooldown > 0 || reenvios >= 3} onClick={() => pedir()}>{cooldown > 0 ? `Reenviar em ${cooldown}s` : "Reenviar código"}</button>
          {reenvios >= 3 && <p className="text-sm">{SUPORTE}</p>}
        </div>}
        {etapa === "conversa" && <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">Sua conversa com a Ayla</h2><span className="text-sm tabular-nums">{Math.floor(segundos / 60)}:{String(segundos % 60).padStart(2, "0")} restantes</span></div>
          <div className="max-h-[48dvh] space-y-4 overflow-y-auto rounded-2xl bg-[#FAF8F4] p-4" role="log" aria-live="polite" aria-label="Conversa">
            {historico.length === 0 && <p className="leading-relaxed">Oi, {nome.split(" ")[0]}. O que está pesando hoje?</p>}
            {historico.map((m, i) => <div key={i} className={`max-w-[95%] whitespace-pre-wrap break-words rounded-2xl p-4 text-sm leading-relaxed ${m.papel === "pessoa" ? "ml-auto bg-purple-100" : "bg-white"}`}><span className="mb-1 block text-xs font-semibold text-purple-900">{m.papel === "pessoa" ? "Você" : "Ayla"}</span>{m.texto}</div>)}
            {ocupado && <p className="text-sm text-purple-800">Ayla respondendo…</p>}<div ref={finalDaConversa} />
          </div>
          {segundos > 0 ? <form onSubmit={enviar} className="space-y-3">
            {!texto && sugestoes.length > 0 && <div role="group" aria-label="Sugestões de resposta" className="flex flex-wrap gap-2">
              {sugestoes.map(opcao => <button key={opcao} type="button" disabled={ocupado} className="min-h-11 rounded-full border border-purple-200 px-4 text-sm text-purple-900" onClick={() => { setTexto(opcao); campoResposta.current?.focus(); }}>{opcao}</button>)}
            </div>}
            <label className="block space-y-2"><span>Conte o que aconteceu</span><textarea ref={campoResposta} disabled={ocupado} className={CAMPO} rows={3} maxLength={1500} required value={texto} onChange={e => setTexto(e.target.value)} placeholder="Pode contar do seu jeito." /></label><button className={`${BOTAO} w-full`} disabled={ocupado || !texto.trim()}>Enviar para a Ayla</button></form> : <p>Os 20 minutos terminaram. Você pode abrir o resumo abaixo.</p>}
          <button className="min-h-11 w-full rounded-xl border border-purple-200 px-4 py-3 disabled:opacity-50" disabled={ocupado} onClick={() => void executar(finalizar)}>Encerrar e ver resumo</button>
          <p className="text-xs text-gray-600">Nesta demonstração, responda por texto. O envio de áudio não está disponível aqui.</p>
        </div>}
        {etapa === "resumo" && <div className="space-y-4">
          <h2 className="text-xl font-semibold">O que ficou desta conversa</h2>
          {fim?.resumo ? <p className="whitespace-pre-wrap rounded-2xl bg-purple-50 p-5 leading-relaxed">{fim.resumo}</p> : <p>{fim?.resumoEnviado ? "O resumo desta conversa foi enviado para o seu WhatsApp." : "Ainda não houve conversa suficiente para gerar um resumo."}</p>}
          {fim?.resumo && <p className="text-sm text-gray-600">Este resumo também foi enviado para o seu WhatsApp.</p>}
          <Link href={assinarHref} className={`${BOTAO} w-full`}>Assinar · {preco}/mês</Link>
          <details className="rounded-xl border border-purple-100 p-4"><summary className="min-h-11 cursor-pointer">Reler a conversa</summary>{historico.map((m, i) => <p key={i} className="mt-3 whitespace-pre-wrap break-words text-sm"><strong>{m.papel === "pessoa" ? "Você" : "Ayla"}:</strong> {m.texto}</p>)}</details>
        </div>}
        {aviso && <p role="status" className="rounded-xl bg-purple-50 p-3 text-sm text-purple-900">{aviso}</p>}
        {erro && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950">{erro}</p>}
        {erro && mostrarAssinar && <Link href={assinarHref} className={`${BOTAO} w-full`}>Assinar · {preco}/mês</Link>}
      </div>
    </section>
  );
}
