import { archiveProjects, featuredProjects, otherProjects, type Project } from "@/lib/content";
import type { Act } from "@/lib/acts";
import ActTitle from "@/components/ui/ActTitle";

const linkClass = "border-b border-white/30 pb-0.5 transition-colors hover:border-white hover:text-white";

function ProjectLinks({ project }: { project: Project }) {
  const links = [
    { href: project.github, label: "Código" },
    project.demo && { href: project.demo, label: "Demo" },
    project.video && { href: project.video, label: "Video" },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <div className="mt-4 flex gap-6 text-xs tracking-[0.3em] text-white/75 uppercase md:text-[11px]">
      {links.map((l) => (
        <a key={l.label} className={linkClass} href={l.href} target="_blank" rel="noopener noreferrer">
          {l.label} ↗
        </a>
      ))}
    </div>
  );
}

function Meta({ project, index }: { project: Project; index?: number }) {
  return (
    <p className="text-[11px] leading-relaxed tracking-[0.3em] text-white/55 uppercase md:text-[10px]">
      {index !== undefined && <>◇ {String(index + 1).padStart(2, "0")} · </>}
      {project.technologies.join(" · ")}
      {project.team && " · En equipo"}
    </p>
  );
}

/**
 * Acto 3 · Mundo océano: los proyectos aparecen uno a uno mientras la nave
 * avanza. La altura es mínima: si el contenido crece (móvil), el tramo del
 * viaje se estira con él (ver measureActs en scrollStore).
 */
export default function OceanAct({ act }: { act: Act }) {
  return (
    <section
      id={act.id}
      style={{ minHeight: `${act.height}vh` }}
      className="relative flex flex-col gap-24 px-5 pt-[30vh] pb-[25vh] md:gap-[24vh] md:px-16"
    >
      <header className="max-w-xl">
        <p className="mb-5 text-xs tracking-[0.45em] text-white/65 uppercase md:text-[11px]">
          ◇ {act.index} — {act.label}
        </p>
        <ActTitle className="text-4xl md:text-6xl">Proyectos</ActTitle>
        <div className="mt-6 h-px w-full bg-white/20" />
        <p className="mt-6 text-[15px] leading-relaxed text-white/75 md:text-sm">
          Cuarto año: sistemas distribuidos, IA, cómputo paralelo y herramientas para el espacio.
        </p>
      </header>

      {featuredProjects.map((project, i) => (
        <article
          key={project.title}
          className={`max-w-lg border-l border-white/20 bg-black/30 py-6 pr-6 pl-6 backdrop-blur-sm ${
            i % 2 === 1 ? "md:self-end" : ""
          }`}
        >
          <Meta project={project} index={i} />
          <h3 className="mt-3 text-2xl tracking-[0.12em] uppercase md:text-3xl">{project.title}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-white/80 md:text-sm">{project.description}</p>
          <ProjectLinks project={project} />
        </article>
      ))}

      <div className="w-full max-w-6xl self-center">
        <p className="mb-6 text-xs tracking-[0.4em] text-white/65 uppercase md:text-[11px]">◇ Archivo · años anteriores</p>
        <ul className="grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {archiveProjects.map((p) => (
            <li key={p.title} className="flex flex-col bg-black/45 p-5 backdrop-blur-md">
              <Meta project={p} />
              <h3 className="mt-2 text-lg tracking-[0.1em] uppercase">{p.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-white/75">{p.description}</p>
              <ProjectLinks project={p} />
            </li>
          ))}
        </ul>

        <p className="mt-14 mb-4 text-xs tracking-[0.4em] text-white/65 uppercase md:text-[11px]">◇ Primeros laboratorios</p>
        <ul className="divide-y divide-white/10 border-y border-white/10 bg-black/30 backdrop-blur-sm">
          {otherProjects.map((p) => (
            <li key={p.title} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3">
              <span className="text-sm tracking-[0.08em] text-white/85 uppercase">{p.title}</span>
              <span className="flex shrink-0 gap-4 text-xs tracking-[0.3em] text-white/65 uppercase md:text-[10px]">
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
