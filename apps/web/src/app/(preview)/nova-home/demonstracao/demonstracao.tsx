"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { FIXTURES_DEMO_QA } from "@/lib/demo/qa-fixtures";

type Etapa = "entrada" | "codigo" | "conversa" | "resumo";
type Mensagem = { papel: "pessoa" | "ayla"; texto: string };
type Resposta = { ok: boolean; motivo?: string; aviso?: string; campo?: string; demoId?: string; token?: string; resposta?: string; sugestoes?: string[]; segundosRestantes?: number; estado?: string; resumo?: string; resumoEnviado?: boolean; resumoPendente?: boolean; resumoSimulado?: boolean; linkCadastro?: string; simulado?: boolean; codigoSimulado?: string };
const BOTAO = "inline-flex min-h-11 items-center justify-center rounded-2xl bg-[#6B298A] px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50";
const CAMPO = "min-h-11 w-full min-w-0 rounded-xl border border-purple-200 bg-white px-3 py-3 text-base outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100";
const SUPORTE = "Não recebeu? Fale com a gente: (11) 94037-7337";
const ERROS: Record<string, string> = {
  desligada: "A demonstração ainda não está disponível nesta prévia.",
  ambiente_indisponivel: "O ambiente de teste ainda não está configurado. Nenhuma conversa foi iniciada.",
  origem_invalida: "Abra a demonstração pelo endereço autorizado da prévia.",
  dados_invalidos: "Confira os campos e o aceite antes de continuar.",
  ja_usou: "Este número já fez sua demonstração. Você pode continuar com a Kolo ao criar sua conta.",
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
  qa_nao_autenticado: "Esta simulação requer a conta QA já autenticada neste ambiente de teste. Nenhum código foi enviado ou liberado.",
  qa_conta_nao_permitida: "Esta simulação está restrita à conta QA autorizada. Nenhum código foi liberado.",
  qa_sem_permissao: "A conta QA não tem a autorização necessária. Nenhuma permissão foi criada ou alterada.",
  qa_indisponivel: "Não conseguimos confirmar o acesso QA. A simulação continua bloqueada.",
  qa_ambiente_invalido: "Esta simulação só funciona na branch e no endereço de prévia autorizados.",
  qa_dados_nao_permitidos: "Use somente os dados fictícios da bancada. Esta simulação não aceita outra identidade ou telefone.",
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

export function Demonstracao({ preco, simulacaoQA = false }: { preco: string; simulacaoQA?: boolean }) {
  const [etapa, setEtapa] = useState<Etapa>("entrada");
  const [fixture, setFixture] = useState(0);
  const [nome, setNome] = useState(simulacaoQA ? FIXTURES_DEMO_QA[0].nome : "");
  const [email, setEmail] = useState(simulacaoQA ? "qa@example.invalid" : "");
  const [whatsapp, setWhatsapp] = useState(simulacaoQA ? "11900000000" : "");
  const [codigoSimulado, setCodigoSimulado] = useState("");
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

  function explicar(r: Resposta) {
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
      setCodigoSimulado(r.simulado ? r.codigoSimulado ?? "" : "");
      const t = Date.now(); setAgora(t); setReenvioEm(t + 60_000); setCodigoExpiraEm(t + 600_000);
      setAviso(r.simulado ? "Código de simulação liberado somente à conta QA autenticada. Nenhum WhatsApp foi enviado." : "Código aceito pelo provedor para envio ao seu WhatsApp. Pode levar um momento para chegar.");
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
        <p className="mb-2 text-sm font-semibold text-[#6B298A]">Kolo Família · uma conversa com a Ayla</p>
        <h1 className="text-2xl font-semibold sm:text-3xl">Um desafio da sua rotina. Um novo olhar.</h1>
        <p className="mt-3 text-sm leading-relaxed text-gray-600">Até 20 minutos para conversar. Depois, se fizer sentido para você, Kolo Família por {preco}/mês, sem teste grátis.</p>
      </div>
      <div className="space-y-5 px-5 py-6 sm:px-8">
        {simulacaoQA && <p className="rounded-xl bg-purple-50 p-3 text-sm text-purple-950">Simulação QA com dados fictícios. Requer a conta de teste autorizada e autenticada. Código e resumo aparecem somente aqui; nenhum WhatsApp real é enviado.</p>}
        {etapa === "entrada" && <form onSubmit={pedir} className="space-y-4">
          {simulacaoQA && <label className="block space-y-2"><span>Caso fictício de teste</span><select className={CAMPO} value={fixture} onChange={e => { const f = FIXTURES_DEMO_QA[Number(e.target.value)]; setFixture(f.id); setNome(f.nome); setEmail(f.email); setWhatsapp(f.whatsapp); }}>
            {FIXTURES_DEMO_QA.map(f => <option key={f.id} value={f.id}>QA-GROK · caso {f.id + 1}</option>)}
          </select><span className="block text-xs text-gray-600">Cada caso tem um número fictício diferente e permite uma demonstração. Nenhum número real é aceito.</span></label>}
          <p>Para começar, confirme seu WhatsApp. A conversa abre depois do código correto.</p>
          <label className="block space-y-2"><span>Como posso chamar você?</span><input className={CAMPO} autoComplete="given-name" maxLength={120} minLength={2} required readOnly={simulacaoQA} value={nome} onChange={e => setNome(e.target.value)} /></label>
          <label className="block space-y-2"><span>E-mail</span><input className={CAMPO} type="email" autoComplete="email" maxLength={200} required readOnly={simulacaoQA} value={email} onChange={e => setEmail(e.target.value)} /></label>
          <label className="block space-y-2"><span>Celular com WhatsApp e DDD</span><input className={CAMPO} type="tel" autoComplete="tel" inputMode="tel" required readOnly={simulacaoQA} value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="DDD e número" /></label>
          <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed"><input type="checkbox" className="mt-1 size-5 shrink-0" required checked={aceite} onChange={e => setAceite(e.target.checked)} /><span>{simulacaoQA ? "Estou usando somente os dados fictícios da bancada. Entendo que código e resumo serão simulados nesta tela, sem envio pelo WhatsApp." : <>Li os <Link href="/termos" className="underline">Termos</Link> e a <Link href="/privacidade" className="underline">Política de Privacidade</Link> e autorizo o código e o resumo desta demonstração pelo WhatsApp. Este aceite não inclui ofertas.</>}</span></label>
          <button className={`${BOTAO} w-full`} disabled={ocupado}>{ocupado ? "Pedindo código…" : "Receber código"}</button>
          <p className="text-xs leading-relaxed text-gray-600">Uma demonstração por número. Nesta prévia, não use dados de famílias reais. As mensagens ficam no ambiente de teste; a conversa não altera Perfil, Plano ou Lúdico.</p>
        </form>}
        {etapa === "codigo" && <div className="space-y-4">
          <h2 className="text-xl font-semibold">{simulacaoQA ? "Confira o código da simulação" : "Confira seu WhatsApp"}</h2>
          {simulacaoQA && codigoSimulado && <p className="rounded-xl bg-purple-50 p-4">Código aleatório desta sessão QA: <strong className="font-mono text-xl tracking-widest">{codigoSimulado}</strong>. Digite abaixo. Não foi enviado pelo WhatsApp.</p>}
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
          {fim?.resumo ? <p className="whitespace-pre-wrap rounded-2xl bg-purple-50 p-5 leading-relaxed">{fim.resumo}</p> : <p>{fim?.resumoSimulado ? "A simulação já recebeu um pedido de encerramento. O resumo não é guardado para reexibição nesta tela e nenhum WhatsApp é enviado." : fim?.resumoPendente ? "Seu resumo está sendo preparado por outro pedido. Aguarde um momento e confira novamente." : fim?.resumoEnviado ? "O envio do resumo já foi confirmado pelo provedor. Ele não está armazenado para reexibição nesta tela." : "Ainda não houve conversa suficiente para gerar um resumo."}</p>}
          {fim?.resumoSimulado && <p className="text-sm text-purple-900">Resumo da simulação disponível somente nesta tela. Nenhum WhatsApp foi enviado.</p>}
          {fim?.resumoEnviado && <p className="text-sm text-gray-600">O provedor aceitou o envio ao WhatsApp verificado. Isso não confirma entrega ou leitura no aparelho.</p>}
          {fim?.resumoPendente && !fim.resumoSimulado && <button className={BOTAO} disabled={ocupado} onClick={() => void executar(finalizar)}>Conferir resumo</button>}
          <button className={`${BOTAO} w-full`} onClick={() => setAviso("A contratação não é executada nesta prévia. Nenhum cadastro, pagamento ou pedido de assinatura foi enviado.")}>Assinar · {preco}/mês</button>
          <p className="text-xs text-gray-600">A contratação está bloqueada nesta prévia. O botão permite conferir esta etapa sem criar conta nem abrir cobrança.</p>
          <details className="rounded-xl border border-purple-100 p-4"><summary className="min-h-11 cursor-pointer">Reler a conversa</summary>{historico.map((m, i) => <p key={i} className="mt-3 whitespace-pre-wrap break-words text-sm"><strong>{m.papel === "pessoa" ? "Você" : "Ayla"}:</strong> {m.texto}</p>)}</details>
        </div>}
        {aviso && <p role="status" className="rounded-xl bg-purple-50 p-3 text-sm text-purple-900">{aviso}</p>}
        {erro && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950">{erro}</p>}
      </div>
    </section>
  );
}
