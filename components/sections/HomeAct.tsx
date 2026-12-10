import { about, profile } from "@/lib/content";
import type { Act } from "@/lib/acts";

/** Acto 4 · Nuevo hogar: quién soy y cómo contactarme, bajo los dos soles. */
export default function HomeAct({ act }: { act: Act }) {
  const link =
    "border border-white/30 bg-black/25 px-5 py-3 text-[11px] tracking-[0.3em] uppercase backdrop-blur-sm transition-colors hover:border-white hover:bg-white hover:text-black";

  return (
    <section id={act.id} style={{ height: `${act.height}vh` }} className="relative">
      <div className="absolute top-[45vh] left-0 w-full px-6 md:px-16">
        <div className="max-w-xl bg-black/30 p-6 backdrop-blur-md md:p-8">
          <p className="mb-5 text-[11px] tracking-[0.45em] text-white/65 uppercase">
            ◇ {act.index} — {act.label}
          </p>
          <h2 className="text-3xl tracking-[0.2em] uppercase md:text-5xl">Sobre mí</h2>
          <div className="my-6 h-px w-full bg-white/20" />
          <div className="space-y-4 text-sm leading-relaxed text-white/85 md:text-base">
            {about.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>

      <footer className="absolute bottom-0 left-0 flex h-screen w-full flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(10,14,8,0.45),transparent_65%)] px-6 text-center">
        <p className="text-[11px] tracking-[0.45em] text-white/75 uppercase">◇ Contacto</p>
        <h2 className="mt-5 text-3xl tracking-[0.25em] uppercase [text-shadow:0_2px_24px_rgba(0,0,0,0.35)] md:text-6xl">
          ¿Trabajamos juntos?
        </h2>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a className={link} href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <a className={link} href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn ↗
          </a>
          <a className={link} href={profile.links.github} target="_blank" rel="noopener noreferrer">
            GitHub ↗
          </a>
          <a className={link} href={profile.links.instagram} target="_blank" rel="noopener noreferrer">
            Instagram ↗
          </a>
        </div>
        <p className="absolute bottom-20 text-[10px] tracking-[0.35em] text-white/60 uppercase">
          © {new Date().getFullYear()} {profile.name}
        </p>
      </footer>
    </section>
  );
}
