"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { iniciarCheckoutComDadosFiscais } from "./actions";

export function DadosFiscaisForm({ plano, emailFiscalInicial }: { plano: "mensal" | "anual"; emailFiscalInicial: string }) {
  const [pending, startTransition] = useTransition();
  const [erro, setErro] = useState<string | null>(null);

  function enviar(form: FormData) {
    setErro(null);
    startTransition(async () => {
      const resultado = await iniciarCheckoutComDadosFiscais({
        plano,
        nomeFiscal: String(form.get("nomeFiscal") ?? ""),
        emailFiscal: String(form.get("emailFiscal") ?? ""),
        cpf: String(form.get("cpf") ?? ""),
      });
      if (!resultado.ok) return setErro(resultado.error);
      window.location.assign(resultado.url);
    });
  }

  return (
    <form action={enviar} className="mt-4 grid gap-3 rounded-2xl border border-kolo-linha bg-kolo-lilas-bg-2 p-4">
      <div>
        <h3 className="font-medium">Dados para sua nota fiscal</h3>
        <p className="mt-1 text-sm text-muted-foreground">Pedimos isso só ao contratar. Não entra no Perfil Vivo nem nas conversas com a Ayla.</p>
      </div>
      <label className="grid gap-1 text-sm">Nome completo para a nota<input required name="nomeFiscal" autoComplete="name" className="rounded-md border bg-white px-3 py-2" /></label>
      <label className="grid gap-1 text-sm">E-mail para receber a nota<input required name="emailFiscal" type="email" autoComplete="email" defaultValue={emailFiscalInicial} className="rounded-md border bg-white px-3 py-2" /></label>
      <label className="grid gap-1 text-sm">CPF<input required name="cpf" inputMode="numeric" autoComplete="off" className="rounded-md border bg-white px-3 py-2" /></label>
      {erro && <p className="text-sm text-destructive">{erro}</p>}
      <Button type="submit" disabled={pending}>{pending ? "Abrindo pagamento..." : "Continuar para o pagamento"}</Button>
    </form>
  );
}
