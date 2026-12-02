import { redirect } from "next/navigation";

/** URL antiga preservada sem revelar o Plano enquanto ele está oculto. */
export default function RegistrarDiarioPage() {
  redirect("/painel");
}
