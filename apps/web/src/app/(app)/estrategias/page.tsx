import { redirect } from "next/navigation";

export default async function EstrategiasPage({ searchParams }: {
  searchParams: Promise<{ membro?: string; tema?: string }>;
}) {
  const { membro, tema } = await searchParams;
  const params = new URLSearchParams();
  if (typeof membro === "string" && membro) params.set("membro", membro);
  if (typeof tema === "string" && tema.trim()) params.set("tema", tema.trim().slice(0, 100));
  const busca = params.toString();
  redirect(busca ? `/planos/desenvolvimento?${busca}` : "/planos/desenvolvimento");
}
