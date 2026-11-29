import { redirect } from "next/navigation";
import { conferirAcessoAoPlano } from "@/lib/plano-v51/acesso";

/** URL antiga preservada: novos relatos no Plano; histórico em /evolucao/registros. */
export default async function RegistrarDiarioPage() {
  await conferirAcessoAoPlano();
  redirect("/planos/desenvolvimento");
}
