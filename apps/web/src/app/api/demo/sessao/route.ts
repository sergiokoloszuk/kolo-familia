import type { NextRequest } from "next/server";
import { preflight, rotaDemo } from "@/lib/demo/http";
import { retomar } from "@/lib/demo/servico";

export const dynamic = "force-dynamic";

export function OPTIONS(req: NextRequest) {
  return preflight(req);
}

/** Retoma a mesma Demo após refresh; não cria sessão nem altera o banco. */
export async function POST(req: NextRequest) {
  return rotaDemo(req, (corpo, deps) => retomar(deps, corpo));
}
