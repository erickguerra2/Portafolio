import * as THREE from "three";

/**
 * Coreografía del viaje: paradas por progreso global (0 → 1).
 * Rangos actuales de los actos (ver lib/scrollStore.ts):
 *   Despegue 0 – 0.286 · Órbita 0.286 – 0.524 · Warp 0.524 – 0.571 ·
 *   Mundo océano 0.571 – 0.857 · Nuevo hogar 0.857 – 1
 * La Fase 3 extenderá las paradas para los exoplanetas.
 */

/** Centro y radio del globo terrestre (en el "espacio", sobre la escena de montaña). */
export const GLOBE_CENTER = new THREE.Vector3(0, 700, -400);
export const GLOBE_RADIUS = 80;

type Stop = {
  p: number;
  pos: [number, number, number];
  target: [number, number, number];
  fog: string;
  fogDensity: number;
  bg: string;
  /** Intensidad de la luz dorada del amanecer. */
  sun: number;
  /** Brillo del resplandor del sol en el horizonte. */
  glow: number;
  stars: number;
};

const G: [number, number, number] = [GLOBE_CENTER.x, GLOBE_CENTER.y, GLOBE_CENTER.z];

export const STOPS: Stop[] = [
  // Noche: valle oscuro, volcanes recortados contra el cielo, estrellas tenues.
  { p: 0.0, pos: [0, 16, 70], target: [0, 30, -200], fog: "#0a0e1a", fogDensity: 0.0042, bg: "#080b15", sun: 0.5, glow: 0.35, stars: 0.45 },
  // Amanecer dorado en las cimas.
  { p: 0.08, pos: [0, 28, 10], target: [0, 42, -220], fog: "#2b2a35", fogDensity: 0.0045, bg: "#221f2a", sun: 2.2, glow: 1.0, stars: 0.1 },
  // Subiendo hacia la capa de nubes.
  { p: 0.14, pos: [0, 56, -40], target: [0, 72, -260], fog: "#b9b5b0", fogDensity: 0.009, bg: "#c9c5bf", sun: 2.4, glow: 0.8, stars: 0 },
  // Dentro de las nubes: blanco neblinoso brillante.
  { p: 0.19, pos: [0, 80, -70], target: [0, 120, -260], fog: "#f3f3f1", fogDensity: 0.028, bg: "#f5f5f3", sun: 2.4, glow: 0, stars: 0 },
  // Sobre las nubes: cielo azul que se adelgaza.
  { p: 0.235, pos: [0, 170, -100], target: [0, 150, -420], fog: "#9bbbdc", fogDensity: 0.0035, bg: "#5d84b2", sun: 1.6, glow: 0, stars: 0.25 },
  // Espacio: negro profundo y estrellas.
  { p: 0.275, pos: [0, 430, -80], target: G, fog: "#02040a", fogDensity: 0.0006, bg: "#02030a", sun: 0.6, glow: 0, stars: 1 },
  // Órbita: la Tierra de frente, Guatemala al centro.
  { p: 0.31, pos: [0, 745, -70], target: G, fog: "#000000", fogDensity: 0.0002, bg: "#010208", sun: 0.6, glow: 0, stars: 1 },
  { p: 0.42, pos: [-170, 735, -170], target: G, fog: "#000000", fogDensity: 0.0002, bg: "#010208", sun: 0.6, glow: 0, stars: 1 },
  { p: 0.5, pos: [110, 720, -200], target: G, fog: "#000000", fogDensity: 0.0002, bg: "#010208", sun: 0.6, glow: 0, stars: 1 },
  // Saliendo de órbita rumbo al warp (la Fase 3 continúa desde aquí).
  { p: 0.57, pos: [220, 720, -580], target: [620, 720, -1400], fog: "#000000", fogDensity: 0.0002, bg: "#000000", sun: 0.6, glow: 0, stars: 1 },
  { p: 1.0, pos: [260, 720, -660], target: [700, 720, -1500], fog: "#000000", fogDensity: 0.0002, bg: "#000000", sun: 0.6, glow: 0, stars: 1 },
];

/** Curvas de cámara: cada parada es un punto de control (segmento k = paradas k → k+1). */
export const positionCurve = new THREE.CatmullRomCurve3(
  STOPS.map((s) => new THREE.Vector3(...s.pos)),
  false,
  "centripetal",
);
export const targetCurve = new THREE.CatmullRomCurve3(
  STOPS.map((s) => new THREE.Vector3(...s.target)),
  false,
  "centripetal",
);

const colors = STOPS.map((s) => ({ fog: new THREE.Color(s.fog), bg: new THREE.Color(s.bg) }));

export type Sample = {
  /** Parámetro para positionCurve/targetCurve.getPoint(). */
  curveT: number;
  fog: THREE.Color;
  fogDensity: number;
  bg: THREE.Color;
  sun: number;
  glow: number;
  stars: number;
};

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Interpola las paradas en el progreso p. Reutiliza `out` para no crear objetos por frame. */
export function sampleKeyframes(p: number, out: Sample): Sample {
  const last = STOPS.length - 1;
  let k = 0;
  while (k < last - 1 && p > STOPS[k + 1].p) k++;
  const a = STOPS[k];
  const b = STOPS[k + 1];
  const t = smooth(THREE.MathUtils.clamp((p - a.p) / (b.p - a.p), 0, 1));

  out.curveT = (k + t) / last;
  out.fog.copy(colors[k].fog).lerp(colors[k + 1].fog, t);
  out.bg.copy(colors[k].bg).lerp(colors[k + 1].bg, t);
  // La densidad varía en órdenes de magnitud: interpolar en escala logarítmica.
  out.fogDensity = Math.exp(THREE.MathUtils.lerp(Math.log(a.fogDensity), Math.log(b.fogDensity), t));
  out.sun = THREE.MathUtils.lerp(a.sun, b.sun, t);
  out.glow = THREE.MathUtils.lerp(a.glow, b.glow, t);
  out.stars = THREE.MathUtils.lerp(a.stars, b.stars, t);
  return out;
}

export function createSample(): Sample {
  return { curveT: 0, fog: new THREE.Color(), fogDensity: 0.004, bg: new THREE.Color(), sun: 1, glow: 0, stars: 0 };
}

/** Muestra compartida del frame actual: la calcula Atmosphere y la leen las demás piezas. */
export const frameSample = createSample();

/** Rango [a, b] → 0..1 suavizado (útil para fades por progreso). */
export function band(p: number, a: number, b: number) {
  return smooth(THREE.MathUtils.clamp((p - a) / (b - a), 0, 1));
}
