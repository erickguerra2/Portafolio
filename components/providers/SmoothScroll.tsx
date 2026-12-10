"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { measureActs, scrollStore, setProgress } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;

/** Desplaza suavemente hasta un selector o posición (usa Lenis si está activo). */
export function scrollToTarget(target: string | number) {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, { duration: 2.2 });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target });
  } else {
    document.querySelector(target)?.scrollIntoView();
  }
}

type Props = {
  children: ReactNode;
  /** Selector del contenedor que define el recorrido completo (progreso 0 → 1). */
  trackSelector: string;
};

export default function SmoothScroll({ children, trackSelector }: Props) {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let lenis: Lenis | null = null;
    const tick = (time: number) => lenis?.raf(time * 1000);

    if (!reduceMotion) {
      lenis = new Lenis({
        duration: 1.6,
        easing: (t) => 1 - Math.pow(1 - t, 4),
        smoothWheel: true,
        wheelMultiplier: 0.9,
        touchMultiplier: 1.4,
      });
      lenisInstance = lenis;
      lenis.on("scroll", (e: Lenis) => {
        scrollStore.velocity = e.velocity;
        ScrollTrigger.update();
      });
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const trigger = ScrollTrigger.create({
      trigger: trackSelector,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => setProgress(self.progress),
      // Las secciones pueden crecer con su contenido (p. ej. en móvil):
      // se vuelven a medir en cada refresh (resize, fuentes cargadas…).
      onRefresh: (self) => {
        measureActs();
        setProgress(self.progress);
      },
    });
    measureActs();
    setProgress(trigger.progress);

    return () => {
      trigger.kill();
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenisInstance = null;
    };
  }, [trackSelector]);

  return <>{children}</>;
}
