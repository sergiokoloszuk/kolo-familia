import { redirect } from "next/navigation";
import { requireDashboard } from "@/lib/auth/require-dashboard";

export default async function AbrirAdmin({ params }: { params: Promise<{ familyId: string }> }) {
  const { isAdmin } = await requireDashboard();
  if (!isAdmin) redirect("/dashboards");
  redirect("/admin/abordagem/" + encodeURIComponent((await params).familyId));
}
