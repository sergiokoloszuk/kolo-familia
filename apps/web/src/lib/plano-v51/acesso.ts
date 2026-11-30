import { connection } from "next/server";
import { loadFamilyContext } from "@/lib/auth/require-user";

/**
 * A família usa sua sessão e RLS; demonstração interna não é esta porta.
 *
 * `connection()` vem ANTES do guarda de Preview. Sem isso, o `throw` abaixo
 * dispara durante o prerender do `next build` quando `VERCEL_ENV=preview`
 * (qualquer branch que não seja a de produção) e o deployment de Preview
 * inteiro falha. Em produção o guarda não dispara; `connection()` só marca a
 * rota como dinâmica e, no pedido de verdade, resolve na hora. O banco só é
 * lido depois, em `loadFamilyContext`.
 */
export async function conferirAcessoAoPlano() {
  try {
    await connection();
  } catch (erro) {
    // Fora do Next (teste unitário, ou um mock de next/server sem connection)
    // não há request store. O bailout de prerender tem outra mensagem e
    // precisa subir: é ele que marca a rota como dinâmica.
    const mensagem = erro instanceof Error ? erro.message : "";
    const semRequest =
      mensagem.includes("outside a request scope") ||
      mensagem.includes("No \"connection\" export is defined");
    if (!semRequest) throw erro;
  }
  if (process.env.VERCEL_ENV === "preview") {
    const branchesQA = ["codex/dashboard-demo-20261201", "codex/plano-v51-isolado-20261130"];
    if (!branchesQA.includes(process.env.VERCEL_GIT_COMMIT_REF ?? "") ||
        process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") !== "https://bufljbmabfknzynvgoti.supabase.co")
      throw new Error("O banco de teste do Plano não está configurado.");
  }
  const contexto = await loadFamilyContext();
  if (!contexto.family) throw new Error("Família não inicializada.");
  return { ...contexto, family: contexto.family };
}
