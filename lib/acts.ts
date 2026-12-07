export type Act = {
  id: string;
  index: string;
  label: string;
  /** Altura de la sección en vh. */
  height: number;
};

export const ACTS: Act[] = [
  { id: "despegue", index: "01", label: "Despegue", height: 300 },
  { id: "orbita", index: "02", label: "Órbita", height: 250 },
  { id: "warp", index: "↯", label: "Warp", height: 50 },
  { id: "oceano", index: "03", label: "Mundo océano", height: 300 },
  { id: "hogar", index: "04", label: "Nuevo hogar", height: 250 },
];

/** Actos numerados (sin el tramo de warp), para la navegación. */
export const NAV_ACTS = ACTS.filter((a) => a.id !== "warp");
