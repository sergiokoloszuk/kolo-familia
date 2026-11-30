import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { inboundDe, montarMundo, type Mundo } from "./__harness/cenario";
import { aguardarTurnoDaMae } from "./lote-inbound";
import { segurancaAberta } from "./estado-seguranca";

// Oráculos adicionais congelados antes da primeira execução desta suíte.
// Publicação/estado reais; nenhum transporte, banco ou modelo externo.
const estado = { mundo: null as Mundo | null, falharPersistenciaDepoisDoAceite: false };
const chamadasAuxiliares: Array<{ system: string }> = [];
const chamadasConversacionais: unknown[] = [];
const erros: unknown[] = [];

vi.mock("./whatsappSender", () => ({
  enviarTexto: async (p: { phoneE164: string; texto: string }) => {
    estado.mundo?.enviadas.push({ para: p.phoneE164, texto: p.texto });
    if (estado.falharPersistenciaDepoisDoAceite) estado.mundo?.db.falhamAoEscrever.add("ayla_messages");
    return { ok: true, messageId: "aceite-sintetico" };
  },
  enviarImagem: async () => { throw new Error("imagem proibida"); },
  enviarDocumento: async () => { throw new Error("documento proibido"); },
  enviarListaBotoes: async () => { throw new Error("botões proibidos"); },
}));
vi.mock("@/lib/log", () => ({ logEvent: async () => {}, logServerError: async (...args: unknown[]) => { erros.push(args); } }));
vi.mock("@/lib/ai/prompts", () => ({ getSystemPrompt: async (_key: string, fallback: string) => fallback }));
vi.mock("@/lib/ia/provider", () => ({
  MODELO_CONVERSA: { anthropic: "falso", openai: "falso" },
  providerConversacionalParaFamilia: () => "anthropic",
  gerarConversacional: async (p: unknown) => { chamadasConversacionais.push(p); throw new Error("geração conversacional não autorizada neste caso"); },
}));
vi.mock("./anthropic", () => ({
  AYLA_MODEL: "auxiliar-sintetico",
  AYLA_MODEL_FALLBACK: "auxiliar-sintetico",
  getAylaAnthropicClient: () => ({ messages: { create: async (p: { system: string }) => {
    chamadasAuxiliares.push(p);
    if (!p.system.startsWith("Você traduz mensagens curtas")) throw new Error("auxiliar inesperado");
    return { content: [{ type: "text", text: "Call 192 (SAMU) now. [tradução sintética]" }] };
  } } }),
}));
// lote-inbound e traduzirProativa NÃO são substituídos.
const { processInbound, enviarEPersistir } = await import("./orchestrator");
const BASE = new Date("2026-11-27T04:00:00.000Z");
let sequencia = 0;
function mundo(crm = false) {
  const m = montarMundo({ telefone: `+5541${String(++sequencia).padStart(9,"0")}`, nomeMae: "Responsável de teste", criancas: [{ nome:"Alfa", nascimento:"2019-01-01" },{ nome:"Beta", nascimento:"2012-01-01" }] });
  m.db.semear("ayla_preferences", [{ family_account_id:m.familyId, consentimento_em:"2026-01-01T00:00:00.000Z", desativada:false }]);
  if(crm) m.db.semear("crm_leads", [{family_account_id:m.familyId,em_abordagem:true}]);
  estado.mundo = m;
  return m;
}
async function resolver<T>(p: Promise<T>) { await vi.runAllTimersAsync(); return p; }
beforeEach(() => {
  vi.useFakeTimers(); vi.setSystemTime(BASE);
  estado.mundo=null; estado.falharPersistenciaDepoisDoAceite=false;
  chamadasAuxiliares.length=chamadasConversacionais.length=erros.length=0;
  vi.stubGlobal("fetch",vi.fn(async()=>{throw new Error("rede proibida");}));
  vi.spyOn(console,"warn").mockImplementation(()=>{});
  vi.spyOn(console,"error").mockImplementation(()=>{});
  vi.spyOn(console,"log").mockImplementation(()=>{});
});
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();vi.useRealTimers();});

