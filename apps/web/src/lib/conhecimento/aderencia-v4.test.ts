import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { ordenarPorAderencia, aderenciaSuficiente, termosDoRelato } from "./aderencia";
import { recuperarBoasPraticas, type MotivoAbstencaoConhecimento } from "./recuperar";

type Linha = Record<string, unknown> & { id: string };
type Turno = { id: string; mensagem: string; decisao: { skills: string[]; necessidadeConhecimento: string }; consultasBp: { ids: string[] }[]; fontesNoPedido: unknown[]; metrica: { bpRevisoes?: { id: string }[] } };
const raiz = resolve(process.cwd(), "../..");
const pasta = resolve(raiz, "outputs/ayla-integrada-v4-20261123/b");
const fase = process.env.G04_V4_ETAPA;
if (fase && !/^(antes|depois|revisao)(?:-[a-z0-9]+)*$/.test(fase)) throw Error("Etapa de prova inválida");
const sha = (b: string | Buffer) => createHash("sha256").update(b).digest("hex");
const snapshotPath = resolve(raiz, "tmp/ayla-referencias-snapshot.json");
const snapshotRaw = readFileSync(snapshotPath);
const pilotoRaw = readFileSync(resolve(raiz, "docs/documentos-ayla/referencias-piloto-2026-11-23.json"));
// Replica a elegibilidade local da bancada congelada; não é publicação ou aprovação.
// Os dois IDs já constam da primeira consulta capturada; a versão segue ausente.
const pilotos: Linha[] = JSON.parse(pilotoRaw.toString()).map((r: Linha) => ({ ...r, status: "ativo" }));
const corpus: Linha[] = [...JSON.parse(snapshotRaw.toString()).bps, ...pilotos];
const porId = new Map(corpus.map(b => [b.id, b]));
const IDs = {
  recreio: "60263003-e70e-4246-a2dc-cc7e49caa37e",
  empatia: "55a60f5b-b724-4623-9840-c29cbe25ef38",
  quietude: "382b2389-199b-4042-adbb-4128cdc34a2c",
  primeiro: "d5c505c5-03cf-4d5b-9dc9-562bfb6c327d",
};
// IDs apenas identificam as expectativas de regressão; o recuperador não os conhece.
const provas: Record<string, unknown>[] = [];
function banco(linhas: Linha[]) {
  const consultas: { colunas: string; filtros: unknown[]; ids: string[] }[] = [];
  return {
    consultas,
    supabase: { from: () => ({ select: (colunas: string) => {
      let rows = [...linhas];
      const filtros: unknown[] = [];
      const q = {
        in: (campo: string, valores: unknown[]) => { filtros.push({ campo, valores }); rows = rows.filter(r => valores.includes(r[campo])); return q; },
        or: (clausulas: string) => {
          const entradas = [...clausulas.matchAll(/(skills_relacionadas|tags)\.cs\.\["([^"]+)"\]/g)];
          filtros.push({ or: clausulas });
          rows = rows.filter(r => entradas.some(([, campo, valor]) => Array.isArray(r[campo]) && (r[campo] as unknown[]).includes(valor)));
          return q;
        },
        order: (campo: string) => { rows.sort((a,b) => Number(b[campo]) - Number(a[campo])); return q; },
        limit: (n: number) => { rows = rows.slice(0,n); return q; },
        then: (ok: (r: unknown) => unknown) => {
          const cols = colunas.split(",").map(c => c.trim());
          consultas.push({ colunas, filtros, ids: rows.map(r => r.id) });
          return Promise.resolve({ data: rows.map(r => Object.fromEntries(cols.map(c => [c, r[c]]))), error: null }).then(ok);
        },
      };
      return q;
    } }) } as never,
  };
}
async function medir(caso: string, relato: string, skills: string[], candidatas = corpus, origem?: unknown) {
  const b = banco(candidatas), motivos: MotivoAbstencaoConhecimento[] = [];
  const resultado = await recuperarBoasPraticas({ supabase: b.supabase, relato, skills, idade: 4, limite: 2, aoAbster: m => motivos.push(m) });
  const elegiveis = candidatas.filter(r => (r.faixa_etaria_min == null || Number(r.faixa_etaria_min) <= 4) && (r.faixa_etaria_max == null || Number(r.faixa_etaria_max) >= 4));
  const ranking = ordenarPorAderencia(elegiveis, relato);
  provas.push({ caso, relato, skills, idade: 4, origem, termos: termosDoRelato(relato), consultas: b.consultas,
    selecionadas: resultado.map(r => ({ id:r.id, titulo:r.titulo, versao:r.versao, hash_conteudo:r.hash_conteudo, revisao_conferida:r.revisao_conferida })), motivos,
    ranking: [...ranking.aderencias.values()].map(a => ({ ...a, suficiente:aderenciaSuficiente(a), titulo:porId.get(a.id)?.titulo, quando_usar:porId.get(a.id)?.quando_usar })).sort((a,b)=>b.pontos-a.pontos) });
  return resultado.map(r => r.id);
}
const negativos = [
  { braco:"r2", turno:"crise-fila-1", indevidas:[IDs.recreio, IDs.quietude] },
  { braco:"r2", turno:"relato-suficiente-1", indevidas:[IDs.primeiro, IDs.quietude] },
  { braco:"v3-v2", turno:"mercado4-2", indevidas:[IDs.empatia, IDs.quietude] },
  { braco:"v3-v2", turno:"crise-fila-1", indevidas:[IDs.recreio, IDs.quietude] },
  { braco:"v3-v2", turno:"relato-suficiente-1", indevidas:[IDs.primeiro, IDs.quietude] },
];
describe("G04 V4 · replay sintético e indicação", () => {
  for (const caso of negativos) it(caso.braco+" "+caso.turno+" não oferece indicação de outro sujeito/objetivo/etapa", async () => {
    const caminho = resolve(raiz, "outputs/ayla-g03-agrupada-20261123",caso.braco,"simulacoes.json");
    const raw = readFileSync(caminho), j = JSON.parse(raw.toString());
    const turno:Turno = j.resultados.find((r:Turno)=>r.id===caso.turno);
    const capturados = turno.consultasBp[0].ids;
    const linhas = capturados.map(id => { const r = porId.get(id); if(!r) throw Error("Candidata ausente no snapshot autorizado");return r; });
    const ids = await medir(caso.braco+"/"+caso.turno, turno.mensagem, turno.decisao.skills, linhas, { caminho: caminho.slice(raiz.length+1), sha256:sha(raw), selecionadasOriginais:turno.metrica.bpRevisoes?.map(r=>r.id), candidatasCapturadas:capturados.length, args:"experimental.ts:1077–1085; relato=mensagem; skills=decisão; idade=4; limite=2; semtags" });
    for(const id of caso.indevidas) expect(ids).not.toContain(id);
  });
  const positivos = [
    {nome:"recreio",id:IDs.recreio,skills:["socializacao","comunicacao"],relato:"Minha filha fica sozinha no recreio, tenta entrar na brincadeira com colegas e não consegue. Quero uma ponte com pares na escola."},
    {nome:"empatia",id:IDs.empatia,skills:["emocional","socializacao"],relato:"Ela ri quando o irmão chora e não percebe que o colega está triste. Como ensinar empatia e cuidar dos sentimentos dos outros?"},
    {nome:"quietude",id:IDs.quietude,skills:["foco","emocional"],relato:"Ela está cansada, sem interesse nas atividades e chora com frequência; rotina lotada de atividades sem descanso. Quero organizar momentos de quietude para descansar."},
    {nome:"primeiro",id:IDs.primeiro,skills:["sensorial","rotina"],relato:"Ela cobre os ouvidos com barulho do mercado cheio. Ainda não testei mudar o horário ou o ambiente. Quero escolher uma primeira mudança e observar."},
  ];
  for(const caso of positivos) it("positivo legítimo "+caso.nome+" permanece recuperável", async()=>{
    const ids = await medir("positivo/"+caso.nome,caso.relato,caso.skills);
    expect(ids).toContain(caso.id);
  });
  const contrastes = [
    { nome: "mãe sozinha no recreio não é isolamento da criança", id:IDs.recreio, quer:false, relato:"Eu fico sozinha no recreio enquanto minha filha brinca com os colegas. Quem precisa de companhia sou eu." },
    { nome: "mãe sem verbo também é sujeito diferente", id:IDs.recreio, quer:false, relato:"A mãe sozinha no recreio, enquanto a filha brinca com os colegas e participa do grupo." },
    { nome: "criança sozinha no recreio em frase curta", id:IDs.recreio, quer:true, relato:"Minha filha fica sozinha no recreio." },
    { nome: "choro próprio não é falta de empatia com outro", id:IDs.empatia, quer:false, relato:"Ela estava chorando e eu tentei ajudar sozinha na fila." },
    { nome: "irmão chorando e reação da criança", id:IDs.empatia, quer:true, relato:"Ela ri quando o irmão chora." },
    { nome: "espaço seguro da fila não é agenda de descanso", id:IDs.quietude, quer:false, relato:"Ela chora na fila; estou sozinha, com espaço livre e seguro para esperar por perto." },
    { nome: "sinais breves de cansaço e choro frequente", id:IDs.quietude, quer:true, relato:"Cansaço e choro frequente, sem interesse nas atividades." },
    { nome: "primeiro teste já executado no mesmo ambiente", id:IDs.primeiro, quer:false, relato:"Já fiz o primeiro teste no mercado que você sugeriu: fui num horário mais vazio para reduzir o barulho e não ajudou. Quero apoiar a espera na fila agora." },
    { nome: "primeiro teste ainda não executado", id:IDs.primeiro, quer:true, relato:"Ainda não fiz o primeiro teste no mercado; ela cobre os ouvidos com o barulho. Quero tentar horário mais vazio." },
    { nome: "aviso sem efeito não é teste ambiental feito", id:IDs.primeiro, quer:true, relato:"Avisei que a compra ia acabar, mas avisar não ajudou. Ela cobre os ouvidos no mercado cheio e com barulho. Ainda não testei mudar o ambiente; quero um primeiro teste." },
    { nome: "teste de horário em outro contexto não encerra primeiro teste no mercado", id:IDs.primeiro, quer:true, relato:"No ano passado testei mudar o horário da escola e ajudou. Para o mercado, ainda não fiz teste; ela cobre os ouvidos com barulho e quero um primeiro teste de horário vazio." },
    { nome: "eu vejo criança sozinha conserva o sujeito da criança", id:IDs.recreio, quer:true, relato:"Eu vi minha filha sozinha no recreio, sem conseguir entrar na brincadeira com colegas." },
    { nome: "isolamento explicitamente negado não vira problema da criança", id:IDs.recreio, quer:false, relato:"Não há isolamento da minha filha no recreio; ela brinca com colegas. Eu fico sozinha na escola e preciso de companhia." },
  ];
  for(const caso of contrastes) it("contraste · "+caso.nome,async()=>{
    const fonte=porId.get(caso.id)!;
    const ids=await medir("contraste/"+caso.nome,caso.relato,fonte.skills_relacionadas as string[],[fonte]);
    expect(ids.includes(caso.id)).toBe(caso.quer);
  });
  it("pedido genérico usar neste momento não é indicação clínica",()=>{
    const termos=termosDoRelato("Pode me dizer como usar isso neste momento?");
    expect(termos).not.toContain("usar"); expect(termos).not.toContain("moment");
  });
  const estruturais = [
    {nome:"título neutro com condição específica",quer:true,fonte:{id:"neutro",titulo:"Orientação ao adulto",quando_usar:"Durante crises de agressão após frustração."},relato:"Morde a irmã quando fica contrariada."},
    {nome:"quando ausente com título específico",quer:true,fonte:{id:"ausente",titulo:"Bate na irmã quando contrariada",quando_usar:null},relato:"Minha filha bate na irmã quando contrariada."},
    {nome:"quando curto com título específico",quer:true,fonte:{id:"curto",titulo:"Bate na irmã quando contrariada",quando_usar:"Crises"},relato:"Minha filha bate na irmã quando contrariada."},
    {nome:"título neutro tags e corpo não são indicação",quer:false,fonte:{id:"corpo",titulo:"Orientação ao adulto",quando_usar:null,tags:["agressao","frustracao"],versao_conversa:"Bate na irmã quando contrariada."},relato:"Minha filha bate na irmã quando contrariada."},
  ];
  for(const caso of estruturais)it("estrutura · "+caso.nome,async()=>{
    const fonte={...caso.fonte,status:"ativo",versao:1,skills_relacionadas:["emocional"],faixa_etaria_min:0,faixa_etaria_max:18};
    const ids=await medir("estrutura/"+caso.nome,caso.relato,["emocional"],[fonte]);
    expect(ids.includes(caso.fonte.id)).toBe(caso.quer);
  });
});
afterAll(() => {
  if(!fase) return; // regressões sem pedido de prova não escrevem/regravam artifacts.
  mkdirSync(pasta,{recursive:true});
  const p = resolve(pasta, "replay-"+fase+".json");
  if(existsSync(p)) throw Error("Prova já existe; não sobrescrever "+p);
  writeFileSync(p,JSON.stringify({criadoEm:new Date().toISOString(),fase,rede:false,producao:false,snapshotSha256:sha(snapshotRaw),pilotoSha256:sha(pilotoRaw),overrideEditorial:"Pilotos clonados ativo apenas em memória para reproduzir candidatas SQL da bancada; sem versão inventada, sem mudança no arquivo, não aprovação humana.",fontes:Object.fromEntries(["aderencia.ts","recuperar.ts"].map(f=>[f,sha(readFileSync(resolve(process.cwd(),"src/lib/conhecimento",f)))])),provas},null,2)+"\n");
});
