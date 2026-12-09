import { describe, it, expect, vi, beforeEach } from "vitest";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { esquecerCacheDeDocumentos } from "@/lib/ayla/documentos";
import type { EntradaConversacional } from "@/lib/ia/provider";
import { assinarResumoDemo, validarResumoDemo } from "./dados-protegidos";

/**
 * DEMONSTRAÇÃO DA AYLA (PEND-259) — o fluxo inteiro, sem rede.
 *
 * Banco em memória, Z-API e modelo falsos. O que se prende:
 *   · código só sai para dados válidos, com cooldown e teto de reenvios;
 *   · o código não aparece em retorno, log nem banco (só o hash);
 *   · confirmação abre 20 minutos; número confirmado não faz outra;
 *   · conversa usa Core + condução do Admin; sem condução ativa não abre;
 *   · teto de mensagens e de tempo;
 *   · o mesmo resumo visto sai UMA vez para o número confirmado;
 *   · a simulação do Admin não grava nada e não envia nada.
 */

const logs: Array<Record<string, unknown>> = [];
vi.mock("@/lib/log", () => ({
  logEvent: async (e: Record<string, unknown>) => {
    logs.push(e);
  },
  logServerError: async () => {},
}));

const {
  pedirCodigo,
  confirmarCodigo,
  conversar,
  retomar,
  encerrar,
  avancarEtapaDemo,
  simularNoAdmin,
} = await import("./servico");
const { MAX_TURNOS, DURACAO_MIN, hash, whatsappParaE164, validarDados, estadoDaSessao } = await import("./regras");

type Envio = { phoneE164: string; texto: string };

let db: BancoMemoria;
let envios: Envio[];
let prompts: EntradaConversacional[];
let agora: number;
const SEGREDO_RESUMO = Buffer.alloc(32, 11).toString("base64url");

function deps(extra: Partial<{
  falharEnvio: boolean;
  falharModelo: boolean;
  gerar: (entrada: EntradaConversacional) => Promise<{
    texto: string; provider: "openai"; model: string; tokensIn: number; tokensOut: number;
    cacheRead: number; cacheWrite: number; ms: number; motivoDeParada: "stop";
  }>;
}> = {}) {
  return {
    admin: db.cliente(),
    enviarWhatsApp: async (p: Envio) => {
      if (extra.falharEnvio) throw new Error("zapi fora");
      envios.push(p);
    },
    gerar: async (e: EntradaConversacional) => {
      prompts.push(e);
      if (extra.falharModelo) throw new Error("modelo fora");
      if (extra.gerar) return extra.gerar(e);
      const resumo = e.system.includes("RESUMO");
      return {
        texto: resumo ? "• Vocês falaram da hora de dormir." : `Resposta ${prompts.length}`,
        provider: "openai" as const,
        model: "m",
        tokensIn: 1,
        tokensOut: 1,
        cacheRead: 0,
        cacheWrite: 0,
        ms: 1,
        motivoDeParada: "stop",
      };
    },
    agora: () => agora,
    protegerTelefone: (phoneE164: string) => ({
      hash: `h:${phoneE164.replace(/\D/g, "")}`,
      cifrado: `enc:${Buffer.from(phoneE164).toString("base64url")}`,
    }),
    revelarTelefone: (cifrado: string) => Buffer.from(cifrado.replace(/^enc:/, ""), "base64url").toString(),
    assinarResumo: (demoId: string, resumo: string) => assinarResumoDemo(demoId, resumo, SEGREDO_RESUMO),
    validarResumo: (demoId: string, resumo: string, assinatura: string) => validarResumoDemo(demoId, resumo, assinatura, SEGREDO_RESUMO),
  };
}

const PESSOA = { nome: "Marina Souza", email: "marina@exemplo.com", whatsapp: "(11) 98888-7777", aceite: true };

function codigoEnviado(): string {
  const ultimo = envios[envios.length - 1]?.texto ?? "";
  return ultimo.match(/\b(\d{6})\b/)?.[1] ?? "";
}

