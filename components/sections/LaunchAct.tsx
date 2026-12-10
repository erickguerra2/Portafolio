import { profile } from "@/lib/content";
import type { Act } from "@/lib/acts";
import ActTitle from "@/components/ui/ActTitle";

/** Acto 1 · Despegue: presentación sobre el valle nocturno. */
export default function LaunchAct({ act }: { act: Act }) {
  return (
    <section id={act.id} style={{ height: `${act.height}vh` }} className="relative">
      <div className="relative flex h-screen flex-col items-center justify-center px-6 text-center">
        <p className="mb-6 text-xs tracking-[0.45em] text-white/65 uppercase md:text-[11px]">
          ◇ {act.index} — {act.label}
        </p>
        <ActTitle as="h1" className="text-5xl font-normal md:text-8xl">
          {profile.name}
        </ActTitle>
        <div className="my-8 h-px w-24 bg-white/25" />
        <p className="max-w-xl text-[15px] leading-relaxed tracking-[0.12em] text-white/75 uppercase md:text-base">
          {profile.role}
          <br />
          <span className="text-white/50">{profile.school}</span>
        </p>
        <p className="absolute bottom-28 text-xs tracking-[0.5em] text-white/55 uppercase md:bottom-32 md:text-[10px]">
          Desliza para despegar ↓
        </p>
      </div>

      {/* Leyenda que cruza las nubes: mix-blend-difference la mantiene legible sobre negro o blanco. */}
      <div className="absolute top-[165vh] left-0 w-full px-6 text-center text-white mix-blend-difference">
        <p className="text-xs tracking-[0.45em] uppercase opacity-75 md:text-[11px]">{profile.location} · 14.63° N</p>
        <p className="mt-4 text-2xl tracking-[0.25em] uppercase md:text-4xl">Atravesando las nubes</p>
      </div>
    </section>
  );
}
