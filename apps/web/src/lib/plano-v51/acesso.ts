import { loadFamilyContext } from "@/lib/auth/require-user";

/** A família usa sua sessão e RLS; demonstração interna não é esta porta. */
export async function conferirAcessoAoPlano() {
  if (process.env.VERCEL_ENV === "preview") {
    if (process.env.VERCEL_GIT_COMMIT_REF !== "codex/dashboard-demo-20261201" ||
        process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") !== "https://bufljbmabfknzynvgoti.supabase.co")
      throw new Error("O banco de teste do Plano não está configurado.");
  }
  const contexto = await loadFamilyContext();
  if (!contexto.family) throw new Error("Família não inicializada.");
  return { ...contexto, family: contexto.family };
}