async function demoConfirmada() {
  const p = await pedirCodigo(deps(), PESSOA);
  if (!p.ok) throw new Error(`pedido falhou: ${JSON.stringify(p)}`);
  const c = await confirmarCodigo(deps(), { demoId: p.demoId, codigo: codigoEnviado() });
  if (!c.ok || !("token" in c)) throw new Error(`confirmação falhou: ${JSON.stringify(c)}`);
  return { demoId: p.demoId, token: c.token };
}

beforeEach(() => {
  db = new BancoMemoria();
  envios = [];
  prompts = [];
  logs.length = 0;
  agora = Date.now();
  esquecerCacheDeDocumentos();
  db.semear("ayla_documentos", [
    { chave: "core", versao: 9, status: "ativo", conteudo: "CORE-DA-AYLA" },
    { chave: "demonstracao", versao: 2, status: "ativo", conteudo: "CONDUCAO-DA-KARINA" },
  ]);
});

describe("regras puras", () => {
  it("WhatsApp: celular brasileiro com ou sem país e máscara; fixo e lixo não", () => {
    expect(whatsappParaE164("(11) 98888-7777")).toBe("+5511988887777");
    expect(whatsappParaE164("+55 11 98888-7777")).toBe("+5511988887777");
    expect(whatsappParaE164("11 3333-4444")).toBeNull();
    expect(whatsappParaE164("123")).toBeNull();
  });

  it("nome, WhatsApp e aceite são obrigatórios; e-mail só é validado se vier", () => {
    expect(validarDados({ ...PESSOA, nome: "a" })).toEqual({ ok: false, campo: "nome" });
    expect(validarDados({ ...PESSOA, email: "sem-arroba" })).toEqual({ ok: false, campo: "email" });
    expect(validarDados({ ...PESSOA, whatsapp: "11 3333-4444" })).toEqual({ ok: false, campo: "whatsapp" });
    expect(validarDados({ ...PESSOA, aceite: false })).toEqual({ ok: false, campo: "aceite" });
    expect(validarDados(PESSOA).ok).toBe(true);
    expect(validarDados({ ...PESSOA, email: undefined })).toMatchObject({ ok: true, dados: { email: null } });
  });

  it("estado da sessão: tempo e teto de mensagens", () => {
    const fim = new Date(agora + 60_000).toISOString();
    expect(estadoDaSessao({ encerrada_em: null, expira_em: fim, turnos: 0 }, agora)).toBe("ativa");
    expect(estadoDaSessao({ encerrada_em: null, expira_em: fim, turnos: MAX_TURNOS }, agora)).toBe("turnos_esgotados");
    expect(estadoDaSessao({ encerrada_em: null, expira_em: fim, turnos: 0 }, agora + 61_000)).toBe("tempo_esgotado");
    expect(estadoDaSessao({ encerrada_em: fim, expira_em: fim, turnos: 0 }, agora)).toBe("encerrada");
  });
});

