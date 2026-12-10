import { education, skills } from "@/lib/content";
import type { Act } from "@/lib/acts";

/** Acto 2 · Órbita: formación y stack junto al globo terrestre. */
export default function OrbitAct({ act }: { act: Act }) {
  return (
    <section id={act.id} style={{ height: `${act.height}vh` }} className="relative">
      <div className="sticky top-0 flex h-screen items-center px-6 md:px-16">
        <div className="max-w-md">
          <p className="mb-5 text-[11px] tracking-[0.45em] text-white/55 uppercase">
            ◇ {act.index} — {act.label}
          </p>
          <h2 className="text-3xl tracking-[0.2em] uppercase md:text-5xl">Trayectoria</h2>
          <div className="my-6 h-px w-full bg-white/15" />

          <ol className="space-y-5">
            {education.map((e) => (
              <li key={e.title}>
                <p className="text-[10px] tracking-[0.35em] text-white/45 uppercase">{e.period}</p>
                <p className="mt-1 text-sm tracking-[0.06em] text-white/90 uppercase">{e.title}</p>
                <p className="text-sm text-white/55">{e.place}</p>
              </li>
            ))}
          </ol>

          <div className="my-6 h-px w-full bg-white/15" />
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
            {Object.entries(skills).map(([group, items]) => (
              <div key={group}>
                <dt className="text-[10px] tracking-[0.35em] text-white/45 uppercase">◇ {group}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-white/75">{items.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
