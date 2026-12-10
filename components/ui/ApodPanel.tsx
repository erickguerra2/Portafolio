"use client";

import { useEffect, useRef, useState } from "react";
import { scrollStore } from "@/lib/scrollStore";
import { band } from "@/lib/keyframes";

type Apod = { url: string; title: string; date: string };

/**
 * Imagen astronómica del día (NASA APOD), visible durante el acto "Órbita".
 * Si la API falla o hoy publica un video, el panel no se muestra.
 */
export default function ApodPanel() {
  const [apod, setApod] = useState<Apod | null>(null);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    const key = process.env.NEXT_PUBLIC_NASA_API_KEY || "DEMO_KEY";
    fetch(`https://api.nasa.gov/planetary/apod?api_key=${key}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`APOD respondió ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (data.media_type === "image") setApod({ url: data.url, title: data.title, date: data.date });
      })
      .catch((err: Error) => {
        if (err.name !== "AbortError") console.warn("[APOD]", err.message);
      });
    return () => controller.abort();
  }, []);

  // Opacidad ligada al scroll, escrita directamente en el DOM (sin re-renders).
  useEffect(() => {
    if (!apod) return;
    let raf = 0;
    const loop = () => {
      const p = scrollStore.progress;
      const o = band(p, 0.31, 0.35) * (1 - band(p, 0.49, 0.52));
      if (ref.current) {
        ref.current.style.opacity = String(o);
        ref.current.style.transform = `translateY(${(1 - o) * 16}px)`;
        ref.current.style.pointerEvents = o > 0.5 ? "auto" : "none";
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [apod]);

  if (!apod) return null;

  return (
    <aside
      ref={ref}
      aria-label="Imagen astronómica del día de la NASA"
      className="fixed right-6 bottom-24 z-40 w-64 border border-white/15 bg-black/40 p-3 opacity-0 backdrop-blur-md md:right-10 md:w-72"
    >
      <p className="mb-2 flex items-center justify-between text-[10px] tracking-[0.3em] text-white/60 uppercase">
        <span>◇ NASA · Imagen del día</span>
        <span>{apod.date}</span>
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element -- imagen externa diaria, export estático */}
      <img src={apod.url} alt={apod.title} className="aspect-[4/3] w-full object-cover" loading="lazy" />
      <p className="mt-2 text-xs leading-snug text-white/80">{apod.title}</p>
    </aside>
  );
}
