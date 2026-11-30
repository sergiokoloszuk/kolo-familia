import { connection } from "next/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { FEATURE_PROVA_VOZ, type Provas } from "@/lib/qualidade/prova-voz";
import { permissaoProvaVoz } from "./actions";
import { ProvaVozClient } from "./prova-client";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const PROVAS = ["Compreensao", "Transformacao", "Comunicacao", "Viabilidade", "Continuidade"] as const;

type Linha = {
  id: string;
  created_at: string;
  model: string;
  custo_usd: number | string;
  family_account_id: string | null;
  meta: {
    origem?: string;
    caso?: string;
    modo?: string;
    mae?: string;
    ayla?: string;
    provas?: Provas;
    sem_mensagem?: boolean;
  } | null;
};

export default async function ProvaVozPage() {
  await connection();
  await requireAdmin();
  const permissao = await permissaoProvaVoz();
  const admin = permissao.permitido ? createServiceRoleClient() : null;
  const { data } = admin
    ? await admin.from("api_calls").select("id, created_at, model, custo_usd, family_account_id, meta").eq("feature", FEATURE_PROVA_VOZ).order("created_at", { ascending: false }).limit(40)
    : { data: [] as Linha[] };
  const linhas = (data ?? []) as Linha[];

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">Prova de voz</h1>
        <p className="text-sm text-muted-foreground">
          Conjunto fixo no modelo deste Preview: Tabata em três jeitos de mãe, mãe cansada, bater a cabeça como padrão, fora de escopo, pergunta de utilidade, emergência e um fluxo de Entender do Plano. A rubrica marca indícios no texto; ela não aprova a voz. {permissao.permitido
            ? `Liberada para ${permissao.email}. O resultado fica em api_calls, sem família, com origem prova-voz-preview.`
            : "A execução está bloqueada. Nenhuma chamada está habilitada."}
        </p>
      </header>
      {!permissao.permitido && <p className="text-sm text-destructive">{permissao.motivo}</p>}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Rodar agora</CardTitle>
          <CardDescription>O antes é a base curta. O depois inclui o contrato aprovado pela Karina. Nada é enviado para uma família.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProvaVozClient permitido={permissao.permitido} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Últimos registros no banco QA</CardTitle>
          <CardDescription>{linhas.length === 0 ? "Ainda não há prova gravada." : `${linhas.length} chamadas mais recentes.`}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {linhas.map((linha) => (
            <article key={linha.id} className="border-b border-kolo-linha pb-3 text-sm">
              <p className="text-xs text-muted-foreground">
                {new Date(linha.created_at).toISOString()} · {linha.meta?.caso} · {linha.meta?.modo} · {linha.model} · US$ {Number(linha.custo_usd).toFixed(4)} · origem {linha.meta?.origem ?? "ausente"} · família {linha.family_account_id ?? "nenhuma"} · mensagem {linha.meta?.sem_mensagem ? "não enviada" : "rever"}
              </p>
              <p className="mt-2"><b>Mãe:</b> {linha.meta?.mae}</p>
              <p className="mt-2 whitespace-pre-wrap"><b>Ayla:</b> {linha.meta?.ayla}</p>
              {linha.meta?.provas && (
                <ul className="mt-2 flex flex-wrap gap-2 text-xs">
                  {PROVAS.map((nome) => <li key={nome}>{nome}: {linha.meta?.provas?.[nome] ? "sim" : "não"}</li>)}
                </ul>
              )}
            </article>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
