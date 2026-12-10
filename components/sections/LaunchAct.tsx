import { profile } from "@/lib/content";
import type { Act } from "@/lib/acts";

/** Acto 1 · Despegue: presentación sobre el valle nocturno. */
export default function LaunchAct({ act }: { act: Act }) {
  return (
    <section id={act.id} style={{ height: `${act.height}vh` }} className="relative">
      <div className="relative flex h-screen flex-col items-center justify-center px-6 text-center">
        <p className="mb-6 text-[11px] tracking-[0.45em] text-white/55 uppercase">
          ◇ {act.index} — {act.label}
        </p>
        <h1 className="text-5xl font-normal tracking-[0.18em] uppercase md:text-8xl">{profile.name}</h1>
        <div className="my-8 h-px w-24 bg-white/25" />
        <p className="max-w-xl text-sm leading-relaxed tracking-[0.12em] text-white/70 uppercase md:text-base">
          {profile.role}
          <br />
          <span className="text-white/50">{profile.school}</span>
        </p>
        <p className="absolute bottom-24 text-[10px] tracking-[0.5em] text-white/45 uppercase">
          Desliza para despegar ↓
        </p>
      </div>

      {/* Leyenda que cruza las nubes: mix-blend-difference la mantiene legible sobre negro o blanco. */}
      <div className="absolute top-[165vh] left-0 w-full px-6 text-center text-white mix-blend-difference">
        <p className="text-[11px] tracking-[0.45em] uppercase opacity-70">{profile.location} · 14.63° N</p>
        <p className="mt-4 text-2xl tracking-[0.25em] uppercase md:text-4xl">Atravesando las nubes</p>
      </div>
    </section>
  );
}
