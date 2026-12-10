import * as THREE from "three";

/**
 * Coreografía del viaje: paradas por progreso global (0 → 1).
 * Rangos de los actos (ver lib/scrollStore.ts):
 *   Despegue 0 – 0.286 · Órbita 0.286 – 0.524 · Warp 0.524 – 0.571 ·
 *   Mundo océano 0.571 – 0.857 · Nuevo hogar 0.857 – 1
 *
 * Cada mundo vive en su propia región del espacio de la escena; los saltos
 * entre regiones quedan ocultos por el warp (estelas + destello) o por un
 * fundido de niebla densa.
 */

/** Centro y radio del globo terrestre (en el "espacio", sobre la escena de montaña). */
export const GLOBE_CENTER = new THREE.Vector3(0, 700, -400);
export const GLOBE_RADIUS = 80;
/** Origen del exoplaneta oceánico. */
export const OCEAN_ORIGIN = new THREE.Vector3(4000, 0, 0);
/** Origen del exoplaneta bosque ("Nuevo hogar"). */
export const FOREST_ORIGIN = new THREE.Vector3(8000, 0, 0);

type V3 = [number, number, number];

type Stop = {
  p: number;
  pos: V3;
  target: V3;
  fog: string;
  fogDensity: number;
  bg: string;
  /** Intensidad y color de la luz direccional principal. */
  sun: number;
  sunColor: string;
  /** Brillo del resplandor del sol en el horizonte (acto 1). */
  glow: number;
  stars: number;
};

const G: V3 = [GLOBE_CENTER.x, GLOBE_CENTER.y, GLOBE_CENTER.z];
const O = (x: number, y: number, z: number): V3 => [OCEAN_ORIGIN.x + x, y, OCEAN_ORIGIN.z + z];
const F = (x: number, y: number, z: number): V3 => [FOREST_ORIGIN.x + x, y, FOREST_ORIGIN.z + z];

const GOLD = "#ffb25e";
const SPACE = { fog: "#000000", fogDensity: 0.0002, bg: "#010208", sun: 0.6, sunColor: GOLD, glow: 0, stars: 1 };
const STORM = { fog: "#4f4c64", fogDensity: 0.0028, bg: "#5a576f", sun: 1.1, sunColor: "#c3c9ff", glow: 0, stars: 0 };
const FOREST = { fog: "#5a6a43", fogDensity: 0.0042, bg: "#a3a46c", sun: 2.3, sunColor: "#ffcf8a", glow: 0, stars: 0 };

