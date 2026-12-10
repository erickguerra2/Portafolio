import { ACTS } from "./acts";

/**
 * Estado de scroll mutable, compartido entre GSAP/Lenis (escritura) y
 * useFrame de R3F (lectura). Vive fuera de React para no provocar re-renders.
 */
export const scrollStore = {
  /** Progreso global 0 → 1 de todo el viaje. */
  progress: 0,
  /** Índice del acto actual (0-based, según ACTS). */
  act: 0,
  /** Progreso 0 → 1 dentro del acto actual. */
  actProgress: 0,
  /** Velocidad de scroll de Lenis (px/frame aprox.), útil para el warp. */
  velocity: 0,
};

/**
 * Fracciones [inicio, fin] del progreso global para cada acto.
 * El recorrido scrolleable es la altura total menos una pantalla (100vh), así
 * que un acto "empieza" cuando el borde superior de su sección llega arriba.
 */
export const actRanges: [number, number][] = (() => {
  const scrollable = ACTS.reduce((sum, a) => sum + a.height, 0) - 100;
  let acc = 0;
  return ACTS.map((a) => {
    const start = acc / scrollable;
    acc += a.height;
    return [start, Math.min(1, acc / scrollable)];
  });
})();

export function setProgress(progress: number) {
  const p = Math.min(1, Math.max(0, progress));
  scrollStore.progress = p;
  let act = actRanges.length - 1;
  for (let i = 0; i < actRanges.length; i++) {
    if (p < actRanges[i][1]) {
      act = i;
      break;
    }
  }
  const [start, end] = actRanges[act];
  scrollStore.act = act;
  scrollStore.actProgress = end > start ? (p - start) / (end - start) : 0;
}
