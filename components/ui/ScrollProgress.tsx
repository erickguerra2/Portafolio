"use client";

import { useEffect, useRef } from "react";
import { ACTS } from "@/lib/acts";
import { scrollStore } from "@/lib/scrollStore";

const R = 22;
const C = 2 * Math.PI * R;

/** Indicador circular abajo al centro: el trazo es el progreso, dentro el acto. */
export default function ScrollProgress() {
  const circle = useRef<SVGCircleElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    let lastAct = -1;
    const loop = () => {
      circle.current?.setAttribute("stroke-dashoffset", String(C * (1 - scrollStore.scroll)));
      if (scrollStore.act !== lastAct && label.current) {
        lastAct = scrollStore.act;
        label.current.textContent = ACTS[lastAct].index;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed bottom-5 left-1/2 z-40 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-black/25 backdrop-blur-sm md:bottom-7"
    >
      <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90">
        <circle cx="28" cy="28" r={R} fill="none" stroke="white" strokeOpacity="0.2" strokeWidth="1" />
        <circle
          ref={circle}
          cx="28"
          cy="28"
          r={R}
          fill="none"
          stroke="white"
          strokeWidth="1.25"
          strokeDasharray={C}
          strokeDashoffset={C}
        />
      </svg>
      <span ref={label} className="text-[11px] tracking-[0.1em] text-white">
        01
      </span>
    </div>
  );
}