export const STOPS: Stop[] = [
  // ── Acto 1 · Despegue ──────────────────────────────────────────────
  // Noche: valle oscuro, volcanes recortados contra el cielo, estrellas tenues.
  { p: 0.0, pos: [0, 16, 70], target: [0, 30, -200], fog: "#0a0e1a", fogDensity: 0.0042, bg: "#080b15", sun: 0.5, sunColor: GOLD, glow: 0.35, stars: 0.45 },
  // Amanecer dorado en las cimas.
  { p: 0.08, pos: [0, 28, 10], target: [0, 42, -220], fog: "#2b2a35", fogDensity: 0.0045, bg: "#221f2a", sun: 2.2, sunColor: GOLD, glow: 1.0, stars: 0.1 },
  // Subiendo hacia la capa de nubes.
  { p: 0.14, pos: [0, 56, -40], target: [0, 72, -260], fog: "#b9b5b0", fogDensity: 0.009, bg: "#c9c5bf", sun: 2.4, sunColor: GOLD, glow: 0.8, stars: 0 },
  // Dentro de las nubes: blanco neblinoso brillante.
  { p: 0.19, pos: [0, 80, -70], target: [0, 120, -260], fog: "#f3f3f1", fogDensity: 0.028, bg: "#f5f5f3", sun: 2.4, sunColor: GOLD, glow: 0, stars: 0 },
  // Sobre las nubes: cielo azul que se adelgaza.
  { p: 0.235, pos: [0, 170, -100], target: [0, 150, -420], fog: "#9bbbdc", fogDensity: 0.0035, bg: "#5d84b2", sun: 1.6, sunColor: GOLD, glow: 0, stars: 0.25 },
  // Espacio: negro profundo y estrellas.
  { p: 0.275, pos: [0, 430, -80], target: G, fog: "#02040a", fogDensity: 0.0006, bg: "#02030a", sun: 0.6, sunColor: GOLD, glow: 0, stars: 1 },

  // ── Acto 2 · Órbita ────────────────────────────────────────────────
  { p: 0.31, pos: [0, 745, -70], target: G, ...SPACE },
  { p: 0.42, pos: [-170, 735, -170], target: G, ...SPACE },
  { p: 0.5, pos: [110, 720, -200], target: G, ...SPACE },

  // ── Warp ───────────────────────────────────────────────────────────
  // Se aleja de la Tierra y acelera hacia el espacio profundo.
  { p: 0.525, pos: [240, 725, -600], target: [700, 720, -1400], ...SPACE, bg: "#000000" },
  // Llegada al mundo océano, todavía en penumbra tras el destello.
  { p: 0.556, pos: O(-30, 85, 470), target: O(0, 20, 0), fog: "#1b1928", fogDensity: 0.0016, bg: "#1d1b2a", sun: 0.5, sunColor: "#c3c9ff", glow: 0, stars: 0.35 },

  // ── Acto 3 · Mundo océano (sigue a la nave) ────────────────────────
  { p: 0.59, pos: O(-45, 32, 320), target: O(0, 12, 140), ...STORM },
  { p: 0.7, pos: O(55, 22, -20), target: O(0, 12, -150), ...STORM },
  { p: 0.81, pos: O(-35, 40, -280), target: O(0, 16, -460), ...STORM, fog: "#5d5a73", bg: "#67647d" },
  // Fundido: la tormenta se vuelve niebla luminosa…
  { p: 0.845, pos: O(-10, 70, -400), target: O(0, 90, -760), fog: "#d8d3e2", fogDensity: 0.03, bg: "#d8d3e2", sun: 1.2, sunColor: "#fff0d6", glow: 0, stars: 0 },

  // ── Acto 4 · Nuevo hogar ───────────────────────────────────────────
  // …y se abre sobre el bosque iluminado por dos soles.
  { p: 0.87, pos: F(0, 120, 380), target: F(0, 60, -200), fog: "#e7dcb6", fogDensity: 0.028, bg: "#e7dcb6", sun: 2.0, sunColor: "#ffd59a", glow: 0, stars: 0 },
  { p: 0.9, pos: F(0, 70, 260), target: F(0, 28, -200), ...FOREST, fog: "#6c7a4c", fogDensity: 0.0038 },
  { p: 0.95, pos: F(15, 16, 60), target: F(0, 18, -200), ...FOREST },
  { p: 1.0, pos: F(0, 11, -110), target: F(-40, 34, -600), ...FOREST, fog: "#647044", bg: "#b1a96f" },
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

const colors = STOPS.map((s) => ({
  fog: new THREE.Color(s.fog),
  bg: new THREE.Color(s.bg),
  sun: new THREE.Color(s.sunColor),
}));

export type Sample = {
  /** Parámetro para positionCurve/targetCurve.getPoint(). */
  curveT: number;
  fog: THREE.Color;
  fogDensity: number;
  bg: THREE.Color;
  sun: number;
  sunColor: THREE.Color;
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
  out.sunColor.copy(colors[k].sun).lerp(colors[k + 1].sun, t);
  // La densidad varía en órdenes de magnitud: interpolar en escala logarítmica.
  out.fogDensity = Math.exp(THREE.MathUtils.lerp(Math.log(a.fogDensity), Math.log(b.fogDensity), t));
  out.sun = THREE.MathUtils.lerp(a.sun, b.sun, t);
  out.glow = THREE.MathUtils.lerp(a.glow, b.glow, t);
  out.stars = THREE.MathUtils.lerp(a.stars, b.stars, t);
  return out;
}

export function createSample(): Sample {
  return {
    curveT: 0,
    fog: new THREE.Color(),
    fogDensity: 0.004,
    bg: new THREE.Color(),
    sun: 1,
    sunColor: new THREE.Color(GOLD),
    glow: 0,
    stars: 0,
  };
}

/** Muestra compartida del frame actual: la calcula Atmosphere y la leen las demás piezas. */
export const frameSample = createSample();

/** Rango [a, b] → 0..1 suavizado (útil para fades por progreso). */
export function band(p: number, a: number, b: number) {
  return smooth(THREE.MathUtils.clamp((p - a) / (b - a), 0, 1));
}

/** Intensidad del warp (0 → 1 → 0) y del destello de llegada. */
export function warpIntensity(p: number) {
  return band(p, 0.515, 0.535) * (1 - band(p, 0.552, 0.566));
}
export function warpFlash(p: number) {
  return band(p, 0.538, 0.553) * (1 - band(p, 0.555, 0.574));
}
