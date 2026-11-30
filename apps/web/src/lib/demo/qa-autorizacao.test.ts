import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { BancoMemoria } from "@/lib/ayla/__harness/banco-memoria";
import type { SupabaseClient } from "@supabase/supabase-js";
import { hash } from "./regras";

const estado = vi.hoisted(() => ({
  user: null as { id: string; email: string; email_confirmed_at: string } | null,
  authError: null as { message: string } | null,
  db: undefined as unknown as SupabaseClient,
  erroPermissao: false,
  logs: [] as unknown[],
}));
const clientes = vi.hoisted(() => ({
  auth: vi.fn(() => ({ auth: { getUser: async () => ({ data: { user: estado.user }, error: estado.authError }) } })),
  admin: vi.fn(() => ({ from: (t: string) => {
    if (t === "controle_acessos" && estado.erroPermissao) { const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: null, error: { message: "FALHA_FICTICIA_PERMISSAO" } }) }; return q; }
    return estado.db.from(t);
  } })),
  produto: vi.fn(() => { throw Error("BANCO_PRODUTO_PROIBIDO"); }),
  fisico: vi.fn(async () => { throw Error("WHATSAPP_REAL_PROIBIDO"); }),
  modelo: vi.fn(async (entrada: { system: string }) => ({ texto: entrada.system.includes("RESUMO") ? "Resumo fictício somente na tela QA." : "Resposta fictícia da simulação QA.", provider: "openai", model: "modelo-falso", tokensIn: 1, tokensOut: 1, cacheRead: 0, cacheWrite: 0, ms: 0, motivoDeParada: "stop" })),
}));
vi.mock("@/lib/log", () => ({ logEvent: async (e: unknown) => { estado.logs.push(e); }, logServerError: async () => {} }));
vi.mock("@supabase/ssr", () => ({ createServerClient: clientes.auth }));
vi.mock("@supabase/supabase-js", () => ({ createClient: clientes.admin }));
vi.mock("@/lib/supabase/server", () => ({ createServiceRoleClient: clientes.produto }));
vi.mock("@/lib/ayla/whatsappSender", () => ({ enviarTexto: clientes.fisico }));
vi.mock("@/lib/ia/provider", () => ({ MODELO_CONVERSA: { openai: "modelo-falso" }, gerarConversacional: clientes.modelo }));
vi.mock("@/lib/auth/acesso-link", () => ({ appUrlPublica: () => "https://produto.example.invalid" }));
vi.mock("@/lib/demo/http", async () => await import("../../../../../outputs/demo-integrada-20261129/landing-patch/apps/web/src/lib/demo/http"));

const codigo = await import("@/app/api/demo/codigo/route");
const confirmar = await import("@/app/api/demo/confirmar/route");
const mensagem = await import("@/app/api/demo/mensagem/route");
const encerrar = await import("@/app/api/demo/encerrar/route");
const USER_ID = "11111111-1111-4111-8111-111111111111";
const PESSOA = { nome: "Responsável QA", email: "qa@example.invalid", whatsapp: "11900000000", aceite: true };
let db: BancoMemoria;

beforeEach(() => {
  vi.stubEnv("DEMO_AYLA_HABILITADA", "1");vi.stubEnv("DEMO_PREVIA_ISOLADA", "");
  vi.stubEnv("VERCEL_ENV", "preview");vi.stubEnv("VERCEL_GIT_COMMIT_REF", "codex/landing-previa-otp-20261127");vi.stubEnv("VERCEL_URL", "landing-qa.vercel.app");
  vi.stubEnv("DEMO_PREVIEW_SUPABASE_URL", "https://bufljbmabfknzynvgoti.supabase.co");vi.stubEnv("DEMO_PREVIEW_SERVICE_ROLE_KEY", "fixture-sem-validade");
  db = new BancoMemoria();estado.db=db.cliente();estado.logs.length=0;estado.authError=null;estado.erroPermissao=false;
  estado.user={id:USER_ID,email:"qa-admin-dashboard@example.invalid",email_confirmed_at:"2026-11-29T12:00:00Z"};
  db.semear("controle_acessos",[{user_id:USER_ID,role:"admin_geral",ativo:true}]);
  for(const spy of Object.values(clientes))spy.mockClear();
});
afterEach(() => { vi.unstubAllEnvs(); });

function req(rota: string, corpo: Record<string, unknown>, autenticada=true) {
  return new NextRequest(`https://landing-qa.vercel.app/api/demo/${rota}`, { method:"POST",headers:{origin:"https://landing-qa.vercel.app","content-type":"application/json",...(autenticada?{cookie:"sb-bufljbmabfknzynvgoti-auth-token=sessao-ficticia"}:{})},body:JSON.stringify(corpo) });
}
async function corpo(r: Promise<Response>) { const resposta=await r;return{status:resposta.status,json:await resposta.json()}; }

