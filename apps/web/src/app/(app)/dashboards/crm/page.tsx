import { redirect } from "next/navigation";
import { requireDashboard } from "@/lib/auth/require-dashboard";

export default async function AbrirAdmin({ searchParams }: { searchParams: Promise<{ fase?: string }> }) {
  const { isAdmin } = await requireDashboard();
  if (!isAdmin) redirect("/dashboards");
  const { fase } = await searchParams;
  redirect(fase ? "/admin/crm?fase=" + encodeURIComponent(fase) : "/admin/crm");
}