describe("1. pedir o código", () => {
  it("dados válidos: código vai para o WhatsApp informado e só o hash fica no banco", async () => {
    const r = await pedirCodigo(deps(), PESSOA);
    expect(r.ok).toBe(true);
    expect(envios).toHaveLength(1);
    expect(envios[0].phoneE164).toBe("+5511988887777");
    const codigo = codigoEnviado();
    expect(codigo).toMatch(/^\d{6}$/);

    const [linha] = db.linhas("demonstracoes_ayla");
    expect(linha.codigo_hash).toBe(hash(codigo));
    expect(JSON.stringify(linha)).not.toContain(codigo);
    expect(JSON.stringify(r)).not.toContain(codigo);
    expect(JSON.stringify(logs)).not.toContain(codigo);
    expect(JSON.stringify(logs)).not.toContain("98888");
    expect(linha.telefone_e164).toMatch(/^enc:/);
    expect(linha.telefone_cifrado).toBe(linha.telefone_e164);
    expect(linha.telefone_hash).toMatch(/^h:/);
    expect(JSON.stringify(linha)).not.toContain("+5511988887777");
    expect(linha.aceite_termos_em).toBeTruthy();
    expect(linha.aceite_privacidade_em).toBeTruthy();
  });

  it("dados inválidos não gravam nem enviam", async () => {
    const r = await pedirCodigo(deps(), { ...PESSOA, aceite: false });
    expect(r).toEqual({ ok: false, motivo: "dados_invalidos", campo: "aceite" });
    expect(envios).toHaveLength(0);
    expect(db.linhas("demonstracoes_ayla")).toHaveLength(0);
  });

  it("reenvio: cooldown de 60 s, depois atualiza a MESMA linha; teto de 3 reenvios", async () => {
    await pedirCodigo(deps(), PESSOA);
    const cedo = await pedirCodigo(deps(), PESSOA);
    expect(cedo.ok).toBe(false);
    expect((cedo as { motivo: string }).motivo).toBe("cooldown");

    for (let i = 0; i < 3; i++) {
      agora += 61_000;
      expect((await pedirCodigo(deps(), PESSOA)).ok).toBe(true);
    }
    agora += 61_000;
    expect(await pedirCodigo(deps(), PESSOA)).toEqual({ ok: false, motivo: "max_reenvios" });
    expect(db.linhas("demonstracoes_ayla")).toHaveLength(1);
  });

  it("Z-API fora: avisa envio_falhou (não finge que mandou)", async () => {
    const r = await pedirCodigo(deps({ falharEnvio: true }), PESSOA);
    expect(r).toEqual({ ok: false, motivo: "envio_falhou" });
    expect(logs.some((l) => l.kind === "demo_codigo_envio_falhou" && l.severity === "error")).toBe(true);
  });
});

