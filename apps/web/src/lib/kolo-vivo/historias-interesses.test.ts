import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import { idDaContribuicao, lerDominioConhecimento, reduzirContribuicoes } from "./conhecimento";
import type { FatoAceito, FonteFato } from "@/lib/conhecimento/fato";

const estado = vi.hoisted(() => ({ client: null as unknown, afters: [] as Array<() => unknown>, pedidos: [] as unknown[], imagens: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("next/server", () => ({ after: (f: () => unknown) => estado.afters.push(f) }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => estado.client, createServiceRoleClient: () => estado.client }));
vi.mock("@/lib/auth/current-family", () => ({ resolveFamily: async () => ({ data: { id: "22222222-2222-4222-8222-222222222222" } }) }));
vi.mock("@/lib/auth/require-active-write", () => ({ requireActiveWrite: async () => {} }));
vi.mock("@/lib/analytics/track", () => ({ trackFeature: vi.fn() }));
vi.mock("@/lib/ludico/intencao", () => ({ atualizarIntencaoLudico: vi.fn() }));
vi.mock("@/lib/ia/anthropic", () => ({ MODELS: { principal: "modelo-ficticio" }, getAnthropicClient: () => ({ messages: { stream: (p: unknown) => {
  estado.pedidos.push(structuredClone(p)); throw Error("MODELO_BLOQUEADO_APOS_CAPTURA");
} } }) }));
vi.mock("@/lib/imagem/generate", () => ({ gerarImagem: estado.imagens, gerarImagemComReferencia: estado.imagens }));
import { criarHistoria } from "@/app/(app)/historias/actions";

const F = "22222222-2222-4222-8222-222222222222", M = "33333333-3333-4333-8333-333333333333";
const alvo = { family_account_id: F, membro_atipico_id: M };
const provas: unknown[] = [];
function mundo() {
  let conhecimento = lerDominioConhecimento({}, alvo, "como_e").conhecimento;
  for (const [i, valor, natureza] of [[0, "trens", "relato"], [1, "dinossauros", "sugestao"], [2, "animais", "desconhecida"]] as const) {
    const fonte: FonteFato = { id: `fonte${i}`, alvo, papel: "familia", em: "2026-11-22T12:00:00Z", texto: valor };
    const fato: FatoAceito = { habilidade_id: "como_e", campo: "como_e", subcampo: null, camada: "camada1", colecao: "temas", valor,
      operacao: "adicionar", inferido: false, citacao: natureza === "desconhecida" ? null : valor, fonte: natureza === "desconhecida" ? undefined : fonte,
      natureza, certeza: natureza === "relato" ? "afirmada" : natureza === "sugestao" ? "incerta" : "desconhecida", temporalidade: "atual", procedencia: { por: "familia", via: "perfil_manual", em: "2026-11-22T12:00:00Z" } };
    const contexto = { alvo, fontes: [fonte], instante: "2026-11-22T12:00:00Z", operacaoId: `op${i}` };
    conhecimento = reduzirContribuicoes(conhecimento, [{ tipo: "registrar", fato }, ...(natureza === "desconhecida" ? [{ tipo: "retirar" as const, id: idDaContribuicao(fato, contexto) }] : [])], contexto);
  }
  const db = new BancoMemoria().semear("membros_atipicos", [{ id: M, family_account_id: F, nome: "Mila", data_nascimento: "2022-06-10", perfil: "Outro" }])
    .semear("perfil_vivo_membro", [{ ...alvo, como_e: { texto: "Gosta de animais", conhecimento }, categorias_extras: { preferencias: { temas: ["trens", "dinossauros", "animais", "foguetes"], evitar: ["trens"] } } }]);
  estado.client = { from: (t: string) => db.from(t), auth: { getUser: async () => ({ data: { user: { id: "ficticio" } } }) } };
  return db;
}
beforeEach(() => {
  vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-23T17:00:00Z")); estado.afters.length = 0; estado.pedidos.length = 0; estado.imagens.mockClear();
  vi.stubGlobal("fetch", async () => { throw Error("Rede proibida"); }); vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); });
afterAll(() => {
  const pasta = "../../outputs/g02-c2-preferencias-20261123"; mkdirSync(pasta, { recursive: true });
  writeFileSync(`${pasta}/historia-leitor-depois.json`, JSON.stringify({ estado: "LOCAL: action e gerador reais; provider bloqueado após capturar pedido", rede: false, llm: false, imagem: false, provas }, null, 2) + "\n");
});
async function executar() {
  const resultado = await criarHistoria({ membroId: M, descricao: "Uma história sobre esperar a vez", nPaginas: 3, personagem: "criancas", estiloVisual: "animacao_3d" });
  expect(resultado.ok).toBe(true);
  for (const f of estado.afters) await f();
  expect(estado.pedidos).toHaveLength(1); expect(estado.imagens).not.toHaveBeenCalled();
  return JSON.stringify(estado.pedidos[0]);
}
describe("C2 leitor de história — pedido real ao provider bloqueado", () => {
  it("separa atual, sugestão, retirado, legado e restrição antes do modelo", async () => {
    mundo(); const texto = await executar();
    expect(texto).toContain("Interesses atuais declarados pela família: trens");
    expect(texto).toContain("Sugestões/hipóteses incertas; não presumir gosto, aceite ou tentativa: dinossauros");
    expect(texto).toContain("Registros sem confirmação de atualidade; não presumir gosto atual: foguetes");
    expect(texto).toContain("Itens retirados ou explicitamente históricos; não usar como preferência atual: animais");
    expect(texto).toContain("Restrições ou gostos negativos; não oferecer automaticamente mesmo se também gostar: trens");
    expect(texto).not.toContain("Temas que ama"); expect(texto).not.toContain("Gosta de animais");
    expect(texto).not.toContain('contribuicoes'); expect(texto).not.toContain('fonte0');
    provas.push({ caso: "estados_distintos_no_pedido", pedido: estado.pedidos[0] });
  });
  it("falha de leitura fica explícita e não vira perfil vazio nem nova pergunta", async () => {
    const db = mundo(), from = db.from.bind(db);
    db.from = t => { const q = from(t); if (t === "perfil_vivo_membro") q.maybeSingle = (() => Promise.resolve({ data: null, error: { message: "falha controlada" } })) as unknown as typeof q.maybeSingle; return q; };
    const resultado = await criarHistoria({ membroId: M, descricao: "Uma história sobre esperar a vez", nPaginas: 3, personagem: "criancas", estiloVisual: "animacao_3d" });
    expect(resultado).toMatchObject({ ok: true, enriquecimento: null });
    for (const f of estado.afters) await f();
    const texto = JSON.stringify(estado.pedidos[0]); expect(texto).toContain("Perfil indisponível nesta leitura"); expect(texto).not.toContain("Temas que ama");
    provas.push({ caso: "falha_leitura_explicita", pedido: estado.pedidos[0] });
  });
  it("reaproveita uma consulta de Perfil com IDs e filtro de família", async () => {
    const db = mundo(), from = db.from.bind(db); let leituras = 0; const filtros: unknown[] = [], selecoes: string[] = [];
    db.from = t => { const q = from(t); if (t === "perfil_vivo_membro") { const select = q.select.bind(q), eq = q.eq.bind(q), single = q.maybeSingle.bind(q); q.select = c => { selecoes.push(c ?? ""); return select(c); }; q.eq = (c,v) => { filtros.push([c,v]); return eq(c,v); }; q.maybeSingle = () => { leituras++; return single(); }; } return q; };
    await executar(); expect(leituras).toBe(1); expect(filtros).toContainEqual(["family_account_id",F]); expect(filtros).toContainEqual(["membro_atipico_id",M]); expect(selecoes[0]).toContain("family_account_id, membro_atipico_id");
  });
  it("pedido real não reintroduz o item retirado pelo resumo do grupo", async () => {
    const db = mundo(), fonte: FonteFato = { id: "relato-grupo", alvo, papel: "familia", em: "2026-11-22T12:00:00Z", texto: "trens; bola" };
    const fato: FatoAceito = { habilidade_id: "como_e", campo: "como_e", subcampo: null, camada: "camada1", colecao: "temas", valor: "trens; bola", operacao: "adicionar", inferido: false, citacao: "trens; bola", fonte, natureza: "relato", certeza: "afirmada", temporalidade: "atual", procedencia: { por: "familia", via: "perfil_manual", em: "2026-11-22T12:00:00Z" } };
    const contexto = { alvo, fontes: [fonte], instante: "2026-11-22T12:00:00Z", operacaoId: "registro-grupo" };
    let conhecimento = reduzirContribuicoes(lerDominioConhecimento({},alvo,"como_e").conhecimento,[{tipo:"registrar",fato}],contexto);
    const retirada:FonteFato={id:"retirada-grupo",alvo,papel:"familia",em:"2026-11-23T12:00:00Z",texto:"Retire trens do cadastro."};
    conhecimento=reduzirContribuicoes(conhecimento,[{tipo:"retirar_item",id:idDaContribuicao(fato,contexto),valor:"trens"}],{alvo,fontes:[retirada],instante:"2026-11-23T12:00:00Z",operacaoId:"retirada-grupo"});
    Object.assign(db.linhas("perfil_vivo_membro")[0],{como_e:{texto:"Gosta de trens e bola",conhecimento},categorias_extras:{preferencias:{temas:["trens","bola"]}}});
    const texto=await executar();
    const prova={caso:"exclusao_por_item_tambem_no_resumo",pedido:estado.pedidos[0]};provas.push(prova);
    if(texto.includes("] trens; bola")){
      const pasta="../../outputs/g02-c2-preferencias-20261123";mkdirSync(pasta,{recursive:true});const path=`${pasta}/historia-grupo-contraprova.json`;
      if(!existsSync(path))writeFileSync(path,JSON.stringify({estado:"FALHOU LOCAL: resumo ainda expôs valor original com item retirado",rede:false,llm:false,imagem:false,...prova},null,2)+"\n");
    }
    expect(texto).toContain("Interesses atuais declarados pela família: bola");expect(texto).toContain("Itens retirados ou explicitamente históricos; não usar como preferência atual: trens");expect(texto).not.toContain("] trens; bola");expect(texto).not.toContain("Gosta de trens e bola");
  });
});
