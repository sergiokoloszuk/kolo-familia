import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

// ── o modelo é falso, as guardas são de verdade ─────────────────────────────
//
// O que este arquivo prova é o que o CÓDIGO faz com o que o modelo devolveu.
// O que o modelo devolveria de verdade não é testável aqui, e fingir que é
// seria trocar prova por encenação. Por isso a saída do modelo é estipulada em
// cada caso, e o que se afirma é sempre sobre o que vem DEPOIS dela.

const respostaDoModelo = { valor: "" };
const usoDoModelo = { input: 1234, output: 56 };
let deveFalhar = false;

vi.mock("@/lib/ia/anthropic", () => ({
  MODELS: { principal: "claude-sonnet-4-6", leve: "claude-haiku-4-5" },
  getAnthropicClient: () => ({
    messages: {
      stream: () => {
        if (deveFalhar) throw new Error("modelo fora do ar");
        return {
          finalMessage: async () => ({
            content: [{ type: "text", text: respostaDoModelo.valor }],
            usage: { input_tokens: usoDoModelo.input, output_tokens: usoDoModelo.output },
          }),
        };
      },
    },
  }),
}));

const logs: Array<Record<string, unknown>> = [];
vi.mock("@/lib/billing/logar", () => ({
  logarUsoApi: async (_c: unknown, p: Record<string, unknown>) => {
    logs.push(p);
  },
}));

const { extrairAtualizacoes } = await import("./extrair");

const MEMBRO = { nome: "Téo", idade: 5, perfil: "autista" };
const EM = "2026-08-22T12:00:00.000Z";
const supabaseFalso = {} as never;

const rodar = (
  modelo: unknown,
  extra: Partial<Parameters<typeof extrairAtualizacoes>[0]> = {},
) => {
  respostaDoModelo.valor = typeof modelo === "string" ? modelo : JSON.stringify(modelo);
  return extrairAtualizacoes({
    transcript: extra.transcript ?? "Ele fala algumas palavras.",
    koloVivoResumo: "",
    membro: MEMBRO,
    supabase: supabaseFalso,
    familyId: "fam-1",
    via: "web_conversa",
    em: EM,
    ...extra,
  });
};

const kv = (itens: unknown[]) => ({ kolo_vivo: itens, conquista: null, desafio: null });

beforeEach(() => {
  logs.length = 0;
  deveFalhar = false;
  usoDoModelo.input = 1234;
  usoDoModelo.output = 56;
});

