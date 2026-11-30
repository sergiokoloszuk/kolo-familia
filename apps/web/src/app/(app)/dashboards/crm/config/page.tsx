import { redirect } from "next/navigation";
import { requireDashboard } from "@/lib/auth/require-dashboard";

export default async function AbrirAdmin() {
  const { isAdmin } = await requireDashboard();
  if (!isAdmin) redirect("/dashboards");
  redirect("/admin/crm/config");
}