describe("2. confirmar e o 1 por número", () => {
  it("Agora não verifica o WhatsApp antes do lembrete e não consome a conversa", async () => {
    const pedido = await pedirCodigo(deps(), {
      whatsapp: PESSOA.whatsapp,
      aceite: true,
      finalidade: "lembrete",
      lembreteQuando: new Date(agora + 2 * 60 * 60 * 1000).toISOString(),
    });
    expect(pedido.ok).toBe(true);
    const confirmado = await confirmarCodigo(deps(), {
      demoId: (pedido as { demoId: string }).demoId,
      codigo: codigoEnviado(),
    });
    expect(confirmado).toEqual({ ok: true, lembreteAgendado: true });
    const linha = db.linhas("demonstracoes_ayla")[0];
    expect(linha).toMatchObject({
      finalidade_codigo: "lembrete",
      status: "lembrete_agendado",
    });
    expect(linha.token_hash).toBeUndefined();
    expect(linha.expira_em).toBeUndefined();
    envios = [];
    expect((await pedirCodigo(deps(), { ...PESSOA, email: undefined })).ok).toBe(true);
    expect(envios).toHaveLength(1);
  });

  it("código certo abre 20 minutos e devolve o token (só o hash fica no banco)", async () => {
    const { token } = await demoConfirmada();
    const [linha] = db.linhas("demonstracoes_ayla");
    expect(linha.verificado_em).toBeTruthy();
    expect(linha.codigo_hash).toBeNull();
    expect(linha.token_hash).toBe(hash(token));
    expect(Date.parse(linha.expira_em as string) - agora).toBe(DURACAO_MIN * 60 * 1000);
    expect(linha.whatsapp_verificado_em).toBeTruthy();
    expect(Date.parse(linha.retomar_ate as string) - agora).toBe(24 * 60 * 60 * 1000);
  });

  it("código errado conta tentativa; na 3ª, bloqueia conforme a regra aprovada", async () => {
    const p = await pedirCodigo(deps(), PESSOA);
    const demoId = (p as { demoId: string }).demoId;
    const certo = codigoEnviado();
    const errado = certo === "000000" ? "111111" : "000000";
    const motivos: string[] = [];
    for (let i = 0; i < 3; i++) {
      const r = await confirmarCodigo(deps(), { demoId, codigo: errado });
      motivos.push((r as { motivo: string }).motivo);
    }
    expect(motivos).toEqual(["codigo_errado", "codigo_errado", "max_tentativas"]);
    expect(await confirmarCodigo(deps(), { demoId, codigo: certo })).toEqual({ ok: false, motivo: "max_tentativas" });
  });

  it("código expirado não confirma", async () => {
    const p = await pedirCodigo(deps(), PESSOA);
    agora += 11 * 60 * 1000;
    const r = await confirmarCodigo(deps(), { demoId: (p as { demoId: string }).demoId, codigo: codigoEnviado() });
    expect(r).toEqual({ ok: false, motivo: "expirado" });
  });

  it("MORDE: número que já fez a demonstração não recebe outro código", async () => {
    await demoConfirmada();
    envios = [];
    agora += 24 * 60 * 60 * 1000;
    // Mesmo número escrito de outro jeito (com país, sem máscara).
    const r = await pedirCodigo(deps(), { ...PESSOA, whatsapp: "5511988887777", email: "outro@exemplo.com" });
    expect(r).toEqual({ ok: false, motivo: "ja_usou" });
    expect(envios).toHaveLength(0);
  });

  it("QA ilimitado apaga somente a sessão anterior e começa outra", async () => {
    const anterior = await demoConfirmada();
    expect(db.linhas("demonstracoes_ayla")).toHaveLength(1);
    db.semear("eventos_app", [{
      kind: "demo_link_copiado",
      payload: { demo_id: anterior.demoId },
      "payload->>demo_id": anterior.demoId,
    }, {
      kind: "demo_modelo_falhou",
      payload: { demo_id: anterior.demoId, erro: { mensagem: "falha editorial sintética" } },
      "payload->>demo_id": anterior.demoId,
    }]);

    envios = [];
    const r = await pedirCodigo({ ...deps(), qaIlimitado: () => true }, {
      ...PESSOA,
      whatsapp: "5511988887777",
      email: "qa-novo@exemplo.com",
    });

    expect(r.ok).toBe(true);
    expect(envios).toHaveLength(1);
    expect(db.linhas("demonstracoes_ayla")).toHaveLength(1);
    expect(db.linhas("demonstracoes_ayla")[0].email).toBeNull();
    expect(db.linhas("eventos_app")).toEqual([
      expect.objectContaining({ kind: "demo_modelo_falhou" }),
    ]);
    expect(logs.some((item) => item.kind === "demo_qa_reiniciada")).toBe(true);
  });

  it("QA ilimitado não reinicia se não conseguir limpar os eventos anteriores", async () => {
    const anterior = await demoConfirmada();
    db.semear("eventos_app", [{
      kind: "demo_link_copiado",
      payload: { demo_id: anterior.demoId },
      "payload->>demo_id": anterior.demoId,
    }]);
    db.falhamAoEscrever.add("eventos_app");
    envios = [];

    const r = await pedirCodigo({ ...deps(), qaIlimitado: () => true }, PESSOA);

    expect(r).toEqual({ ok: false, motivo: "erro" });
    expect(envios).toHaveLength(0);
    expect(db.linhas("demonstracoes_ayla")).toHaveLength(1);
    expect(db.linhas("eventos_app")).toHaveLength(1);
    expect(logs.find((item) => item.kind === "demo_pedido_erro")?.payload).toMatchObject({
      etapa: "limpar_eventos_qa",
    });
  });

  it("QA ilimitado não envia outro código se a remoção anterior falhar", async () => {
    await demoConfirmada();
    envios = [];
    db.falhamAoEscrever.add("demonstracoes_ayla");

    const r = await pedirCodigo({ ...deps(), qaIlimitado: () => true }, PESSOA);

    expect(r).toEqual({ ok: false, motivo: "erro" });
    expect(envios).toHaveLength(0);
    expect(db.linhas("demonstracoes_ayla")).toHaveLength(1);
  });

  it("corrida: o índice único do banco recusa a segunda confirmação → ja_usou", async () => {
    const p = await pedirCodigo(deps(), PESSOA);
    const cliente = db.cliente() as unknown as { from: (t: string) => unknown };
    const comIndice = {
      from: (t: string) => {
        const q = cliente.from(t) as Record<string, unknown> & { update: (l: unknown) => unknown };
        if (t !== "demonstracoes_ayla") return q;
        const updateOriginal = q.update.bind(q);
        q.update = (linha: unknown) => {
          if ((linha as Record<string, unknown>).verificado_em) {
            const falha = { eq: () => falha, is: () => falha, select: async () => ({ data: null, error: { code: "23505", message: "duplicate key" } }) };
            return falha;
          }
          return updateOriginal(linha);
        };
        return q;
      },
    };
    const r = await confirmarCodigo({ ...deps(), admin: comIndice as never }, {
      demoId: (p as { demoId: string }).demoId,
      codigo: codigoEnviado(),
    });
    expect(r).toEqual({ ok: false, motivo: "ja_usou" });
  });
});

