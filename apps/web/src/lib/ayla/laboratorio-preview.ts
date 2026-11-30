/** Identificador público do único banco autorizado para este ensaio. Não é credencial. */
export const PROJETO_QA_AYLA = "bufljbmabfknzynvgoti";

export function laboratorioAylaPermitido(env: Record<string, string | undefined> = process.env): boolean {
  if (env.VERCEL_ENV !== "preview") return false;
  try {
    const url = new URL(env.NEXT_PUBLIC_SUPABASE_URL ?? "");
    return url.protocol === "https:" && url.hostname === `${PROJETO_QA_AYLA}.supabase.co`
      && !url.username && !url.password && url.pathname === "/" && !url.search && !url.hash;
  } catch { return false; }
}
