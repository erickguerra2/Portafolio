import { education, skills } from "@/lib/content";
import type { Act } from "@/lib/acts";
import ActTitle from "@/components/ui/ActTitle";

/** Acto 2 · Órbita: formación y stack junto al globo terrestre. */
export default function OrbitAct({ act }: { act: Act }) {
  return (
    <section id={act.id} style={{ height: `${act.height}vh` }} className="relative">
      <div className="sticky top-0 flex min-h-screen items-center bg-black/45 md:bg-transparent md:bg-[linear-gradient(90deg,rgba(5,7,13,0.85),rgba(5,7,13,0.55)_45%,transparent_70%)] px-5 pt-24 pb-32 md:px-16 md:py-24">
        <div className="max-w-md">
          <p className="mb-5 text-xs tracking-[0.45em] text-white/65 uppercase md:text-[11px]">
            ◇ {act.index} — {act.label}
          </p>
          <ActTitle className="text-4xl md:text-5xl">Trayectoria</ActTitle>
          <div className="my-6 h-px w-full bg-white/15" />

          <ol className="space-y-5">
            {education.map((e) => (
              <li key={e.title}>
                <p className="text-[11px] tracking-[0.35em] text-white/55 uppercase md:text-[10px]">{e.period}</p>
                <p className="mt-1 text-[15px] tracking-[0.06em] text-white/90 uppercase md:text-sm">{e.title}</p>
                <p className="text-[15px] text-white/60 md:text-sm">{e.place}</p>
              </li>
            ))}
          </ol>

          <div className="my-6 h-px w-full bg-white/15" />
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
            {Object.entries(skills).map(([group, items]) => (
              <div key={group}>
                <dt className="text-[11px] tracking-[0.35em] text-white/55 uppercase md:text-[10px]">◇ {group}</dt>
                <dd className="mt-1 text-[15px] leading-relaxed text-white/80 md:text-sm">{items.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
