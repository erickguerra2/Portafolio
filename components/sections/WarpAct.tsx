import type { Act } from "@/lib/acts";

/** Tramo de warp: una sola frase mientras las estrellas se estiran. */
export default function WarpAct({ act }: { act: Act }) {
  return (
    <section id={act.id} style={{ height: `${act.height}vh` }} className="relative">
      <div className="flex h-full items-center justify-center px-6 text-center">
        <p className="text-xl tracking-[0.5em] text-white/85 uppercase md:text-3xl">Rumbo a lo desconocido</p>
      </div>
    </section>
  );
}
