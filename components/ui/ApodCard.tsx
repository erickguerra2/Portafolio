"use client";

import { useEffect, useState } from "react";

type Apod = { url: string; title: string; date: string; credit?: string; video?: boolean };
type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ok"; apod: Apod; source: "today" | "recent" | "cache" };

type ApodEntry = {
  date: string;
  title: string;
  media_type: string;
  url?: string;
  thumbnail_url?: string;
  copyright?: string;
};

const KEY = process.env.NEXT_PUBLIC_NASA_API_KEY || "DEMO_KEY";
const CACHE_KEY = "apod:last";
const RETRY_DELAYS = [1500, 4000];

/** Página oficial de la APOD de una fecha (YYYY-MM-DD → apYYMMDD.html). */
const apodPage = (date: string) => `https://apod.nasa.gov/apod/ap${date.slice(2).replaceAll("-", "")}.html`;

const isoDay = (d: Date) => d.toISOString().slice(0, 10);

class HttpError extends Error {
  constructor(public status: number) {
    super(`APOD respondió ${status}`);
  }
}

/** Pide los últimos 7 días; reintenta ante errores 5xx o de red. */
async function fetchRecent(signal: AbortSignal): Promise<ApodEntry[]> {
  const start = new Date(Date.now() - 6 * 864e5);
  const url = `https://api.nasa.gov/planetary/apod?thumbs=true&start_date=${isoDay(start)}&api_key=${KEY}`;
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { signal });
      if (!res.ok) throw new HttpError(res.status);
      return (await res.json()) as ApodEntry[];
    } catch (err) {
      const retriable = !(err instanceof HttpError) || err.status >= 500;
      if (signal.aborted || !retriable || attempt >= RETRY_DELAYS.length) throw err;
      await new Promise((r) => setTimeout(r, RETRY_DELAYS[attempt]));
    }
  }
}

function pickLatest(entries: ApodEntry[]): Apod | null {
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  for (const e of sorted) {
    const url = e.media_type === "image" ? e.url : e.thumbnail_url;
    if (!url) continue;
    return {
      url,
      title: e.title,
      date: e.date,
      credit: e.copyright?.replace(/\s+/g, " ").trim(),
      video: e.media_type !== "image",
    };
  }
  return null;
}

function readCache(): Apod | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as Apod) : null;
  } catch {
    return null;
  }
}

/**
 * Imagen astronómica de la NASA (APOD). Usa la más reciente de la última
 * semana que tenga imagen (o miniatura de video). Si la API falla, muestra la
 * última que se cargó en este navegador; si no hay ninguna, una tarjeta de respaldo.
 */
export default function ApodCard({ className = "" }: { className?: string }) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    if (KEY === "DEMO_KEY") {
      console.info("[APOD] usando DEMO_KEY: configura NEXT_PUBLIC_NASA_API_KEY y vuelve a desplegar.");
    }
    fetchRecent(controller.signal)
      .then((entries) => {
        const apod = pickLatest(entries);
        if (!apod) throw new Error("sin imágenes en los últimos 7 días");
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(apod));
        } catch {
          /* almacenamiento no disponible: no pasa nada */
        }
        const latestDate = entries.reduce((max, e) => (e.date > max ? e.date : max), "");
        setState({ status: "ok", apod, source: apod.date === latestDate ? "today" : "recent" });
      })
      .catch((err: Error) => {
        if (controller.signal.aborted) return;
        const cached = readCache();
        console.warn(`[APOD] ${err.message}${cached ? " · mostrando la última imagen guardada" : ""}`);
        setState(cached ? { status: "ok", apod: cached, source: "cache" } : { status: "error" });
      });
    return () => controller.abort();
  }, []);

  const heading =
    state.status === "ok" && state.source === "today" ? "◇ NASA · Imagen del día" : "◇ NASA · Imagen astronómica";

  const label = (
    <p className="flex items-center justify-between gap-3 text-[11px] tracking-[0.18em] whitespace-nowrap text-white/75 uppercase md:text-[10px] md:tracking-[0.3em]">
      <span>
        {heading}
        {state.status === "ok" && state.apod.video && " · ▶ Video"}
      </span>
      {state.status === "ok" && <span>{state.apod.date}</span>}
    </p>
  );

  const linkClass =
    "mt-3 inline-block border-b border-white/30 pb-0.5 text-xs tracking-[0.3em] text-white/75 uppercase hover:border-white hover:text-white md:text-[11px]";

  return (
    <figure className={`relative overflow-hidden border border-white/15 bg-black/50 ${className}`}>
      {state.status === "ok" ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- imagen externa diaria, export estático */}
          <img src={state.apod.url} alt={state.apod.title} className="absolute inset-0 h-full w-full object-cover" />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-5 pt-16">
            {label}
            <p className="mt-2 text-lg leading-snug tracking-[0.04em] md:text-xl">{state.apod.title}</p>
            <a href={apodPage(state.apod.date)} target="_blank" rel="noopener noreferrer" className={linkClass}>
              Ver en NASA ↗
            </a>
            {state.apod.credit && <p className="mt-2 text-xs text-white/50">© {state.apod.credit}</p>}
          </figcaption>
        </>
      ) : (
        <div className="flex h-full flex-col justify-between bg-[radial-gradient(ellipse_at_30%_35%,rgba(190,60,150,0.35),transparent_55%),radial-gradient(ellipse_at_75%_70%,rgba(40,150,170,0.3),transparent_50%),radial-gradient(ellipse_at_center,#120c24,#05040c)] p-5">
          {label}
          <div>
            <p className="text-lg leading-snug text-white/85">
              {state.status === "loading" ? "Recibiendo la señal…" : "La señal de la NASA no llegó esta vez."}
            </p>
            {state.status === "error" && (
              <a href="https://apod.nasa.gov/apod/astropix.html" target="_blank" rel="noopener noreferrer" className={linkClass}>
                Verla en apod.nasa.gov ↗
              </a>
            )}
          </div>
        </div>
      )}
    </figure>
  );
}
