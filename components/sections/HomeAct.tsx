import { about, profile, spacePhotos } from "@/lib/content";
import type { Act } from "@/lib/acts";
import ActTitle from "@/components/ui/ActTitle";
import ApodCard from "@/components/ui/ApodCard";

/** Acto 4 · Nuevo hogar: quién soy, mi bitácora espacial y contacto, bajo un cielo de nebulosas. */
export default function HomeAct({ act }: { act: Act }) {
  const link =
    "border border-white/30 bg-black/25 px-5 py-3 text-xs tracking-[0.3em] md:text-[11px] uppercase backdrop-blur-sm transition-colors hover:border-white hover:bg-white hover:text-black";

  return (
    <section id={act.id} style={{ minHeight: `${act.height}vh` }} className="relative flex flex-col">
      <div className="w-full px-5 pt-[45vh] md:px-16">
        <div className="max-w-xl bg-black/30 p-6 backdrop-blur-md md:p-8">
          <p className="mb-5 text-xs tracking-[0.45em] text-white/70 uppercase md:text-[11px]">
            ◇ {act.index} — {act.label}
          </p>
          <ActTitle className="text-4xl md:text-5xl">Sobre mí</ActTitle>
          <div className="my-6 h-px w-full bg-white/20" />
          <div className="space-y-4 text-[15px] leading-relaxed text-white/85 md:text-base">
            {about.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-[30vh] w-full px-5 md:px-16">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs tracking-[0.45em] text-white/70 uppercase md:text-[11px]">◇ Bitácora espacial</p>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/75 md:text-sm">
            Lo que la NASA está mirando hoy, junto a algunos lugares que he visitado siguiendo esta pasión.
          </p>
          <div className="mt-8 grid auto-rows-[180px] grid-cols-2 gap-2 md:auto-rows-[250px] md:grid-cols-3 md:gap-3">
            <ApodCard className="col-span-2 row-span-2" />
            {spacePhotos.map((photo) => (
              <figure
                key={photo.src}
                className="group relative overflow-hidden border border-white/10 bg-black/40 last:col-span-2 md:last:col-span-1"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- export estático, imágenes ya optimizadas */}
                <img
                  src={photo.src}
                  alt={photo.caption}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  className="h-full w-full object-cover opacity-85 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pt-8 pb-3 text-[11px] tracking-[0.2em] text-white/85 uppercase md:text-[10px] md:tracking-[0.3em]">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>

      <footer className="relative mt-auto flex h-screen w-full flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(3,3,10,0.4),transparent_65%)] px-6 text-center">
        <p className="text-xs tracking-[0.45em] text-white/75 uppercase md:text-[11px]">◇ Contacto</p>
        <ActTitle className="mt-5 text-3xl [text-shadow:0_2px_24px_rgba(0,0,0,0.35)] md:text-6xl">
          ¿Trabajamos juntos?
        </ActTitle>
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
        <p className="absolute bottom-24 text-[11px] tracking-[0.35em] text-white/60 uppercase md:bottom-28 md:text-[10px]">
          © {new Date().getFullYear()} {profile.name}
        </p>
      </footer>
    </section>
  );
}
