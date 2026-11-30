import Link from "next/link";
import { Clock3, Gamepad2, LockKeyhole, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Eyebrow } from "@/components/brand/eyebrow";
import { IconCard } from "@/components/brand/icon-card";
import { requireAdmin } from "@/lib/auth/require-admin";
import { TEMAS, rotuloDoTema } from "@/lib/conducao/temas";
import {
  BRINCADEIRAS_DEMO,
  type StatusBrincadeiraDemo,
} from "@/lib/brincadeiras/catalogo-demo";
import {
  filtrarCatalogo,
  normalizarFiltrosCatalogo,
} from "@/lib/brincadeiras/filtrar-catalogo";

const STATUS_LABEL: Record<StatusBrincadeiraDemo, string> = {
  em_revisao: "Em revisão",
  aprovada: "Aprovada para consulta interna futura",
  arquivada: "Arquivada",
};

export default async function AdminBrincadeirasPage({
  searchParams,
}: {
  searchParams: Promise<{
    tema?: string | string[];
    idade?: string | string[];
    status?: string | string[];
  }>;
}) {
  await requireAdmin();
  const filtros = normalizarFiltrosCatalogo(await searchParams);
  const atividades = filtrarCatalogo(BRINCADEIRAS_DEMO, filtros);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex items-start gap-4">
        <IconCard tone="light" size="lg" className="hidden md:inline-flex">
          <Gamepad2 aria-hidden />
        </IconCard>
        <div>
          <Eyebrow>Fábrica · protótipo interno</Eyebrow>
          <h1 className="mt-1 font-heading text-3xl text-foreground md:text-4xl">
            Catálogo de{" "}
            <em className="not-italic text-brand-purple">brincadeiras</em>
          </h1>
          <p className="mt-2 max-w-3xl text-muted-foreground">
            Aqui você poderá consultar e revisar os pacotes antes de qualquer
            uso pela Ayla ou pelas famílias.
          </p>
        </div>
      </header>

      <Card className="rounded-3xl border-l-4 border-brand-yellow bg-kolo-lilas-bg-2">
        <CardHeader className="gap-2">
          <div className="flex items-center gap-2">
            <LockKeyhole className="size-4 text-brand-purple" aria-hidden />
            <CardTitle className="text-base">Demonstração segura</CardTitle>
          </div>
          <CardDescription className="max-w-3xl text-sm leading-relaxed">
            Estes cinco exemplos estão somente nesta tela. Nada foi salvo no
            banco, publicado, enviado, cobrado ou conectado à Ayla. Aqui,
            “aprovada” significa apenas apta para consulta interna futura — não
            significa disponível para famílias.
          </CardDescription>
        </CardHeader>
      </Card>

      <Card className="rounded-3xl bg-white">
        <CardHeader>
          <CardTitle className="text-base">Encontre uma brincadeira</CardTitle>
          <CardDescription>
            Você pode combinar tema, idade e etapa da revisão.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
            <label className="grid gap-1.5 text-sm font-medium">
              Tema
              <select
                name="tema"
                defaultValue={filtros.tema ?? ""}
                className="h-10 rounded-xl border border-kolo-linha bg-white px-3 text-sm"
              >
                <option value="">Todos</option>
                {TEMAS.map((tema) => (
                  <option key={tema.chave} value={tema.chave}>
                    {tema.rotulo}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1.5 text-sm font-medium">
              Idade
              <select
                name="idade"
                defaultValue={filtros.idade?.toString() ?? ""}
                className="h-10 rounded-xl border border-kolo-linha bg-white px-3 text-sm"
              >
                <option value="">Todas</option>
                {Array.from({ length: 17 }, (_, idade) => (
                  <option key={idade} value={idade}>
                    {idade} {idade === 1 ? "ano" : "anos"}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1.5 text-sm font-medium">
              Etapa
              <select
                name="status"
                defaultValue={filtros.status ?? ""}
                className="h-10 rounded-xl border border-kolo-linha bg-white px-3 text-sm"
              >
                <option value="">Todas</option>
                {Object.entries(STATUS_LABEL).map(([valor, label]) => (
                  <option key={valor} value={valor}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex gap-2">
              <button
                type="submit"
                className="h-10 rounded-full bg-brand-purple px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-purple-dark"
              >
                Filtrar
              </button>
              <Link
                href="/admin/fabrica/brincadeiras"
                className="inline-flex h-10 items-center rounded-full border border-kolo-linha px-4 text-sm font-semibold text-muted-foreground hover:bg-kolo-lilas-bg-2"
              >
                Limpar
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>

      <section className="flex flex-col gap-4" aria-labelledby="resultado-titulo">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="resultado-titulo"
              className="font-heading text-2xl text-foreground"
            >
              Resultado
            </h2>
            <p className="text-sm text-muted-foreground">
              {atividades.length}{" "}
              {atividades.length === 1
                ? "atividade encontrada"
                : "atividades encontradas"}
            </p>
          </div>
          <Badge variant="outline">somente leitura</Badge>
        </div>

        {atividades.length === 0 ? (
          <Card className="rounded-3xl border-dashed bg-white">
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              Ainda não há exemplo que combine esses filtros. Isso não cria nem
              adapta uma brincadeira automaticamente.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {atividades.map((atividade) => (
              <Card key={atividade.codigo} className="rounded-3xl bg-white">
                <CardHeader className="gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">{atividade.codigo}</Badge>
                    <Badge
                      variant={
                        atividade.status === "aprovada"
                          ? "default"
                          : "secondary"
                      }
                    >
                      {STATUS_LABEL[atividade.status]}
                    </Badge>
                  </div>
                  <CardTitle className="font-heading text-xl">
                    {atividade.titulo}
                  </CardTitle>
                  <CardDescription className="leading-relaxed">
                    {atividade.resumo}
                  </CardDescription>
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <span className="rounded-full bg-kolo-lilas-bg-2 px-3 py-1">
                      {rotuloDoTema(atividade.tema) ?? atividade.tema}
                    </span>
                    <span className="rounded-full bg-kolo-lilas-bg-2 px-3 py-1">
                      {atividade.idadeMin}–{atividade.idadeMax} anos
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-kolo-lilas-bg-2 px-3 py-1">
                      <Clock3 className="size-3" aria-hidden />{" "}
                      {atividade.duracao}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <details className="rounded-2xl border border-kolo-linha bg-kolo-creme p-4">
                    <summary className="cursor-pointer font-semibold text-brand-purple-dark">
                      Ver materiais e passo a passo
                    </summary>
                    <div className="mt-4 space-y-4 text-sm">
                      <div>
                        <h3 className="font-semibold">Materiais</h3>
                        <ul className="ml-5 mt-1 list-disc text-muted-foreground">
                          {atividade.materiais.map((material) => (
                            <li key={material}>{material}</li>
                          ))}
                        </ul>
                      </div>
                      <ol className="space-y-3">
                        {atividade.passos.map((passo, indice) => (
                          <li
                            key={passo.titulo}
                            className="rounded-xl bg-white p-3"
                          >
                            <p className="font-semibold">
                              {indice + 1}. {passo.titulo}
                            </p>
                            <p className="mt-1 text-muted-foreground">
                              <strong className="text-foreground">
                                Adulto:
                              </strong>{" "}
                              {passo.adulto}
                            </p>
                            <p className="mt-1 text-muted-foreground">
                              <strong className="text-foreground">
                                Criança:
                              </strong>{" "}
                              {passo.crianca}
                            </p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </details>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <Card className="rounded-3xl border-dashed bg-white">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-brand-purple" aria-hidden />
            <CardTitle className="text-base">
              Próxima etapa, ainda bloqueada
            </CardTitle>
          </div>
          <CardDescription className="max-w-3xl leading-relaxed">
            Depois do backup com restauração testada, esta área poderá receber
            sua planilha, mostrar o que está completo, repetido ou faltando e
            pedir sua confirmação antes de salvar. Só depois conectaremos a
            Ayla às brincadeiras aprovadas.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
