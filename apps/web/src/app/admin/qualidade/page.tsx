import { requireAdmin } from "@/lib/auth/require-admin";
import { createServiceRoleClient } from "@/lib/supabase/server";
import {
  avaliarConversa,
  SELO,
  type ConversaParaAvaliar,
  type TurnoQualidade,
} from "@/lib/admin/qualidade-conversa";

export const dynamic = "force-dynamic";

type Amostra = { titulo: string; conversas: ConversaParaAvaliar[]; erro: string | null };

function feedbackPlano(secoes: unknown): { nota: number; texto: string } | null {
  if (!Array.isArray(secoes)) return null;
  for (const item of secoes) {
    if (!item || typeof item !== "object") continue;
    const plano = (item as { plano?: { feedback?: { nota?: unknown; comentario?: unknown } } }).plano;
    const nota = plano?.feedback?.nota;
    if (typeof nota === "number") {
      return { nota, texto: String(plano?.feedback?.comentario ?? "") };
    }
  }
  return null;
}

export default async function QualidadePage() {
  await requireAdmin();
  const db = createServiceRoleClient();
  const [demonstracao, web, whatsapp, plano] = await Promise.all([
    lerDemonstracao(db),
    lerWeb(db),
    lerWhatsapp(db),
    lerPlano(db),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="font-heading text-2xl">Qualidade das conversas</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
          Amostra recente, que pode conter apenas parte de uma conversa. Ausência de palavra vetada
          não aprova voz nem segurança; IDs de skills não comprovam sua aplicação.
          ⏳ SEM RASTRO significa que a prova necessária não está disponível.
          Não chama modelo, não envia mensagem e não altera a conversa.
        </p>
      </header>
      {[demonstracao, web, plano, whatsapp].map((bloco) => (
        <section key={bloco.titulo} className="flex flex-col gap-3">
          <h2 className="font-heading text-lg">{bloco.titulo}</h2>
          {bloco.erro && <p role="alert" className="text-sm">Não foi possível ler este canal: {bloco.erro}</p>}
          {!bloco.erro && bloco.conversas.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhuma conversa gravada neste recorte.</p>
          )}
          {bloco.conversas.map((conversa) => {
            const itens = avaliarConversa(conversa);
            return (
              <article key={conversa.id} className="rounded-xl border p-3">
                <h3 className="text-sm font-semibold">{conversa.canal} · {conversa.id}</h3>
                <ul className="mt-2 grid gap-1 text-sm md:grid-cols-2">
                  {itens.map((item) => (
                    <li key={item.pilar}>
                      {SELO[item.estado]} {item.pilar}
                      {!item.real && " · SEM RASTRO"}
                      <span className="block text-xs text-muted-foreground">{item.evidencia}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </section>
      ))}
    </div>
  );
}

async function lerDemonstracao(db: ReturnType<typeof createServiceRoleClient>): Promise<Amostra> {
  const { data, error } = await db
    .from("demonstracao_mensagens")
    .select("demonstracao_id, papel, texto, created_at")
    .order("created_at", { ascending: false })
    .limit(80);
  if (error) return { titulo: "Demonstração", conversas: [], erro: error.message };
  const grupos = new Map<string, TurnoQualidade[]>();
  for (const linha of [...(data ?? [])].reverse()) {
    const id = String(linha.demonstracao_id);
    const turnos = grupos.get(id) ?? [];
    turnos.push({ papel: linha.papel === "ayla" ? "ayla" : "mae", texto: String(linha.texto ?? "") });
    grupos.set(id, turnos);
  }
  return { titulo: "Demonstração", erro: null, conversas: [...grupos.entries()].slice(0, 8).map(([id, turnos]) => ({
    id, canal: "demonstracao", turnos,
  })) };
}

async function lerWeb(db: ReturnType<typeof createServiceRoleClient>): Promise<Amostra> {
  const { data, error } = await db
    .from("mensagens_skill")
    .select("conversa_id, papel, conteudo, skills_acionadas, created_at")
    .order("created_at", { ascending: false })
    .limit(80);
  if (error) return { titulo: "Web", conversas: [], erro: error.message };
  const grupos = new Map<string, TurnoQualidade[]>();
  for (const linha of [...(data ?? [])].reverse()) {
    if (linha.papel !== "user" && linha.papel !== "assistant") continue;
    const id = String(linha.conversa_id);
    const raw = linha.skills_acionadas;
    const identificador = (valor: unknown): string | null => {
      const texto = typeof valor === "string" ? valor : valor && typeof valor === "object"
        ? ((valor as { id?: unknown }).id ?? (valor as { name?: unknown }).name) : null;
      return typeof texto === "string" && texto.trim() && !["[object Object]", "null", "undefined"].includes(texto.trim()) ? texto.trim() : null;
    };
    const skills = Array.isArray(raw) ? raw.map(identificador).filter((id): id is string => id != null) : undefined;
    const skillsSemRastro = raw != null && (!Array.isArray(raw) || raw.some(item => identificador(item) == null));
    const turnos = grupos.get(id) ?? [];
    turnos.push({
      papel: linha.papel === "assistant" ? "ayla" : "mae",
      texto: String(linha.conteudo ?? ""),
      skills,
      skillsSemRastro,
    });
    grupos.set(id, turnos);
  }
  return { titulo: "Web / Plano · conversa", erro: null, conversas: [...grupos.entries()].slice(0, 8).map(([id, turnos]) => ({
    id, canal: "web", turnos,
  })) };
}

async function lerWhatsapp(db: ReturnType<typeof createServiceRoleClient>): Promise<Amostra> {
  const { data, error } = await db
    .from("ayla_messages")
    .select("family_account_id, membro_atipico_id, direcao, texto, created_at")
    .order("created_at", { ascending: false })
    .limit(80);
  if (error) return { titulo: "WhatsApp", conversas: [], erro: error.message };
  const grupos = new Map<string, TurnoQualidade[]>();
  for (const linha of [...(data ?? [])].reverse()) {
    const id = `${linha.family_account_id}/${linha.membro_atipico_id ?? "sem-identidade"}`;
    const turnos = grupos.get(id) ?? [];
    turnos.push({
      papel: linha.direcao === "outbound" ? "ayla" : "mae",
      texto: String(linha.texto ?? ""),
    });
    grupos.set(id, turnos);
  }
  return { titulo: "WhatsApp · amostra por criança", erro: null, conversas: [...grupos.entries()].slice(-8).map(([id, turnos]) => ({
    id, canal: "whatsapp", turnos,
  })) };
}

async function lerPlano(db: ReturnType<typeof createServiceRoleClient>): Promise<Amostra> {
  const { data, error } = await db
    .from("planos")
    .select("id, secoes, created_at")
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) return { titulo: "Plano", conversas: [], erro: error.message };
  const conversas: ConversaParaAvaliar[] = [];
  for (const linha of data ?? []) {
    const secoes = linha.secoes;
    const texto = JSON.stringify(secoes ?? "");
    if (!texto.includes("v51")) continue;
    conversas.push({
      id: String(linha.id),
      canal: "plano",
      turnos: [],
      feedback: feedbackPlano(secoes),
    });
    if (conversas.length >= 8) break;
  }
  return { titulo: "Web / Plano · nota da mãe", erro: null, conversas };
}
