"use client";

import { useEffect, useRef } from "react";
import { ACTS, NAV_ACTS } from "@/lib/acts";
import { profile } from "@/lib/content";
import { scrollStore } from "@/lib/scrollStore";
import { scrollToTarget } from "@/components/providers/SmoothScroll";

/** Barra superior transparente: nombre + anclas a los actos. */
export default function Navbar() {
  const listRef = useRef<HTMLUListElement>(null);

  // Marca el acto activo escribiendo un atributo en el DOM (sin re-renders).
  useEffect(() => {
    let raf = 0;
    let last = "";
    const loop = () => {
      const id = ACTS[scrollStore.act]?.id === "warp" ? "orbita" : ACTS[scrollStore.act]?.id;
      if (id !== last && listRef.current) {
        last = id;
        listRef.current.querySelectorAll("a").forEach((a) => {
          if (a.dataset.act === id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, target: string | number) => {
    e.preventDefault();
    scrollToTarget(target);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between bg-gradient-to-b from-black/55 via-black/20 to-transparent px-5 pt-5 pb-10 md:px-16 md:pt-7 md:pb-12">
      <a
        href="#despegue"
        onClick={(e) => go(e, 0)}
        className="text-xs tracking-[0.25em] whitespace-nowrap text-white uppercase md:text-[13px] md:tracking-[0.4em]"
      >
        {profile.name}
      </a>
      <nav aria-label="Actos">
        <ul ref={listRef} className="flex gap-3 md:gap-9">
          {NAV_ACTS.map((act) => (
            <li key={act.id}>
              <a
                href={`#${act.id}`}
                data-act={act.id}
                onClick={(e) => go(e, `#${act.id}`)}
                className="group flex items-center gap-1.5 text-xs tracking-[0.2em] md:gap-2 md:tracking-[0.3em] text-white/65 uppercase transition-colors hover:text-white aria-[current=true]:text-white"
              >
                <span className="text-[9px] opacity-0 transition-opacity group-aria-[current=true]:opacity-100">◇</span>
                <span>{act.index}</span>
                <span className="hidden lg:inline">{act.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