describe("3. conversar", () => {
  it("o servidor aceita só a próxima etapa prevista e limita o relógio informado pelo cliente", async () => {
    const { token } = await demoConfirmada();
    expect(await avancarEtapaDemo(deps(), { token, proxima: "conversa_9", segundosAtivos: 1 }))
      .toEqual({ ok: false, motivo: "transicao_invalida" });
    agora += 10_000;
    expect(await avancarEtapaDemo(deps(), { token, proxima: "lendo", segundosAtivos: 999 }))
      .toEqual({ ok: true, etapa: "lendo", segundosRestantes: 1190 });
    expect(db.linhas("demonstracoes_ayla")[0]).toMatchObject({
      etapa_servidor: "lendo",
      tempo_usado_segundos: 10,
    });
  });

  it("a resposta vem do Core + condução do Admin + regras fixas, e a conversa é guardada", async () => {
    const { token } = await demoConfirmada();
    const r = await conversar(deps(), { token, texto: "Meu filho não dorme" });
    expect(r.ok).toBe(true);
    const system = prompts[0].system;
    expect(system.indexOf("CORE-DA-AYLA")).toBeLessThan(system.indexOf("CONDUCAO-DA-KARINA"));
    expect(system).toMatch(/<demonstracao_regras>/);
    expect(system).toMatch(/Não ofereça teste grátis/);
    expect(db.linhas("demonstracao_mensagens").map((m) => m.papel)).toEqual(["pessoa", "ayla"]);
    expect(db.linhas("demonstracoes_ayla")[0].documento_versao).toBe(2);
  });

  it("o histórico entra nos turnos seguintes", async () => {
    const { token } = await demoConfirmada();
    await conversar(deps(), { token, texto: "primeira" });
    await conversar(deps(), { token, texto: "segunda" });
    const msgs = prompts[1].messages.map((m) => m.content);
    expect(msgs).toEqual(["primeira", "Resposta 1", "segunda"]);
  });

  it("MORDE: sem documento `demonstracao` ativo, a demonstração não abre", async () => {
    const { token } = await demoConfirmada();
    db.tabelas.set("ayla_documentos", db.linhas("ayla_documentos").filter((d) => d.chave !== "demonstracao"));
    esquecerCacheDeDocumentos();
    expect(await conversar(deps(), { token, texto: "oi" })).toEqual({ ok: false, motivo: "indisponivel" });
    expect(prompts).toHaveLength(0);
  });

  it("com a voz pública (`responder`), não exige documento e devolve as sugestões", async () => {
    const { token } = await demoConfirmada();
    db.tabelas.set("ayla_documentos", db.linhas("ayla_documentos").filter((d) => d.chave !== "demonstracao"));
    esquecerCacheDeDocumentos();
    const vistos: { turno: number; historico: unknown[] }[] = [];
    const comVoz = {
      ...deps(),
      responder: async (p: { turno: number; historico: unknown[] }) => {
        vistos.push({ turno: p.turno, historico: p.historico });
        return { resposta: `Voz ${p.turno}`, sugestoes: ["À noite", "De manhã"], tipoTurno: "investigacao" as const };
      },
    };
    const r1 = await conversar(comVoz, { token, texto: "primeira" });
    expect(r1).toMatchObject({ ok: true, resposta: "Voz 1", sugestoes: ["À noite", "De manhã"], tipoTurno: "investigacao" });
    await conversar(comVoz, { token, texto: "segunda" });
    expect(vistos[1]).toMatchObject({ turno: 2, historico: [{ papel: "pessoa", texto: "primeira" }, { papel: "ayla", texto: "Voz 1" }] });
    expect(prompts).toHaveLength(0);
  });

  it("falha de geração libera a reserva e não consome o turno", async () => {
    const { token } = await demoConfirmada();
    const comFalha = {
      ...deps(),
      responder: async () => { throw new Error("falha editorial sintética"); },
    };
    expect(await conversar(comFalha, { token, texto: "primeira tentativa" }))
      .toEqual({ ok: false, motivo: "indisponivel" });
    expect(db.linhas("demonstracoes_ayla")[0].turnos).toBe(0);
    expect(db.linhas("demonstracao_mensagens")).toHaveLength(0);
    expect(logs.some((item) => item.kind === "demo_modelo_falhou"
      && typeof item.payload === "object"
      && item.payload !== null
      && (item.payload as { reserva_liberada?: boolean }).reserva_liberada === true)).toBe(true);
  });

  it("persiste a interrupção terminal, bloqueia novas mensagens e não permite resumo", async () => {
    const { token } = await demoConfirmada();
    const comUrgencia = {
      ...deps(),
      responder: async () => ({
        resposta: "Ligue 192 (SAMU) agora.",
        sugestoes: [],
        tipoTurno: "seguranca" as const,
      }),
    };
    const r = await conversar(comUrgencia, { token, texto: "relato de teste" });
    expect(r).toMatchObject({ ok: true, tipoTurno: "seguranca", estado: "encerrada" });
    expect(db.linhas("demonstracoes_ayla")[0]).toMatchObject({
      status: "interrompida",
      etapa_servidor: "encerrada",
    });
    expect(db.linhas("demonstracoes_ayla")[0].encerrada_em).toBeTruthy();
    expect(db.linhas("demonstracao_mensagens")[1]).toMatchObject({
      papel: "ayla",
      etapa: "seguranca",
    });
    expect(await conversar(comUrgencia, { token, texto: "outra mensagem" }))
      .toEqual({ ok: false, motivo: "encerrada" });
    expect(await encerrar(comUrgencia, {
      token,
      linkCadastro: "https://exemplo.test/precos",
      enviarResumo: false,
    })).toEqual({ ok: false, motivo: "encerrada" });
    expect(await retomar(comUrgencia, { token })).toMatchObject({
      ok: true,
      estado: "encerrada",
      tipoTurno: "seguranca",
    });
    const evento = logs.find((item) => item.kind === "demo_emergencia_atual");
    expect(evento).toMatchObject({
      severity: "warn",
      payload: { turno: 1 },
    });
    expect(JSON.stringify(evento)).not.toContain("relato de teste");
  });

  it("token inválido, mensagem vazia ou longa demais", async () => {
    const { token } = await demoConfirmada();
    expect(await conversar(deps(), { token: "x".repeat(43), texto: "oi" })).toEqual({ ok: false, motivo: "token_invalido" });
    expect(await conversar(deps(), { token, texto: "   " })).toEqual({ ok: false, motivo: "mensagem_invalida" });
    expect(await conversar(deps(), { token, texto: "a".repeat(1501) })).toEqual({ ok: false, motivo: "mensagem_invalida" });
  });

  it("depois de 20 minutos, não responde mais (e não gasta modelo)", async () => {
    const { token } = await demoConfirmada();
    agora += DURACAO_MIN * 60 * 1000 + 1;
    expect(await conversar(deps(), { token, texto: "ainda?" })).toEqual({ ok: false, motivo: "tempo_esgotado" });
    expect(prompts).toHaveLength(0);
  });

  it("teto de mensagens", async () => {
    const { token } = await demoConfirmada();
    db.linhas("demonstracoes_ayla")[0].turnos = MAX_TURNOS;
    expect(await conversar(deps(), { token, texto: "mais uma" })).toEqual({ ok: false, motivo: "turnos_esgotados" });
  });

  it("retoma a mesma sessão e o histórico depois de um refresh", async () => {
    const { token } = await demoConfirmada();
    await conversar(deps(), { token, texto: "primeira" });
    expect(await retomar(deps(), { token })).toMatchObject({
      ok: true,
      nome: "Marina Souza",
      estado: "ativa",
      historico: [
        { papel: "pessoa", texto: "primeira" },
        { papel: "ayla", texto: "Resposta 1" },
      ],
    });
  });
});

