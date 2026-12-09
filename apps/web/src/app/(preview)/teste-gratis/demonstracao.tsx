"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { RespostaMarkdown } from "@/components/resposta-markdown";
import {
  DIAGNOSTICOS_DEMO,
  GENEROS_DEMO,
  OPCOES_COMPREENSAO_DEMO,
  OPCOES_COMUNICACAO_DEMO,
  OPCOES_INTERACAO_DEMO,
  SITUACOES_DIAGNOSTICAS_DEMO,
  VINCULOS_DEMO,
  mensagemInicialContextoDemo,
  normalizarContextoDemo,
  type ContextoDemo,
  type GeneroDemo,
  type SituacaoDiagnosticaDemo,
  type VinculoDemo,
} from "@/lib/demo/contexto";
import type { TipoTurnoDemo } from "@/lib/demo/sugestoes";
import styles from "./teste-gratis.module.css";

type Etapa = "entrada" | "codigo" | "contexto" | "conversa" | "encerramento" | "resumo";
type Mensagem = { papel: "pessoa" | "ayla"; texto: string };
type Resposta = { ok: boolean; motivo?: string; aviso?: string; campo?: string; demoId?: string; token?: string; nome?: string; historico?: Mensagem[]; resposta?: string; sugestoes?: string[]; tipoTurno?: TipoTurnoDemo; segundosRestantes?: number; estado?: string; resumo?: string; resumoAssinatura?: string; resumoEnviado?: boolean; linkCadastro?: string };
const BOTAO = styles.botaoPrimario;
const CAMPO = styles.campo;
const SUPORTE = "Não recebeu? Fale com a gente: (11) 94037-7337";
const SESSAO_KEY = "kolo_demo_sessao_v1";
const LINK_INDICACAO_WHATSAPP = "https://www.kolofamilia.com.br/?utm_source=indicacao_demo&utm_medium=whatsapp&utm_campaign=demo_encantamento&utm_content=convite_de_uma_mae";
const LINK_INDICACAO_COPIAR = "https://www.kolofamilia.com.br/?utm_source=indicacao_demo&utm_medium=link_copiado&utm_campaign=demo_encantamento&utm_content=convite_de_uma_mae";
const INDICAR_HREF = `https://wa.me/?text=${encodeURIComponent(`Conheci a Ayla, da Kolo Família, e lembrei de você. Se quiser conhecer: ${LINK_INDICACAO_WHATSAPP}`)}`;
const ERROS: Record<string, string> = {
  desligada: "O teste grátis está indisponível no momento. Você já pode assinar.",
  fora_do_teste: "O teste grátis ainda está em fase final de ajustes e abre em breve. Enquanto isso, você já pode assinar.",
  dados_invalidos: "Confira os campos e o aceite antes de continuar.",
  ja_usou: "Você já fez o seu teste grátis com este número. Agora é só assinar para continuar com a Ayla.",
  max_reenvios: SUPORTE,
  limite_global: "Há muitos pedidos agora. Aguarde um pouco antes de tentar novamente.",
  envio_falhou: "O envio pelo WhatsApp não foi confirmado. Tente novamente.",
  configuracao_insegura: "O teste grátis está indisponível no momento. Nenhum código foi enviado.",
  expirado: "Este código expirou. Peça um novo código.",
  sem_pedido: "Este pedido de código não está mais disponível. Peça outro código.",
  codigo_errado: "O código não confere. Confira os seis números no WhatsApp.",
  max_tentativas: "Você usou as três tentativas deste código. Peça outro código.",
  token_invalido: "Sua sessão não está disponível. Volte à entrada para conferir o acesso.",
  resumo_invalido: "Este resumo não está mais disponível para envio. Abra o resumo novamente.",
  concorrente: "Outro pedido ainda está sendo processado. Aguarde antes de tentar novamente.",
  indisponivel: "A Ayla não conseguiu responder agora. Sua mensagem continua aqui para você tentar novamente.",
  erro: "Não foi possível concluir agora. Tente novamente.",
};

