"use client";

import { useEffect, useRef } from "react";
import { scrollStore } from "@/lib/scrollStore";
import { ACTS } from "@/lib/acts";

/**
 * Lectura temporal del progreso (Fase 1). Se actualiza vía rAF escribiendo
 * directo en el DOM, sin estado de React. En la Fase 4 se sustituye por el
 * indicador circular definitivo.
 */
export default function ProgressDebug() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const { progress, act, actProgress } = scrollStore;
      if (ref.current) {
        ref.current.textContent = `${(progress * 100).toFixed(1)}% · ${ACTS[act].label} ${(actProgress * 100).toFixed(0)}%`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={ref}
      data-testid="progress-debug"
      className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 border border-white/15 px-4 py-2 font-mono text-[11px] tracking-[0.2em] text-white/70 uppercase"
    />
  );
}