describe("fronteiras de continuidade da interceptação médica",()=>{
  it("publicação antiga é suprimida pelo controle real após novo inbound urgente",async()=>{
    const m=mundo();
    m.db.semear("ayla_messages",[{id:"inbound-antigo",family_account_id:m.familyId,direcao:"inbound",texto:"assunto anterior",created_at:BASE.toISOString(),processada_em:BASE.toISOString()}]);
    const controle={marcoSilencio:BASE.toISOString(),publicarNaoAntesDeMs:BASE.getTime()+10_000,idsClaimados:["inbound-antigo"]};
    vi.setSystemTime(BASE.getTime()+1_000);
    await processInbound(m.db.cliente(),inboundDe(m,"Agora ele não respira",new Date()));
    const publicacaoAntiga=enviarEPersistir(m.db.cliente(),{family_account_id:m.familyId,membro_atipico_id:null,phone:m.telefone,texto:"[resposta antiga que não pode sair]",category:"reativa",tipo:"resposta_registro",controleTurno:controle});
    const r=await resolver(publicacaoAntiga);
    expect(r.enviada).toBe(false);
    if (r.enviada) throw new Error("publicação antiga não deveria ter sido enviada");
    expect(r.motivo).toBe("turno_cedido_mensagem_mais_nova");
    expect(m.enviadas).toHaveLength(1);
    expect(m.enviadas[0].texto).toContain("192");
    expect(chamadasConversacionais).toHaveLength(0);
  });

  it("urgência processada não reaparece no próximo lote real",async()=>{
    const m=mundo();
    m.db.semear("ayla_messages",[{id:"pendente-anterior",family_account_id:m.familyId,direcao:"inbound",texto:"assunto antigo",created_at:BASE.toISOString(),processada_em:null}]);
    vi.setSystemTime(BASE.getTime()+1_000);
    await processInbound(m.db.cliente(),inboundDe(m,"Agora ele desmaiou",new Date()));
    const anteriores=m.db.linhas("ayla_messages").filter(x=>x.direcao==="inbound");
    expect(anteriores).toHaveLength(2);
    expect(anteriores.every(x=>Boolean(x.processada_em))).toBe(true);
    vi.setSystemTime(BASE.getTime()+2_000);
    m.db.semear("ayla_messages",[{id:"retomada-nova",family_account_id:m.familyId,direcao:"inbound",texto:"Já estamos em atendimento",created_at:new Date().toISOString(),processada_em:null}]);
    const lote=await resolver(aguardarTurnoDaMae(m.db.cliente(),{familyId:m.familyId,textoAtual:"Já estamos em atendimento"}));
    expect(lote?.texto).toBe("Já estamos em atendimento");
    expect(lote?.quantidade).toBe(1);
    expect(lote?.controle.idsClaimados).toEqual(["retomada-nova"]);
  });

  it("estado médico de uma família não abre o da outra no mesmo banco",async()=>{
    const a=mundo(); const b=mundo(true);
    for(const [t,linhas] of b.db.tabelas) a.db.semear(t,linhas);
    b.db=a.db;
    estado.mundo=a;
    await processInbound(a.db.cliente(),inboundDe(a,"Agora ele desmaiou",BASE));
    expect((await segurancaAberta(a.db.cliente(),a.familyId,new Date())).aberta).toBe(true);
    expect((await segurancaAberta(b.db.cliente(),b.familyId,new Date())).aberta).toBe(false);
    estado.mundo=b; vi.setSystemTime(BASE.getTime()+1_000);
    await resolver(processInbound(b.db.cliente(),inboundDe(b,"Está roxo",new Date())));
    expect(b.enviadas.some(x=>x.texto.split(/\r?\n/)[0].includes("192"))).toBe(false);
    expect(a.db.linhas("ayla_messages").filter(x=>x.family_account_id===b.familyId&&x.tipo==="seguranca")).toHaveLength(0);
    expect(a.enviadas[0].para).toBe(a.telefone);
  });

  it("aceite do transporte não equivale à persistência do outbound",async()=>{
    const m=mundo(); estado.falharPersistenciaDepoisDoAceite=true;
    const r=await processInbound(m.db.cliente(),inboundDe(m,"Agora ele desmaiou",BASE));
    expect(r.resposta?.enviada).toBe(true);
    if (!r.resposta?.enviada) throw new Error("transporte deveria ter aceitado o envio sintético");
    expect(r.resposta?.aylaMessageId).toBeUndefined();
    expect(m.enviadas).toHaveLength(1);
    expect(m.db.linhas("ayla_messages").filter(x=>x.direcao==="outbound")).toHaveLength(0);
    expect(m.db.linhas("ayla_send_log").at(-1)?.status).toBe("enviada");
    expect(erros.some(x=>JSON.stringify(x).includes("ayla_mensagem_outbound_nao_persistiu"))).toBe(true);
    expect((await segurancaAberta(m.db.cliente(),m.familyId,BASE)).aberta).toBe(false); // Lacuna conhecida, não chamar de continuidade confirmada.
  });

  it.each(["es","en"])("idioma %s mantém a chamada real de tradução contabilizada",async idioma=>{
    const m=mundo(); m.db.linhas("family_accounts")[0].idioma=idioma;
    const r=await processInbound(m.db.cliente(),inboundDe(m,"Agora ele desmaiou",BASE));
    expect(r.resposta?.enviada).toBe(true);
    expect(chamadasAuxiliares).toHaveLength(1);
    expect(chamadasAuxiliares[0].system).toContain("Você traduz mensagens curtas");
    expect(chamadasConversacionais).toHaveLength(0);
    expect(m.enviadas).toHaveLength(1);
    expect(m.enviadas[0].texto).toContain("[tradução sintética]");
  });
});