function AylaOrb({ pequena = false, feliz = false }: { pequena?: boolean; feliz?: boolean }) {
  return (
    <svg className={`${styles.ayla} ${pequena ? styles.aylaPequena : ""}`} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id="demo-ayla-gradient" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#B58AF0" />
          <stop offset="0.6" stopColor="#7A3CC4" />
          <stop offset="1" stopColor="#4E1A88" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="62" r="50" fill="url(#demo-ayla-gradient)" />
      <ellipse cx="45" cy="40" rx="18" ry="11" fill="#fff" opacity=".22" transform="rotate(-25 45 40)" />
      {feliz ? (
        <g stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round">
          <path d="M38 61 q7 -8 14 0" />
          <path d="M68 61 q7 -8 14 0" />
        </g>
      ) : (
        <g fill="#fff">
          <ellipse cx="45" cy="60" rx="6" ry="7.5" />
          <ellipse cx="75" cy="60" rx="6" ry="7.5" />
          <circle cx="47" cy="57" r="2" fill="#4E1A88" />
          <circle cx="77" cy="57" r="2" fill="#4E1A88" />
        </g>
      )}
      <path d="M48 76 q12 10 24 0" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="35" cy="73" rx="6" ry="3.6" fill="#F5A9C8" opacity=".55" />
      <ellipse cx="85" cy="73" rx="6" ry="3.6" fill="#F5A9C8" opacity=".55" />
      <circle cx="96" cy="22" r="9" fill="#F5B71F" />
      <path d="M96 8 L98 18 L108 22 L98 26 L96 36 L94 26 L84 22 L94 18Z" fill="#FFE29A" opacity=".8" />
    </svg>
  );
}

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
  const [passoEntrada, setPassoEntrada] = useState(0);
  const [tempoDisponivel, setTempoDisponivel] = useState(false);
  const [lugarTranquilo, setLugarTranquilo] = useState(false);
  const [nome, setNome] = useState("");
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
  const [tipoTurno, setTipoTurno] = useState<TipoTurnoDemo>("orientacao");
  const campoResposta = useRef<HTMLTextAreaElement>(null);
  const [texto, setTexto] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [fim, setFim] = useState<Resposta | null>(null);
  const [passoContexto, setPassoContexto] = useState(0);
  const [vinculo, setVinculo] = useState<VinculoDemo | "">("");
  const [nomeCrianca, setNomeCrianca] = useState("");
  const [idadeCrianca, setIdadeCrianca] = useState("");
  const [genero, setGenero] = useState<GeneroDemo | "">("");
  const [situacaoDiagnostica, setSituacaoDiagnostica] = useState<SituacaoDiagnosticaDemo | "">("");
  const [diagnosticos, setDiagnosticos] = useState<string[]>([]);
  const [outroDiagnostico, setOutroDiagnostico] = useState("");
  const [comunicacao, setComunicacao] = useState("");
  const [compreensao, setCompreensao] = useState("");
  const [interacao, setInteracao] = useState("");
  const [questaoLivre, setQuestaoLivre] = useState("");
  const [contexto, setContexto] = useState<ContextoDemo | null>(null);
  const [motivoSatisfacao, setMotivoSatisfacao] = useState("");
  const [avaliacaoCompreensao, setAvaliacaoCompreensao] = useState("");
  const [avaliacaoRotina, setAvaliacaoRotina] = useState("");
  const [avaliacaoUtilidade, setAvaliacaoUtilidade] = useState("");
  const [linkCopiado, setLinkCopiado] = useState(false);
  const [mostrarProximosPassos, setMostrarProximosPassos] = useState(false);
  const [mostrarConviteResumo, setMostrarConviteResumo] = useState(false);
  const trava = useRef(false);
  const finalDaConversa = useRef<HTMLDivElement>(null);
  const rolagemPendente = useRef(false);
  useEffect(() => { const id = window.setInterval(() => setAgora(Date.now()), 1000); return () => window.clearInterval(id); }, []);
  useEffect(() => {
    if (!rolagemPendente.current) return;
    rolagemPendente.current = false;
    finalDaConversa.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [historico]);
  useEffect(() => {
    const salvo = window.sessionStorage.getItem(SESSAO_KEY);
    if (!salvo) return;
    let ativo = true;
    void (async () => {
      try {
        const sessao = JSON.parse(salvo) as { token?: string; nome?: string; contexto?: unknown; avaliacaoCompreensao?: string; avaliacaoRotina?: string; avaliacaoUtilidade?: string; tipoTurno?: TipoTurnoDemo };
        if (!sessao.token) return;
        setOcupado(true);
        const r = await chamar("sessao", { token: sessao.token });
        if (!ativo) return;
        if (!r.ok) {
          window.sessionStorage.removeItem(SESSAO_KEY);
          return;
        }
        const contextoSalvo = normalizarContextoDemo(sessao.contexto);
        setToken(sessao.token);
        setNome(r.nome || sessao.nome || "");
        setHistorico(r.historico ?? []);
        setContexto(contextoSalvo);
        setAvaliacaoCompreensao(sessao.avaliacaoCompreensao ?? "");
        setAvaliacaoRotina(sessao.avaliacaoRotina ?? "");
        setAvaliacaoUtilidade(sessao.avaliacaoUtilidade ?? "");
        const tipoRetomado = r.tipoTurno ?? sessao.tipoTurno ?? "orientacao";
        setTipoTurno(tipoRetomado);
        const t = Date.now();
        setAgora(t);
        setExpiraEm(t + (r.segundosRestantes ?? 0) * 1000);
        if (tipoRetomado === "seguranca") setEtapa("conversa");
        else if (r.estado === "ativa") setEtapa(contextoSalvo ? "conversa" : "contexto");
        else setEtapa("encerramento");
      } catch {
        window.sessionStorage.removeItem(SESSAO_KEY);
      } finally {
        if (ativo) setOcupado(false);
      }
    })();
    return () => { ativo = false; };
  }, []);
  useEffect(() => {
    if (!token) return;
    window.sessionStorage.setItem(SESSAO_KEY, JSON.stringify({
      token,
      nome,
      ...(contexto ? { contexto } : {}),
      avaliacaoCompreensao,
      avaliacaoRotina,
      avaliacaoUtilidade,
      tipoTurno,
    }));
  }, [token, nome, contexto, avaliacaoCompreensao, avaliacaoRotina, avaliacaoUtilidade, tipoTurno]);
  const segundos = Math.max(0, Math.ceil((expiraEm - agora) / 1000));
  const cooldown = Math.max(0, Math.ceil((reenvioEm - agora) / 1000));
  const codigoExpirou = codigoExpiraEm > 0 && agora >= codigoExpiraEm;
  const respostasAyla = historico.filter((mensagem) => mensagem.papel === "ayla").length;
  const progressoAtual = etapa === "entrada"
    ? passoEntrada
    : etapa === "codigo"
      ? 4
      : etapa === "contexto"
        ? 5 + passoContexto
        : 6;

  function voltarEntrada() {
    setErro("");
    setAviso("");
    if (etapa === "codigo") {
      setEtapa("entrada");
      setPassoEntrada(3);
      return;
    }
    if (etapa === "entrada" && passoEntrada > 0) {
      setPassoEntrada((atual) => atual - 1);
      return;
    }
    if (etapa === "contexto" && passoContexto > 0) {
      setPassoContexto((atual) => atual - 1);
    }
  }

  function guardarSessao(tokenAtual: string, contextoAtual?: ContextoDemo | null) {
    window.sessionStorage.setItem(SESSAO_KEY, JSON.stringify({
      token: tokenAtual,
      nome,
      ...(contextoAtual ? { contexto: contextoAtual } : {}),
      avaliacaoCompreensao,
      avaliacaoRotina,
    }));
  }

  function alternar(lista: string[], valor: string, limite: number): string[] {
    if (lista.includes(valor)) return lista.filter((item) => item !== valor);
    return lista.length < limite ? [...lista, valor] : lista;
  }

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
      const r = await chamar("codigo", { nome, whatsapp, aceite });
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
      setToken(r.token);
      guardarSessao(r.token);
      const t = Date.now();
      setAgora(t);
      setExpiraEm(t + (r.segundosRestantes ?? 0) * 1000);
      setEtapa("contexto");
    });
  }

  function contextoAtual(): ContextoDemo | null {
    return normalizarContextoDemo({
      versao: 1,
      vinculo,
      nomeCrianca,
      idade: Number(idadeCrianca),
      genero,
      situacaoDiagnostica,
      diagnosticos,
      outroDiagnostico,
      comunicacao,
      compreensao,
      interacao,
      temas: ["nao_sei"],
      situacoes: [],
      prioridade: "",
      questaoLivre,
    });
  }

  function comecarConversa(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const novoContexto = contextoAtual();
    if (!novoContexto) {
      setErro("Revise as respostas acima para a Ayla começar com o contexto certo.");
      return;
    }
    void executar(async () => {
      const atual = mensagemInicialContextoDemo(novoContexto);
      registrarAcao("contexto_concluido");
      const r = await chamar("mensagem", { token, texto: atual, contexto: novoContexto });
      if (!r.ok || !r.resposta) { explicar(r); return; }
      setContexto(novoContexto);
      guardarSessao(token, novoContexto);
      rolagemPendente.current = true;
      setHistorico([{ papel: "pessoa", texto: atual }, { papel: "ayla", texto: r.resposta }]);
      setSugestoes(r.sugestoes ?? []);
      setTipoTurno(r.tipoTurno ?? "orientacao");
      const t = Date.now();
      setAgora(t);
      setExpiraEm(t + (r.segundosRestantes ?? 0) * 1000);
      setEtapa("conversa");
    });
  }

  async function finalizar(enviarResumo: boolean) {
    const r = await chamar("encerrar", {
      token,
      enviarResumo,
      motivoSatisfacao,
      ...(enviarResumo ? { resumo: fim?.resumo, resumoAssinatura: fim?.resumoAssinatura } : {}),
    });
    if (!r.ok) { explicar(r); return; }
    if (enviarResumo) window.sessionStorage.removeItem(SESSAO_KEY);
    setFim(r);
    setEtapa("resumo");
  }

  function pedirResumo() {
    registrarAcao("encerramento_aberto");
    if (tipoTurno !== "investigacao" && tipoTurno !== "seguranca" && sugestoes.length > 0) {
      setMostrarConviteResumo(true);
      return;
    }
    setEtapa("encerramento");
  }

  function registrarAcao(evento: "contexto_concluido" | "avaliacao_compreensao_positiva" | "avaliacao_compreensao_ajuste" | "avaliacao_rotina_positiva" | "avaliacao_rotina_ajuste" | "avaliacao_utilidade_alta" | "avaliacao_utilidade_media" | "avaliacao_utilidade_baixa" | "encerramento_aberto" | "link_copiado" | "indicacao_aberta" | "assinatura_aberta") {
    void chamar("evento", { token, evento }).catch(() => undefined);
  }

  async function copiarLinkIndicacao() {
    try {
      await navigator.clipboard.writeText(LINK_INDICACAO_COPIAR);
      setLinkCopiado(true);
      registrarAcao("link_copiado");
    } catch {
      setErro("Não conseguimos copiar automaticamente. Você pode enviar pelo WhatsApp abaixo.");
    }
  }

  function enviarTexto(atual: string) {
    const mensagem = atual.trim();
    if (!mensagem) return;
    void executar(async () => {
      const r = await chamar("mensagem", { token, texto: mensagem, contexto });
      if (!r.ok) {
        if (["encerrada", "tempo_esgotado", "turnos_esgotados"].includes(r.motivo ?? "")) { setEtapa("encerramento"); return; }
        explicar(r); return;
      }
      if (!r.resposta) { setErro("A resposta chegou vazia. Sua mensagem não foi apagada."); return; }
      rolagemPendente.current = true;
      setHistorico(h => [...h, { papel: "pessoa", texto: mensagem }, { papel: "ayla", texto: r.resposta! }]);
      setSugestoes(r.sugestoes ?? []);
      setTipoTurno(r.tipoTurno ?? "orientacao");
      if (r.aviso) setAviso(r.aviso);
      setTexto(""); const t = Date.now(); setAgora(t); setExpiraEm(t + (r.segundosRestantes ?? 0) * 1000);
      if (r.tipoTurno !== "seguranca" && r.estado && r.estado !== "ativa") setEtapa("encerramento");
    });
  }

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    enviarTexto(texto);
  }

  return (
    <section className={styles.experiencia}>
      {(etapa === "codigo" || (etapa === "entrada" && passoEntrada > 0) || (etapa === "contexto" && passoContexto > 0)) && (
        <div className={styles.linhaVoltar}>
          <button type="button" className={styles.voltar} onClick={voltarEntrada} aria-label="Voltar para a etapa anterior">‹</button>
        </div>
      )}
      <div key={`${etapa}-${passoEntrada}-${passoContexto}`} className={styles.palco}>
        {etapa === "entrada" && passoEntrada === 0 && <div className={styles.centro}>
          <AylaOrb feliz />
          <div className={styles.cabecalhoTela}>
            <p className={styles.eyebrow}>Uma conversa com a Ayla</p>
            <h1 className={styles.titulo}>Vamos olhar com calma para um momento da sua rotina?</h1>
            <p className={styles.subtitulo}>Você traz uma situação real. A Ayla ajuda a compreender o que pode estar acontecendo e a encontrar caminhos possíveis para vocês.</p>
          </div>
          <div className={styles.acoesCartao}>
            <button type="button" className={styles.botaoPrimario} onClick={() => setPassoEntrada(1)}>Começar</button>
            <p className={styles.nota}>Uma conversa gratuita de até 20 minutos. Uma vez por número de celular.</p>
          </div>
        </div>}

        {etapa === "entrada" && passoEntrada === 1 && <div className={styles.centro}>
          <AylaOrb pequena />
          <div className={styles.cabecalhoTela}>
            <h1 className={styles.titulo}>Este é um bom momento para você?</h1>
            <p className={styles.subtitulo}>A conversa rende mais quando existe um pouco de espaço para pensar com calma.</p>
          </div>
          <div className={styles.acoesCartao} role="group" aria-label="Condições para começar a conversa">
            <button type="button" aria-pressed={tempoDisponivel} className={`${styles.opcaoGrande} ${tempoDisponivel ? styles.opcaoGrandeAtiva : ""}`} onClick={() => setTempoDisponivel((atual) => !atual)}>
              <span className={styles.iconeOpcao} aria-hidden="true">◷</span>
              <span>Tenho uns 20 minutos para esta conversa</span>
              <span className={styles.checkOpcao} aria-hidden="true">✓</span>
            </button>
            <button type="button" aria-pressed={lugarTranquilo} className={`${styles.opcaoGrande} ${lugarTranquilo ? styles.opcaoGrandeAtiva : ""}`} onClick={() => setLugarTranquilo((atual) => !atual)}>
              <span className={styles.iconeOpcao} aria-hidden="true">⌂</span>
              <span>Estou num lugar em que consigo pensar com calma</span>
              <span className={styles.checkOpcao} aria-hidden="true">✓</span>
            </button>
          </div>
          <div className={styles.acoesCartao}>
            <button type="button" className={styles.botaoPrimario} disabled={!tempoDisponivel || !lugarTranquilo} onClick={() => setPassoEntrada(2)}>Vamos começar</button>
            <Link href="/" className="text-sm font-semibold text-[#5B1F9A] underline decoration-[#D9C8F2] underline-offset-4">Agora não é um bom momento</Link>
          </div>
        </div>}

        {etapa === "entrada" && passoEntrada === 2 && <div className={styles.centro}>
          <AylaOrb pequena feliz />
          <div className={styles.cabecalhoTela}>
            <div className={styles.falaAyla}>Oi! Eu sou a Ayla. 💜</div>
            <h1 className={styles.titulo}>Como posso chamar você?</h1>
            <p className={styles.subtitulo}>Quero conversar com você de um jeito próximo, sem transformar esse momento num formulário.</p>
          </div>
          <div className={`${styles.cartao} space-y-4 text-left`}>
            <label className="block space-y-2"><span className="font-semibold">Seu nome</span><input className={CAMPO} autoComplete="given-name" maxLength={120} minLength={2} required value={nome} onChange={e => setNome(e.target.value)} placeholder="Como prefere ser chamada?" /></label>
            <button type="button" className={`${BOTAO} w-full`} disabled={nome.trim().length < 2} onClick={() => setPassoEntrada(3)}>Continuar</button>
          </div>
        </div>}

        {etapa === "entrada" && passoEntrada === 3 && <div className={styles.centro}>
          <AylaOrb pequena feliz />
          <div className={styles.cabecalhoTela}>
            <div className={styles.falaAyla}>Que bom ter você aqui, {nome.trim().split(/\s+/)[0]}.</div>
            <h1 className={styles.titulo}>Qual é o seu WhatsApp?</h1>
            <p className={styles.subtitulo}>Vamos confirmar que o número é seu. O resumo só será enviado se você escolher recebê-lo no final.</p>
          </div>
          <form onSubmit={pedir} className={`${styles.cartao} space-y-4 text-left`}>
            <label className="block space-y-2"><span className="font-semibold">Celular com WhatsApp e DDD</span><input className={CAMPO} type="tel" autoComplete="tel" inputMode="tel" required value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="(11) 98765-4321" /></label>
            <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed"><input type="checkbox" className="mt-1 size-5 shrink-0 accent-[#5B1F9A]" required checked={aceite} onChange={e => setAceite(e.target.checked)} /><span>Declaro que sou responsável pelas informações que compartilho e li os <Link href="/termos" className="font-semibold text-[#5B1F9A] underline">Termos</Link> e a <Link href="/privacidade" className="font-semibold text-[#5B1F9A] underline">Política de Privacidade</Link>. Autorizo o código pelo WhatsApp. Este aceite não inclui ofertas.</span></label>
            <button className={`${BOTAO} w-full`} disabled={ocupado}>{ocupado ? "Pedindo código…" : "Receber código"}</button>
            <p className={styles.nota}>Um teste por número. A conversa é usada apenas nesta demonstração e no resumo que você pedir.</p>
          </form>
        </div>}

        {etapa === "codigo" && <div className={styles.centro}>
          <AylaOrb pequena />
          <div className={styles.cabecalhoTela}>
            <h1 className={styles.titulo}>Digite o código</h1>
            <p className={styles.subtitulo}>Enviamos seis números para o seu WhatsApp. O código vale por 10 minutos.</p>
          </div>
          <div className={styles.cartao}>
            <form onSubmit={confirmar} className="space-y-4 text-left">
              <label className="block space-y-2"><span className="font-semibold">Código de verificação</span><input className={`${CAMPO} ${styles.campoCodigo}`} aria-label="Código de verificação de seis números" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={codigo} onChange={e => setCodigo(e.target.value.replace(/\D/g, ""))} placeholder="000000" /></label>
              {codigoExpirou && <p className={styles.alerta}>Este código expirou. Peça um novo.</p>}
              <button className={`${BOTAO} w-full`} disabled={ocupado || codigo.length !== 6 || codigoExpirou}>{ocupado ? "Conferindo…" : "Confirmar e continuar"}</button>
            </form>
            <button type="button" className={`${styles.botaoSecundario} mt-3 w-full`} disabled={ocupado || cooldown > 0 || reenvios >= 3} onClick={() => pedir()}>{cooldown > 0 ? `Reenviar em ${cooldown}s` : "Não chegou? Enviar de novo"}</button>
            {reenvios >= 3 && <p className={`${styles.nota} mt-3`}>{SUPORTE}</p>}
          </div>
        </div>}
        {etapa === "contexto" && <div className={styles.centro}>
          <AylaOrb pequena feliz={passoContexto === 1} />
          <div className={styles.cabecalhoTela}>
            <p className={styles.eyebrow}>Antes da primeira orientação · {passoContexto + 1} de 2</p>
            <h1 className={styles.titulo}>{passoContexto === 0 ? `${nome.trim().split(/\s+/)[0]}, me conta: o que está pesando aí?` : "Um retrato pequeno para orientar melhor"}</h1>
            <p className={styles.subtitulo}>{passoContexto === 0 ? "Pode ser uma cena que aconteceu, uma dúvida ou algo que tem se repetido. Se a questão misturar assuntos, tudo bem." : "Só o contexto que muda a ajuda. Estas respostas valem apenas para a demonstração e não criam um Perfil."}</p>
          </div>
          <div className={`${styles.cartao} text-left`}>

          {passoContexto === 0 && <div className="space-y-4">
            <label className="block space-y-2"><span className="font-semibold">Conte do seu jeito</span><textarea className={CAMPO} rows={5} maxLength={600} value={questaoLivre} onChange={e => setQuestaoLivre(e.target.value)} placeholder="Por exemplo: o que acontece, quando começa e o que vocês já tentaram…" /></label>
            <div className="space-y-2">
              <p className={styles.nota}>Se ajudar, comece por uma destas cenas:</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Exemplos de situações para contar">
                {["A hora do banho vira uma briga", "Não aceita parar de brincar", "Só dorme se eu ficar ao lado"].map((exemplo) => <button key={exemplo} type="button" className={styles.chip} onClick={() => setQuestaoLivre(`${exemplo}. `)}>{exemplo}</button>)}
              </div>
            </div>
            <button type="button" className={`${styles.botaoAmarelo} w-full`} disabled={questaoLivre.trim().length < 8} onClick={() => setPassoContexto(1)}>Continuar</button>
          </div>}

          {passoContexto === 1 && <form onSubmit={comecarConversa} className="space-y-5">
            <fieldset className={styles.secaoPergunta}><legend className="font-semibold">Qual é o seu vínculo com essa pessoa?</legend><div className="flex flex-wrap gap-2">{VINCULOS_DEMO.map(opcao => <button key={opcao.value} type="button" aria-pressed={vinculo === opcao.value} className={vinculo === opcao.value ? styles.chipAtivo : styles.chip} onClick={() => setVinculo(opcao.value)}>{opcao.label}</button>)}</div></fieldset>
            <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
              <label className="block space-y-2"><span className="font-medium">Como podemos chamar essa pessoa?</span><input className={CAMPO} maxLength={60} value={nomeCrianca} onChange={e => setNomeCrianca(e.target.value)} placeholder="Primeiro nome ou apelido" /></label>
              <label className="block space-y-2"><span className="font-medium">Qual é a idade?</span><input className={CAMPO} type="number" inputMode="numeric" min={0} max={120} value={idadeCrianca} onChange={e => setIdadeCrianca(e.target.value)} /></label>
            </div>
            <fieldset className={styles.secaoPergunta}><legend className="font-semibold">Como devo me referir a essa pessoa?</legend><p className="text-sm leading-relaxed text-gray-600">Assim a Ayla acerta os pronomes durante a conversa.</p><div className="flex flex-wrap gap-2">{GENEROS_DEMO.map(opcao => <button key={opcao.value} type="button" aria-pressed={genero === opcao.value} className={genero === opcao.value ? styles.chipAtivo : styles.chip} onClick={() => setGenero(opcao.value)}>{opcao.label}</button>)}</div></fieldset>
            <div className={styles.secaoPergunta}>
              <p className="font-medium">Sobre diagnóstico hoje</p>
              <div className="flex flex-wrap gap-2">{SITUACOES_DIAGNOSTICAS_DEMO.map(opcao => <button key={opcao.value} type="button" aria-pressed={situacaoDiagnostica === opcao.value} className={situacaoDiagnostica === opcao.value ? styles.chipAtivo : styles.chip} onClick={() => { setSituacaoDiagnostica(opcao.value); if (opcao.value !== "confirmado") setDiagnosticos([]); }}>{opcao.label}</button>)}</div>
            </div>
            {situacaoDiagnostica === "confirmado" && <div className="space-y-2 rounded-2xl bg-[#FAF6EF] p-4">
              <p className="text-sm font-medium">Qual ou quais?</p>
              <div className="flex flex-wrap gap-2">{DIAGNOSTICOS_DEMO.map(opcao => <button key={opcao.value} type="button" aria-pressed={diagnosticos.includes(opcao.value)} className={diagnosticos.includes(opcao.value) ? styles.chipAtivo : styles.chip} onClick={() => setDiagnosticos(atual => alternar(atual, opcao.value, 4))}>{opcao.label}</button>)}</div>
              {diagnosticos.includes("outro") && <input className={CAMPO} maxLength={120} value={outroDiagnostico} onChange={e => setOutroDiagnostico(e.target.value)} placeholder="Se quiser, diga qual" />}
            </div>}
            <div className="space-y-3">
              <fieldset className={styles.secaoPergunta}><legend className="font-semibold">Como se comunica hoje?</legend><div className="flex flex-wrap gap-2">{OPCOES_COMUNICACAO_DEMO.map(opcao => <button key={opcao} type="button" aria-pressed={comunicacao === opcao} className={comunicacao === opcao ? styles.chipAtivo : styles.chip} onClick={() => setComunicacao(opcao)}>{opcao}</button>)}</div></fieldset>
              <fieldset className={styles.secaoPergunta}><legend className="font-semibold">Como entende melhor o que acontece?</legend><div className="flex flex-wrap gap-2">{OPCOES_COMPREENSAO_DEMO.map(opcao => <button key={opcao} type="button" aria-pressed={compreensao === opcao} className={compreensao === opcao ? styles.chipAtivo : styles.chip} onClick={() => setCompreensao(opcao)}>{opcao}</button>)}</div></fieldset>
              <fieldset className={styles.secaoPergunta}><legend className="font-semibold">Quando alguém chama, mostra ou propõe algo…</legend><p className="text-sm leading-relaxed text-gray-600">Queremos entender como costuma notar, responder ou entrar na interação — não medir obediência.</p><div className="flex flex-wrap gap-2">{OPCOES_INTERACAO_DEMO.map(opcao => <button key={opcao} type="button" aria-pressed={interacao === opcao} className={interacao === opcao ? styles.chipAtivo : styles.chip} onClick={() => setInteracao(opcao)}>{opcao}</button>)}</div></fieldset>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row"><button type="button" className={styles.botaoSecundario} onClick={() => setPassoContexto(0)}>Voltar</button><button className={`${styles.botaoAmarelo} flex-1`} disabled={ocupado || !vinculo || !nomeCrianca.trim() || idadeCrianca === "" || !genero || !situacaoDiagnostica || (situacaoDiagnostica === "confirmado" && diagnosticos.length === 0) || !comunicacao || !compreensao || !interacao}>{ocupado ? "Ayla lendo com atenção…" : "Começar a conversa"}</button></div>
          </form>}
          </div>
        </div>}
        {etapa === "conversa" && <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">Sua conversa com a Ayla</h2><span className="text-sm tabular-nums">{Math.floor(segundos / 60)}:{String(segundos % 60).padStart(2, "0")} restantes</span></div>
          <div className="max-h-[48dvh] space-y-4 overflow-y-auto rounded-2xl bg-[#FAF8F4] p-4" role="log" aria-live="polite" aria-label="Conversa">
            {historico.length === 0 && <p className="leading-relaxed">Oi, {nome.split(" ")[0]}. O que está pesando hoje?</p>}
            {historico.map((m, i) => <div key={i} className={`max-w-[95%] break-words rounded-2xl p-4 text-sm leading-relaxed ${m.papel === "pessoa" ? "ml-auto whitespace-pre-wrap bg-purple-100" : "bg-white"}`}><span className="mb-1 block text-xs font-semibold text-purple-900">{m.papel === "pessoa" ? "Você" : "Ayla"}</span>{m.papel === "ayla" ? <RespostaMarkdown texto={m.texto} className="flex flex-col gap-3" /> : m.texto}</div>)}
            {ocupado && <p className="text-sm text-purple-800">Ayla respondendo…</p>}<div ref={finalDaConversa} />
          </div>
          {!ocupado && respostasAyla >= 1 && !avaliacaoCompreensao && tipoTurno !== "investigacao" && tipoTurno !== "seguranca" && <div className="space-y-3 rounded-2xl border border-purple-200 bg-purple-50 p-4"><p className="font-semibold">Isso se parece com o que acontece por aí?</p><div className="flex flex-wrap gap-2">
            <button type="button" className="min-h-11 rounded-full bg-[#6B298A] px-4 py-2 text-sm font-semibold text-white" onClick={() => { setAvaliacaoCompreensao("sim"); registrarAcao("avaliacao_compreensao_positiva"); }}>Sim, descreveu bem</button>
            <button type="button" className="min-h-11 rounded-full border border-purple-200 bg-white px-4 py-2 text-sm" onClick={() => { setAvaliacaoCompreensao("parcial"); registrarAcao("avaliacao_compreensao_ajuste"); enviarTexto("Fez sentido em parte. Quero ajustar a leitura antes de avançar."); }}>Em parte</button>
            <button type="button" className="min-h-11 rounded-full border border-purple-200 bg-white px-4 py-2 text-sm" onClick={() => { setAvaliacaoCompreensao("nao"); registrarAcao("avaliacao_compreensao_ajuste"); enviarTexto("Ainda não é bem isso. Pode fazer uma pergunta curta para entender melhor?"); }}>Ainda não é isso</button>
          </div></div>}
          {!ocupado && respostasAyla >= 2 && avaliacaoCompreensao === "sim" && !avaliacaoRotina && tipoTurno !== "seguranca" && <div className="space-y-3 rounded-2xl border border-amber-300 bg-[#FFF9DC] p-4"><p className="font-semibold text-[#4F3D00]">Isso cabe na rotina de vocês hoje?</p><div className="flex flex-wrap gap-2">
            <button type="button" className="min-h-11 rounded-full bg-[#F4B400] px-4 py-2 text-sm font-semibold text-[#342900]" onClick={() => { setAvaliacaoRotina("sim"); registrarAcao("avaliacao_rotina_positiva"); }}>Sim, consigo testar</button>
            <button type="button" className="min-h-11 rounded-full border border-amber-300 bg-white px-4 py-2 text-sm" onClick={() => { setAvaliacaoRotina("menor"); registrarAcao("avaliacao_rotina_ajuste"); enviarTexto("Preciso de uma versão ainda menor para testar hoje."); }}>Preciso de algo menor</button>
            <button type="button" className="min-h-11 rounded-full border border-amber-300 bg-white px-4 py-2 text-sm" onClick={() => { setAvaliacaoRotina("nao_sei"); registrarAcao("avaliacao_rotina_ajuste"); enviarTexto("Ainda não sei como encaixar isso na nossa rotina."); }}>Não sei como encaixar</button>
          </div></div>}
          {tipoTurno === "seguranca" ? <div className="rounded-2xl border border-purple-200 bg-purple-50 p-5">
            <p className="font-semibold text-purple-950">Agora, o cuidado vem primeiro.</p>
            <p className="mt-2 text-sm leading-relaxed text-purple-900">Fique com essa pessoa e siga o encaminhamento acima. Quando vocês estiverem bem, a Kolo continua aqui.</p>
          </div> : segundos > 0 ? <form onSubmit={enviar} className="space-y-3">
            {!mostrarConviteResumo && !texto && sugestoes.length > 0 && (tipoTurno === "investigacao" || Boolean(avaliacaoCompreensao)) && <div className="space-y-2 rounded-2xl border border-amber-300 bg-[#FFF9DC] p-4"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#745B00]">{tipoTurno === "investigacao" ? "Você pode responder por aqui" : tipoTurno === "crencas" ? "Isso faz sentido para você?" : "O que você quer aprofundar?"}</p><p className="text-sm text-[#6A5500]">Toque em uma opção ou escreva do seu jeito.</p><div role="group" aria-label="Sugestões de resposta" className="flex flex-wrap gap-2">
              {sugestoes.map(opcao => <button key={opcao} type="button" disabled={ocupado} className="min-h-11 rounded-full border border-amber-300 bg-white px-4 text-sm font-medium text-[#4F3D00]" onClick={() => enviarTexto(opcao)}>{opcao}</button>)}
            </div></div>}
            <label className="block space-y-2"><span>Prefere responder com suas palavras?</span><textarea ref={campoResposta} disabled={ocupado} className={CAMPO} rows={3} maxLength={1500} required value={texto} onChange={e => setTexto(e.target.value)} placeholder="Escreva sua resposta para a Ayla." /></label><button className={`${BOTAO} w-full`} disabled={ocupado || !texto.trim()}>Enviar para a Ayla</button></form> : <p>Os 20 minutos terminaram. Você pode abrir o resumo abaixo.</p>}
          {tipoTurno !== "seguranca" && <div className="sticky bottom-2 rounded-2xl border border-amber-300 bg-[#FFF9DC] p-3 shadow-sm">
            {mostrarConviteResumo ? <div className="space-y-3">
              <div><p className="font-semibold text-[#4F3D00]">Antes do resumo, quer abrir mais uma porta?</p><p className="mt-1 text-sm text-[#6A5500]">Você pode aprofundar o que mais ajudaria agora — ou seguir para o resumo sem perder nada do que já construíram.</p></div>
              <div className="flex flex-wrap gap-2">{sugestoes.map((opcao) => <button key={opcao} type="button" className="min-h-11 rounded-full border border-amber-300 bg-white px-4 py-2 text-sm font-medium text-[#4F3D00]" onClick={() => { setMostrarConviteResumo(false); enviarTexto(opcao); }}>{opcao}</button>)}</div>
              <button type="button" className="min-h-11 w-full rounded-xl bg-[#F4B400] px-4 py-3 font-semibold text-[#342900]" onClick={() => setEtapa("encerramento")}>Estou satisfeita · ir para o resumo</button>
            </div> : <>
              <button className="min-h-11 w-full rounded-xl bg-[#F4B400] px-4 py-3 font-semibold text-[#342900] disabled:opacity-50" disabled={ocupado} onClick={pedirResumo}>Já me ajudou · quero meu resumo</button>
              <p className="mt-2 text-center text-xs text-[#6A5500]">Você pode encerrar satisfeita a qualquer momento.</p>
            </>}
          </div>}
          {tipoTurno !== "seguranca" && <p className="text-xs text-gray-600">Nesta demonstração, responda por texto. O envio de áudio não está disponível aqui.</p>}
        </div>}
        {etapa === "encerramento" && <div className="space-y-5">
          <div className="rounded-2xl bg-[#FFF9DC] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#745B00]">Fechando com sentido</p>
            <h2 className="mt-2 text-xl font-semibold">Que bom que esta conversa já te ajudou.</h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-700">Antes do resumo, se quiser, conte o que fez mais diferença. Isso nos ajuda a melhorar sem pedir que você escreva uma avaliação.</p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="O que mais ajudou">
            {["Entendi melhor o que pode estar acontecendo", "Saí com algo concreto para testar", "As frases e exemplos ajudaram", "Senti que a orientação foi feita para nós"].map(opcao => <button key={opcao} type="button" aria-pressed={motivoSatisfacao === opcao} className={`min-h-11 rounded-full border px-4 py-2 text-sm ${motivoSatisfacao === opcao ? "border-[#6B298A] bg-[#6B298A] text-white" : "border-purple-200"}`} onClick={() => setMotivoSatisfacao(opcao)}>{opcao}</button>)}
          </div>
          <div className="space-y-3 rounded-2xl border border-amber-300 bg-[#FFF9DC] p-5">
            <div>
              <h3 className="font-semibold text-[#4F3D00]">Este tipo de orientação personalizada seria útil no dia a dia de vocês?</h3>
              <p className="mt-1 text-sm text-[#6A5500]">Uma resposta rápida e opcional — ela nos ajuda a construir uma Kolo cada vez mais útil.</p>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Utilidade da orientação personalizada">
              {[
                ["sim", "Sim, quero continuar", "avaliacao_utilidade_alta"],
                ["talvez", "Talvez, quero conhecer melhor", "avaliacao_utilidade_media"],
                ["nao_agora", "Não agora", "avaliacao_utilidade_baixa"],
              ].map(([valor, rotulo, evento]) => <button key={valor} type="button" aria-pressed={avaliacaoUtilidade === valor} className={`min-h-11 rounded-full border px-4 py-2 text-sm ${avaliacaoUtilidade === valor ? "border-[#F4B400] bg-[#F4B400] font-semibold text-[#342900]" : "border-amber-300 bg-white text-[#4F3D00]"}`} onClick={() => { setAvaliacaoUtilidade(valor); registrarAcao(evento as "avaliacao_utilidade_alta" | "avaliacao_utilidade_media" | "avaliacao_utilidade_baixa"); }}>{rotulo}</button>)}
            </div>
          </div>
          <div className="rounded-2xl border border-purple-200 bg-purple-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B298A]">Como a Kolo continua com você</p>
            <h3 className="mt-2 font-semibold text-gray-900">A conversa não precisa terminar nesta descoberta.</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-gray-700">
              <li>A Ayla passa a considerar o Perfil e o que vocês descobrem ao longo do tempo.</li>
              <li>Você pode aprofundar cada tema com orientações, frases, brincadeiras e planos para a rotina.</li>
              <li>As conquistas e os ajustes ficam conectados, para a próxima conversa não começar do zero.</li>
            </ul>
          </div>
          <button className={`${BOTAO} w-full bg-[#F4B400] text-[#342900]`} disabled={ocupado || historico.length === 0} onClick={() => void executar(() => finalizar(false))}>{ocupado ? "Preparando seu resumo…" : "Ver meu resumo"}</button>
          {segundos > 0 && <button className="min-h-11 w-full rounded-xl border border-purple-200 px-4 py-3" disabled={ocupado} onClick={() => setEtapa("conversa")}>Quero continuar conversando</button>}
        </div>}
        {etapa === "resumo" && <div className="space-y-4">
          <h2 className="text-xl font-semibold">O que ficou desta conversa</h2>
          {fim?.resumo ? <div className="rounded-2xl bg-purple-50 p-5 leading-relaxed"><RespostaMarkdown texto={fim.resumo} className="flex flex-col gap-3" /></div> : <p>{fim?.resumoEnviado ? "O resumo desta conversa foi enviado para o seu WhatsApp." : "Ainda não houve conversa suficiente para gerar um resumo."}</p>}
          {fim?.resumoEnviado ? <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">O mesmo resumo que você conferiu foi enviado para o seu WhatsApp.</p> : fim?.resumo ? <button className={`${BOTAO} w-full`} disabled={ocupado || !fim.resumoAssinatura} onClick={() => void executar(() => finalizar(true))}>{ocupado ? "Enviando…" : "Enviar este mesmo resumo no WhatsApp"}</button> : null}
          {!mostrarProximosPassos ? (
            <button type="button" className="min-h-11 w-full rounded-xl border border-purple-200 bg-white px-4 py-3 font-semibold text-[#6B298A]" onClick={() => setMostrarProximosPassos(true)}>Ver próximos passos</button>
          ) : <div className="space-y-4 rounded-2xl border border-purple-100 bg-[#FAF8FF] p-5">
            <Link href={assinarHref} className={`${BOTAO} w-full`} onClick={() => registrarAcao("assinatura_aberta")}>Assinar a Kolo · {preco}/mês</Link>
            <div className="space-y-3">
              <div>
                <h3 className="font-semibold">Compartilhar a Kolo com outra mãe</h3>
                <p className="mt-1 text-sm leading-relaxed text-gray-600">Ela receberá apenas o link da página inicial da Kolo — nunca a sua conversa.</p>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <button type="button" className="min-h-11 rounded-xl border border-purple-200 bg-white px-4 py-2 font-semibold text-[#6B298A]" onClick={() => void copiarLinkIndicacao()}>{linkCopiado ? "Link copiado ✓" : "Copiar link da Kolo"}</button>
                <a href={INDICAR_HREF} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#6B298A] px-4 py-2 text-center font-semibold text-white" onClick={() => registrarAcao("indicacao_aberta")}>Enviar pelo WhatsApp</a>
              </div>
            </div>
          </div>}
          <details className="rounded-xl border border-purple-100 p-4"><summary className="min-h-11 cursor-pointer">Reler a conversa</summary>{historico.map((m, i) => <p key={i} className="mt-3 whitespace-pre-wrap break-words text-sm"><strong>{m.papel === "pessoa" ? "Você" : "Ayla"}:</strong> {m.texto}</p>)}</details>
        </div>}
        {aviso && <p role="status" className={styles.aviso}>{aviso}</p>}
        {erro && <p role="alert" className={styles.alerta}>{erro}</p>}
        {erro && mostrarAssinar && <Link href={assinarHref} className={`${BOTAO} w-full`}>Assinar · {preco}/mês</Link>}
      </div>
      {(etapa === "entrada" || etapa === "codigo" || etapa === "contexto") && <div className={styles.progresso} aria-label={`Etapa ${progressoAtual + 1} de 7`}>
        {Array.from({ length: 7 }, (_, indice) => <span key={indice} className={indice < progressoAtual ? styles.feito : indice === progressoAtual ? styles.atual : ""} />)}
      </div>}
    </section>
  );
}
