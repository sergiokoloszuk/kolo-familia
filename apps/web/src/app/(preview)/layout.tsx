import type { ReactNode } from "react";

export default function PreviewLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-white text-foreground">
      <div className="border-b border-brand-yellow/30 bg-brand-yellow px-4 py-2 text-center text-xs font-semibold text-brand-purple-deep">
        Prévia interna · não publicada · nenhum WhatsApp, e-mail ou dado será enviado
      </div>
      {children}
    </div>
  );
}