describe("QA autenticado — código aleatório de sessão, zero WhatsApp real",()=>{
  it("visitante sem sessão não recebe código nem provoca escrita ou consulta de permissão",async()=>{
    const r=await corpo(codigo.POST(req("codigo",PESSOA,false)));
    expect(r.status).toBe(401);expect(r.json).not.toHaveProperty("codigoSimulado");
    expect(db.escritas).toHaveLength(0);expect(clientes.admin).not.toHaveBeenCalled();expect(clientes.fisico).not.toHaveBeenCalled();
  });
  it("sessão inválida não é autorização, mesmo que exista cookie com nome esperado",async()=>{
    estado.authError={message:"JWT_FICTICIO_INVALIDO"};estado.user=null;
    const r=await corpo(codigo.POST(req("codigo",PESSOA)));
    expect(r.status).toBe(401);expect(r.json).not.toHaveProperty("codigoSimulado");expect(db.escritas).toHaveLength(0);
  });
  it("outra conta não recebe código, mesmo autenticada no QA",async()=>{
    estado.user!.email="outra-conta@example.invalid";
    const r=await corpo(codigo.POST(req("codigo",PESSOA)));
    expect(r.status).toBe(403);expect(r.json).not.toHaveProperty("codigoSimulado");expect(db.escritas).toHaveLength(0);
  });
  it.each(["sem_papel","erro_consulta"])("%s nunca concede acesso nem grava código",async caso=>{
    if(caso==="sem_papel")db.tabelas.set("controle_acessos",[]);else estado.erroPermissao=true;
    const r=await corpo(codigo.POST(req("codigo",PESSOA)));
    expect(r.status).toBe(caso==="sem_papel"?403:503);expect(r.json).not.toHaveProperty("codigoSimulado");expect(db.escritas).toHaveLength(0);
  });
  it("o QA autorizado não pode trocar a identidade/telefone sintético da bancada",async()=>{
    const r=await corpo(codigo.POST(req("codigo",{...PESSOA,whatsapp:"11900000001"})));
    expect(r.status).toBe(403);expect(r.json).not.toHaveProperty("codigoSimulado");expect(db.escritas).toHaveLength(0);
  });
  it("as quatro APIs exibem OTP só ao QA autorizado e resumo só na tela, sem carimbo/log de envio físico",async()=>{
    const p=await corpo(codigo.POST(req("codigo",PESSOA)));
    expect(p.status).toBe(200);expect(p.json).toMatchObject({ok:true,simulado:true});expect(p.json.codigoSimulado).toMatch(/^\d{6}$/);
    expect(JSON.stringify(estado.logs)).not.toContain(p.json.codigoSimulado);
    expect(JSON.stringify(db.linhas("demonstracoes_ayla"))).not.toContain(p.json.codigoSimulado);
    const c=await corpo(confirmar.POST(req("confirmar",{demoId:p.json.demoId,codigo:p.json.codigoSimulado})));
    expect(c.json.ok).toBe(true);
    const m=await corpo(mensagem.POST(req("mensagem",{token:c.json.token,texto:"Meu filho tem 5 anos. Quero entender a rotina."})));
    expect(m.json).toMatchObject({ok:true,resposta:"Resposta fictícia da simulação QA."});
    const fim=await corpo(encerrar.POST(req("encerrar",{token:c.json.token})));
    expect(fim.json).toMatchObject({ok:true,resumoSimulado:true,resumoEnviado:false,resumo:"Resumo fictício somente na tela QA."});
    expect(db.linhas("demonstracoes_ayla")[0].resumo_enviado_em).toBeNull();
    expect(clientes.fisico).not.toHaveBeenCalled();expect(clientes.produto).not.toHaveBeenCalled();expect(clientes.modelo).toHaveBeenCalledTimes(2);
    expect(estado.logs.some(l=>l&&typeof l==="object"&&"kind" in l&&["demo_codigo_enviado","demo_resumo_enviado"].includes(String(l.kind)))).toBe(false);
  });
  it("token de demonstração de outra identidade não chega ao modelo",async()=>{
    const token="token-ficticio-de-outra-identidade-qa";
    db.semear("demonstracoes_ayla",[{nome:"Outra fixture",telefone_chave:"outro-telefone",token_hash:hash(token),verificado_em:new Date().toISOString(),turnos:0,expira_em:new Date(Date.now()+120000).toISOString()}]);
    const r=await corpo(mensagem.POST(req("mensagem",{token,texto:"Quero conversar."})));
    expect(r.status).toBe(403);expect(clientes.modelo).not.toHaveBeenCalled();
  });
});
