import { ACTS } from "./acts";

/**
 * Estado de scroll mutable, compartido entre GSAP/Lenis (escritura) y
 * useFrame de R3F (lectura). Vive fuera de React para no provocar re-renders.
 */
export const scrollStore = {
  /**
   * "Tiempo" del viaje 0 → 1. Las escenas y keyframes se escriben en esta
   * escala, que asume las alturas de referencia de ACTS; si una sección crece
   * por su contenido, su tramo se estira sin tener que retocar los keyframes.
   */
  progress: 0,
  /** Progreso real del scroll 0 → 1 (para el indicador circular). */
  scroll: 0,
  /** Índice del acto actual (0-based, según ACTS). */
  act: 0,
  /** Progreso 0 → 1 dentro del acto actual. */
  actProgress: 0,
  /** Velocidad de scroll de Lenis (px/frame aprox.), útil para el warp. */
  velocity: 0,
};

/**
 * Fracciones [inicio, fin] del recorrido para cada acto a partir de sus
 * alturas. El recorrido scrolleable es la altura total menos una pantalla
 * (100vh), así que un acto "empieza" cuando su sección llega arriba.
 */
function rangesFromHeights(heights: number[], viewport: number): [number, number][] {
  const scrollable = heights.reduce((sum, h) => sum + h, 0) - viewport;
  let acc = 0;
  return heights.map((h) => {
    const start = acc / scrollable;
    acc += h;
    return [start, Math.min(1, acc / scrollable)];
  });
}

/** Tramos de cada acto en la escala del viaje (alturas de referencia). */
export const actRanges = rangesFromHeights(
  ACTS.map((a) => a.height),
  100,
);

/** Tramos de cada acto en el scroll real, medidos del DOM. */
let scrollRanges: [number, number][] = actRanges;

/** Mide las secciones reales (en px) para mapear scroll → tiempo del viaje. */
export function measureActs() {
  const heights = ACTS.map((a) => document.getElementById(a.id)?.offsetHeight ?? 0);
  if (heights.some((h) => h === 0)) return;
  scrollRanges = rangesFromHeights(heights, window.innerHeight);
}

export function setProgress(progress: number) {
  const p = Math.min(1, Math.max(0, progress));
  scrollStore.scroll = p;
  let act = scrollRanges.length - 1;
  for (let i = 0; i < scrollRanges.length; i++) {
    if (p < scrollRanges[i][1]) {
      act = i;
      break;
    }
  }
  const [start, end] = scrollRanges[act];
  const local = end > start ? Math.min(1, Math.max(0, (p - start) / (end - start))) : 0;
  const [jStart, jEnd] = actRanges[act];
  scrollStore.act = act;
  scrollStore.actProgress = local;
  scrollStore.progress = jStart + local * (jEnd - jStart);
}

