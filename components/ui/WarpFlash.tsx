"use client";

import { useEffect, useRef } from "react";
import { scrollStore } from "@/lib/scrollStore";
import { warpFlash } from "@/lib/keyframes";

/** Destello de exposición al salir del warp (capa DOM sobre el canvas). */
export default function WarpFlash() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      if (ref.current) ref.current.style.opacity = String(warpFlash(scrollStore.progress));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-0"
      style={{ background: "radial-gradient(circle at 50% 50%, #ffffff 0%, #e6ecff 45%, #b9c4ff 100%)" }}
    />
  );
}
