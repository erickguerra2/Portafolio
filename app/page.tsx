import SmoothScroll from "@/components/providers/SmoothScroll";
import ClientExperience from "@/components/ClientExperience";
import ProgressDebug from "@/components/ui/ProgressDebug";
import ApodPanel from "@/components/ui/ApodPanel";
import LaunchAct from "@/components/sections/LaunchAct";
import OrbitAct from "@/components/sections/OrbitAct";
import { ACTS, type Act } from "@/lib/acts";

/** Secciones aún sin contenido final (Fase 3). */
function PlaceholderAct({ act }: { act: Act }) {
  return (
    <section id={act.id} style={{ height: `${act.height}vh` }} className="relative">
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="text-[11px] tracking-[0.45em] text-white/50 uppercase">
          ◇ {act.index} — {act.label}
        </span>
        <h2 className="text-4xl tracking-[0.2em] uppercase md:text-6xl">{act.label}</h2>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <SmoothScroll trackSelector="#journey">
      <ClientExperience />

      <main id="journey" className="relative">
        {ACTS.map((act) => {
          if (act.id === "despegue") return <LaunchAct key={act.id} act={act} />;
          if (act.id === "orbita") return <OrbitAct key={act.id} act={act} />;
          return <PlaceholderAct key={act.id} act={act} />;
        })}
      </main>

      <ApodPanel />
      <ProgressDebug />
    </SmoothScroll>
  );
}
