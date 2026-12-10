"use client";

import { useEffect, useState } from "react";

type Apod = { url: string; title: string; date: string; credit?: string };
type State = { status: "loading" } | { status: "error" } | { status: "ok"; apod: Apod };

const APOD_PAGE = "https://apod.nasa.gov/apod/astropix.html";

/**
 * Imagen astronómica del día de la NASA (APOD). Si hoy es un video se usa su
 * miniatura; si la API falla queda una tarjeta con enlace a la página oficial.
 */
export default function ApodCard({ className = "" }: { className?: string }) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    const key = process.env.NEXT_PUBLIC_NASA_API_KEY || "DEMO_KEY";
    fetch(`https://api.nasa.gov/planetary/apod?thumbs=true&api_key=${key}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`APOD respondió ${res.status}`);
        return res.json();
      })
      .then((data) => {
        const url = data.media_type === "image" ? data.url : data.thumbnail_url;
        if (!url) throw new Error("APOD sin imagen hoy");
        setState({
          status: "ok",
          apod: { url, title: data.title, date: data.date, credit: data.copyright?.replace(/\s+/g, " ").trim() },
        });
      })
      .catch((err: Error) => {
        if (err.name === "AbortError") return;
        console.warn("[APOD]", err.message);
        setState({ status: "error" });
      });
    return () => controller.abort();
  }, []);

  const label = (
    <p className="flex items-center justify-between gap-3 text-[11px] tracking-[0.18em] whitespace-nowrap text-white/75 uppercase md:text-[10px] md:tracking-[0.3em]">
      <span>◇ NASA · Imagen del día</span>
      {state.status === "ok" && <span>{state.apod.date}</span>}
    </p>
  );

  return (
    <figure className={`relative overflow-hidden border border-white/15 bg-black/50 ${className}`}>
      {state.status === "ok" ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- imagen externa diaria, export estático */}
          <img src={state.apod.url} alt={state.apod.title} className="absolute inset-0 h-full w-full object-cover" />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-5 pt-16">
            {label}
            <p className="mt-2 text-lg leading-snug tracking-[0.04em] md:text-xl">{state.apod.title}</p>
            <a
              href={APOD_PAGE}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block border-b border-white/30 pb-0.5 text-xs tracking-[0.3em] text-white/75 uppercase hover:border-white hover:text-white md:text-[11px]"
            >
              Ver en NASA ↗
            </a>
            {state.apod.credit && <p className="mt-2 text-xs text-white/50">© {state.apod.credit}</p>}
          </figcaption>
        </>
      ) : (
        <div className="flex h-full flex-col justify-between p-5">
          {label}
          <div>
            <p className="text-lg leading-snug text-white/80">
              {state.status === "loading" ? "Recibiendo la señal…" : "Hoy la señal de la NASA no llegó."}
            </p>
            {state.status === "error" && (
              <a
                href={APOD_PAGE}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block border-b border-white/30 pb-0.5 text-xs tracking-[0.3em] text-white/75 uppercase hover:border-white hover:text-white md:text-[11px]"
              >
                Verla en apod.nasa.gov ↗
              </a>
            )}
          </div>
        </div>
      )}
    </figure>
  );
}
