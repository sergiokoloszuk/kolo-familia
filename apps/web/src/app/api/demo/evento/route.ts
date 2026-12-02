import type { NextRequest } from "next/server";
import { preflight, rotaDemo } from "@/lib/demo/http";
import { registrarEventoDemo } from "@/lib/demo/servico";

export const dynamic = "force-dynamic";

export function OPTIONS(req: NextRequest) {
  return preflight(req);
}

export async function POST(req: NextRequest) {
  return rotaDemo(req, (corpo, deps) => registrarEventoDemo(deps, corpo));
}
