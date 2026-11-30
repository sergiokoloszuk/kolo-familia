import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import { NextResponse } from "next/server";
import { CABECALHOS_PREVIA, hostDaPreviaPermitido, previaIsolada } from "@/lib/demo/previa";

/**
 * proxy.ts (antigo middleware.ts em Next.js 15) — roda em runtime nodejs,
 * antes de cada renderização. Refresca a sessão Supabase via cookies.
 */
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const rotaDaPrevia = path === "/nova-home" || path.startsWith("/nova-home/");
  const hostPreviewSemIdentidade = request.nextUrl.hostname.endsWith(".vercel.app") && process.env.VERCEL_ENV !== "production";
  if (previaIsolada() || rotaDaPrevia || hostPreviewSemIdentidade) {
    const headers = CABECALHOS_PREVIA;
    if (!previaIsolada() || !hostDaPreviaPermitido(request.nextUrl.hostname)) {
      return new NextResponse("Esta prévia está disponível somente no endereço autorizado.", { status: 403, headers });
    }
    if (request.headers.has("next-action")) {
      return new NextResponse("Operação do produto indisponível na prévia.", { status: 403, headers });
    }
    if (path === "/robots.txt") return new NextResponse("User-agent: *\nDisallow: /\n", { headers });
    if (path === "/") {
      const response = NextResponse.redirect(new URL("/nova-home", request.url));
      for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      return response;
    }
    if (!(path === "/nova-home" || path.startsWith("/nova-home/") || path.startsWith("/api/demo/") || path.startsWith("/_next/") || path.startsWith("/icons/"))) {
      return new NextResponse("Recurso indisponível nesta prévia.", { status: 404, headers });
    }
    const response = NextResponse.next();
    for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
    return response;
  }
  return updateSession(request);
}

export const config = {
  matcher: [
    // Tudo que não é asset estático nem API interna do Next.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
