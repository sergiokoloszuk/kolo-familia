import { beforeEach, describe, expect, it, vi } from "vitest";
import { BancoMemoria } from "./__harness/banco-memoria";

const { pedidos, gerar, logar } = vi.hoisted(() => ({
  pedidos: [] as Array<{ system: string; messages: unknown[] }>,
  gerar: vi.fn(),
  logar: vi.fn(),
}));
vi.mock("@/lib/ia/provider", () => ({
  MODELO_CONVERSA: { openai: "modelo-teste" },
  gerarConversacional: async (p: { system: string; messages: unknown[] }) => {
    pedidos.push(p);
    return gerar();
  },
}));
vi.mock("@/lib/log", () => ({ logEvent: logar }));
const { carregarCatalogoSkills, _limparCacheDeSkills } = await import("./catalogo-skills");
const { decidirTurno } = await import("@/lib/conducao/decisao-do-turno");

const SAIDA = {
  texto: JSON.stringify({ intencao: "outro", pedido_explicito: false, skills: ["rotina"] }),
  model: "modelo-teste", motivoDeParada: "stop", tokensIn: 10, tokensOut: 10,
};
const mensagem = "Minha filha está adorando a viagem, mas pede para voltar ao hotel.";
const objetivos = {
  sensorial: "Ajustar estímulos ao perfil da pessoa acompanhada.",
  comunicacao: "Ampliar compreensão e expressão já funcionais.",
  socializacao: "Apoiar conexões respeitando formas de participação.",
  imitacao: "Partir das situações em que a imitação já acontece.",
  motor: "Localizar a etapa de movimento e coordenação que precisa de apoio.",
  autonomia: "Ajustar o suporte necessário à etapa da tarefa.",
  aprendizado: "Localizar o gargalo da habilidade de aprendizagem.",
  foco: "Distinguir iniciar, sustentar e retomar a atividade.",
  rotina: "Apoiar previsibilidade e transições.",
  sono: "Apoiar início e manutenção do sono.",
  nutricional: "Localizar a barreira na participação alimentar.",
  emocional: "Apoiar leitura emocional e co-regulação.",
  meu_bem_estar: "Apoiar o bem-estar da própria mãe/cuidadora.",
};

function banco(linhas: Array<Record<string, unknown>>) {
  const memoria = new BancoMemoria();
  memoria.semear("specialist_prompt_templates", linhas);
  const leituras = vi.fn((t: string) => memoria.from(t));
  return { memoria, cliente: { from: leituras }, leituras };
}

beforeEach(() => {
  _limparCacheDeSkills();
  pedidos.length = 0;
  gerar.mockReset().mockResolvedValue(SAIDA);
  logar.mockReset();
});

describe("catálogo com os objetivos editoriais existentes", () => {
  it("leva os 13 objetivos ao pedido real do decisor em uma consulta e uma geração", async () => {
    const { cliente, leituras, memoria } = banco([
      ...Object.entries(objetivos).map(([name, objective]) => ({ name, objective, routing_keywords: ["exemplo"], ativo: true })),
      { name: "fora_do_catalogo", objective: "OBJETIVO_INATIVO", ativo: false },
    ]);
    const r = await carregarCatalogoSkills(cliente);
    expect(r.estado).toBe("ok");
    if (r.estado !== "ok") throw Error("catálogo indisponível");
    const d = await decidirTurno({ texto: mensagem, blocoEstado: "<estado>Sem dados de perfil.</estado>", catalogoSkills: r.skills });
    for (const [name, objective] of Object.entries(objetivos)) {
      expect(r.skills.find(s => s.name === name)).toMatchObject({ objective });
      expect(pedidos[0].system).toContain(objective);
    }
    expect(pedidos[0].system).not.toContain("OBJETIVO_INATIVO");
    expect(pedidos[0].messages).toEqual([{ role: "user", content: mensagem }]);
    expect(d.skills).toEqual(["rotina"]);
    expect(leituras).toHaveBeenCalledTimes(1);
    expect(gerar).toHaveBeenCalledTimes(1);
    expect(memoria.escritas).toHaveLength(0);
    expect(logar).not.toHaveBeenCalled();
  });

  it("conserva o objetivo no cache sem acrescentar consulta no próximo turno", async () => {
    const { cliente, leituras } = banco([{ name: "rotina", objective: "Prever a sequência.", routing_keywords: ["transição"], ativo: true }]);
    const primeiro = await carregarCatalogoSkills(cliente);
    const segundo = await carregarCatalogoSkills(cliente);
    expect(segundo).toEqual(primeiro);
    expect(segundo).toMatchObject({ estado: "ok", skills: [{ name: "rotina", objective: "Prever a sequência." }] });
    expect(leituras).toHaveBeenCalledTimes(1);
  });

  it("mantém compatibilidade com objetivos ausentes, vazios ou malformados", async () => {
    const { cliente } = banco([
      { name: "rotina", routing_keywords: ["troca de atividade"], ativo: true },
      { name: "sono", objective: null, routing_keywords: ["noite"], ativo: true },
      { name: "foco", objective: 42, routing_keywords: ["atividade"], ativo: true },
      { name: "motor", objective: "  ", routing_keywords: [], ativo: true },
    ]);
    const r = await carregarCatalogoSkills(cliente);
    if (r.estado !== "ok") throw Error("catálogo indisponível");
    expect(r.skills).toEqual([
      { name: "rotina", routing_keywords: ["troca de atividade"] },
      { name: "sono", routing_keywords: ["noite"] },
      { name: "foco", routing_keywords: ["atividade"] },
      { name: "motor", routing_keywords: [] },
    ]);
    await decidirTurno({ texto: mensagem, blocoEstado: "estado", catalogoSkills: r.skills });
    expect(pedidos[0].system).toContain("- rotina: troca de atividade");
    expect(pedidos[0].system).not.toContain("undefined");
  });

  it("limita texto editorial extenso preservando o início e as referências da conversa", async () => {
    const objective = "Apoiar a própria cuidadora. " + "conteúdo ".repeat(300) + "SUFIXO_NAO_ENVIAR";
    await decidirTurno({ texto: mensagem, blocoEstado: "<estado>Foco: filha.</estado>", ultimaAyla: "REFERENTE_ANTERIOR", catalogoSkills: [{ name: "meu_bem_estar", routing_keywords: ["exausta"], objective }] as never });
    expect(pedidos[0].system).toContain("Apoiar a própria cuidadora.");
    expect(pedidos[0].system).not.toContain("SUFIXO_NAO_ENVIAR");
    expect(pedidos[0].system).toContain("REFERENTE_ANTERIOR");
    expect(pedidos[0].system).toContain("<estado>Foco: filha.</estado>");
  });

  it("repete o mesmo contexto enriquecido se a primeira resposta vier inutilizável", async () => {
    gerar.mockResolvedValueOnce({ ...SAIDA, texto: "" }).mockResolvedValueOnce(SAIDA);
    await decidirTurno({ texto: mensagem, blocoEstado: "estado", catalogoSkills: [{ name: "rotina", routing_keywords: [], objective: "Previsibilidade e transições." }] as never });
    expect(pedidos).toHaveLength(2);
    expect(pedidos[0]).toEqual(pedidos[1]);
    expect(pedidos[1].system).toContain("Previsibilidade e transições.");
  });
});
