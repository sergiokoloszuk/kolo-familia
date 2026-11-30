import { requireAdmin } from "@/lib/auth/require-admin";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { resolverDocumento } from "@/lib/ayla/documentos";
import { vetosAbsolutosDoCodigo } from "@/lib/ia/validators";

/**
 * Leitura do Core e dos vetos que já existem. Não grava e não muda
 * a montagem do prompt.
 */
export async function NucleoSomenteLeitura() {
  await requireAdmin();
  const admin = createServiceRoleClient();
  const core = await resolverDocumento(admin, "core");
  const vetos = vetosAbsolutosDoCodigo();
  const contagem = await admin
    .from("ai_validator_vetos")
    .select("id", { count: "exact", head: true })
    .eq("ativo", true);
  const noBanco = contagem.error ? null : contagem.count;
  const trecho = core.conteudo.trim().slice(0, 240);

  return (
    <section className="rounded-lg border p-4">
      <h2 className="font-heading text-lg">Core e vetos em uso</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Somente leitura. Esta tela não publica texto e não altera como o prompt é montado.
      </p>
      {core.origem === "admin" && core.versao != null ? (
        <p className="mt-3 text-sm">
          Core ativo no banco: versão {core.versao}. Origem: admin. {core.conteudo.length} caracteres.
        </p>
      ) : (
        <p className="mt-3 text-sm">
          Nenhuma versão ativa de Core no banco. A conversa usa o fallback de código
          {" "}<code>AYLA_EXPERIMENTAL_PROMPT</code> (revisão de 15/08/2026). Não há número de versão gravado.
          {" "}{core.conteudo.length} caracteres no fallback.
        </p>
      )}
      {trecho && (
        <p className="mt-2 text-xs text-muted-foreground">Trecho inicial, só para conferir o texto: {trecho}</p>
      )}
      <p className="mt-4 text-sm">
        {noBanco == null
          ? "Não foi possível contar os vetos ativos do banco."
          : noBanco > 0
            ? `O validador usa ${noBanco} veto(s) ativo(s) do banco. A lista abaixo é o fallback do código, usado só quando o banco não tem linha ativa.`
            : "Não há veto ativo no banco. O validador usa a lista do código abaixo."}
        {" "}{vetos.length} padrão(ões) no código.
      </p>
      <ul className="mt-2 flex flex-col gap-1 text-xs">
        {vetos.map((v) => (
          <li key={v.categoria + v.padrao} className="rounded border px-2 py-1">
            <span className="font-medium">{v.categoria}</span>{" "}
            <code>{v.padrao}</code>
            {v.flags ? ` /${v.flags}` : ""}
          </li>
        ))}
      </ul>
    </section>
  );
}