describe("4. encerrar e o resumo", () => {
  it("mostra o resumo primeiro e só envia ao WhatsApp quando a pessoa escolhe", async () => {
    const { token } = await demoConfirmada();
    await conversar(deps(), { token, texto: "Quero uma ideia para a rotina" });
    envios = [];
    const previa = await encerrar(deps(), {
      token,
      linkCadastro: "https://app.exemplo.com/signup?de=demonstracao",
      enviarResumo: false,
      motivoSatisfacao: "Saí com algo concreto para testar",
    });
    expect(previa).toMatchObject({ ok: true, resumoEnviado: false, resumo: expect.any(String) });
    expect(envios).toHaveLength(0);
    expect(logs.some((item) => item.kind === "demo_encerrada_satisfeita")).toBe(true);
    const geracoesDepoisDaPrevia = prompts.length;
    if (!previa.ok) throw new Error("prévia deveria funcionar");

    const envio = await encerrar(deps(), {
      token,
      linkCadastro: "https://app.exemplo.com/signup?de=demonstracao",
      enviarResumo: true,
      resumo: previa.resumo,
      resumoAssinatura: previa.resumoAssinatura,
    });
    expect(envio).toMatchObject({ ok: true, resumoEnviado: true, resumo: previa.resumo });
    expect(envios).toHaveLength(1);
    expect(envios[0].texto).toBe(previa.resumo);
    expect(prompts).toHaveLength(geracoesDepoisDaPrevia);
  });

  it("resumo vai UMA vez para o número confirmado, sem envelope comercial", async () => {
    const { token } = await demoConfirmada();
    await conversar(deps(), { token, texto: "Hora de dormir é um caos" });
    envios = [];

    const link = "https://app.exemplo.com/signup?de=demonstracao";
    const previa = await encerrar(deps(), { token, linkCadastro: link, enviarResumo: false });
    if (!previa.ok || !previa.resumo || !previa.resumoAssinatura) throw new Error("prévia inválida");
    const entrada = { token, linkCadastro: link, resumo: previa.resumo, resumoAssinatura: previa.resumoAssinatura };
    const r1 = await encerrar(deps(), entrada);
    const r2 = await encerrar(deps(), entrada);
    expect(r1).toMatchObject({ ok: true, resumoEnviado: true, linkCadastro: link, resumo: previa.resumo, resumoAssinatura: previa.resumoAssinatura });
    expect(r2.ok).toBe(true);
    expect(envios).toHaveLength(1);
    expect(envios[0].phoneE164).toBe("+5511988887777");
    expect(envios[0].texto).toBe(previa.resumo);
    expect(envios[0].texto).not.toContain(link);
    expect(db.linhas("demonstracoes_ayla")[0].resumo_enviado_em).toBeTruthy();
    // Encerrada: não conversa mais.
    expect(await conversar(deps(), { token, texto: "e agora?" })).toEqual({ ok: false, motivo: "encerrada" });
  });

  it("regenera resumo com absolvição automática antes de exibir ou enviar", async () => {
    const { token } = await demoConfirmada();
    await conversar(deps(), { token, texto: "Acho que estraguei o sono dela" });
    let resumos = 0;
    const gerar = async (entrada: EntradaConversacional) => {
      const resumo = entrada.system.includes("RESUMO");
      if (resumo) resumos += 1;
      return {
        texto: resumo && resumos === 1
          ? "Você não está criando um vício de colo. ****"
          : resumo
            ? "**O que ficou**\n\n- O colo ajuda a atravessar o momento; vocês vão observar o que muda ao ajustar a passagem para o sono."
            : "Resposta da conversa.",
        provider: "openai" as const,
        model: "m",
        tokensIn: 1,
        tokensOut: 1,
        cacheRead: 0,
        cacheWrite: 0,
        ms: 1,
        motivoDeParada: "stop" as const,
      };
    };
    const previa = await encerrar(deps({ gerar }), {
      token,
      linkCadastro: "https://x",
      enviarResumo: false,
    });
    expect(previa).toMatchObject({ ok: true, resumoEnviado: false });
    if (!previa.ok) throw new Error("prévia inválida");
    expect(resumos).toBe(2);
    expect(previa.resumo).toContain("**O que ficou**");
    expect(previa.resumo).not.toMatch(/vício de colo|\*{4}/iu);
    expect(logs.some((item) => item.kind === "demo_resumo_reformulado"
      && typeof item.payload === "object"
      && item.payload !== null
      && Array.isArray((item.payload as { problemas?: unknown }).problemas)
      && (item.payload as { problemas: string[] }).problemas.includes("absolvicao_automatica"))).toBe(true);
  });

  it("sem nenhuma mensagem da pessoa, não manda resumo", async () => {
    const { token } = await demoConfirmada();
    envios = [];
    const r = await encerrar(deps(), { token, linkCadastro: "https://x" });
    expect(r).toEqual({ ok: true, resumoEnviado: false, linkCadastro: "https://x" });
    expect(envios).toHaveLength(0);
  });

  it("envio falhou: devolve a reserva para tentar de novo", async () => {
    const { token } = await demoConfirmada();
    await conversar(deps(), { token, texto: "oi" });
    const previa = await encerrar(deps(), { token, linkCadastro: "https://x", enviarResumo: false });
    if (!previa.ok) throw new Error("prévia inválida");
    const entrada = { token, linkCadastro: "https://x", resumo: previa.resumo, resumoAssinatura: previa.resumoAssinatura };
    expect(await encerrar(deps({ falharEnvio: true }), entrada)).toEqual({
      ok: false,
      motivo: "envio_falhou",
    });
    expect(db.linhas("demonstracoes_ayla")[0].resumo_reservado_em).toBeNull();
    envios = [];
    expect((await encerrar(deps(), entrada)).ok).toBe(true);
    expect(envios).toHaveLength(1);
  });

  it("recusa resumo alterado em vez de enviar texto fornecido pelo navegador", async () => {
    const { token } = await demoConfirmada();
    await conversar(deps(), { token, texto: "oi" });
    const previa = await encerrar(deps(), { token, linkCadastro: "https://x", enviarResumo: false });
    if (!previa.ok) throw new Error("prévia inválida");
    envios = [];

    expect(await encerrar(deps(), {
      token,
      linkCadastro: "https://x",
      resumo: `${previa.resumo} texto alterado`,
      resumoAssinatura: previa.resumoAssinatura,
    })).toEqual({ ok: false, motivo: "resumo_invalido" });
    expect(envios).toHaveLength(0);
  });
});

