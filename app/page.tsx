import SmoothScroll from "@/components/providers/SmoothScroll";
import ClientExperience from "@/components/ClientExperience";
import ProgressDebug from "@/components/ui/ProgressDebug";
import { ACTS } from "@/lib/acts";
import { profile } from "@/lib/content";

export default function Home() {
  return (
    <SmoothScroll trackSelector="#journey">
      <ClientExperience />

      <main id="journey" className="relative">
        {ACTS.map((act) => (
          <section
            key={act.id}
            id={act.id}
            style={{ height: `${act.height}vh` }}
            className="relative border-t border-white/10"
          >
            <div className="sticky top-0 flex h-screen flex-col items-center justify-center gap-4 px-6 text-center">
              <span className="text-xs tracking-[0.4em] text-white/50 uppercase">
                ◇ {act.index} — {act.label}
              </span>
              {act.id === "despegue" ? (
                <h1 className="text-5xl font-medium tracking-[0.15em] uppercase md:text-7xl">
                  {profile.name}
                </h1>
              ) : (
                <h2 className="text-4xl font-medium tracking-[0.15em] uppercase md:text-6xl">
                  {act.label}
                </h2>
              )}
            </div>
          </section>
        ))}
      </main>

      <ProgressDebug />
    </SmoothScroll>
  );
}
