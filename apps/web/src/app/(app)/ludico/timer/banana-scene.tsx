"use client";

import { useCallback, useEffect, useRef } from "react";

type BananaSceneProps = {
  progresso: number;
  duracaoSegundos: number;
};

export function BananaScene({ progresso, duracaoSegundos }: BananaSceneProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);

  const sincronizarCena = useCallback(() => {
    const duration = Number.isFinite(duracaoSegundos) && duracaoSegundos > 0
      ? duracaoSegundos
      : 300;
    const progress = Math.max(0, Math.min(1, progresso));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    frameRef.current?.contentWindow?.postMessage({
      type: "kolo-timer-render",
      time: progress * duration,
      duration,
      reducedMotion,
    }, "*");
  }, [duracaoSegundos, progresso]);

  useEffect(() => {
    sincronizarCena();
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", sincronizarCena);
    return () => media.removeEventListener("change", sincronizarCena);
  }, [sincronizarCena]);

  return (
    <div
      role="img"
      aria-label="O macaco come dez bananas, uma de cada vez, e coloca as cascas no cesto"
      className="h-full w-full overflow-hidden bg-[#F7F0DE]"
    >
      <iframe
        ref={frameRef}
        src="/ludico/timer-bananas.html"
        title="Timer visual do macaco das bananas"
        sandbox="allow-scripts"
        referrerPolicy="no-referrer"
        tabIndex={-1}
        onLoad={sincronizarCena}
        className="pointer-events-none block h-full w-full border-0"
      />
    </div>
  );
}
