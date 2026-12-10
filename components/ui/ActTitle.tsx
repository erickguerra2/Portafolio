"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  children: ReactNode;
  as?: "h1" | "h2";
  className?: string;
};

/**
 * Título editorial: entra con un reveal por máscara y su letter-spacing se
 * expande con el scroll (scrub). El espaciado se controla con la variable
 * --t (0 → 1) para que el rango sea distinto en móvil y en escritorio.
 * Sin JS o con movimiento reducido queda en su estado final (--t = 1).
 */
export default function ActTitle({ children, as: Tag = "h2", className = "" }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const line = el.querySelector<HTMLElement>("[data-line]");

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { "--t": 0 },
        {
          "--t": 1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 95%", end: "top 30%", scrub: 0.8 },
        },
      );
      if (line) {
        gsap.from(line, {
          yPercent: 110,
          duration: 1.4,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none reverse" },
        });
      }
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`uppercase [letter-spacing:calc(0.06em+var(--t,1)*0.12em)] md:[letter-spacing:calc(0.1em+var(--t,1)*0.2em)] ${className}`}
    >
      <span className="block overflow-hidden pb-[0.08em]">
        <span data-line className="block">
          {children}
        </span>
      </span>
    </Tag>
  );
}