describe("Admin: simular à vontade", () => {
  it("usa o rascunho quando houver, não grava nada e não envia nada", async () => {
    db.semear("ayla_documentos", [{ chave: "demonstracao", versao: 3, status: "rascunho", conteudo: "RASCUNHO-NOVO" }]);
    const r = await simularNoAdmin(deps(), { historico: [], texto: "oi" });
    expect(r).toMatchObject({ ok: true, origem: "rascunho", versao: 3 });
    expect(prompts[0].system).toContain("RASCUNHO-NOVO");
    expect(db.linhas("demonstracoes_ayla")).toHaveLength(0);
    expect(db.linhas("demonstracao_mensagens")).toHaveLength(0);
    expect(envios).toHaveLength(0);
  });

  it("sem rascunho, usa a versão ativa; sem nenhuma, avisa", async () => {
    const r = await simularNoAdmin(deps(), { historico: [], texto: "oi", usarRascunho: false });
    expect(r).toMatchObject({ ok: true, origem: "ativo", versao: 2 });
    db.tabelas.set("ayla_documentos", db.linhas("ayla_documentos").filter((d) => d.chave !== "demonstracao"));
    esquecerCacheDeDocumentos();
    expect(await simularNoAdmin(deps(), { historico: [], texto: "oi" })).toEqual({ ok: false, motivo: "sem_documento" });
  });
});
