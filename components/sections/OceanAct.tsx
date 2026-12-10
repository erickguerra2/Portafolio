import { featuredProjects, otherProjects, type Project } from "@/lib/content";
import type { Act } from "@/lib/acts";

function ProjectLinks({ project }: { project: Project }) {
  const link = "border-b border-white/30 pb-0.5 transition-colors hover:border-white hover:text-white";
  return (
    <div className="mt-4 flex gap-6 text-[11px] tracking-[0.3em] text-white/70 uppercase">
      <a className={link} href={project.github} target="_blank" rel="noopener noreferrer">
        Código ↗
      </a>
      {project.demo && (
        <a className={link} href={project.demo} target="_blank" rel="noopener noreferrer">
          Demo ↗
        </a>
      )}
      {project.video && (
        <a className={link} href={project.video} target="_blank" rel="noopener noreferrer">
          Video ↗
        </a>
      )}
    </div>
  );
}

/** Acto 3 · Mundo océano: los proyectos aparecen uno a uno mientras la nave avanza. */
export default function OceanAct({ act }: { act: Act }) {
  return (
    <section
      id={act.id}
      style={{ height: `${act.height}vh` }}
      className="relative flex flex-col justify-between px-6 pt-[30vh] pb-[20vh] md:px-16"
    >
      <header className="max-w-xl">
        <p className="mb-5 text-[11px] tracking-[0.45em] text-white/60 uppercase">
          ◇ {act.index} — {act.label}
        </p>
        <h2 className="text-3xl tracking-[0.2em] uppercase md:text-5xl">Proyectos</h2>
        <div className="mt-6 h-px w-full bg-white/20" />
      </header>

      {featuredProjects.map((project, i) => (
        <article
          key={project.title}
          className={`max-w-md border-l border-white/20 bg-black/25 py-5 pr-5 pl-6 backdrop-blur-sm ${
            i % 2 === 1 ? "md:self-end" : ""
          }`}
        >
          <p className="text-[10px] tracking-[0.35em] text-white/50 uppercase">
            ◇ {String(i + 1).padStart(2, "0")} · {project.technologies.join(" · ")}
          </p>
          <h3 className="mt-2 text-xl tracking-[0.12em] uppercase md:text-2xl">{project.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-white/75">{project.description}</p>
          <ProjectLinks project={project} />
        </article>
      ))}

      <div className="max-w-2xl md:self-center">
        <p className="mb-4 text-[10px] tracking-[0.4em] text-white/55 uppercase">◇ Otros proyectos académicos</p>
        <ul className="divide-y divide-white/10 border-y border-white/10 bg-black/20 backdrop-blur-sm">
          {otherProjects.map((p) => (
            <li key={p.title} className="flex items-baseline justify-between gap-4 px-4 py-3 text-sm">
              <span className="tracking-[0.08em] text-white/85 uppercase">{p.title}</span>
              <span className="flex shrink-0 gap-4 text-[10px] tracking-[0.3em] text-white/60 uppercase">
                <a className="hover:text-white" href={p.github} target="_blank" rel="noopener noreferrer">
                  Código ↗
                </a>
                {p.demo && (
                  <a className="hover:text-white" href={p.demo} target="_blank" rel="noopener noreferrer">
                    Demo ↗
                  </a>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