// ─────────────────────────────────────────────────────────────────────────────
describe("A · INSTRUMENTAÇÃO — a lacuna que motivou esta fase", () => {
  it("1. toda extração vira uma linha em api_calls, com feature própria", async () => {
    await rodar(kv([{ camada: "camada1", campo: "sono", texto: "demora", operacao: "adicionar" }]));
    expect(logs).toHaveLength(1);
    expect(logs[0].feature).toBe("extrair_conhecimento");
    expect(logs[0].provider).toBe("anthropic");
    expect(logs[0].model).toBe("claude-sonnet-4-6");
  });

  it("2. os tokens medidos são os do modelo, não uma estimativa", async () => {
    usoDoModelo.input = 4321;
    usoDoModelo.output = 99;
    await rodar(kv([]));
    expect(logs[0].input_tokens).toBe(4321);
    expect(logs[0].output_tokens).toBe(99);
  });

  it("3. a família é atribuída — custo por família é o que o /admin/uso-api mostra", async () => {
    await rodar(kv([]));
    expect(logs[0].family_account_id).toBe("fam-1");
  });

  it("4. canal, modo, duração e sucesso ficam em `meta` — sem tabela nova de métrica", async () => {
    await rodar(kv([]), { via: "whatsapp_audio", meta: { origem: "webhook" } });
    const meta = logs[0].meta as Record<string, unknown>;
    expect(meta.via).toBe("whatsapp_audio");
    expect(meta.modo).toBe("compativel");
    expect(meta.ok).toBe(true);
    expect(typeof meta.duracao_ms).toBe("number");
    expect(meta.origem).toBe("webhook");
  });

  it("5. FALHA do modelo também é medida — antes ela era invisível dos dois lados", async () => {
    deveFalhar = true;
    const r = await rodar(kv([]));
    expect(r.koloVivo).toEqual([]);
    expect(logs).toHaveLength(1);
    const meta = logs[0].meta as Record<string, unknown>;
    expect(meta.ok).toBe(false);
    expect(meta.falha).toBe("modelo");
  });

  // ── as contagens: a lacuna que segurou o merge de 22/08 ──────────────────

  it("5a. o `meta` carrega candidatos, aceitos, rejeitados, hipóteses e motivos", async () => {
    await rodar(
      kv([
        // 4 aceitos
        { camada: "camada1", campo: "sono", subcampo: "outras", texto: "demora", operacao: "adicionar" },
        { camada: "camada1", campo: "nutricional", subcampo: "rejeita", texto: "folhas", operacao: "adicionar" },
        { camada: "camada1", campo: "escola", subcampo: "outras", texto: "chora na porta", operacao: "adicionar" },
        { camada: "camada2", campo: "recursos", texto: "faz fono", operacao: "adicionar" },
        // 2 rejeitados, motivos DIFERENTES
        { camada: "camada1", campo: "telepatia", texto: "lê pensamentos", operacao: "adicionar" },
        { camada: "camada1", campo: "comunicacao", subcampo: "forma", texto: "Fala frases curtas", operacao: "reescrever" },
        // 1 hipótese (inferida, sem âncora)
        { camada: "camada1", campo: "foco", subcampo: "outras", texto: "talvez desatento", operacao: "adicionar", inferido: true },
      ]),
    );
    const meta = logs[0].meta as Record<string, unknown>;
    expect(meta.candidatos).toBe(7);
    expect(meta.aceitos).toBe(4);
    expect(meta.rejeitados).toBe(2);
    expect(meta.hipoteses).toBe(1);
    expect(meta.motivos).toEqual({ campo_desconhecido: 1, valor_fora_das_opcoes: 1 });
  });

  it("5b. os motivos são AGREGADOS — o texto recusado nunca vai para a auditoria", async () => {
    const segredo = "ele toma risperidona desde os quatro anos";
    await rodar(kv([{ camada: "camada1", campo: "telepatia", texto: segredo, operacao: "adicionar" }]));
    expect(JSON.stringify(logs[0])).not.toContain("risperidona");
    expect((logs[0].meta as Record<string, unknown>).motivos).toEqual({ campo_desconhecido: 1 });
  });

  it("5c. o mesmo motivo repetido é somado, não sobrescrito", async () => {
    await rodar(
      kv([
        { camada: "camada1", campo: "telepatia", texto: "a", operacao: "adicionar" },
        { camada: "camada1", campo: "astrologia", texto: "b", operacao: "adicionar" },
        { camada: "camada1", campo: "quiromancia", texto: "c", operacao: "adicionar" },
      ]),
    );
    expect((logs[0].meta as Record<string, unknown>).motivos).toEqual({ campo_desconhecido: 3 });
  });

  it("5d. JSON inválido tem nome próprio — não se confunde com modelo fora do ar", async () => {
    await rodar("isto não é json");
    expect(logs).toHaveLength(1);
    const meta = logs[0].meta as Record<string, unknown>;
    expect(meta.ok).toBe(false);
    expect(meta.falha).toBe("json");
    // custou tokens do mesmo jeito — o registro não pode fingir que não houve chamada
    expect(logs[0].input_tokens).toBe(1234);
  });

  it("5e. em falha, as contagens vêm ZERADAS — ausência de número não é o sinal", async () => {
    for (const preparar of [() => (deveFalhar = true), () => undefined]) {
      logs.length = 0;
      deveFalhar = false;
      preparar();
      await rodar("nem json nem nada");
      const meta = logs[0].meta as Record<string, unknown>;
      expect(meta.candidatos).toBe(0);
      expect(meta.aceitos).toBe(0);
      expect(meta.rejeitados).toBe(0);
      expect(meta.hipoteses).toBe(0);
      expect(meta.motivos).toEqual({});
    }
  });

  it("5f. EXATAMENTE UM registro por invocação, nos três caminhos", async () => {
    const caminhos: Array<() => Promise<unknown>> = [
      () => {
        deveFalhar = true;
        return rodar(kv([]));
      },
      () => rodar("json quebrado"),
      () => rodar(kv([{ camada: "camada1", campo: "sono", texto: "ok", operacao: "adicionar" }])),
    ];
    for (const caminho of caminhos) {
      logs.length = 0;
      deveFalhar = false;
      await caminho();
      expect(logs).toHaveLength(1);
    }
  });

  it("5g. o registro acontece DEPOIS das guardas — senão as contagens não existiriam", () => {
    const src = readFileSync(resolve(__dirname, "extrair.ts"), "utf8");
    expect(src.indexOf("avaliarFatos({")).toBeLessThan(src.lastIndexOf("registrar({"));
    // UMA chamada a logarUsoApi no arquivo inteiro: o registrador é o dono
    // único. Duas chamadas seriam dois lugares para esquecer um caminho.
    expect(src.match(/logarUsoApi\(/g)).toHaveLength(1);
    // e ela mora dentro do registrador, não solta num caminho de saída
    const dentro = src.slice(src.indexOf("const registrar = "), src.indexOf("if (falhou) {"));
    expect(dentro).toMatch(/logarUsoApi\(/);
  });

  it("6. sem cliente, extrai e só não mede — telemetria nunca é pré-requisito de funcionar", async () => {
    const r = await rodar(
      kv([{ camada: "camada1", campo: "sono", texto: "demora", operacao: "adicionar" }]),
      { supabase: null },
    );
    expect(logs).toHaveLength(0);
    expect(r.koloVivo).toHaveLength(1);
  });

  it("7. a web passa SERVICE ROLE — com a sessão da família a RLS recusa o INSERT", () => {
    const conversa = readFileSync(
      resolve(__dirname, "../../app/(app)/conversar/actions.ts"),
      "utf8",
    );
    const diario = readFileSync(
      resolve(__dirname, "../../app/(app)/registrar/diario/actions.ts"),
      "utf8",
    );
    for (const src of [conversa, diario]) {
      const chamada = src.slice(src.indexOf("extrairAtualizacoes({"));
      expect(chamada).toMatch(/supabase: createServiceRoleClient\(\)/);
      expect(chamada).toMatch(/via: "web_(conversa|diario)"/);
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("B · CONSOLIDAÇÃO — mesma entrada, mesma saída estrutural", () => {
  // ANTES: `lib/ia/atualizar.ts` devolvia { koloVivo, conquista, desafio }.
  // DEPOIS: o mesmo, de `lib/conhecimento/extrair.ts`, mais `fatos` e
  // `rejeitados`. Nenhum campo antigo mudou de nome, tipo ou semântica.
  const LOTE = kv([
    { camada: "camada1", campo: "nutricional", subcampo: "rejeita", texto: "folhas", operacao: "adicionar" },
    { camada: "camada1", campo: "sono", subcampo: "outras", texto: "demora pra dormir", operacao: "adicionar" },
    { camada: "camada2", campo: "recursos", texto: "faz fono 2x por semana", operacao: "adicionar" },
  ]);

  it("8. campos legados preservados e fato canônico acompanha o adaptador", async () => {
    const r = await rodar({ ...LOTE, conquista: "comeu brócolis", desafio: "birra no mercado" });
    expect(r.koloVivo.map(({ camada, campo, subcampo, texto, operacao }) => ({ camada, campo, subcampo, texto, operacao }))).toEqual([
      { camada: "camada1", campo: "nutricional", subcampo: "rejeita", texto: "folhas", operacao: "adicionar" },
      { camada: "camada1", campo: "sono", subcampo: "outras", texto: "demora pra dormir", operacao: "adicionar" },
      { camada: "camada2", campo: "recursos", subcampo: null, texto: "faz fono 2x por semana", operacao: "adicionar" },
    ]);
    expect(r.conquista).toBe("comeu brócolis");
    expect(r.desafio).toBe("birra no mercado");
    r.koloVivo.forEach((it, i) => expect(it.fato).toBe(r.fatos[i]));
  });

  it("9. `koloVivo` é DERIVADO de `fatos` — uma decisão, um dono", async () => {
    const r = await rodar(LOTE);
    expect(r.koloVivo).toHaveLength(r.fatos.length);
    r.koloVivo.forEach((it, i) => {
      expect(it.campo).toBe(r.fatos[i].campo);
      expect(it.texto).toBe(r.fatos[i].valor);
      expect(it.subcampo).toBe(r.fatos[i].subcampo);
    });
  });

  it("10. sem membro, camada1 continua caindo fora e conquista/desafio zerados", async () => {
    const r = await rodar({ ...LOTE, conquista: "x", desafio: "y" }, { membro: null });
    expect(r.koloVivo.every((it) => it.camada === "camada2")).toBe(true);
    expect(r.conquista).toBeNull();
    expect(r.desafio).toBeNull();
  });

  it("11. JSON inválido continua devolvendo proposta vazia, sem lançar", async () => {
    const r = await rodar("isto não é json");
    expect(r).toMatchObject({ koloVivo: [], conquista: null, desafio: null, fatos: [] });
  });

  it("12. JSON em cerca ```json continua sendo lido", async () => {
    const r = await rodar(
      "```json\n" + JSON.stringify(kv([{ camada: "camada1", campo: "sono", texto: "ok", operacao: "adicionar" }])) + "\n```",
    );
    expect(r.koloVivo).toHaveLength(1);
  });

  it("13. o endereço antigo ainda funciona — é reexport, não cópia", async () => {
    const shim = readFileSync(resolve(__dirname, "../ia/atualizar.ts"), "utf8");
    expect(shim).toMatch(/export \{[\s\S]*\} from "@\/lib\/conhecimento\/extrair"/);
    expect(shim).not.toMatch(/messages\.stream|SUBCAMPOS_DOMINIO|PropostaSchema/);
  });

  it("14. o merge do Kolo Vivo é UM — a cópia local saiu de conversar/actions.ts", () => {
    const src = readFileSync(resolve(__dirname, "../../app/(app)/conversar/actions.ts"), "utf8");
    expect(src).not.toMatch(/^function aplicarTextoCampo\(/m);
    expect(src).not.toMatch(/^function appendFato\(/m);
    expect(src).toMatch(/import \{ confirmarPropostasConversa \} from "@\/lib\/kolo-vivo\/confirmar-web"/);
    const confirmador = readFileSync(resolve(__dirname, "../kolo-vivo/confirmar-web.ts"), "utf8");
    expect(confirmador).toMatch(/aplicarContribuicoesNoMembro/);
    expect(confirmador).toMatch(/aplicarContribuicoesNaFamilia/);
    expect(confirmador).not.toMatch(/^function (aplicarTextoCampo|appendFato)\(/m);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("C · GUARDAS ligadas ao extrator", () => {
  it("15. fato inválido é rejeitado COM MOTIVO, não some", async () => {
    const r = await rodar(
      kv([
        { camada: "camada1", campo: "comunicacao", subcampo: "forma", texto: "Fala frases curtas", operacao: "reescrever" },
        { camada: "camada1", campo: "telepatia", texto: "lê pensamentos", operacao: "adicionar" },
      ]),
    );
    expect(r.koloVivo).toHaveLength(0);
    expect(r.rejeitados.map((x) => x.motivo)).toEqual([
      "valor_fora_das_opcoes",
      "campo_desconhecido",
    ]);
  });

  it("16. a procedência vem do pipeline em todo fato aceito", async () => {
    const r = await rodar(
      kv([{ camada: "camada1", campo: "sono", texto: "demora", operacao: "adicionar" }]),
      { via: "whatsapp_audio" },
    );
    expect(r.fatos[0].procedencia).toEqual({ por: "familia", via: "whatsapp_audio", em: EM });
    expect(r.fatos[0].habilidade_id).toBe("sono.outras");
  });

  it("17. citação é conferida contra a ENTRADA da família, não contra o transcript inteiro", async () => {
    // O transcript carrega também a fala da Kolo. Uma citação que só existe na
    // resposta da assistente é a Ayla se citando como fonte.
    const r = await rodar(
      kv([{ camada: "camada1", campo: "sono", texto: "x", operacao: "adicionar", citacao: "experimente luz baixa" }]),
      {
        transcript: "MÃE: ele demora pra dormir\nKOLO: experimente luz baixa",
        entradaNormalizada: "ele demora pra dormir",
      },
    );
    expect(r.koloVivo).toHaveLength(0);
    expect(r.rejeitados[0].motivo).toBe("citacao_nao_comprovada");
  });

  it("18. conversa Web liga modo estrito, entrada separada e fontes familiares identificadas", () => {
    const conversa = readFileSync(
      resolve(__dirname, "../../app/(app)/conversar/actions.ts"),
      "utf8",
    );
    const chamada = conversa.slice(conversa.indexOf("extrairAtualizacoes({"));
    expect(chamada).toMatch(/modo: "estrito"/);
    expect(chamada).toMatch(/entradaNormalizada: janela\.entradaNormalizada/);
    expect(chamada).toMatch(/fontes: janela\.fontes/);
    expect(chamada).toMatch(/mensagens_skill:/);
    expect(chamada).toMatch(/papel: "familia"/);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("D · PARIDADE — a mesma informação, pelos três caminhos", () => {
  // A exigência não é resposta idêntica: é CONHECIMENTO equivalente. Mesma
  // informação sobre a criança → mesmo habilidade_id, mesmo valor. A única
  // diferença legítima é metadado de procedência.
  const FALA = "Ele fala algumas palavras e aponta quando quer água.";
  const SAIDA = kv([
    { camada: "camada1", campo: "comunicacao", subcampo: "forma", texto: "Fala palavras soltas", operacao: "reescrever" },
    { camada: "camada1", campo: "comunicacao", subcampo: "mostra", texto: "aponta quando quer água", operacao: "adicionar" },
  ]);

  const canais = [
    { via: "web_conversa" as const, transcript: `MÃE: ${FALA}` },
    { via: "whatsapp_texto" as const, transcript: FALA },
    { via: "whatsapp_audio" as const, transcript: FALA },
  ];

  it("19. os três produzem o MESMO conhecimento estrutural", async () => {
    const saidas = [];
    for (const c of canais) {
      const r = await rodar(SAIDA, { via: c.via, transcript: c.transcript, entradaNormalizada: FALA });
      saidas.push(r.fatos.map((f) => `${f.habilidade_id}=${f.valor}`));
    }
    expect(saidas[0]).toEqual(["comunicacao.forma=Fala palavras soltas", "comunicacao.mostra=aponta quando quer água"]);
    expect(saidas[1]).toEqual(saidas[0]);
    expect(saidas[2]).toEqual(saidas[0]);
  });

  it("20. e diferem SÓ no metadado de procedência", async () => {
    const vias = [];
    for (const c of canais) {
      const r = await rodar(SAIDA, { via: c.via, transcript: c.transcript, entradaNormalizada: FALA });
      vias.push(r.fatos.map((f) => f.procedencia.via));
      expect(r.fatos.every((f) => f.procedencia.por === "familia")).toBe(true);
      expect(r.fatos.every((f) => f.procedencia.em === EM)).toBe(true);
    }
    expect(vias).toEqual([
      ["web_conversa", "web_conversa"],
      ["whatsapp_texto", "whatsapp_texto"],
      ["whatsapp_audio", "whatsapp_audio"],
    ]);
  });

  it("21. áudio é diferença de ENTRADA — não há ramo de código por canal", () => {
    const src = readFileSync(resolve(__dirname, "extrair.ts"), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(^|[^:])\/\/.*$/gm, "$1");
    // `via` só pode ser carimbo. Se virar condição, existem dois cérebros de novo.
    expect(src).not.toMatch(/if\s*\([^)]*via\s*===/);
    expect(src).not.toMatch(/switch\s*\(\s*via\s*\)/);
  });
});
