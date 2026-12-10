import { fbm2, ridgedFbm } from "../shaders/noise";

/** Volcanes estilizados en el horizonte (inspirados en Agua, Fuego y Acatenango). */
export const VOLCANOES = [
  { name: "Agua", x: -160, z: -500, h: 135, r: 170 },
  { name: "Fuego", x: 45, z: -560, h: 145, r: 150 },
  { name: "Acatenango", x: 115, z: -585, h: 158, r: 165 },
];

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Altura del terreno en coordenadas de mundo (x, z). */
export function terrainHeight(x: number, z: number): number {
  // Cordillera "ridged", más alta hacia el fondo.
  let h = ridgedFbm(x * 0.0042 + 3.1, z * 0.0042 - 1.7) * 62;
  const far = smoothstep(120, -420, z);
  h *= 0.22 + 0.78 * far;

  // Valle central por donde arranca la cámara.
  const valley = Math.exp(-(x * x) / (2 * 95 * 95)) * smoothstep(-260, 60, z);
  h *= 1 - 0.75 * valley;

  // Conos volcánicos con cráter.
  for (const v of VOLCANOES) {
    const d = Math.hypot(x - v.x, z - v.z);
    const k = Math.max(0, 1 - d / v.r);
    const cone = v.h * Math.pow(k, 1.55);
    const crater = v.h * 0.07 * Math.exp(-Math.pow(d / (v.r * 0.06), 2));
    h = Math.max(h, cone - crater + h * 0.25);
  }

  h += fbm2(x * 0.03, z * 0.03, 3) * 1.6;
  return h - 4;
}
