import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { confirmarCodigo, pedirCodigo, type Dependencias } from "./servico";
import { chaveDoTelefone, hash } from "./regras";

vi.mock("@/lib/log", () => ({ logEvent: async () => {}, logServerError: async () => {} }));

const ID = "11111111-1111-4111-8111-111111111111";
const CODIGO = "654321";
const PESSOA = { nome: "Responsável QA", email: "qa@example.invalid", whatsapp: "11900000000", aceite: true };
let db: BancoMemoria;
let agora: number;
let envios: string[];

beforeEach(() => {
  db = new BancoMemoria(); agora = Date.parse("2026-11-29T12:00:00-03:00"); envios = [];
  db.semear("demonstracoes_ayla", [{ id: ID, nome: PESSOA.nome, email: PESSOA.email,
    telefone_e164: "+5511900000000", telefone_chave: chaveDoTelefone("+5511900000000"),
    codigo_hash: hash(CODIGO), codigo_expira_em: new Date(agora + 600_000).toISOString(),
    tentativas: 0, reenvios: 0, ultimo_envio_em: new Date(agora - 61_000).toISOString(),
    verificado_em: null, expira_em: null, turnos: 0, encerrada_em: null,
    resumo_reservado_em: null, resumo_enviado_em: null, created_at: new Date(agora).toISOString() }]);
});

function deps(admin = db.cliente() as SupabaseClient): Dependencias {
  return { admin, agora: () => agora,
    enviarWhatsApp: async p => { envios.push(p.texto); return { messageId: "qa-aceite" }; },
    gerar: async () => { throw Error("MODELO_PROIBIDO"); } };
}

function sinal() {
  let liberar!: () => void;
  const promessa = new Promise<void>(r => { liberar = r; });
  return { promessa, liberar };
}

/** Snapshot por valor, como uma resposta HTTP do PostgREST, não referência viva. */
function leituraSuspensa(tipo: "id" | "telefone", pausa: () => Promise<void>): SupabaseClient {
  return { from: (tabela: string) => {
    const q = db.from(tabela);
    let escrita = false; let alvo = false; let unica = false;
    const update = q.update.bind(q), eq = q.eq.bind(q), single = q.maybeSingle.bind(q), then = q.then.bind(q);
    q.update = linha => { escrita = true; return update(linha); };
    q.eq = (col, val) => { if (col === (tipo === "id" ? "id" : "telefone_chave")) alvo = true; return eq(col, val); };
    q.maybeSingle = () => { unica = true; return single(); };
    q.then = function<A, B = never>(ok?: ((v: { data: unknown; error: unknown }) => A | PromiseLike<A>) | null, falha?: ((r: unknown) => B | PromiseLike<B>) | null): PromiseLike<A | B> {
      return Promise.resolve(then(async resultado => {
        const snapshot = structuredClone(resultado);
        if (tabela === "demonstracoes_ayla" && !escrita && alvo && unica && snapshot.data &&
          typeof snapshot.data === "object" && "codigo_hash" in snapshot.data) await pausa();
        return snapshot;
      })).then(ok, falha);
    };
    return q;
  } } as unknown as SupabaseClient;
}

describe("OTP — concorrência real de snapshots fictícios, sem rede", () => {
  it("três cliques concorrentes na tentativa final confirmam uma gravação, sem perda silenciosa", async () => {
    db.linhas("demonstracoes_ayla")[0].tentativas = 2;
    const barreira = sinal(); let leituras = 0;
    const admin = leituraSuspensa("id", async () => { if (++leituras === 3) barreira.liberar(); await barreira.promessa; });
    const resultados = await Promise.all(Array.from({ length: 3 }, () => confirmarCodigo(deps(admin), { demoId: ID, codigo: "000000" })));
    expect(resultados.filter(r => !r.ok && r.motivo === "max_tentativas")).toHaveLength(1);
    expect(resultados.filter(r => !r.ok && r.motivo === "concorrente")).toHaveLength(2);
    expect(db.linhas("demonstracoes_ayla")[0].tentativas).toBe(3);
    expect((await confirmarCodigo(deps(), { demoId: ID, codigo: CODIGO }))).toEqual({ ok: false, motivo: "max_tentativas" });
  });

  it("dois reenvios simultâneos no limite produzem só um código aceito pelo provedor", async () => {
    db.linhas("demonstracoes_ayla")[0].reenvios = 2;
    const barreira = sinal(); let leituras = 0;
    const admin = leituraSuspensa("telefone", async () => { if (++leituras === 2) barreira.liberar(); await barreira.promessa; });
    const resultados = await Promise.all([pedirCodigo(deps(admin), PESSOA), pedirCodigo(deps(admin), PESSOA)]);
    expect(resultados.filter(r => r.ok)).toHaveLength(1);
    expect(resultados).toContainEqual({ ok: false, motivo: "concorrente" });
    expect(envios).toHaveLength(1); expect(db.linhas("demonstracoes_ayla")[0].reenvios).toBe(3);
  });

  it("confirmação antiga perde se um reenvio substituiu o código antes da escrita", async () => {
    const leu = sinal(), retomar = sinal();
    const admin = leituraSuspensa("id", async () => { leu.liberar(); await retomar.promessa; });
    const antigo = confirmarCodigo(deps(admin), { demoId: ID, codigo: CODIGO });
    await leu.promessa; expect((await pedirCodigo(deps(), PESSOA)).ok).toBe(true); retomar.liberar();
    expect(await antigo).toEqual({ ok: false, motivo: "concorrente" });
    expect(db.linhas("demonstracoes_ayla")[0].verificado_em).toBeNull();
  });

  it("ordem invertida: reenvio atrasado não altera sessão que já confirmou o código", async () => {
    const leu = sinal(), retomar = sinal();
    const admin = leituraSuspensa("telefone", async () => { leu.liberar(); await retomar.promessa; });
    const atrasado = pedirCodigo(deps(admin), PESSOA);
    await leu.promessa; expect((await confirmarCodigo(deps(), { demoId: ID, codigo: CODIGO })).ok).toBe(true); retomar.liberar();
    expect(await atrasado).toEqual({ ok: false, motivo: "concorrente" });
    expect(envios).toHaveLength(0); expect(db.linhas("demonstracoes_ayla")[0].codigo_hash).toBeNull();
  });

  it("tentativa antiga não aumenta contador do código novo após reenvio", async () => {
    const leu = sinal(), retomar = sinal();
    const admin = leituraSuspensa("id", async () => { leu.liberar(); await retomar.promessa; });
    const antigo = confirmarCodigo(deps(admin), { demoId: ID, codigo: "000000" });
    await leu.promessa; expect((await pedirCodigo(deps(), PESSOA)).ok).toBe(true); retomar.liberar();
    expect(await antigo).toEqual({ ok: false, motivo: "concorrente" });
    expect(db.linhas("demonstracoes_ayla")[0].tentativas).toBe(0);
  });

  it("erro devolvido na gravação não confirma tentativa ou verificação", async () => {
    db.falhamAoEscrever.add("demonstracoes_ayla");
    expect(await confirmarCodigo(deps(), { demoId: ID, codigo: "000000" })).toEqual({ ok: false, motivo: "erro" });
    expect(await confirmarCodigo(deps(), { demoId: ID, codigo: CODIGO })).toEqual({ ok: false, motivo: "erro" });
    expect(db.linhas("demonstracoes_ayla")[0].verificado_em).toBeNull();
  });
});
