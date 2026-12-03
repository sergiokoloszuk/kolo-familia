"use client";

import { useCallback, useEffect, useRef } from "react";

type CrystalSceneProps = {
  progresso: number;
  duracaoSegundos: number;
  avatarUrl?: string | null;
};

export function CrystalScene({ progresso, duracaoSegundos, avatarUrl }: CrystalSceneProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);

  const sincronizarCena = useCallback(() => {
    const duration = Number.isFinite(duracaoSegundos) && duracaoSegundos >= 60
      ? Math.min(duracaoSegundos, 1800)
      : 180;
    const progress = Math.max(0, Math.min(1, progresso));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    frameRef.current?.contentWindow?.postMessage({
      type: "kolo-timer-render",
      time: progress * duration,
      duration,
      reducedMotion,
      avatarUrl: avatarUrl || null,
    }, "*");
  }, [avatarUrl, duracaoSegundos, progresso]);

  useEffect(() => {
    sincronizarCena();
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", sincronizarCena);
    return () => media.removeEventListener("change", sincronizarCena);
  }, [sincronizarCena]);

  return (
    <div
      role="img"
      aria-label="Dez cristais completam uma mandala; a cada minuto, um portal revela um novo mundo"
      className="h-full w-full overflow-hidden bg-[#191B3A]"
    >
      <iframe
        ref={frameRef}
        src="/ludico/timer-cristais.html"
        title="Timer visual Jardim de Cristais"
        sandbox="allow-scripts"
        referrerPolicy="no-referrer"
        tabIndex={-1}
        onLoad={sincronizarCena}
        className="pointer-events-none block h-full w-full border-0"
      />
    </div>
  );
}
